@echo off
chcp 65001 >nul

set VPS_USER=root
set VPS_HOST=31.220.60.129

bash -lc "ssh %VPS_USER%@%VPS_HOST% 'docker ps --format \"table {{.Names}}\t{{.Status}}\"'"

pause
