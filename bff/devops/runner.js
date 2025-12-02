const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

/**
 * 统一 DevOps 脚本执行器
 * - 限定脚本白名单，避免注入
 * - 超时控制
 * - 写入执行日志
 */

const SCRIPT_MAP = {
  switch_blue: "/srv/repo/sh/switch_blue.sh",
  switch_green: "/srv/repo/sh/switch_green.sh",
  promote_blue: "/srv/repo/sh/promote_blue_to_prod.sh",
  promote_green: "/srv/repo/sh/promote_green_to_prod.sh",
  rollback_blue: "/srv/repo/sh/rollback_to_blue.sh",
  rollback_green: "/srv/repo/sh/rollback_to_green.sh"
};

const LOG_DIR = "/srv/repo/logs/devops";
const LOG_FILE = path.join(LOG_DIR, "devops-actions.log");

function appendLog(line) {
  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
    fs.appendFileSync(LOG_FILE, line + "\n", "utf8");
  } catch (e) {
    // 日志写入失败不阻断主流程
    console.error("DevOps log write failed:", e.message);
  }
}

/**
 * runDevops(action, user)
 * @param {string} action  action 名称（SCRIPT_MAP 的 key）
 * @param {object} user    { id, email, role }
 */
function runDevops(action, user) {
  return new Promise((resolve, reject) => {
    const script = SCRIPT_MAP[action];
    if (!script) {
      return reject(new Error("Invalid action"));
    }

    const startedAt = new Date();
    const meta = `[${startedAt.toISOString()}] user=${user?.email || "unknown"} role=${user?.role || "unknown"} action=${action} script=${script}`;

    appendLog(meta + " START");

    exec(`bash ${script}`, { timeout: 5 * 60 * 1000 }, (err, stdout, stderr) => {
      const finishedAt = new Date();
      const duration = (finishedAt - startedAt) / 1000;

      if (err) {
        appendLog(`${meta} FAIL duration=${duration}s stderr=${(stderr || err.message).slice(0, 300)}`);
        return reject(new Error(stderr || err.message));
      }

      appendLog(`${meta} OK duration=${duration}s`);
      resolve({ stdout, duration });
    });
  });
}

module.exports = {
  runDevops
};
