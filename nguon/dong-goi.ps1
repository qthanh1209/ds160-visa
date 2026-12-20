# Gop form khach khai thanh mot file HTML duy nhat. Chay lai sau khi sua tien-ich\lib hoac nguon\form.html.
$root = Split-Path $PSScriptRoot -Parent
$lib = Join-Path $root 'tien-ich\lib'
$utf8 = New-Object Text.UTF8Encoding($false)
$fonts = ''
foreach ($w in @(@(400, 'Regular'), @(600, 'SemiBold'), @(700, 'Bold'))) {
  $b = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root "tien-ich\fonts\SVN-Jeko-$($w[1]).otf")))
  $fonts += "@font-face{font-family:'SVN-Jeko';font-weight:$($w[0]);src:url(data:font/otf;base64,$b)}`n"
}
$js = ''
foreach ($n in 'codes', 'schema', 'core', 'xlsx', 'import-mau-cu', 'ui', 'travel', 'scan') { $js += [IO.File]::ReadAllText((Join-Path $lib "$n.js"), $utf8) + "`n" }
$html = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'form.html'), $utf8)
$html = $html.Replace('/*FONTS*/', $fonts).Replace('/*CSS*/', [IO.File]::ReadAllText((Join-Path $lib 'ui.css'), $utf8)).Replace('/*JS*/', $js)
$out = Join-Path $root 'khach-khai-ds160.html'
[IO.File]::WriteAllText($out, $html, $utf8)
"Da tao $out ($([math]::Round((Get-Item $out).Length / 1KB)) KB)"
