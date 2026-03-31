const express = require("express");
const { verifyToken } = require("../config/auth");

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

const app = express();
app.use(express.json());

const BFF_URL = (process.env.BFF_URL || "http://127.0.0.1:4000").replace(/\/$/, "");

function jwtAuth(required = false) {
  return function (req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      if (required) {
        return res.status(401).json({ error: "Missing token" });
      }
      return next();
    }

    try {
      const decoded = verifyToken(token);
      req.user = decoded;
      req.headers["x-user-id"] = String(decoded.id || "");
      req.headers["x-user-email"] = decoded.email || "";
      req.headers["x-user-role"] = decoded.role || "customer";
      return next();
    } catch (_e) {
      if (required) {
        return res.status(401).json({ error: "Invalid token" });
      }
      return next();
    }
  };
}

const buildForwardHeaders = (req) => {
  const headers = {};
  for (const [key, value] of Object.entries(req.headers)) {
    if (value == null) continue;
    if (["host", "content-length", "connection"].includes(key.toLowerCase())) continue;
    headers[key] = value;
  }

  headers["x-forwarded-for"] = req.ip;
  headers["x-forwarded-proto"] = req.protocol;
  headers["x-forwarded-host"] = req.get("host");

  return headers;
};

const proxyToBff = (prefixToStrip) => async (req, res) => {
  try {
    const forwardedPath = req.originalUrl.replace(prefixToStrip, "") || "/";
    const target = `${BFF_URL}${forwardedPath}`;
    const headers = buildForwardHeaders(req);
    const hasBody = !(req.method === "GET" || req.method === "HEAD");

    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: hasBody && req.body && Object.keys(req.body).length ? JSON.stringify(req.body) : undefined,
    });

    res.status(upstream.status);

    const contentType = upstream.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const json = await upstream.json();
      return res.json(json);
    }

    const text = await upstream.text();
    return res.send(text);
  } catch (error) {
    return res.status(502).json({
      status: "error",
      message: "Gateway failed to reach BFF",
      detail: error.message,
      target: BFF_URL,
    });
  }
};

app.use("/bff", proxyToBff("/bff"));
app.use("/api", proxyToBff(""));

app.use("/admin", jwtAuth(true));
app.use("/ops", jwtAuth(true));

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "gateway",
    bff_target: BFF_URL,
    time: new Date().toISOString(),
  });
});

app.get("/", (_req, res) => {
  res.type("html").send("<html><body><h1>RBJT Gateway</h1><p>Service is running.</p></body></html>");
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

const PORT = process.env.PORT || 9000;

app.listen(PORT, () => {
  console.log(`RBJT Gateway listening on port ${PORT}`);
});
