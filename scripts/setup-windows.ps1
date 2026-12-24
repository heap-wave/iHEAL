<#
.SYNOPSIS
    Sets up a Windows 11 development environment for iHEAL.

.DESCRIPTION
    Checks Git and Node.js (24 LTS recommended; 22.13+ minimum for node:sqlite),
    configures Git line endings, creates local env files from the examples, and
    installs npm dependencies. Safe to re-run: existing .env files are preserved.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1

.EXAMPLE
    .\scripts\setup-windows.ps1 -InstallTools -WithPlaywright -WithCloudflare

.EXAMPLE
    .\scripts\setup-windows.ps1 -Directory C:\dev\iHEAL -InstallTools -StartDev
#>
[CmdletBinding()]
param(
    [string]$RepoUrl = 'https://github.com/heap-wave/iHEAL.git',
    [string]$Directory = '',
    [switch]$InstallTools,
    [switch]$WithPlaywright,
    [switch]$WithCloudflare,
    [switch]$SkipNpmCi,
    [switch]$StartDev
)

$ErrorActionPreference = 'Stop'

function Write-Step {
    param([string]$Message)
    Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Write-Ok {
    param([string]$Message)
    Write-Host "    OK: $Message" -ForegroundColor Green
}

function Write-WarnMsg {
    param([string]$Message)
    Write-Host "    WARN: $Message" -ForegroundColor Yellow
}

function Test-Exe {
    param([string]$Name)
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Invoke-Native {
    param([string]$Exe, [string[]]$Arguments)
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "Command failed (exit $LASTEXITCODE): $Exe $($Arguments -join ' ')"
    }
}

function Install-WithWinget {
    param([string]$Id, [string]$DisplayName)
    if (-not (Test-Exe 'winget')) {
        throw "$DisplayName is missing and winget is not available. Install it manually, or re-run without -InstallTools."
    }
    Write-Step "Installing $DisplayName via winget..."
    Invoke-Native 'winget' @('install', '--id', $Id, '-e', '--accept-source-agreements', '--accept-package-agreements')
    # Make freshly installed tools visible in this PowerShell session
    $candidates = @(
        "$env:ProgramFiles\nodejs",
        "$env:ProgramFiles\Git\cmd",
        "$env:LOCALAPPDATA\Programs\Git\cmd"
    )
    foreach ($p in $candidates) {
        if ((Test-Path $p) -and ($env:Path -notlike "*$p*")) {
            $env:Path = "$env:Path;$p"
        }
    }
}

function Resolve-RepoRoot {
    $cwd = (Get-Location).Path
    $pkg = Join-Path $cwd 'package.json'
    if ((Test-Path $pkg) -and ((Get-Content $pkg -Raw) -match '"name"\s*:\s*"iheal"')) {
        return $cwd
    }
    $target = if ($Directory) { $Directory } else { Join-Path $cwd 'iHEAL' }
    if (-not (Test-Path $target)) {
        Write-Step "Cloning $RepoUrl into $target"
        Invoke-Native 'git' @('clone', $RepoUrl, $target)
    }
    $resolved = (Resolve-Path $target).Path
    Set-Location $resolved
    return $resolved
}

if ([System.Environment]::OSVersion.Platform -ne [System.PlatformID]::Win32NT) {
    throw 'This script is for Windows 11. On Linux/macOS, follow docs/windows-11-dev-setup.md manually.'
}

Write-Host 'iHEAL - Windows 11 development setup' -ForegroundColor Magenta

# 1. Git
Write-Step 'Checking Git'
if (-not (Test-Exe 'git')) {
    if ($InstallTools) {
        Install-WithWinget 'Git.Git' 'Git for Windows'
    } else {
        throw 'Git for Windows is required (https://git-scm.com/download/win). Install it or re-run with -InstallTools.'
    }
}
Write-Ok ("git " + (& git --version))

# 2. Node.js (node:sqlite requires 22.13+; 24 LTS recommended)
Write-Step 'Checking Node.js'
$nodeOk = $false
if (Test-Exe 'node') {
    $rawVersion = (& node --version).Trim().TrimStart('v')
    $parts = $rawVersion.Split('.')
    $major = [int]$parts[0]
    $minor = [int]$parts[1]
    $nodeOk = ($major -gt 22) -or ($major -eq 22 -and $minor -ge 13)
    if ($nodeOk) {
        Write-Ok ("node v$rawVersion")
        if ($major -eq 22) {
            Write-WarnMsg 'Node 22 works but prints a node:sqlite experimental warning; Node 24 LTS is recommended.'
        }
    } else {
        Write-WarnMsg "Node v$rawVersion is too old for node:sqlite (needs 22.13+). Local persistence will be disabled."
    }
}
if (-not $nodeOk) {
    if ($InstallTools) {
        Install-WithWinget 'OpenJS.NodeJS.LTS' 'Node.js LTS'
        $rawVersion = (& node --version).Trim().TrimStart('v')
        Write-Ok ("node v$rawVersion")
    } else {
        throw 'Install Node.js 24 LTS from https://nodejs.org/ and re-run, or re-run with -InstallTools.'
    }
}

# 3. Repo directory
Write-Step 'Locating the iHEAL repository'
$root = Resolve-RepoRoot
Set-Location $root
Write-Ok $root

# 4. Git configuration
Write-Step 'Configuring Git'
Invoke-Native 'git' @('config', '--global', 'core.autocrlf', 'input')
Write-Ok 'core.autocrlf=input (LF line endings)'
$longPaths = & git config --system core.longpaths 2>$null
if ($longPaths -ne 'true') {
    Write-WarnMsg 'If install/build hits long-path errors, enable Win32 long paths and run: git config --system core.longpaths true'
}

# 5. Environment files
Write-Step 'Creating local environment files'
$envPairs = @(
    @('.env.example', '.env'),
    @('.dev.vars.example', '.dev.vars')
)
foreach ($pair in $envPairs) {
    if ($pair[0] -eq '.dev.vars.example' -and -not $WithCloudflare) { continue }
    if (Test-Path $pair[1]) {
        Write-Ok "$($pair[1]) already exists (left untouched)"
    } elseif (Test-Path $pair[0]) {
        Copy-Item -Path $pair[0] -Destination $pair[1]
        Write-Ok "Created $($pair[1]) from $($pair[0])"
    }
}

# 6. Dependencies
if (-not $SkipNpmCi) {
    Write-Step 'Installing npm dependencies (npm ci)'
    Invoke-Native 'npm' @('ci')
    Write-Ok 'Dependencies installed'
}

# 7. Optional Playwright browsers
if ($WithPlaywright) {
    Write-Step 'Installing Playwright browsers'
    Invoke-Native 'npx' @('playwright', 'install')
    Write-Ok 'Playwright browsers installed (no --with-deps on Windows)'
}

Write-Host "`nSetup complete." -ForegroundColor Green
Write-Host "  Start dev server:   npm run dev"
Write-Host "  Open:               http://localhost:3200"
Write-Host "  Typecheck:          npm run typecheck"
Write-Host "  Build:              npm run build"
Write-Host "  Public demo login:  fatmata / Fatmata@2026 (security answer: mercy)"
Write-Host "  Admin demo login:   admin / Admin@2026 (security answer: kabala)"
Write-Host "  Local SQLite DB:    data\iheal.db (created on first request; delete to reseed)"

if ($StartDev) {
    Write-Step 'Starting the dev server'
    Invoke-Native 'npm' @('run', 'dev')
}
