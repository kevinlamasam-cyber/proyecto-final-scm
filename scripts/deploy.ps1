
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("staging", "production")]
    [string]$Environment,

    [Parameter(Mandatory = $true)]
    [string]$Manifest,

    [ValidateSet("deploy", "rollback")]
    [string]$Operation = "deploy"
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$started = Get-Date
$result = "failed"
$version = "unknown"
$commit = "unknown"
$changed = $false

$history = Join-Path $root "deploy/history"
New-Item -ItemType Directory -Force -Path $history | Out-Null

$envFile = "deploy/.env.$Environment"
$project = "scm-$Environment"
$composeFile = "deploy/compose.yml"

function Invoke-Compose {
    param([string[]]$Arguments)

    & docker compose `
        -p $project `
        --env-file $envFile `
        -f $composeFile `
        @Arguments

    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose command failed"
    }
}

try {
    if (!(Test-Path $Manifest)) {
        throw "Manifest not found"
    }

    if (!(Test-Path $envFile)) {
        throw "Environment configuration not found"
    }

    $release = Get-Content $Manifest -Raw |
        ConvertFrom-Json

    $version = $release.version
    $commit = $release.commit

    if ($version -notmatch '^v\d+\.\d+\.\d+$') {
        throw "Invalid release version"
    }

    if ($commit -notmatch '^[a-f0-9]{40}$') {
        throw "Invalid commit SHA"
    }

    $tagCommit = & git rev-list -n 1 $version

    if ($LASTEXITCODE -ne 0 -or $tagCommit -ne $commit) {
        throw "Release commit mismatch"
    }

    if ($release.backend -notmatch '^ghcr\.io/kevinlamasam-cyber/scm-api@sha256:[a-f0-9]{64}$') {
        throw "Invalid backend digest"
    }

    if ($release.frontend -notmatch '^ghcr\.io/kevinlamasam-cyber/scm-frontend@sha256:[a-f0-9]{64}$') {
        throw "Invalid frontend digest"
    }

    foreach ($key in @(
        "APP_ENV", "APP_VERSION", "API_IMAGE",
        "FRONTEND_IMAGE", "DATABASE_URL",
        "POSTGRES_DB", "POSTGRES_USER",
        "POSTGRES_PASSWORD", "FRONTEND_PORT"
    )) {
        if (Test-Path "Env:$key") {
            throw "Conflicting shell variable: $key"
        }
    }

    if ($Environment -eq "production" -and $Operation -eq "deploy") {

        $stageStatePath = Join-Path $history "staging-current.json"

        if (!(Test-Path $stageStatePath)) {
            throw "Release has not been validated in staging"
        }

        $stageState = Get-Content $stageStatePath -Raw |
            ConvertFrom-Json

        if (
            $stageState.version -ne $version -or
            $stageState.commit -ne $commit -or
            $stageState.backend -ne $release.backend -or
            $stageState.frontend -ne $release.frontend
        ) {
            throw "Staging artifact mismatch"
        }

        foreach ($service in @("api", "frontend")) {
            $actual = & docker inspect `
                "scm-staging-$service-1" `
                --format '{{.Config.Image}}'

            $expected = if ($service -eq "api") {
                $release.backend
            } else {
                $release.frontend
            }

            if ($LASTEXITCODE -ne 0 -or $actual -ne $expected) {
                throw "Running staging artifact mismatch"
            }
        }

        & "$PSScriptRoot/smoke-test.ps1" `
            -Environment staging `
            -Version $version
    }

    $currentPath = Join-Path $history "$Environment-current.json"
    $previousPath = Join-Path $history "$Environment-previous.json"

    if (Test-Path $currentPath) {
        $current = Get-Content $currentPath -Raw |
            ConvertFrom-Json

        if (
            $current.version -ne $version -or
            $current.backend -ne $release.backend -or
            $current.frontend -ne $release.frontend
        ) {
            Copy-Item $currentPath $previousPath -Force
        }
    }

    $lines = Get-Content $envFile

    foreach ($key in @("APP_VERSION", "API_IMAGE", "FRONTEND_IMAGE")) {
        if (@($lines | Where-Object { $_ -match "^$key=" }).Count -ne 1) {
            throw "Missing or duplicate configuration key: $key"
        }
    }

    Copy-Item $envFile "$envFile.bak" -Force

    $lines = $lines | ForEach-Object {
        if ($_ -match '^APP_VERSION=') {
            "APP_VERSION=$($version.TrimStart('v'))"
        }
        elseif ($_ -match '^API_IMAGE=') {
            "API_IMAGE=$($release.backend)"
        }
        elseif ($_ -match '^FRONTEND_IMAGE=') {
            "FRONTEND_IMAGE=$($release.frontend)"
        }
        else {
            $_
        }
    }

    $lines | Set-Content -Encoding ascii $envFile
    $changed = $true

    Invoke-Compose -Arguments @("config", "--quiet")
    Invoke-Compose -Arguments @("pull", "api", "migrate", "frontend")
    Invoke-Compose -Arguments @("up", "-d", "--no-build")

    $healthy = $false

    for ($attempt = 1; $attempt -le 20; $attempt++) {
        try {
            & "$PSScriptRoot/smoke-test.ps1" `
                -Environment $Environment `
                -Version $version

            $healthy = $true
            break
        }
        catch {
            Write-Host "Waiting for application: $attempt/20"
            Start-Sleep -Seconds 5
        }
    }

    if (!$healthy) {
        throw "Deployment validation failed"
    }

    foreach ($service in @("api", "frontend")) {
        $actual = & docker inspect `
            "$project-$service-1" `
            --format '{{.Config.Image}}'

        $expected = if ($service -eq "api") {
            $release.backend
        } else {
            $release.frontend
        }

        if ($LASTEXITCODE -ne 0 -or $actual -ne $expected) {
            throw "Deployed artifact mismatch"
        }
    }

    $release | ConvertTo-Json |
        Set-Content -Encoding ascii $currentPath

    $result = "success"

    Write-Host "DEPLOYMENT SUCCESSFUL" -ForegroundColor Green
}
catch {
    if ($changed) {
        Write-Warning "Deployment may have changed the running environment."
        Write-Warning "Use the rollback procedure if recovery is required."
    }

    throw
}
finally {
    $finished = Get-Date

    $record = [ordered]@{
        operation = $Operation
        environment = $Environment
        version = $version
        commit = $commit
        startedAt = $started.ToUniversalTime().ToString("o")
        finishedAt = $finished.ToUniversalTime().ToString("o")
        durationSeconds = [math]::Round(
            ($finished - $started).TotalSeconds, 2
        )
        result = $result
    }

    $record | ConvertTo-Json -Compress |
        Add-Content -Encoding ascii "$history/deployments.jsonl"
}

