@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js n'est pas installe : https://nodejs.org & pause & exit /b)
if not exist node_modules\ws if not exist ..\node_modules\ws call npm ci --no-fund --no-audit
node server.js --open
pause
