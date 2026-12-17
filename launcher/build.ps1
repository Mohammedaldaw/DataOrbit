# Builds "DataOrbit.exe" in the repository root using the C# compiler that ships with Windows (.NET Framework 4).
# Usage: powershell -ExecutionPolicy Bypass -File launcher\build.ps1
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$site = Split-Path -Parent $here
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) { $csc = "$env:WINDIR\Microsoft.NET\Framework\v4.0.30319\csc.exe" }

# 1) Draw the app icon, the "Planet D" mark: a D with a planet in its round hole, on a rounded square.
#    Colours follow the site's brand pair (see "Brand and colours" in CLAUDE.md): the tile is the accent
#    #E8794E and the mark is the accent ink #1A120D, the same pairing as the header logo.
#    Everything is drawn on a 256-unit grid and redrawn at each icon size, so small sizes stay sharp.
Add-Type -AssemblyName System.Drawing
$ico = Join-Path $here 'app.ico'
function New-IconPng([int]$px) {
  $bmp = New-Object System.Drawing.Bitmap $px, $px
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.PixelOffsetMode = 'HighQuality'
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.ScaleTransform($px / 256.0, $px / 256.0)
  # the tile: rounded square, corner radius 56
  $r = 112; $tile = New-Object System.Drawing.Drawing2D.GraphicsPath
  $tile.AddArc(0, 0, $r, $r, 180, 90); $tile.AddArc(256 - $r, 0, $r, $r, 270, 90)
  $tile.AddArc(256 - $r, 256 - $r, $r, $r, 0, 90); $tile.AddArc(0, 256 - $r, $r, $r, 90, 90); $tile.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(232, 121, 78))), $tile)   # accent #E8794E
  # the mark, at 70 % of the tile and nudged left so the D's weight sits in the optical centre
  $g.TranslateTransform(34, 38); $g.ScaleTransform(0.703, 0.703)
  $d = New-Object System.Drawing.Drawing2D.GraphicsPath ([System.Drawing.Drawing2D.FillMode]::Alternate)
  $d.AddLine(48, 40, 136, 40); $d.AddArc(48, 40, 176, 176, -90, 180); $d.AddLine(136, 216, 48, 216); $d.CloseFigure()
  $d.AddEllipse(88, 80, 96, 96)                                           # the round hole
  $ink = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(26, 18, 13))   # accent ink #1A120D
  $g.FillPath($ink, $d)
  $g.FillEllipse($ink, 116, 108, 40, 40)                                  # the planet
  $g.Dispose()
  $ms = New-Object System.IO.MemoryStream
  $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
  , $ms.ToArray()
}
$sizes = 16, 24, 32, 48, 64, 128, 256
$pngs = foreach ($s in $sizes) { , (New-IconPng $s) }
$fs = [System.IO.File]::Create($ico); $w = New-Object System.IO.BinaryWriter $fs
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$sizes.Count)           # ICONDIR: reserved, type=icon, count
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {                                           # one ICONDIRENTRY per size
  $s = $sizes[$i] % 256                                                             # 256 is written as 0
  $w.Write([byte]$s); $w.Write([byte]$s); $w.Write([byte]0); $w.Write([byte]0)
  $w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$pngs[$i].Length); $w.Write([uint32]$offset)
  $offset += $pngs[$i].Length
}
foreach ($p in $pngs) { $w.Write($p) }
$w.Close()

# 2) Compile a windowed (no console) exe next to index.html.
$out = Join-Path $site 'DataOrbit.exe'
& $csc /nologo /target:winexe /optimize+ "/win32icon:$ico" "/out:$out" `
  /r:System.Windows.Forms.dll /r:System.Drawing.dll (Join-Path $here 'DataOrbitLauncher.cs')
if ($LASTEXITCODE -ne 0) { throw "Build failed" }
Write-Host "Built $out"
