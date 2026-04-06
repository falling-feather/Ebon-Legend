<#
.SYNOPSIS
  一键安装依赖并启动小黑屋（Windows）。

.DESCRIPTION
  - preview（默认）：npm ci/install → build → vite preview（约 http://localhost:4173）
  - dev：仅启动开发服务器（HMR，约 http://localhost:5173）
  - host：与 preview 相同，但监听 0.0.0.0，便于局域网其它设备访问
  - devhost：开发服务器 + 监听局域网

  也可直接调用：.\scripts\start.ps1 -Mode dev -SkipInstall

.PARAMETER Mode
  dev | preview | host | devhost

.PARAMETER SkipInstall
  跳过依赖安装（已装好 node_modules 时加快启动）

.EXAMPLE
  .\scripts\start.cmd
  .\scripts\start.cmd dev
  .\scripts\start.cmd host
  .\scripts\start.cmd dev skip
#>
Param(
  [ValidateSet("dev", "preview", "host", "devhost")]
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

function Invoke-Npm {
  param([Parameter(ValueFromRemainingArguments = $true)][string[]]$NpmArgs)
  # Prefer npm.cmd so we never invoke npm.ps1 (avoids bad argv / "Unknown command: pm").
  $npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source)
  if (-not $npm) {
    $npm = (Get-Command npm -ErrorAction Stop | Select-Object -First 1 -ExpandProperty Source)
  }
  # Do NOT use PowerShell "& npm ... 2>&1" with $ErrorActionPreference=Stop: npm writes errors to stderr and
  # PS turns that into a terminating NativeCommandError before $LASTEXITCODE is read (e.g. EPERM).
  # Run via cmd.exe so stderr stays ordinary console output and we always get a numeric exit code.
  $npmQ = '"' + $npm.Replace('"', '""') + '"'
  $argParts = foreach ($a in $NpmArgs) {
    if ($null -eq $a) { continue }
    $s = [string]$a
    if ($s -match '\s') {
      '"' + ($s -replace '"', '\"') + '"'
    } else {
      $s
    }
  }
  $cmdLine = ($npmQ + " " + ($argParts -join " ")).Trim()
  $prevEa = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $out = cmd.exe /c $cmdLine 2>&1
    foreach ($line in $out) {
      if ($line -is [System.Management.Automation.ErrorRecord]) {
        Write-Host $line.ToString()
      } else {
        Write-Host $line
      }
    }
    $exit = $LASTEXITCODE
    if ($null -eq $exit) { $exit = 0 }
    return [int]$exit
  } finally {
    $ErrorActionPreference = $prevEa
  }
}

Write-Step "Install dependencies"
if (-not $SkipInstall) {
  $code = 0
  if (Test-Path ".\\package-lock.json") {
    $code = Invoke-Npm ci
  } else {
    $code = Invoke-Npm install
  }
  if ($code -ne 0) {
    Write-Step "Install failed - retry"
    Write-Host "npm failed (exit $code). EPERM often means a file lock or antivirus. Retrying after cache clean and removing node_modules..."
    $null = Invoke-Npm cache clean --force
    if (Test-Path ".\\node_modules") {
      Remove-Item -Recurse -Force ".\\node_modules" -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 2
    $code = Invoke-Npm install
  }
  if ($code -ne 0) {
    Write-Step "Install failed - second retry"
    Write-Host "Retrying npm install once more after a short wait (helps with transient EPERM)..."
    Start-Sleep -Seconds 3
    $code = Invoke-Npm install
  }
  if ($code -ne 0) {
    throw "Dependency installation failed (exit $code). Close editors/terminals using this folder, exclude the project from antivirus, or delete node_modules and retry."
  }
}

$isDev = ($Mode -eq "dev" -or $Mode -eq "devhost")
$useHost = ($Mode -eq "host" -or $Mode -eq "devhost")

if ($isDev) {
  if ($useHost) {
    Write-Step "Start dev server (HMR, --host for LAN)"
    exit (Invoke-Npm run dev:host)
  }
  Write-Step "Start dev server (HMR)"
  exit (Invoke-Npm run dev)
}

Write-Step "Verify toolchain"
if (-not (Test-Path ".\\node_modules\\.bin\\tsc.cmd") -and -not (Test-Path ".\\node_modules\\.bin\\tsc")) {
  throw "TypeScript compiler not found in node_modules. Please run npm install again."
}
if (-not (Test-Path ".\\node_modules\\.bin\\vite.cmd") -and -not (Test-Path ".\\node_modules\\.bin\\vite")) {
  throw "Vite not found in node_modules. Please run npm install again."
}

Write-Step "Build"
$code = Invoke-Npm run build
if ($code -ne 0) { exit $code }

if ($useHost) {
  Write-Step "Start preview server (vite preview --host, LAN)"
  exit (Invoke-Npm run preview:host)
}

Write-Step "Start preview server"
exit (Invoke-Npm run preview)
