$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

function P([string]$relative) {
  return Join-Path $root $relative
}

function Ensure-Dir([string]$path) {
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $path) | Out-Null
}

function Is-Key-Green([System.Drawing.Color]$c) {
  return ($c.G -gt 115 -and ($c.G - $c.R) -gt 34 -and ($c.G - $c.B) -gt 34)
}

function Is-Border-Chroma([System.Drawing.Color]$c) {
  if ($c.A -eq 0) {
    return $true
  }

  $dominantGreen = ($c.G -gt 78 -and ($c.G - $c.R) -gt 8 -and ($c.G - $c.B) -gt 8)
  $brightKey = ($c.G -gt 120 -and $c.R -lt 115 -and $c.B -lt 115)
  return (Is-Key-Green $c) -or $dominantGreen -or $brightKey
}

function Clear-Chroma-From-Borders {
  param(
    [System.Drawing.Bitmap]$Bitmap,
    [int]$W,
    [int]$H
  )

  $visited = New-Object 'bool[]' ($W * $H)
  $queue = [System.Collections.Generic.Queue[int]]::new()

  function Try-Enqueue([int]$x, [int]$y) {
    if ($x -lt 0 -or $x -ge $W -or $y -lt 0 -or $y -ge $H) {
      return
    }
    $idx = $y * $W + $x
    if ($visited[$idx]) {
      return
    }
    $visited[$idx] = $true
    if (Is-Border-Chroma $Bitmap.GetPixel($x, $y)) {
      $queue.Enqueue($idx)
    }
  }

  for ($x = 0; $x -lt $W; $x++) {
    Try-Enqueue $x 0
    Try-Enqueue $x ($H - 1)
  }
  for ($y = 0; $y -lt $H; $y++) {
    Try-Enqueue 0 $y
    Try-Enqueue ($W - 1) $y
  }

  while ($queue.Count -gt 0) {
    $idx = $queue.Dequeue()
    $x = $idx % $W
    $y = [Math]::Floor($idx / $W)
    $Bitmap.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
    Try-Enqueue ($x + 1) $y
    Try-Enqueue ($x - 1) $y
    Try-Enqueue $x ($y + 1)
    Try-Enqueue $x ($y - 1)
  }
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
    [int]$OutH,
    [bool]$Chroma = $false
  )

  $sourcePath = P $Source
  $destinationPath = P $Destination
  Ensure-Dir $destinationPath

  $image = [System.Drawing.Image]::FromFile($sourcePath)
  try {
    $crop = New-Object System.Drawing.Bitmap $W, $H, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      $graphics = [System.Drawing.Graphics]::FromImage($crop)
      try {
        $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::None
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
        $graphics.DrawImage(
          $image,
          (New-Object System.Drawing.Rectangle 0, 0, $W, $H),
          (New-Object System.Drawing.Rectangle $X, $Y, $W, $H),
          [System.Drawing.GraphicsUnit]::Pixel
        )
      } finally {
        $graphics.Dispose()
      }

      if ($Chroma) {
        Clear-Chroma-From-Borders -Bitmap $crop -W $W -H $H
      }

      $out = New-Object System.Drawing.Bitmap $OutW, $OutH, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
      try {
        $g2 = [System.Drawing.Graphics]::FromImage($out)
        try {
          $g2.Clear([System.Drawing.Color]::FromArgb(0, 0, 0, 0))
          $g2.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
          $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
          $g2.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
          $g2.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
          $g2.DrawImage($crop, (New-Object System.Drawing.Rectangle 0, 0, $OutW, $OutH))
        } finally {
          $g2.Dispose()
        }
        if ($Chroma) {
          Clear-Chroma-From-Borders -Bitmap $out -W $OutW -H $OutH
        }
        $out.Save($destinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
      } finally {
        $out.Dispose()
      }
    } finally {
      $crop.Dispose()
    }
  } finally {
    $image.Dispose()
  }
}

# Arena: imagegen concept, only bottom HUD/cards removed. This is a real bitmap map asset.
Export-Crop `
  -Source "public/assets/environment/arena_detail_reference.png" `
  -Destination "public/assets/environment/arena_board.png" `
  -X 0 -Y 0 -W 941 -H 1288 -OutW 1080 -OutH 1496 -Chroma $false

$unitIds = @("archer", "lancer", "cavalry", "mage", "guard")
$unitRows = 5
$unitCols = 10
$unitW = 1536
$unitH = 1024
$stateColumns = @{
  "spawn" = @(0, 0, 1)
  "idle" = @(1, 2)
  "walk" = @(2, 3, 4, 5)
  "attack" = @(5, 6, 7, 8)
  "hit" = @(8)
  "death" = @(9, 9, 9, 9)
}

for ($row = 0; $row -lt $unitIds.Count; $row++) {
  $id = $unitIds[$row]
  foreach ($state in $stateColumns.Keys) {
    $cols = $stateColumns[$state]
    for ($i = 0; $i -lt $cols.Count; $i++) {
      $col = $cols[$i]
      $x0 = [Math]::Round($col * $unitW / $unitCols)
      $x1 = [Math]::Round(($col + 1) * $unitW / $unitCols)
      $y0 = [Math]::Round($row * $unitH / $unitRows)
      $y1 = [Math]::Round(($row + 1) * $unitH / $unitRows)
      Export-Crop `
        -Source "public/assets/generated/imagegen_units_sheet_source.png" `
        -Destination "public/assets/sprites/unit_${id}_${state}_${i}.png" `
        -X $x0 -Y $y0 -W ($x1 - $x0) -H ($y1 - $y0) -OutW 256 -OutH 256 -Chroma $true
    }
  }
}

$fxRows = @{
  "arrows" = 0
  "impact" = 0
  "lightning" = 1
  "fireball" = 2
  "spawn" = 3
  "death" = 4
  "victory" = 5
}
$fxW = 1448
$fxH = 1086
$fxCols = 8
$fxRowCount = 6
foreach ($name in $fxRows.Keys) {
  $row = $fxRows[$name]
  for ($frame = 0; $frame -lt 6; $frame++) {
    $col = [Math]::Min(7, [Math]::Round($frame * 7 / 5))
    $x0 = [Math]::Round($col * $fxW / $fxCols)
    $x1 = [Math]::Round(($col + 1) * $fxW / $fxCols)
    $y0 = [Math]::Round($row * $fxH / $fxRowCount)
    $y1 = [Math]::Round(($row + 1) * $fxH / $fxRowCount)
    Export-Crop `
      -Source "public/assets/generated/imagegen_fx_sheet_source.png" `
      -Destination "public/assets/fx/fx_${name}_${frame}.png" `
      -X $x0 -Y $y0 -W ($x1 - $x0) -H ($y1 - $y0) -OutW 256 -OutH 256 -Chroma $true
  }
}

$cardIds = @("archer", "lancer", "cavalry", "mage", "guard", "arrows", "lightning", "fireball")
for ($i = 0; $i -lt $cardIds.Count; $i++) {
  $col = $i % 4
  $row = [Math]::Floor($i / 4)
  $x0 = [Math]::Round($col * 1536 / 4)
  $y0 = [Math]::Round($row * 1024 / 2)
  Export-Crop `
    -Source "public/assets/generated/imagegen_cards_sheet_source.png" `
    -Destination "public/assets/cards/card_$($cardIds[$i])_full.png" `
    -X ($x0 + 12) -Y $y0 -W 360 -H 512 -OutW 512 -OutH 768 -Chroma $true
}

# Spell preview icons from the finished cards, cropped from the illustration area.
Export-Crop -Source "public/assets/cards/card_arrows_full.png" -Destination "public/assets/fx/spell_arrows_icon.png" -X 80 -Y 95 -W 352 -H 412 -OutW 256 -OutH 256 -Chroma $false
Export-Crop -Source "public/assets/cards/card_lightning_full.png" -Destination "public/assets/fx/spell_lightning_icon.png" -X 80 -Y 95 -W 352 -H 412 -OutW 256 -OutH 256 -Chroma $false
Export-Crop -Source "public/assets/cards/card_fireball_full.png" -Destination "public/assets/fx/spell_fireball_icon.png" -X 80 -Y 95 -W 352 -H 412 -OutW 256 -OutH 256 -Chroma $false

# UI bitmap assets from imagegen UI sheet.
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/hud_tray.png" -X 0 -Y 24 -W 1024 -H 340 -OutW 1024 -OutH 376 -Chroma $true
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/card_slot.png" -X 48 -Y 430 -W 260 -H 386 -OutW 216 -OutH 300 -Chroma $true
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/next_slot.png" -X 24 -Y 880 -W 160 -H 232 -OutW 184 -OutH 276 -Chroma $true
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/elixir_orb.png" -X 22 -Y 40 -W 172 -H 174 -OutW 256 -OutH 256 -Chroma $true
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/elixir_frame.png" -X 96 -Y 1230 -W 466 -H 90 -OutW 754 -OutH 78 -Chroma $true
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/deploy_ring.png" -X 202 -Y 914 -W 170 -H 172 -OutW 256 -OutH 256 -Chroma $true
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/banner_victory.png" -X 588 -Y 732 -W 390 -H 176 -OutW 768 -OutH 280 -Chroma $true
Export-Crop -Source "public/assets/generated/imagegen_ui_sheet_source.png" -Destination "public/assets/ui/banner_defeat.png" -X 588 -Y 900 -W 390 -H 176 -OutW 768 -OutH 280 -Chroma $true

Write-Output "Processed imagegen bitmap assets: arena, cards, unit keyframes, FX frames, and UI."
