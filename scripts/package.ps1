$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SrcDir   = Join-Path $RepoRoot "src"
$DistDir  = Join-Path $RepoRoot "dist"

Write-Host "==> Validating manifest and source files..." -ForegroundColor Cyan

$ManifestPath = Join-Path $SrcDir "manifest.json"
if (-not (Test-Path $ManifestPath)) {
  throw "manifest.json not found at $ManifestPath"
}

$ManifestRaw = Get-Content -Path $ManifestPath -Raw -Encoding UTF8
$Manifest    = $ManifestRaw | ConvertFrom-Json

# Collect required relative paths from manifest
$RequiredFiles = New-Object System.Collections.Generic.List[string]
$RequiredFiles.Add($Manifest.action.default_popup)

foreach ($prop in $Manifest.icons.PSObject.Properties) {
  $RequiredFiles.Add($prop.Value)
}
foreach ($cs in $Manifest.content_scripts) {
  if ($cs.js)  { foreach ($j in $cs.js)  { $RequiredFiles.Add($j) } }
  if ($cs.css) { foreach ($c in $cs.css) { $RequiredFiles.Add($c) } }
}

foreach ($rel in ($RequiredFiles | Select-Object -Unique)) {
  $full = Join-Path $SrcDir ($rel -replace "/", "\")
  if (-not (Test-Path $full)) {
    throw "Missing file referenced in manifest.json: $rel ($full)"
  }
}

Write-Host "    All $($RequiredFiles.Count) referenced files verified!" -ForegroundColor Green

# Clean and recreate dist directories
if (Test-Path $DistDir) {
  Remove-Item -Path $DistDir -Recurse -Force
}

$ChromiumDir = Join-Path $DistDir "chromium"
$FirefoxDir  = Join-Path $DistDir "firefox"
New-Item -ItemType Directory -Force -Path $ChromiumDir, $FirefoxDir | Out-Null

# Copy source files to both targets
Copy-Item -Path (Join-Path $SrcDir "*") -Destination $ChromiumDir -Recurse -Force
Copy-Item -Path (Join-Path $SrcDir "*") -Destination $FirefoxDir -Recurse -Force

# Remove browser_specific_settings from Chromium manifest so Chrome shows zero warnings
$ChromiumManifest = $ManifestRaw | ConvertFrom-Json
if ($ChromiumManifest.PSObject.Properties["browser_specific_settings"]) {
  $ChromiumManifest.PSObject.Properties.Remove("browser_specific_settings")
}
$ChromiumJson = $ChromiumManifest | ConvertTo-Json -Depth 10
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText((Join-Path $ChromiumDir "manifest.json"), $ChromiumJson, $Utf8NoBom)

# Build ZIP archives using POSIX forward-slash paths (required by AMO & Edge/Chrome validators)
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

function New-PosixZip {
  param(
    [string]$SourceDir,
    [string]$ZipPath
  )
  if (Test-Path $ZipPath) {
    Remove-Item -Path $ZipPath -Force
  }
  $resolvedRoot = (Resolve-Path $SourceDir).Path.TrimEnd('\', '/')
  $archive = [System.IO.Compression.ZipFile]::Open($ZipPath, [System.IO.Compression.ZipArchiveMode]::Create)
  try {
    $files = Get-ChildItem -Path $resolvedRoot -Recurse -File
    foreach ($file in $files) {
      $relPath = $file.FullName.Substring($resolvedRoot.Length + 1).Replace('\', '/')
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $archive,
        $file.FullName,
        $relPath,
        [System.IO.Compression.CompressionLevel]::Optimal
      ) | Out-Null
    }
  } finally {
    $archive.Dispose()
  }
}

$ChromiumZip = Join-Path $DistDir "va-ufop-ext-chromium.zip"
$FirefoxZip  = Join-Path $DistDir "va-ufop-ext-firefox.zip"

New-PosixZip -SourceDir $ChromiumDir -ZipPath $ChromiumZip
New-PosixZip -SourceDir $FirefoxDir  -ZipPath $FirefoxZip

Write-Host "==> Build complete!" -ForegroundColor Green
Write-Host "    Chromium folder : $ChromiumDir"
Write-Host "    Chromium zip    : $ChromiumZip"
Write-Host "    Firefox folder  : $FirefoxDir"
Write-Host "    Firefox zip     : $FirefoxZip"
