@echo off
chcp 65001 >nul
title RBJT Global • DevOps 一键初始化工具
color 0a

echo =====================================================
echo          RBJT Global • DevOps 初始化工具
echo =====================================================
echo.

set BASE_DIR=E:\RBJT\B2Bweb

echo [1] 检查目录是否存在...
if not exist "%BASE_DIR%" (
    echo → 创建目录：%BASE_DIR%
    mkdir "%BASE_DIR%"
)
echo → 当前目录 OK
echo.

cd /d "%BASE_DIR%"

echo [2] 检查 Git 是否可用...
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git 未安装，请先安装 Git for Windows
    pause
    exit /b
)
echo ✔ Git 可用
echo.

echo [3] 检查是否已存在仓库...
if exist "%BASE_DIR%\.git" (
    echo ✔ 仓库已存在，无需克隆。
    goto DONE_CLONE
)

echo → 开始克隆仓库 runbangonline-ui/B2Bweb ...
git clone https://github.com/runbangonline-ui/B2Bweb.git "%BASE_DIR%" 2>clone_err.log

if %errorlevel% neq 0 (
    echo ❌ 克隆失败：目录不为空或没有权限
    echo → 自动跳过克隆步骤
    type clone_err.log
    echo.
) else (
    echo ✔ 仓库克隆成功！
)

:DONE_CLONE
echo.

echo [4] 检查 GitHub Token...
if "%GITHUB_TOKEN%"=="" (
    echo ⚠ 未检测到 GitHub Token 环境变量
    echo → 可自行在 Windows 环境变量中配置：GITHUB_TOKEN=你的token
) else (
    echo ✔ GITHUB_TOKEN 已检测到
)
echo.

echo [5] 创建 DevOps 主工具...
(
echo @echo off
echo chcp 65001 >nul
echo title RBJT Global DevOps 工具台
echo color 0b
echo echo =============================================
echo echo           RBJT Global DevOps 工具台
echo echo =============================================
echo echo 1. 更新代码
echo echo 2. 推送代码
echo echo 3. 打开 Git Bash
echo echo 4. 打开项目目录
echo set /p opt=请选择操作： 
echo if %%opt%%==1 git pull ^&^& pause
echo if %%opt%%==2 git add . ^&^& git commit -m "update" ^&^& git push ^&^& pause
echo if %%opt%%==3 start bash
echo if %%opt%%==4 explorer "%BASE_DIR%"
echo pause
)> "%BASE_DIR%\DevOps-Tool.cmd"

echo ✔ 已生成 DevOps-Tool.cmd
echo.

echo =====================================================
echo        DevOps 初始化已完成，可开始使用！
echo =====================================================
echo.
pause
exit /b
