$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

function Join-WorkspacePath([string[]]$parts) {
  $path = $root
  foreach ($part in $parts) {
    $path = Join-Path $path $part
  }
  return $path
}

function Export-Crop {
  param(
    [string]$Source,
    [string]$Destination,
    [int]$X,
    [int]$Y,
    [int]$W,
    [int]$H,
    [int]$OutW,
    [int]$OutH
  )

  $sourcePath = Join-WorkspacePath @($Source)
  $destinationPath = Join-WorkspacePath @($Destination)
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destinationPath) | Out-Null

  $image = [System.Drawing.Image]::FromFile($sourcePath)
  try {
    $bitmap = New-Object System.Drawing.Bitmap $OutW, $OutH
    try {
      $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
      try {
        $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $srcRect = New-Object System.Drawing.Rectangle $X, $Y, $W, $H
        $dstRect = New-Object System.Drawing.Rectangle 0, 0, $OutW, $OutH
        $graphics.DrawImage($image, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
      } finally {
        $graphics.Dispose()
      }
      $bitmap.Save($destinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $bitmap.Dispose()
    }
  } finally {
    $image.Dispose()
  }
}

# Clean playable board from the first generated arena concept. It excludes the baked card HUD.
Export-Crop `
  -Source "public/assets/environment/arena_detail_reference.png" `
  -Destination "public/assets/environment/arena_board.png" `
  -X 0 -Y 0 -W 941 -H 1295 -OutW 1080 -OutH 1486

# Production card crops from the approved UI sheet. These preserve the polished card frame language.
Export-Crop -Source "public/assets/ui/hud_card_sheet_master.png" -Destination "public/assets/cards/card_archer_full.png" -X 74 -Y 840 -W 184 -H 276 -OutW 512 -OutH 768
Export-Crop -Source "public/assets/ui/hud_card_sheet_master.png" -Destination "public/assets/cards/card_lancer_full.png" -X 300 -Y 840 -W 184 -H 276 -OutW 512 -OutH 768
Export-Crop -Source "public/assets/ui/hud_card_sheet_master.png" -Destination "public/assets/cards/card_cavalry_full.png" -X 526 -Y 840 -W 184 -H 276 -OutW 512 -OutH 768
Export-Crop -Source "public/assets/ui/hud_card_sheet_master.png" -Destination "public/assets/cards/card_mage_full.png" -X 752 -Y 840 -W 184 -H 276 -OutW 512 -OutH 768
Export-Crop -Source "public/assets/ui/hud_card_sheet_master.png" -Destination "public/assets/cards/card_guard_full.png" -X 854 -Y 92 -W 126 -H 190 -OutW 512 -OutH 768

Write-Output "Extracted clean arena board and production card crops."
