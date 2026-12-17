# Builds "DE Academy.exe" in the de-academy folder using the C# compiler that ships with Windows (.NET Framework 4).
# Usage: powershell -ExecutionPolicy Bypass -File launcher\build.ps1
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$site = Split-Path -Parent $here
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) { $csc = "$env:WINDIR\Microsoft.NET\Framework\v4.0.30319\csc.exe" }

# 1) Draw the app icon (orange rounded square with three white layers) and save it as a PNG-in-ICO.
Add-Type -AssemblyName System.Drawing
$ico = Join-Path $here 'app.ico'
$size = 256
$bmp = New-Object System.Drawing.Bitmap $size, $size
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.Clear([System.Drawing.Color]::Transparent)
$r = 56; $path = New-Object System.Drawing.Drawing2D.GraphicsPath
$path.AddArc(8, 8, $r, $r, 180, 90); $path.AddArc($size - 8 - $r, 8, $r, $r, 270, 90)
$path.AddArc($size - 8 - $r, $size - 8 - $r, $r, $r, 0, 90); $path.AddArc(8, $size - 8 - $r, $r, $r, 90, 90); $path.CloseFigure()
$g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(176, 74, 37))), $path)
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), 16
$pen.LineJoin = 'Round'; $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
$top = [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF 128, 52), (New-Object System.Drawing.PointF 210, 93), (New-Object System.Drawing.PointF 128, 134), (New-Object System.Drawing.PointF 46, 93))
$g.DrawPolygon($pen, $top)
$g.DrawLines($pen, [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF 46, 134), (New-Object System.Drawing.PointF 128, 175), (New-Object System.Drawing.PointF 210, 134)))
$g.DrawLines($pen, [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF 46, 175), (New-Object System.Drawing.PointF 128, 216), (New-Object System.Drawing.PointF 210, 175)))
$g.Dispose()
$ms = New-Object System.IO.MemoryStream
$bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
$png = $ms.ToArray()
$fs = [System.IO.File]::Create($ico); $w = New-Object System.IO.BinaryWriter $fs
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]1)                       # ICONDIR: reserved, type=icon, count=1
$w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0); $w.Write([byte]0)           # 256x256, no palette
$w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$png.Length); $w.Write([uint32]22)
$w.Write($png); $w.Close()

# 2) Compile a windowed (no console) exe next to index.html.
$out = Join-Path $site 'DE Academy.exe'
& $csc /nologo /target:winexe /optimize+ "/win32icon:$ico" "/out:$out" `
  /r:System.Windows.Forms.dll /r:System.Drawing.dll (Join-Path $here 'DEAcademyLauncher.cs')
if ($LASTEXITCODE -ne 0) { throw "Build failed" }
Write-Host "Built $out"
