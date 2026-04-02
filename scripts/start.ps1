Param(
  [ValidateSet("dev","preview")]
  [string]$Mode = "preview",

  [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"

function Write-Step($msg) {
  Write-Host ""
  Write-Host "==> $msg"
}

Set-Location (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location ..

Write-Step "环境检查"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "未找到 Node.js，请先安装 Node.js (建议 LTS)。"
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw "未找到 npm，请先安装 Node.js (会自带 npm)。"
}

Write-Step "安装依赖"
if (-not $SkipInstall) {
  if (Test-Path ".\\package-lock.json") {
    npm ci
  } else {
    npm install
  }
}

if ($Mode -eq "dev") {
  Write-Step "启动开发服务器 (HMR)"
  npm run dev
  exit 0
}

Write-Step "构建产物"
npm run build

Write-Step "启动预览服务器"
npm run preview

