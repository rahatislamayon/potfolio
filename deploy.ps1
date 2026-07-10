# ==========================================
# Portfolio - Build clean deployment folder
# ==========================================
# This script copies ONLY the website files
# to a "dist" folder for Cloudflare Pages
# drag-and-drop upload.
#
# Usage:  .\deploy.ps1
# Then upload the "dist" folder to Cloudflare.
# ==========================================

$ErrorActionPreference = "Stop"
$src = $PSScriptRoot
$dist = Join-Path $src "dist"

Write-Host ""
Write-Host "  Building deployment folder..." -ForegroundColor Cyan

# Clean previous build
if (Test-Path $dist) {
    Remove-Item $dist -Recurse -Force
    Write-Host "   Cleaned previous dist/" -ForegroundColor DarkGray
}

# Create dist directory
New-Item -ItemType Directory -Path $dist | Out-Null

# Copy website files
Copy-Item (Join-Path $src "index.html")      $dist
Copy-Item (Join-Path $src "style.css")        $dist
Copy-Item (Join-Path $src "script.js")        $dist
Copy-Item (Join-Path $src "wireframe-bg.js")  $dist

# Copy images directory
Copy-Item (Join-Path $src "images") (Join-Path $dist "images") -Recurse

Write-Host ""
Write-Host "   index.html"        -ForegroundColor Green
Write-Host "   style.css"         -ForegroundColor Green
Write-Host "   script.js"         -ForegroundColor Green
Write-Host "   wireframe-bg.js"   -ForegroundColor Green
Write-Host "   images/"           -ForegroundColor Green

# Summary
$fileCount = (Get-ChildItem $dist -Recurse -File).Count
$sizeKB    = [math]::Round((Get-ChildItem $dist -Recurse -File | Measure-Object -Property Length -Sum).Sum / 1KB)

Write-Host ""
Write-Host "  Done! $fileCount files ($sizeKB KB) ready in dist/" -ForegroundColor Green
Write-Host ""
Write-Host "  Upload the dist folder to Cloudflare Pages." -ForegroundColor Yellow
Write-Host ""
