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

Write-Step "Check environment"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js not found. Please install Node.js (LTS recommended)."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw "npm not found. Please install Node.js (npm is bundled)."
}

Write-Step "Install dependencies"
if (-not $SkipInstall) {
  if (Test-Path ".\\package-lock.json") {
    npm ci
  } else {
    npm install
  }
}

if ($Mode -eq "dev") {
  Write-Step "Start dev server (HMR)"
  npm run dev
  exit 0
}

Write-Step "Build"
npm run build

Write-Step "Start preview server"
npm run preview

