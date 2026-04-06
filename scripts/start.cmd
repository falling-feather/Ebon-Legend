@echo off
setlocal
REM 小黑屋一键启动（Windows）
REM   scripts\start.cmd              → 安装依赖 + build + preview（约 http://localhost:4173）
REM   scripts\start.cmd dev          → 开发 HMR（约 http://localhost:5173）
REM   scripts\start.cmd host         → build + preview --host（局域网可访问）
REM   scripts\start.cmd devhost      → 开发服务器 + --host
REM   scripts\start.cmd preview skip → 跳过 npm install（第二参数 skip）
chcp 65001>nul

set "MODE="
set "SKIP="

if /i "%~1"=="help" goto :usage_help
if /i "%~1"=="/?" goto :usage_help

if "%~1"=="" (
  set "MODE=preview"
  goto :aftermode
)
if /i "%~1"=="dev" set "MODE=dev" & goto :aftermode
if /i "%~1"=="preview" set "MODE=preview" & goto :aftermode
if /i "%~1"=="host" set "MODE=host" & goto :aftermode
if /i "%~1"=="devhost" set "MODE=devhost" & goto :aftermode
if /i "%~1"=="skip" (
  echo ERROR: 第一参数必须是模式：dev ^| preview ^| host ^| devhost
  exit /b 1
)
echo ERROR: 未知模式 "%~1"
goto :usage_err

:usage_help
echo.
echo 用法: %~nx0 [dev ^| preview ^| host ^| devhost] [skip]
echo   默认（无参数）= preview：安装依赖 + 构建 + 本地预览
echo   dev / devhost = 开发服务器；host / devhost 会加 --host 供局域网访问
echo   skip = 跳过 npm install（需已有 node_modules）
echo.
exit /b 0

:aftermode
if /i "%~2"=="skip" set "SKIP=1"

if "%SKIP%"=="1" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" -Mode %MODE% -SkipInstall
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" -Mode %MODE%
)
set "EXITCODE=%ERRORLEVEL%"
endlocal & exit /b %EXITCODE%

:usage_err
echo.
echo 用法: %~nx0 [dev ^| preview ^| host ^| devhost] [skip]
echo   运行 scripts\start.cmd help  查看说明
echo.
exit /b 1
