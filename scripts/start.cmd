@echo off
setlocal

REM One-click deploy + start (Windows)
chcp 65001>nul

set MODE=preview
if "%~1"=="dev" set MODE=dev

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" -Mode %MODE%
set "EXITCODE=%ERRORLEVEL%"

endlocal & exit /b %EXITCODE%

