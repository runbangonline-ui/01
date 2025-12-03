@echo off
chcp 65001 >nul
echo === 同步 GitHub 仓库到 VPS:/srv/repo ===

set VPS_USER=root
set VPS_HOST=31.220.60.129

:: 使用 rsync（来自 git bash 环境）
bash -lc "rsync -avz --delete /e/RBJT/B2Bweb/ %VPS_USER%@%VPS_HOST%:/srv/repo/"

echo === 完成 ===
pause
