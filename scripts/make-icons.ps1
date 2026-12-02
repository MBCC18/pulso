# Genera los iconos PNG de Pulso (sin instalar nada: usa el dibujo de Windows).
# Uso: powershell -ExecutionPolicy Bypass -File scripts/make-icons.ps1
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot '..\icons'
New-Item -ItemType Directory -Force $out | Out-Null

function New-PulsoIcon([int]$size, [string]$file, [double]$padding, [bool]$rounded) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear([System.Drawing.Color]::Transparent)

  # Fondo con degradado violeta → cian
  $rect = New-Object System.Drawing.RectangleF 0, 0, $size, $size
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.Color]::FromArgb(139, 92, 246)), ([System.Drawing.Color]::FromArgb(34, 211, 238)), 45
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend 3
  $blend.Colors = @([System.Drawing.Color]::FromArgb(139, 92, 246), [System.Drawing.Color]::FromArgb(99, 102, 241), [System.Drawing.Color]::FromArgb(34, 211, 238))
  $blend.Positions = @(0.0, 0.45, 1.0)
  $brush.InterpolationColors = $blend
  if ($rounded) {
    $r = $size * 0.22
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc(0, 0, $r * 2, $r * 2, 180, 90)
    $path.AddArc($size - $r * 2, 0, $r * 2, $r * 2, 270, 90)
    $path.AddArc($size - $r * 2, $size - $r * 2, $r * 2, $r * 2, 0, 90)
    $path.AddArc(0, $size - $r * 2, $r * 2, $r * 2, 90, 90)
    $path.CloseFigure()
    $g.FillPath($brush, $path)
  } else {
    $g.FillRectangle($brush, $rect)
  }

  # Línea de pulso blanca (la misma forma que el logo: M2 12h4l2.5-6 5 12 2.5-6H22)
  $s = ($size * (1 - 2 * $padding)) / 24.0
  $o = $size * $padding
  $pts = @(@(2, 12), @(6, 12), @(8.5, 6), @(13.5, 18), @(16, 12), @(22, 12)) | ForEach-Object {
    New-Object System.Drawing.PointF ([float]($o + $_[0] * $s)), ([float]($o + $_[1] * $s))
  }
  $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), ([float](2.4 * $s))
  $pen.StartCap = 'Round'; $pen.EndCap = 'Round'; $pen.LineJoin = 'Round'
  $g.DrawLines($pen, [System.Drawing.PointF[]]$pts)

  $bmp.Save((Join-Path $out $file), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Host "OK icons/$file"
}

New-PulsoIcon 192 'icon-192.png' 0.18 $true
New-PulsoIcon 512 'icon-512.png' 0.18 $true
New-PulsoIcon 512 'icon-maskable-512.png' 0.28 $false   # Android recorta el borde: más margen y sin esquinas
New-PulsoIcon 180 'apple-touch-icon.png' 0.18 $false    # iPhone redondea las esquinas por su cuenta
New-PulsoIcon 32 'favicon-32.png' 0.12 $true
