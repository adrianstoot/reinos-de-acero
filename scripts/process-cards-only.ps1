$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

function P([string]$relative) {
  return Join-Path $root $relative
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

function Export-Card {
  param(
    [System.Drawing.Image]$SourceImage,
    [string]$Destination,
    [int]$X,
    [int]$Y
  )

  $destinationPath = P $Destination
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destinationPath) | Out-Null
  $cropW = 360
  $cropH = 512
  $crop = New-Object System.Drawing.Bitmap $cropW, $cropH, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  try {
    $graphics = [System.Drawing.Graphics]::FromImage($crop)
    try {
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
      $graphics.DrawImage(
        $SourceImage,
        (New-Object System.Drawing.Rectangle 0, 0, $cropW, $cropH),
        (New-Object System.Drawing.Rectangle $X, $Y, $cropW, $cropH),
        [System.Drawing.GraphicsUnit]::Pixel
      )
    } finally {
      $graphics.Dispose()
    }

    Clear-Chroma-From-Borders -Bitmap $crop -W $cropW -H $cropH

    $out = New-Object System.Drawing.Bitmap 512, 768, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
      $g2 = [System.Drawing.Graphics]::FromImage($out)
      try {
        $g2.Clear([System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        $g2.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g2.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g2.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g2.DrawImage($crop, (New-Object System.Drawing.Rectangle 0, 0, 512, 768))
      } finally {
        $g2.Dispose()
      }
      Clear-Chroma-From-Borders -Bitmap $out -W 512 -H 768
      $out.Save($destinationPath, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $out.Dispose()
    }
  } finally {
    $crop.Dispose()
  }
}

$source = [System.Drawing.Image]::FromFile((P "public/assets/generated/imagegen_cards_sheet_source.png"))
try {
  $cardIds = @("archer", "lancer", "cavalry", "mage", "guard", "arrows", "lightning", "fireball")
  for ($i = 0; $i -lt $cardIds.Count; $i++) {
    $col = $i % 4
    $row = [Math]::Floor($i / 4)
    $cellX = [Math]::Round($col * 1536 / 4)
    $cellY = [Math]::Round($row * 1024 / 2)
    Export-Card -SourceImage $source -Destination "public/assets/cards/card_$($cardIds[$i])_full.png" -X ($cellX + 12) -Y $cellY
  }
} finally {
  $source.Dispose()
}

Write-Output "Processed tight imagegen card crops."
