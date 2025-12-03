@echo off
chcp 65001 >nul

set TOKEN=你的GitHubToken
set REPO=runbangonline-ui/B2Bweb

curl -L ^
 -X POST ^
 -H "Accept: application/vnd.github+json" ^
 -H "Authorization: Bearer %TOKEN%" ^
 https://api.github.com/repos/%REPO%/actions/workflows/deploy_services.yml/dispatches ^
 -d "{\"ref\":\"main\"}"

echo === 已触发微服务部署 ===
pause
