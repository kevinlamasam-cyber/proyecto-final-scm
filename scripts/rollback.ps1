
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("staging", "production")]
    [string]$Environment
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$previous = "deploy/history/$Environment-previous.json"

if (!(Test-Path $previous)) {
    throw "No previous release available for rollback"
}

$release = Get-Content $previous -Raw |
    ConvertFrom-Json

Write-Host "ROLLBACK REQUESTED" -ForegroundColor Yellow
Write-Host "Environment: $Environment"
Write-Host "Target release: $($release.version)"

$confirmation = Read-Host "Confirm rollback (YES)"

if ($confirmation -cne "YES") {
    throw "Rollback cancelled"
}

$target = "deploy/history/$Environment-rollback-target.json"

Copy-Item $previous $target -Force

& "$PSScriptRoot/deploy.ps1" `
    -Environment $Environment `
    -Manifest $target `
    -Operation rollback

Write-Host "ROLLBACK SUCCESSFUL" -ForegroundColor Green

