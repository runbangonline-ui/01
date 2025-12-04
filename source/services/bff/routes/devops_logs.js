const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const fs = require("fs");

const LOG_FILE = "/srv/repo/logs/devops/devops-actions.log";

/**
 * 解析一行：
 * [时间] user=xxx role=xxx action=xxx script=xxx OK duration=2s
 */
function parseLine(line) {
  const timeMatch = line.match(/^\[(.*?)\]/);
  if (!timeMatch) return null;

  const ts = timeMatch[1];

  const obj = {
    timestamp: ts,
    user: (line.match(/user=([^ ]+)/) || [])[1],
    role: (line.match(/role=([^ ]+)/) || [])[1],
    action: (line.match(/action=([^ ]+)/) || [])[1],
    script: (line.match(/script=([^ ]+)/) || [])[1],
    status: line.includes("OK")
      ? "OK"
      : line.includes("FAIL")
      ? "FAIL"
      : "START",
    duration: (line.match(/duration=([^ ]+)/) || [])[1] || null,
    raw: line,
  };

  return obj;
}

router.get("/", auth(["root"]), (req, res) => {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      return res.json({ items: [] });
    }

    const text = fs.readFileSync(LOG_FILE, "utf8");
    const lines = text.split("\n").filter(Boolean);

    const logs = lines
      .map(parseLine)
      .filter(Boolean)
      .reverse(); // 最新在上

    const q = req.query.q;
    if (q) {
      const ql = q.toLowerCase();
      return res.json({
        items: logs.filter(
          (l) =>
            l.raw.toLowerCase().includes(ql) ||
            l.user?.toLowerCase().includes(ql) ||
            l.action?.toLowerCase().includes(ql)
        ),
      });
    }

    res.json({ items: logs });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
