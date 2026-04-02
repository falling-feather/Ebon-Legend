@echo off
setlocal

REM One-click deploy + start (Windows)

set MODE=preview
if "%~1"=="dev" set MODE=dev

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" -Mode %MODE%

endlocal

