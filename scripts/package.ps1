param(
  [string]$OutDir = "dist"
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$manifestPath = Join-Path $root "manifest.json"
if (-not (Test-Path $manifestPath)) { throw "manifest.json not found at $manifestPath" }

$manifest = Get-Content -Raw $manifestPath | ConvertFrom-Json
$version = [string]$manifest.version
if (-not $version) { throw "manifest.version is missing" }

$name = ([string]$manifest.name) -replace '[^A-Za-z0-9._-]', ''
if (-not $name) { $name = "extension" }

$distDir = Join-Path $root $OutDir
$stageDir = Join-Path $distDir "_package_stage"
$zipName = "$name-v$version.zip"
$zipPath = Join-Path $distDir $zipName

# Files/folders to ship (relative to repo root)
$includeFiles = @(
  "manifest.json",
  "README.md",
  "PRIVACY.md",
  "LICENSE"
)
$includeDirs = @(
  "icons",
  "src"
)

# Clean staging dir
if (Test-Path $stageDir) { Remove-Item -Recurse -Force $stageDir }
New-Item -ItemType Directory -Force -Path $stageDir | Out-Null
New-Item -ItemType Directory -Force -Path $distDir | Out-Null

# Copy files
foreach ($f in $includeFiles) {
  $src = Join-Path $root $f
  if (-not (Test-Path $src)) { throw "Required file missing: $f" }
  Copy-Item -Force $src (Join-Path $stageDir $f)
}
foreach ($d in $includeDirs) {
  $src = Join-Path $root $d
  if (-not (Test-Path $src)) { throw "Required directory missing: $d" }
  Copy-Item -Recurse -Force $src (Join-Path $stageDir $d)
}

# Validate manifest-referenced files exist in stage
$stagedManifest = Get-Content -Raw (Join-Path $stageDir "manifest.json") | ConvertFrom-Json
$required = @()
foreach ($p in $stagedManifest.icons.PSObject.Properties.Value) { $required += $p }
if ($stagedManifest.action.default_popup) { $required += $stagedManifest.action.default_popup }
foreach ($p in $stagedManifest.action.default_icon.PSObject.Properties.Value) { $required += $p }
if ($stagedManifest.options_page) { $required += $stagedManifest.options_page }
foreach ($cs in $stagedManifest.content_scripts) {
  foreach ($js in $cs.js) { $required += $js }
}
$missing = @()
foreach ($rel in $required | Select-Object -Unique) {
  $p = Join-Path $stageDir ($rel -replace '/', '\')
  if (-not (Test-Path $p)) { $missing += $rel }
}
if ($missing.Count -gt 0) {
  throw "Manifest references missing staged files: $($missing -join ', ')"
}

# Ensure no accidental dev files are staged
$stagedFiles = Get-ChildItem -Recurse -File $stageDir | ForEach-Object { $_.FullName.Substring($stageDir.Length + 1).Replace('\','/') }
$forbiddenPatterns = @('^old/', '^dist/', '^\.git/', '^assets/', '^scripts/', '\.zip$', '\.DS_Store$', 'Thumbs\.db$')
$bad = @()
foreach ($sf in $stagedFiles) {
  foreach ($pat in $forbiddenPatterns) {
    if ($sf -match $pat) { $bad += $sf; break }
  }
}
if ($bad.Count -gt 0) {
  throw "Forbidden files found in package stage: $($bad -join ', ')"
}

# Create zip
if (Test-Path $zipPath) { Remove-Item -Force $zipPath }
Compress-Archive -Path (Join-Path $stageDir '*') -DestinationPath $zipPath -Force

# Report
$zip = Get-Item $zipPath
Write-Host "Package created: $($zip.FullName)"
Write-Host "Version: $version"
Write-Host "Size: $($zip.Length) bytes"
Write-Host ""
Write-Host "Contents:"
Get-ChildItem -Recurse -File $stageDir | ForEach-Object {
  $rel = $_.FullName.Substring($stageDir.Length + 1).Replace('\','/')
  "{0,8}  {1}" -f $_.Length, $rel
} | Sort-Object | ForEach-Object { Write-Host $_ }

# Cleanup stage
Remove-Item -Recurse -Force $stageDir

Write-Host ""
Write-Host "OK: package contains only intended runtime/docs files."
