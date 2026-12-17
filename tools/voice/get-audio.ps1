# Downloads the recorded narration from a GitHub Release and unpacks it into audio\ (Windows, no installs).
# Usage:  powershell -ExecutionPolicy Bypass -File tools\voice\get-audio.ps1 [-Tag v1.2.0]
# Without the recordings every lesson still works with captions. tools/voice/get_audio.py does the same with Python.
param([string]$Tag = 'latest')
$ErrorActionPreference = 'Stop'
$repo = 'Mohammedaldaw/DataOrbit'
$assetName = 'dataorbit-audio-en.zip'
$audio = Join-Path (Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path))) 'audio'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$api = if ($Tag -eq 'latest') { "https://api.github.com/repos/$repo/releases/latest" } else { "https://api.github.com/repos/$repo/releases/tags/$Tag" }
try { $release = Invoke-RestMethod $api -Headers @{ 'User-Agent' = 'dataorbit-get-audio' } }
catch { Write-Host "Could not read the release ($($_.Exception.Message)). Lessons still work with captions."; exit 1 }

$asset = $release.assets | Where-Object { $_.name -eq $assetName } | Select-Object -First 1
if (-not $asset) { Write-Host "Release $($release.tag_name) has no $assetName yet. Lessons still work with captions."; exit 1 }

$zip = Join-Path $env:TEMP $assetName
Write-Host ("Downloading {0} from {1} ({2:N0} MB)..." -f $assetName, $release.tag_name, ($asset.size / 1MB))
$ProgressPreference = 'SilentlyContinue'   # the progress bar makes large downloads very slow in Windows PowerShell
Invoke-WebRequest $asset.browser_download_url -OutFile $zip -Headers @{ 'User-Agent' = 'dataorbit-get-audio' }
Expand-Archive -Path $zip -DestinationPath $audio -Force
Remove-Item $zip
Write-Host "Done: narration unpacked into $audio\en. Reload the site to hear it."
