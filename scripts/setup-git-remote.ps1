<#
.SYNOPSIS
  为当前仓库添加或更新 origin，并可首次推送 main。

.DESCRIPTION
  若从未配置远程仓库，在本机执行一次并传入你的仓库 URL。
  若 remote 已存在，会执行 set-url 更新地址。

.EXAMPLE
  .\scripts\setup-git-remote.ps1 -RemoteUrl https://github.com/you/blackbox.git
  .\scripts\setup-git-remote.ps1 -RemoteUrl git@github.com:you/blackbox.git -Push
#>
Param(
  [Parameter(Mandatory = $true)]
  [string]$RemoteUrl,

  [string]$Name = "origin",

  [string]$Branch = "main",

  [switch]$Push
)

$ErrorActionPreference = "Stop"

function Test-GitRemoteName($n) {
  $list = git remote 2>$null
  if ($LASTEXITCODE -ne 0) { return $false }
  $names = $list -split "`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ }
  return $names -contains $n
}

if (Test-GitRemoteName $Name) {
  Write-Host "Remote '$Name' already exists. Updating URL..."
  git remote set-url $Name $RemoteUrl
} else {
  Write-Host "Adding remote '$Name' -> $RemoteUrl"
  git remote add $Name $RemoteUrl
}

Write-Host ""
git remote -v

if ($Push) {
  Write-Host ""
  Write-Host "Pushing $Branch to $Name ..."
  git push -u $Name $Branch
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
} else {
  Write-Host ""
  Write-Host "Next: git push -u $Name $Branch"
  Write-Host "Or: .\scripts\setup-git-remote.ps1 -RemoteUrl <url> -Push"
}
