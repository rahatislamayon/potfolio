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
Copy-Item (Join-Path $src "content.json")     $dist
Copy-Item (Join-Path $src "robots.txt")       $dist
Copy-Item (Join-Path $src "sitemap.xml")      $dist

# Copy directories
Copy-Item (Join-Path $src "projects") (Join-Path $dist "projects") -Recurse

# Copy only used web images (.webp and favicons) to keep dist/ ultra-fast
$distImages = Join-Path $dist "images"
New-Item -ItemType Directory -Path $distImages | Out-Null
Get-ChildItem (Join-Path $src "images") -File | Where-Object {
    $_.Extension -eq ".webp" -or $_.Name -in @("favicon.ico", "favicon-32x32.png", "apple-touch-icon.png")
} | Copy-Item -Destination $distImages

Write-Host ""
Write-Host "   index.html"        -ForegroundColor Green
Write-Host "   style.css"         -ForegroundColor Green
Write-Host "   script.js"         -ForegroundColor Green
Write-Host "   wireframe-bg.js"   -ForegroundColor Green
Write-Host "   content.json"      -ForegroundColor Green
Write-Host "   robots.txt"        -ForegroundColor Green
Write-Host "   sitemap.xml"       -ForegroundColor Green
Write-Host "   projects/"         -ForegroundColor Green
Write-Host "   images/"           -ForegroundColor Green

# Summary
$fileCount = (Get-ChildItem $dist -Recurse -File).Count
$sizeKB    = [math]::Round((Get-ChildItem $dist -Recurse -File | Measure-Object -Property Length -Sum).Sum / 1KB)

Write-Host ""
Write-Host "  Done! $fileCount files ($sizeKB KB) ready in dist/" -ForegroundColor Green
Write-Host ""
Write-Host "  Upload the dist folder to Cloudflare Pages." -ForegroundColor Yellow
Write-Host ""
