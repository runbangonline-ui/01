@echo off
chcp 65001 >nul
title RBJT Global • DevOps 工具台
color 0b

set BASE_DIR=E:\RBJT\B2Bweb
set TOOL_DIR=%BASE_DIR%\tools

echo =============================================
echo        RBJT Global • DevOps 工具台
echo =============================================
echo.
echo 1. 更新代码 (git pull)
echo 2. 推送代码到 GitHub (git push)
echo 3. 同步 GitHub 仓库到 VPS (/srv/repo)
echo 4. 触发前端蓝绿部署 (GitHub Actions)
echo 5. 触发后端服务部署 (GitHub Actions)
echo 6. VPS 状态检查
echo 7. 打开 Git Bash
echo 8. 打开项目目录
echo 9. 退出
echo.

set /p opt=请选择操作： 

if "%opt%"=="1" call "%TOOL_DIR%\git-pull.cmd"
if "%opt%"=="2" call "%TOOL_DIR%\git-push.cmd"
if "%opt%"=="3" call "%TOOL_DIR%\sync-to-vps.cmd"
if "%opt%"=="4" call "%TOOL_DIR%\trigger-deploy-web.cmd"
if "%opt%"=="5" call "%TOOL_DIR%\trigger-deploy-services.cmd"
if "%opt%"=="6" call "%TOOL_DIR%\vps-health.cmd"
if "%opt%"=="7" start bash
if "%opt%"=="8" explorer "%BASE_DIR%"
if "%opt%"=="9" exit /b

pause
call "%BASE_DIR%\DevOps-Tool.cmd"
