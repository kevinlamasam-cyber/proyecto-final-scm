
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("staging", "production")]
    [string]$Environment,

    [Parameter(Mandatory = $true)]
    [string]$Version
)

$ErrorActionPreference = "Stop"

$port = if ($Environment -eq "staging") {
    8081
} else {
    8082
}

$baseUrl = "http://localhost:$port"

Write-Host "Running smoke tests"
Write-Host "Environment: $Environment"
Write-Host "Expected version: $Version"

$health = Invoke-RestMethod `
    -Uri "$baseUrl/health" `
    -TimeoutSec 15

if ($health.status -ne "UP") {
    throw "Health check failed"
}

if ($health.database -ne "UP") {
    throw "Database unavailable"
}

if ($health.environment -ne $Environment) {
    throw "Environment mismatch"
}

if ($health.version -ne $Version.TrimStart("v")) {
    throw "Version mismatch"
}

Write-Host "[PASS] Health check"
Write-Host "[PASS] Database connection"
Write-Host "[PASS] Environment"
Write-Host "[PASS] Application version"

$frontend = Invoke-WebRequest `
    -Uri $baseUrl `
    -UseBasicParsing `
    -TimeoutSec 15

if ($frontend.StatusCode -ne 200) {
    throw "Frontend unavailable"
}

Write-Host "[PASS] Frontend HTTP 200"

$tasks = Invoke-WebRequest `
    -Uri "$baseUrl/api/tasks" `
    -UseBasicParsing `
    -TimeoutSec 15

if ($tasks.StatusCode -ne 200) {
    throw "Tasks API unavailable"
}

if ($tasks.Content.Trim() -notmatch '^\[') {
    throw "Unexpected API response"
}

$null = ConvertFrom-Json -InputObject $tasks.Content

Write-Host "[PASS] Tasks API"
Write-Host "SMOKE TESTS PASSED" -ForegroundColor Green
