#!/usr/bin/env python3
"""Task routing helper for forwarding WeCom tasks to OpenClaw."""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any
from urllib import error, request


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


@dataclass
class TaskRouter:
    openclaw_url: str = ""
    timeout_seconds: int = 15

    def route(self, task_id: str, text: str, metadata: dict[str, Any] | None = None) -> dict[str, Any]:
        payload = {
            "task_id": task_id,
            "text": text,
            "source": "wecom_group",
            "received_at": utc_now_iso(),
            "metadata": metadata or {},
        }

        if not self.openclaw_url:
            return {"status": "skipped", "reason": "missing_openclaw_url", "payload": payload}

        req = request.Request(
            self.openclaw_url,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        try:
            with request.urlopen(req, timeout=self.timeout_seconds) as response:
                body = response.read().decode("utf-8") or "{}"
                try:
                    parsed_body: Any = json.loads(body)
                except json.JSONDecodeError:
                    parsed_body = body
                return {
                    "status": "forwarded",
                    "http_status": response.status,
                    "payload": payload,
                    "body": parsed_body,
                }
        except error.HTTPError as exc:
            details = exc.read().decode("utf-8", errors="replace")
            return {
                "status": "error",
                "http_status": exc.code,
                "payload": payload,
                "body": details,
            }
        except Exception as exc:  # pragma: no cover - defensive external IO
            return {"status": "error", "payload": payload, "error": str(exc)}
