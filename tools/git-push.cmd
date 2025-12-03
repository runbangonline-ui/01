@echo off
chcp 65001 >nul
cd /d E:\RBJT\B2Bweb

echo === 输入提交注释 ===
set /p msg=Commit message： 

git add .
git commit -m "%msg%"
git push

pause
