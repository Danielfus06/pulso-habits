Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
$assets = Join-Path $projectRoot 'assets'
New-Item -ItemType Directory -Force $assets | Out-Null
$bitmap = New-Object System.Drawing.Bitmap 256,256
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::FromArgb(23,101,245))
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White),18
$pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
$points = [System.Drawing.PointF[]]@([System.Drawing.PointF]::new(52,138),[System.Drawing.PointF]::new(86,138),[System.Drawing.PointF]::new(110,82),[System.Drawing.PointF]::new(144,182),[System.Drawing.PointF]::new(170,122),[System.Drawing.PointF]::new(204,122))
$graphics.DrawLines($pen,$points)
$bitmap.Save((Join-Path $assets 'icon.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$pngStream = New-Object System.IO.MemoryStream
$bitmap.Save($pngStream,[System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $pngStream.ToArray()
$iconStream = [System.IO.File]::Create((Join-Path $assets 'icon.ico'))
$writer = New-Object System.IO.BinaryWriter $iconStream
$writer.Write([UInt16]0); $writer.Write([UInt16]1); $writer.Write([UInt16]1)
$writer.Write([Byte]0); $writer.Write([Byte]0); $writer.Write([Byte]0); $writer.Write([Byte]0)
$writer.Write([UInt16]1); $writer.Write([UInt16]32); $writer.Write([UInt32]$pngBytes.Length); $writer.Write([UInt32]22)
$writer.Write($pngBytes)
$writer.Dispose(); $iconStream.Dispose(); $pngStream.Dispose(); $pen.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
