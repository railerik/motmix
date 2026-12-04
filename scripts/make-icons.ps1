Add-Type -AssemblyName System.Drawing
$iconDir = Join-Path $PSScriptRoot '..\web\icons'
[System.IO.Directory]::CreateDirectory($iconDir) | Out-Null
foreach ($size in @(192,512)) {
 $bitmap = [System.Drawing.Bitmap]::new($size,$size)
 $g = [System.Drawing.Graphics]::FromImage($bitmap)
 $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
 $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#101b29'))
 $scale = $size / 192.0
 $g.ScaleTransform($scale,$scale)
 $red = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#ed4763'))
 $yellow = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#ffd15d'))
 $blue = [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml('#166da0'))
 $g.FillRectangle($red,26,26,62,62)
 $g.FillEllipse($yellow,102,26,62,62)
 $g.FillRectangle($blue,26,104,62,62)
 $g.FillRectangle($blue,104,104,62,62)
 $font = [System.Drawing.Font]::new('Segoe UI',32,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
 $g.DrawString('M',$font,[System.Drawing.Brushes]::White,36,34)
 $bitmap.Save((Join-Path $iconDir ("icon-" + $size + ".png")),[System.Drawing.Imaging.ImageFormat]::Png)
 $font.Dispose(); $red.Dispose(); $yellow.Dispose(); $blue.Dispose(); $g.Dispose(); $bitmap.Dispose()
}
