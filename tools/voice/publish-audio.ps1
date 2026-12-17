# Maintainer only: attaches the English narration recordings to a GitHub Release, then redeploys the site so
# GitHub Pages plays them. Needs the GitHub CLI (gh), signed in with write access.
# Usage:  powershell -ExecutionPolicy Bypass -File tools\voice\publish-audio.ps1 -Tag v1.2.0
# Tag first (git tag v1.2.0; git push origin v1.2.0) so the release exists. The small index files
# (audio/manifest*.json, audio/words*) stay in git and must come from the same commit as the recordings.
param([Parameter(Mandatory = $true)][string]$Tag)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path))
$en = Join-Path $root 'audio\en'
if (-not (Test-Path $en)) { throw "No recordings in $en. Generate them first (tools/voice/gen-voice.ps1)." }

& gh release view $Tag *> $null
if ($LASTEXITCODE -ne 0) { throw "Release $Tag does not exist yet. Push the tag first and wait for the release workflow." }

$zip = Join-Path $env:TEMP 'dataorbit-audio-en.zip'
if (Test-Path $zip) { Remove-Item $zip }
Write-Host "Zipping $en ..."
Compress-Archive -Path $en -DestinationPath $zip -CompressionLevel Optimal   # the zip holds en/<lesson>/<step>.wav
Write-Host ("Uploading {0:N0} MB to release {1} ..." -f ((Get-Item $zip).Length / 1MB), $Tag)
& gh release upload $Tag $zip --clobber
if ($LASTEXITCODE -ne 0) { throw "Upload failed." }
Remove-Item $zip

Write-Host "Redeploying the site so GitHub Pages includes the recordings ..."
& gh workflow run deploy.yml
Write-Host "Done. Anyone can now run tools/voice/get-audio.ps1 or tools/voice/get_audio.py."
