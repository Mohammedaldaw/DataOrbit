# Generates narration audio for every lesson step with VoiceStudio, then writes audio/manifest.js.
# Only steps whose text changed (or that have no audio yet) are generated, so re-running is cheap.
#
# Usage (from the repository root, with VoiceStudio installed):
#   powershell -ExecutionPolicy Bypass -File tools\voice\gen-voice.ps1                       English, all lessons
#   powershell -ExecutionPolicy Bypass -File tools\voice\gen-voice.ps1 -Lang ar              Saudi (Najdi) Arabic
#   ... -Module foundations      only one module          ... -Lesson cdc     only one lesson
#   ... -Limit 1                 stop after N new clips   ... -Force         redo everything (e.g. new voice)
param(
  [ValidateSet('en')][string]$Lang = 'en',   # English only (Arabic removed 2026-12-16)
  # default: chatterbox for English (MIT), habibi for Arabic (Habibi-TTS Saudi model, Najdi voice; non-commercial)
  # silma = SILMA TTS v1 (Fusha); chatterbox with -Lang ar = NAMAA Saudi; voicestudio = OmniVoice (non-commercial)
  [ValidateSet('', 'chatterbox', 'habibi', 'silma', 'voicestudio')][string]$Engine = '',
  [string]$Voice = '',            # default: The Explainer (en) / Saudi Narrator (ar)
  [string]$Language = '',         # VoiceStudio language: English (en) / najdi arabic (ar)
  [string]$Lesson = '',
  [string]$Module = '',
  [int]$Limit = 0,
  [string]$Ext = 'wav',           # VoiceStudio writes WAV audio
  [double]$Speed = 1.0,
  [int]$Seed = 7,                 # same seed every clip keeps a designed voice consistent
  [switch]$Force
)
$ErrorActionPreference = 'Stop'
# Arabic default (Nov 2026): OmniVoice via VoiceStudio, voice "Saudi Najdi Clone" (cloned from a real Najdi speaker), najdi arabic.
if (-not $Engine) { $Engine = @{ en = 'chatterbox'; ar = 'voicestudio' }[$Lang] }
if ($Engine -eq 'voicestudio' -and $Lang -eq 'ar' -and -not $Voice) { $Voice = 'Saudi Najdi Clone' }
if (-not $Voice) { $Voice = @{ en = 'The Explainer'; ar = 'Saudi Narrator' }[$Lang] }
if (-not $Language) { $Language = @{ en = 'English'; ar = 'najdi arabic' }[$Lang] }
$site = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path))
$cli = Join-Path $env:LOCALAPPDATA 'Programs\VoiceStudio\resources\cli\voicestudio.exe'
if ($Engine -eq 'voicestudio' -and -not (Test-Path $cli)) { throw "VoiceStudio CLI not found at $cli" }
$utf8 = New-Object Text.UTF8Encoding $false

# 1) Read the narration text by loading the lesson files in a headless browser.
$browser = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
             "$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe", "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\Application\brave.exe") |
           Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw 'Need Microsoft Edge or Brave to read the lesson files.' }
$page = 'file:///' + ((Join-Path $site 'tools\voice\export-narration.html') -replace '\\', '/')
$dom = & $browser --headless=new --disable-gpu --allow-file-access-from-files "--user-data-dir=$env:TEMP\dea-export-profile" --dump-dom $page 2>$null | Out-String
$m = [regex]::Match($dom, '<pre id="out">(.*?)</pre>', 'Singleline')
if (-not $m.Success -or -not $m.Groups[1].Value) { throw 'Could not read narration from export-narration.html' }
$items = [System.Net.WebUtility]::HtmlDecode($m.Groups[1].Value) | ConvertFrom-Json
if ($Lesson) { $items = $items | Where-Object { $_.id -eq $Lesson } }
if ($Module) { $items = $items | Where-Object { $_.module -eq $Module } }
if ($Lang -eq 'ar') { $items = $items | Where-Object { $_.text_ar } }
Write-Host "$(@($items).Count) $Lang steps to check (voice: $Voice, language: $Language)"

# 2) Load this language's manifest (older English-only manifest.json is migrated once).
$audioDir = Join-Path $site 'audio'
$manifestPath = Join-Path $audioDir "manifest-$Lang.json"
$legacy = Join-Path $audioDir 'manifest.json'
if ($Lang -eq 'en' -and -not (Test-Path $manifestPath) -and (Test-Path $legacy)) { Move-Item $legacy $manifestPath }
function Read-Manifest($path) {
  $h = @{}
  if (Test-Path $path) {
    $old = Get-Content $path -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($p in $old.PSObject.Properties) { $h[$p.Name] = @{}; foreach ($q in $p.Value.PSObject.Properties) { $h[$p.Name][$q.Name] = @{ h = $q.Value.h; ext = $q.Value.ext } } }
  }
  return $h
}
$manifest = Read-Manifest $manifestPath

# 3) Work out what is missing or out of date.
$made = 0; $skipped = 0; $failed = 0
$todo = @()
foreach ($it in $items) {
  $text = if ($Lang -eq 'ar') { $it.text_ar } else { $it.text }
  $hash = if ($Lang -eq 'ar') { $it.h_ar } else { $it.h }
  $dir = Join-Path $audioDir "$Lang\$($it.id)"
  $file = Join-Path $dir "$($it.i).$Ext"
  $entry = if ($manifest.ContainsKey($it.id)) { $manifest[$it.id]["$($it.i)"] } else { $null }
  if (-not $Force -and $entry -and $entry.h -eq $hash -and (Test-Path $file)) { $skipped++; continue }
  if ($Limit -gt 0 -and $todo.Count -ge $Limit) { break }
  New-Item -ItemType Directory -Force $dir | Out-Null
  $todo += [pscustomobject]@{ id = $it.id; i = $it.i; text = $text; hash = $hash; file = $file }
}
function Add-Done($t) {
  if (-not $manifest.ContainsKey($t.id)) { $manifest[$t.id] = @{} }
  $manifest[$t.id]["$($t.i)"] = @{ h = $t.hash; ext = $Ext }
}

if ($Engine -eq 'habibi') {
  # Habibi-TTS Saudi model via tts-lab\.venv-habibi, voice cloned from Habibi's bundled Najdi reference clip.
  $lab = Join-Path (Split-Path -Parent $site) 'tts-lab'
  $py = Join-Path $lab '.venv-habibi\Scripts\python.exe'
  if (-not (Test-Path $py)) { throw "Habibi environment not found (run tts-lab\setup-fusha.ps1 -Which habibi)" }
  # Transcript lives in a UTF-8 file: Windows PowerShell reads this script as ANSI, so Arabic literals here get garbled.
  $ref = Join-Path $lab 'refs\habibi-najdi.wav'
  $refText = [IO.File]::ReadAllText((Join-Path $lab 'refs\habibi-najdi.txt'), $utf8).Trim()
  $jobs = @($todo | ForEach-Object { @{ text = $_.text; out = $_.file; ref = $ref; ref_text = $refText; speed = $Speed; seed = $Seed } })
  if ($jobs.Count) {
    $jobFile = Join-Path $lab "jobs-habibi-$Lang.json"
    [IO.File]::WriteAllText($jobFile, (ConvertTo-Json -InputObject $jobs -Depth 3), $utf8)
    $env:HF_HOME = Join-Path $lab 'hf'; $env:PYTHONIOENCODING = 'utf-8'; $env:PYTHONWARNINGS = 'ignore'
    $env:PATH = (Join-Path $lab 'bin') + ';' + $env:PATH
    Write-Host "generating $($jobs.Count) clips with Habibi Saudi ($Lang)..."
    $ErrorActionPreference = 'Continue'
    & $py (Join-Path $lab 'habibi_synth.py') $jobFile 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match '^ok|^error|Traceback' } | ForEach-Object { Write-Host $_ }
    $ErrorActionPreference = 'Stop'
  }
  foreach ($t in $todo) { if (Test-Path $t.file) { Add-Done $t; $made++ } else { Write-Warning "failed: $($t.id) step $($t.i)"; $failed++ } }
} elseif ($Engine -eq 'silma') {
  # SILMA TTS v1 (Modern Standard Arabic) via tts-lab\.venv-silma, voice cloned from tts-lab\refs\silma-demo.wav.
  $lab = Join-Path (Split-Path -Parent $site) 'tts-lab'
  $py = Join-Path $lab '.venv-silma\Scripts\python.exe'
  if (-not (Test-Path $py)) { throw "SILMA environment not found (run tts-lab\setup-fusha.ps1 -Which silma)" }
  $ref = Join-Path $lab 'refs\silma-demo.wav'
  $refText = [IO.File]::ReadAllText((Join-Path $lab 'refs\silma-demo.txt'), $utf8).Trim()
  $jobs = @($todo | ForEach-Object { @{ text = $_.text; out = $_.file; ref = $ref; ref_text = $refText; speed = $Speed; seed = $Seed } })
  if ($jobs.Count) {
    $jobFile = Join-Path $lab "jobs-silma-$Lang.json"
    [IO.File]::WriteAllText($jobFile, (ConvertTo-Json -InputObject $jobs -Depth 3), $utf8)
    $env:HF_HOME = Join-Path $lab 'hf'; $env:PYTHONIOENCODING = 'utf-8'; $env:PYTHONWARNINGS = 'ignore'
    $env:PATH = (Join-Path $lab 'bin') + ';' + $env:PATH   # local ffmpeg for loading the reference clip
    Write-Host "generating $($jobs.Count) clips with SILMA ($Lang)..."
    $ErrorActionPreference = 'Continue'
    & $py (Join-Path $lab 'silma_synth.py') $jobFile 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match '^ok|^error|Traceback' } | ForEach-Object { Write-Host $_ }
    $ErrorActionPreference = 'Stop'
  }
  foreach ($t in $todo) { if (Test-Path $t.file) { Add-Done $t; $made++ } else { Write-Warning "failed: $($t.id) step $($t.i)"; $failed++ } }
} elseif ($Engine -eq 'chatterbox') {
  # Chatterbox (English) / NAMAA Saudi (Arabic) via tts-lab, one batch so the model loads once.
  $lab = Join-Path (Split-Path -Parent $site) 'tts-lab'
  $py = Join-Path $lab '.venv\Scripts\python.exe'
  if (-not (Test-Path $py)) { throw "tts-lab environment not found at $lab (run tts-lab\setup.ps1)" }
  $ref = Join-Path $audioDir ($(if ($Lang -eq 'ar') { 'samples\ar-saudi-narrator-najdi.wav' } else { 'samples\the-explainer.wav' }))
  $jobs = @($todo | ForEach-Object { @{ engine = $(if ($Lang -eq 'ar') { 'ar' } else { 'en' }); text = $_.text; out = $_.file; ref = $ref } })
  if ($jobs.Count) {
    $jobFile = Join-Path $lab "jobs-$Lang.json"
    [IO.File]::WriteAllText($jobFile, (ConvertTo-Json -InputObject $jobs -Depth 3), $utf8)
    $env:HF_HOME = Join-Path $lab 'hf'; $env:PYTHONIOENCODING = 'utf-8'; $env:PYTHONWARNINGS = 'ignore'
    Write-Host "generating $($jobs.Count) clips with chatterbox ($Lang)..."
    $ErrorActionPreference = 'Continue'   # Python writes progress/warnings to stderr; don't treat them as failures
    & $py (Join-Path $lab 'synth.py') $jobFile 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match '^ok|^error|Traceback' } | ForEach-Object { Write-Host $_ }
    $ErrorActionPreference = 'Stop'
  }
  foreach ($t in $todo) { if (Test-Path $t.file) { Add-Done $t; $made++ } else { Write-Warning "failed: $($t.id) step $($t.i)"; $failed++ } }
} else {
  foreach ($t in $todo) {
    $textFile = Join-Path $env:TEMP "dea-narration-$Lang.txt"
    [IO.File]::WriteAllText($textFile, $t.text, $utf8)
    Write-Host ("[{0} {1} #{2}] generating..." -f $Lang, $t.id, $t.i)
    & $cli speak --voice $Voice --language $Language --speed $Speed --seed $Seed --text-file $textFile -o $t.file --overwrite
    if ($LASTEXITCODE -eq 0 -and (Test-Path $t.file)) { Add-Done $t; $made++ } else { Write-Warning "failed: $($t.id) step $($t.i)"; $failed++ }
  }
}

# 4) Save this language's manifest, then rebuild manifest.js from every language.
[IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 5 -Compress), $utf8)
$parts = foreach ($l in 'en', 'ar') {
  $p = Join-Path $audioDir "manifest-$l.json"
  $json = if (Test-Path $p) { (Get-Content $p -Raw -Encoding UTF8).Trim() } else { '{}' }
  if (-not $json) { $json = '{}' }
  "`"$l`":$json"
}
[IO.File]::WriteAllText((Join-Path $audioDir 'manifest.js'), "window.DE_AUDIO = {$($parts -join ',')};`n", $utf8)
Write-Host "done: $made generated, $skipped up to date, $failed failed"
