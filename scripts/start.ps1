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
  $installed = $false
  try {
    if (Test-Path ".\\package-lock.json") {
      npm ci
    } else {
      npm install
    }
    $installed = $true
  } catch {
    Write-Step "Install failed - retry"
    Write-Host "npm install failed (possible file lock/antivirus). Retrying with cache clean..."
    try { npm cache clean --force } catch {}
    if (Test-Path ".\\node_modules") {
      try { Remove-Item -Recurse -Force ".\\node_modules" } catch {}
    }
    if (Test-Path ".\\package-lock.json") {
      npm install
    } else {
      npm install
    }
    $installed = $true
  }

  if (-not $installed) {
    throw "Dependency installation failed."
  }
}

if ($Mode -eq "dev") {
  Write-Step "Start dev server (HMR)"
  npm run dev
  exit 0
}

Write-Step "Verify toolchain"
if (-not (Test-Path ".\\node_modules\\.bin\\tsc.cmd") -and -not (Test-Path ".\\node_modules\\.bin\\tsc")) {
  throw "TypeScript compiler not found in node_modules. Please run npm install again."
}
if (-not (Test-Path ".\\node_modules\\.bin\\vite.cmd") -and -not (Test-Path ".\\node_modules\\.bin\\vite")) {
  throw "Vite not found in node_modules. Please run npm install again."
}

Write-Step "Build"
npm run build

Write-Step "Start preview server"
npm run preview

