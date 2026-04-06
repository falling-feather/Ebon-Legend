@echo off
REM One-click: npm ci + build + vite preview --host (port 4173). No UTF-8 in REM (fixes cmd.exe mojibake).
chcp 65001>nul
setlocal
cd /d "%~dp0.."

if /i "%~1"=="skip" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-and-serve.ps1" -SkipInstall
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-and-serve.ps1"
)
set "EXITCODE=%ERRORLEVEL%"
endlocal & exit /b %EXITCODE%
