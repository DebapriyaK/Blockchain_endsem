param([string]$DeckPath = 'D:\College Stuff\Sem 7\Blockchain\Prj\presentations\final-review-2026-12-04\output\Tracework_Final_Review.pptx', [string]$RenderFolder = 'native-final-renders')
$ErrorActionPreference = 'Stop'
$presentationRoot = 'D:\College Stuff\Sem 7\Blockchain\Prj\presentations\final-review-2026-12-04'
$renderRoot = Join-Path (Join-Path $presentationRoot 'build') $RenderFolder
New-Item -ItemType Directory -Path $renderRoot -Force | Out-Null
$powerPoint = $null
$readDeck = $null
try {
    $powerPoint = New-Object -ComObject PowerPoint.Application
    $readDeck = $powerPoint.Presentations.Open($DeckPath, -1, 0, 0)
    $checks = @()
    foreach ($slide in $readDeck.Slides) {
        $slide.Export((Join-Path $renderRoot ('slide-{0:D2}.png' -f $slide.SlideIndex)), 'PNG', 1200, 900)
        $names = @($slide.Shapes | ForEach-Object { $_.Name })
        $borderShape = $slide.Shapes.Item('Red Border')
        $logoShape = $slide.Shapes.Item('Institution Logo')
        $borderLeft = [double]$borderShape.Left
        $logoLeft = [double]$logoShape.Left
        $borderShape.Left = $borderLeft + 1
        $borderMoved = ([Math]::Abs($borderShape.Left - ($borderLeft + 1)) -lt 0.01)
        $borderShape.Left = $borderLeft
        $logoShape.Left = $logoLeft + 1
        $logoMoved = ([Math]::Abs($logoShape.Left - ($logoLeft + 1)) -lt 0.01)
        $logoShape.Left = $logoLeft
        $checks += [PSCustomObject]@{ Slide = $slide.SlideIndex; Border = ($names -contains 'Red Border'); Logo = ($names -contains 'Institution Logo'); Shapes = $slide.Shapes.Count; BorderMovable = $borderMoved; LogoMovable = $logoMoved }
    }
    $checks | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $presentationRoot 'build\native-powerpoint-checks.json') -Encoding utf8
    Write-Output ('PowerPoint opened the final export and rendered {0} slides read-only' -f $readDeck.Slides.Count)
} finally {
    if ($null -ne $readDeck) { $readDeck.Saved = -1; $readDeck.Close(); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($readDeck) | Out-Null }
    if ($null -ne $powerPoint) { $powerPoint.Quit(); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($powerPoint) | Out-Null }
}
