# sample-photo.ps1 — one-time local helper (Windows / System.Drawing)
#
# Samples the supplied portrait photograph into a 44x52 cell grid at 4x
# subpixel resolution (176x208 pixels). The Node builder classifies
# background-like subpixels, averages only genuine foreground color per cell
# and removes the white-background fringe that caused halos in dark mode.
#
# The photo never enters the repository: only the derived, quantized
# data/portrait.json (palette + 44x52 grid) is committed.
#
# Usage (from the repo root):
#   powershell -ExecutionPolicy Bypass -File scripts/tools/sample-photo.ps1 `
#     -PhotoPath "<path-to-your-photo.jpg>"
#
# Replace <path-to-your-photo.jpg> with your own local image path (keep the
# quotes if it contains spaces). The default crop window below was tuned for
# the approved portrait; adjust -CropX, -CropY, -CropW and -CropH for a
# different photo or dimensions.

param(
  [Parameter(Mandatory = $true)][string]$PhotoPath,
  [string]$OutPath = "previews/refined/portrait-samples.json",
  [int]$Cols = 44,
  [int]$Rows = 52,
  [int]$Scale = 4,
  # Default crop window in source-photo pixels (tuned for the approved
  # portrait: hair top ~row 2, ear span ~cols 6..37, chin ~row 43, collar and
  # shoulders to the frame edge). Adjust these for your own photo dimensions.
  [int]$CropX = 105,
  [int]$CropY = 55,
  [int]$CropW = 596,
  [int]$CropH = 705
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$resolvedPhoto = (Resolve-Path -LiteralPath $PhotoPath).Path
$outFull = [System.IO.Path]::GetFullPath($OutPath)
$outDir = [System.IO.Path]::GetDirectoryName($outFull)
if (-not (Test-Path -LiteralPath $outDir)) {
  New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}

$sw = $Cols * $Scale
$sh = $Rows * $Scale

$src = [System.Drawing.Image]::FromFile($resolvedPhoto)
try {
  $srcW = $src.Width
  $srcH = $src.Height
  if ($srcW -lt ($CropX + $CropW) -or $srcH -lt ($CropY + $CropH)) {
    throw "Crop window exceeds image bounds ($srcW x $srcH)."
  }

  $small = New-Object System.Drawing.Bitmap($sw, $sh, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  try {
    $g = [System.Drawing.Graphics]::FromImage($small)
    try {
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $g.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
      $srcRect = New-Object System.Drawing.Rectangle($CropX, $CropY, $CropW, $CropH)
      $dstRect = New-Object System.Drawing.Rectangle(0, 0, $sw, $sh)
      $g.DrawImage($src, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    }
    finally {
      $g.Dispose()
    }

    $pixels = New-Object System.Collections.Generic.List[object]
    for ($y = 0; $y -lt $sh; $y++) {
      for ($x = 0; $x -lt $sw; $x++) {
        $p = $small.GetPixel($x, $y)
        $pixels.Add(@([int]$p.R, [int]$p.G, [int]$p.B))
      }
    }

    $payload = [ordered]@{
      source = [System.IO.Path]::GetFileName($resolvedPhoto)
      width  = $srcW
      height = $srcH
      crop   = [ordered]@{ x = $CropX; y = $CropY; w = $CropW; h = $CropH }
      cols   = $Cols
      rows   = $Rows
      scale  = $Scale
      pixels = $pixels
    }
    $json = $payload | ConvertTo-Json -Depth 6 -Compress
    [System.IO.File]::WriteAllText($outFull, $json, (New-Object System.Text.UTF8Encoding($false)))
    Write-Output ("Sampled {0} x {1} cells at {2}x subpixels ({3}x{4} px) -> {5}" -f $Cols, $Rows, $Scale, $sw, $sh, $outFull)
  }
  finally {
    $small.Dispose()
  }
}
finally {
  $src.Dispose()
}
