<#
  One-click: install deps -> npm run deploy:serve (build + vite preview --host, port 4173).

  Usage:
    powershell -File .\scripts\deploy-and-serve.ps1
    powershell -File .\scripts\deploy-and-serve.ps1 -SkipInstall

  Chinese instructions: see README.md (scripts section).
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

# Same pattern as scripts/start.ps1: run npm via cmd.exe so exit code is reliable (stderr does not break PS).
function Invoke-Npm {
  param([Parameter(ValueFromRemainingArguments = $true)][string[]]$NpmArgs)
  $npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Source)
  if (-not $npm) {
    $npm = (Get-Command npm -ErrorAction Stop | Select-Object -First 1 -ExpandProperty Source)
  }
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

# npm must run from repo root (path may contain non-ASCII; cwd is set above).
Set-Location -LiteralPath $root

if (-not $SkipInstall) {
  Write-Step "npm ci / install"
  $code = 0
  if (Test-Path (Join-Path $root "package-lock.json")) {
    $code = Invoke-Npm ci
  } else {
    $code = Invoke-Npm install
  }
  if ($code -ne 0) {
    throw "Dependency install failed (exit $code)."
  }
}

Write-Step "Build + preview (npm run deploy:serve)"
Write-Host ""
Write-Host "  Browser: http://127.0.0.1:4173 or http://<this-ip>:4173"
Write-Host ""

exit (Invoke-Npm run deploy:serve)
