<#
  【服务器 / 本机】一键：安装依赖 -> 构建 dist -> Vite 预览（0.0.0.0，默认 4173）
  关闭窗口即停止服务。

  启动顺序：
  1) 安装 Node.js LTS（含 npm）
  2) 双击「一键部署并启动.cmd」或：powershell -File .\scripts\deploy-and-serve.ps1
  3) 浏览器打开 http://本机IP:4173 （服务器需放行 4173）

  已装依赖可加：-SkipInstall
#>
Param([switch]$SkipInstall)

$ErrorActionPreference = "Stop"

function Write-Step($msg) {
  Write-Host ""
  Write-Host "==> $msg"
}

Set-Location (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location ..
$root = (Get-Location).Path

Write-Step "Check Node / npm"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js not found. Install LTS from https://nodejs.org/"
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw "npm not found."
}

function Invoke-CmdLine([string]$line) {
  cmd.exe /c $line
  return [int]$LASTEXITCODE
}

if (-not $SkipInstall) {
  Write-Step "npm ci / install"
  $installLine = if (Test-Path (Join-Path $root "package-lock.json")) {
    'cd /d "' + $root + '" && npm ci'
  } else {
    'cd /d "' + $root + '" && npm install'
  }
  $code = Invoke-CmdLine $installLine
  if ($code -ne 0) {
    throw "Dependency install failed (exit $code)."
  }
}

Write-Step "Build + preview (npm run deploy:serve, port 4173, all interfaces)"
Write-Host ""
Write-Host "  Open in browser: http://<this-machine-ip>:4173"
Write-Host ""

$deployLine = 'cd /d "' + $root + '" && npm run deploy:serve'
$exit = Invoke-CmdLine $deployLine
exit $exit
