$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$source = Join-Path $root "public/assets/environment/arena_detail_reference.png"
$destination = Join-Path $root "public/assets/environment/arena_board.png"
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destination) | Out-Null

$image = [System.Drawing.Image]::FromFile($source)
try {
  $out = New-Object System.Drawing.Bitmap 1080, 1496, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  try {
    $graphics = [System.Drawing.Graphics]::FromImage($out)
    try {
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.DrawImage(
        $image,
        (New-Object System.Drawing.Rectangle 0, 0, 1080, 1496),
        (New-Object System.Drawing.Rectangle 0, 0, 941, 1288),
        [System.Drawing.GraphicsUnit]::Pixel
      )
    } finally {
      $graphics.Dispose()
    }
    $out.Save($destination, [System.Drawing.Imaging.ImageFormat]::Png)
  } finally {
    $out.Dispose()
  }
} finally {
  $image.Dispose()
}

Write-Output "Processed clean arena map without baked HUD or health bars."
