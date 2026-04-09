#!/usr/bin/env python3
"""WeCom task entry for @龙虾 mentions.

This module exposes a small HTTP server that accepts message callbacks,
extracts tasks that mention the configured bot name, logs them, routes them to
OpenClaw, and sends an acknowledgement back to WeCom.
"""

from __future__ import annotations

import hashlib
import hmac
import base64
import json
import os
import re
import sys
import threading
import time
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib import error, parse, request

from task_router import TaskRouter


MENTION_TEXT_DEFAULT = "龙虾"
DEFAULT_PORT = 8787
DEFAULT_LOG_PATH = "task_log.jsonl"
DEFAULT_TIMEOUT_SECONDS = 15


def load_env_file(path: str = ".env") -> None:
    """Load simple KEY=VALUE pairs from a local .env file if present."""
    env_path = Path(path)
    if not env_path.exists():
        return

    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip("'").strip('"')
        os.environ.setdefault(key, value)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def read_json_body(handler: BaseHTTPRequestHandler) -> dict[str, Any]:
    content_length = int(handler.headers.get("Content-Length", "0"))
    raw_body = handler.rfile.read(content_length) if content_length > 0 else b"{}"
    if not raw_body:
        return {}
    try:
        return json.loads(raw_body.decode("utf-8"))
    except json.JSONDecodeError as exc:
        raise ValueError(f"Invalid JSON payload: {exc}") from exc


def flatten_text(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, str):
        return value.strip()
    if isinstance(value, (list, tuple)):
        return " ".join(flatten_text(item) for item in value if flatten_text(item))
    if isinstance(value, dict):
        if "content" in value:
            return flatten_text(value["content"])
        if "text" in value:
            return flatten_text(value["text"])
    return str(value).strip()


def extract_message_text(payload: dict[str, Any]) -> str:
    candidates = [
        payload.get("text"),
        payload.get("content"),
        payload.get("message"),
        payload.get("msg"),
        payload.get("body"),
    ]

    nested_paths = [
        ("text", "content"),
        ("message", "content"),
        ("data", "content"),
        ("data", "text"),
        ("payload", "content"),
        ("payload", "text"),
        ("event", "content"),
        ("event", "text"),
    ]
    for path in nested_paths:
        current: Any = payload
        for key in path:
            if not isinstance(current, dict):
                current = None
                break
            current = current.get(key)
        candidates.append(current)

    for candidate in candidates:
        text = flatten_text(candidate)
        if text:
            return text
    return ""


def extract_reply_target(payload: dict[str, Any]) -> str:
    candidates = [
        payload.get("reply_url"),
        payload.get("webhook"),
        payload.get("webhook_url"),
        payload.get("response_url"),
        payload.get("chat_webhook"),
    ]
    for candidate in candidates:
        if isinstance(candidate, str) and candidate.strip():
            return candidate.strip()
    return ""


def build_task_id(message_text: str) -> str:
    seed = f"{message_text}|{time.time_ns()}".encode("utf-8")
    digest = hashlib.sha1(seed).hexdigest()[:8].upper()
    return f"TASK-{digest}"


def strip_mention(text: str, mention_name: str) -> str:
    pattern = rf"@?\s*{re.escape(mention_name)}[\s:：,-]*"
    cleaned = re.sub(pattern, "", text, count=1, flags=re.IGNORECASE).strip()
    return cleaned or text.strip()


def contains_mention(text: str, mention_name: str) -> bool:
    if not text:
        return False
    compact = re.sub(r"\s+", "", text)
    return mention_name in compact or f"@{mention_name}" in compact


class JsonlLogger:
    def __init__(self, path: str) -> None:
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()

    def append(self, record: dict[str, Any]) -> None:
        serialized = json.dumps(record, ensure_ascii=False)
        with self._lock:
            with self.path.open("a", encoding="utf-8") as handle:
                handle.write(serialized + "\n")


class WeComClient:
    def __init__(
        self,
        outbound_webhook: str = "",
        secret: str = "",
        timeout_seconds: int = DEFAULT_TIMEOUT_SECONDS,
    ) -> None:
        self.outbound_webhook = outbound_webhook.strip()
        self.secret = secret.strip()
        self.timeout_seconds = timeout_seconds

    def send_text(self, content: str, reply_url: str = "") -> dict[str, Any]:
        target_url = reply_url.strip() or self.outbound_webhook
        if not target_url:
            return {"status": "skipped", "reason": "missing_webhook"}

        payload = {"msgtype": "text", "text": {"content": content}}
        request_url = self._with_signature(target_url)
        req = request.Request(
            request_url,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with request.urlopen(req, timeout=self.timeout_seconds) as response:
                body = response.read().decode("utf-8") or "{}"
                return {
                    "status": "sent",
                    "http_status": response.status,
                    "body": json.loads(body),
                }
        except error.HTTPError as exc:
            details = exc.read().decode("utf-8", errors="replace")
            return {
                "status": "error",
                "http_status": exc.code,
                "body": details,
            }
        except Exception as exc:  # pragma: no cover - defensive external IO
            return {"status": "error", "error": str(exc)}

    def _with_signature(self, url: str) -> str:
        if not self.secret:
            return url
        timestamp = str(int(time.time() * 1000))
        sign_input = f"{timestamp}\n{self.secret}".encode("utf-8")
        signature = parse.quote_plus(
            base64.b64encode(
                hmac.new(self.secret.encode("utf-8"), sign_input, hashlib.sha256).digest()
            ).decode("utf-8")
        )
        separator = "&" if "?" in url else "?"
        return f"{url}{separator}timestamp={timestamp}&sign={signature}"


def process_payload(
    payload: dict[str, Any],
    *,
    mention_name: str,
    logger: JsonlLogger,
    router: TaskRouter,
    wecom_client: WeComClient,
) -> tuple[dict[str, Any], HTTPStatus]:
    raw_text = extract_message_text(payload)
    event_type = flatten_text(payload.get("msgtype") or payload.get("event"))
    sender = flatten_text(payload.get("from") or payload.get("sender") or payload.get("user"))
    chat_id = flatten_text(payload.get("chat_id") or payload.get("conversation_id") or payload.get("roomid"))
    received_at = utc_now_iso()

    if not contains_mention(raw_text, mention_name):
        logger.append(
            {
                "received_at": received_at,
                "status": "ignored",
                "reason": "mention_not_found",
                "event_type": event_type,
                "sender": sender,
                "chat_id": chat_id,
                "raw_text": raw_text,
                "payload": payload,
            }
        )
        return {"ok": True, "ignored": True}, HTTPStatus.OK

    task_text = strip_mention(raw_text, mention_name)
    task_id = build_task_id(task_text)
    router_result = router.route(
        task_id=task_id,
        text=task_text,
        metadata={"sender": sender, "chat_id": chat_id, "event_type": event_type},
    )

    ack_message = f"已收到任务 {task_id}，内容：{task_text}"
    send_result = wecom_client.send_text(ack_message, reply_url=extract_reply_target(payload))

    log_record = {
        "received_at": received_at,
        "status": "accepted",
        "task_id": task_id,
        "mention_name": mention_name,
        "raw_text": raw_text,
        "task_text": task_text,
        "sender": sender,
        "chat_id": chat_id,
        "event_type": event_type,
        "router_result": router_result,
        "reply_result": send_result,
        "payload": payload,
    }
    logger.append(log_record)

    return (
        {
            "ok": True,
            "task_id": task_id,
            "task_text": task_text,
            "reply_text": ack_message,
            "router_result": router_result,
            "reply_result": send_result,
        },
        HTTPStatus.OK,
    )


class WeComTaskHandler(BaseHTTPRequestHandler):
    server_version = "WeComTaskBot/1.0"

    def do_GET(self) -> None:  # noqa: N802
        if self.path.startswith("/healthz"):
            self._write_json(HTTPStatus.OK, {"status": "ok"})
            return
        self._write_json(HTTPStatus.OK, {"status": "ready", "path": self.path})

    def do_POST(self) -> None:  # noqa: N802
        try:
            payload = read_json_body(self)
        except ValueError as exc:
            self._write_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": str(exc)})
            return

        mention_name = self.server.config["mention_name"]  # type: ignore[attr-defined]
        logger: JsonlLogger = self.server.logger  # type: ignore[attr-defined]
        router: TaskRouter = self.server.router  # type: ignore[attr-defined]
        wecom_client: WeComClient = self.server.wecom_client  # type: ignore[attr-defined]
        response_payload, status = process_payload(
            payload,
            mention_name=mention_name,
            logger=logger,
            router=router,
            wecom_client=wecom_client,
        )
        self._write_json(status, response_payload)

    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stdout.write("%s - - [%s] %s\n" % (self.address_string(), self.log_date_time_string(), fmt % args))

    def _write_json(self, status: HTTPStatus, payload: dict[str, Any]) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status.value)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


class WeComTaskServer(ThreadingHTTPServer):
    def __init__(
        self,
        server_address: tuple[str, int],
        handler_cls: type[BaseHTTPRequestHandler],
        config: dict[str, Any],
        logger: JsonlLogger,
        router: TaskRouter,
        wecom_client: WeComClient,
    ) -> None:
        super().__init__(server_address, handler_cls)
        self.config = config
        self.logger = logger
        self.router = router
        self.wecom_client = wecom_client


def build_server() -> WeComTaskServer:
    load_env_file()

    mention_name = os.getenv("WECOM_BOT_NAME", MENTION_TEXT_DEFAULT)
    host = os.getenv("WECOM_BOT_HOST", "0.0.0.0")
    port = int(os.getenv("WECOM_BOT_PORT", str(DEFAULT_PORT)))
    log_path = os.getenv("TASK_LOG_PATH", DEFAULT_LOG_PATH)
    openclaw_url = os.getenv("OPENCLAW_TASK_ROUTER_URL", "")
    openclaw_timeout = int(os.getenv("OPENCLAW_TIMEOUT_SECONDS", str(DEFAULT_TIMEOUT_SECONDS)))
    wecom_webhook = os.getenv("WECOM_OUTBOUND_WEBHOOK", "")
    wecom_secret = os.getenv("WECOM_OUTBOUND_SECRET", "")

    logger = JsonlLogger(log_path)
    router = TaskRouter(openclaw_url=openclaw_url, timeout_seconds=openclaw_timeout)
    client = WeComClient(
        outbound_webhook=wecom_webhook,
        secret=wecom_secret,
        timeout_seconds=openclaw_timeout,
    )
    config = {"mention_name": mention_name}
    return WeComTaskServer((host, port), WeComTaskHandler, config, logger, router, client)


def main() -> None:
    server = build_server()
    host, port = server.server_address
    print(f"WeCom bot listening on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
