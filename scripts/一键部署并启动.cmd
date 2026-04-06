@echo off
chcp 65001>nul
REM ============================================================
REM  一键部署并启动（零手动敲命令）
REM
REM  顺序：① 安装 Node.js LTS  ② 双击本文件  ③ 浏览器打开 http://IP:4173
REM  服务器请放行防火墙/安全组 TCP 4173；关闭本窗口即停止服务。
REM  已装过依赖可传 skip：一键部署并启动.cmd skip
REM ============================================================
setlocal
cd /d "%~dp0.."

if /i "%~1"=="skip" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-and-serve.ps1" -SkipInstall
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-and-serve.ps1"
)
set "EXITCODE=%ERRORLEVEL%"
endlocal & exit /b %EXITCODE%
