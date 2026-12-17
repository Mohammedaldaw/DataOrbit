# Word timings for cue marks: aligns every English clip whose text changed since the last run, then writes
# audio/words-en.json and audio/words.js (window.DE_WORDS). Run after tools\voice\gen-voice.ps1.
#   powershell -ExecutionPolicy Bypass -File tools\voice\align-words.ps1            all lessons
#   ... -Lesson kafka                                                        one lesson
#   ... -CuedOnly                                                            only steps that carry cue marks
param([string]$Lesson = '', [switch]$CuedOnly, [switch]$Force)
$ErrorActionPreference = 'Stop'
$site = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path))
$lab = Join-Path (Split-Path -Parent $site) 'tts-lab'
$py = Join-Path $lab '.venv\Scripts\python.exe'
if (-not (Test-Path $py)) { throw "tts-lab environment not found at $lab" }
$utf8 = New-Object Text.UTF8Encoding $false

# 1) Narration text (cue marks already stripped) and hashes, from the same export page gen-voice uses.
$browser = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
             "$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe", "$env:LOCALAPPDATA\BraveSoftware\Brave-Browser\Application\brave.exe") |
           Where-Object { Test-Path $_ } | Select-Object -First 1
$page = 'file:///' + ((Join-Path $site 'tools\voice\export-narration.html') -replace '\\', '/')
$ErrorActionPreference = 'Continue'   # Edge writes harmless warnings to stderr
$dom = & $browser --headless=new --disable-gpu --allow-file-access-from-files "--user-data-dir=$env:TEMP\dea-export-profile" --dump-dom $page 2>$null | Out-String
$ErrorActionPreference = 'Stop'
$m = [regex]::Match($dom, '<pre id="out">(.*?)</pre>', 'Singleline')
if (-not $m.Success) { throw 'Could not read narration from export-narration.html' }
$items = [System.Net.WebUtility]::HtmlDecode($m.Groups[1].Value) | ConvertFrom-Json
if ($Lesson) { $items = $items | Where-Object { $_.id -eq $Lesson } }
if ($CuedOnly) { $items = $items | Where-Object { $_.cued } }

# 2) Which clips exist, match their text, and are not aligned yet.
$audioDir = Join-Path $site 'audio'
$outJson = Join-Path $audioDir 'words-en.json'
$have = if (Test-Path $outJson) { Get-Content $outJson -Raw -Encoding UTF8 | ConvertFrom-Json } else { $null }
$man = Get-Content (Join-Path $audioDir 'manifest-en.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$jobs = @()
foreach ($it in $items) {
  $e = $man.($it.id).("$($it.i)")
  if (-not $e -or $e.h -ne $it.h) { continue }   # no clip for this exact text yet
  $wav = Join-Path $audioDir "en\$($it.id)\$($it.i).$($e.ext)"
  if (-not (Test-Path $wav)) { continue }
  $done = $null; if ($have -and $have.($it.id)) { $done = $have.($it.id).("$($it.i)") }
  if (-not $Force -and $done -and $done.h -eq $it.h) { continue }
  $jobs += @{ id = $it.id; i = $it.i; h = $it.h; text = $it.text; wav = $wav }
}
Write-Host "$($jobs.Count) clips to align"
$jobFile = Join-Path $lab 'jobs-align-en.json'
[IO.File]::WriteAllText($jobFile, (ConvertTo-Json -InputObject $jobs -Depth 3), $utf8)
$env:HF_HOME = Join-Path $lab 'hf'; $env:HF_HUB_OFFLINE = '1'; $env:PYTHONIOENCODING = 'utf-8'; $env:PYTHONWARNINGS = 'ignore'
if ($jobs.Count) {
  $ErrorActionPreference = 'Continue'
  & $py (Join-Path $site 'tools\voice\align_words.py') $jobFile $outJson 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match '^ok|^error|Traceback|nothing' } | ForEach-Object { Write-Host $_ }
  $ErrorActionPreference = 'Stop'
}

# 3) words.js for the site.
$json = if (Test-Path $outJson) { (Get-Content $outJson -Raw -Encoding UTF8).Trim() } else { '{}' }
[IO.File]::WriteAllText((Join-Path $audioDir 'words.js'), "window.DE_WORDS = {`"en`":$json};`n", $utf8)
Write-Host 'done'
