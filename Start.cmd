@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Installer Node.js fra https://nodejs.org, og aabn denne fil igen.
  pause
  exit /b 1
)
echo Aabn http://localhost:4174 i din browser.
node server.mjs
pause
