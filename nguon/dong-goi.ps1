# Gop form khach khai thanh mot file HTML duy nhat. Chay lai sau khi sua tien-ich\lib hoac nguon\form.html.
$root = Split-Path $PSScriptRoot -Parent
$lib = Join-Path $root 'tien-ich\lib'
$utf8 = New-Object Text.UTF8Encoding($false)
$fonts = ''
foreach ($w in @(@(400, 'Regular'), @(600, 'SemiBold'), @(700, 'Bold'))) {
  $b = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $root "tien-ich\fonts\SVN-Jeko-$($w[1]).otf")))
  $fonts += "@font-face{font-family:'SVN-Jeko';font-weight:$($w[0]);src:url(data:font/otf;base64,$b)}`n"
}
$src = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'form.html'), $utf8)
$css = [IO.File]::ReadAllText((Join-Path $lib 'ui.css'), $utf8)
# Moi nuoc mot file: ten file, bo cau hoi, tieu de
$kt = 'Khai th' + [char]0x00F4 + 'ng tin '   # 'Khai thong tin ' co dau, viet bang ma de PowerShell 5 doc dung
foreach ($f in @(@('khach-khai-ds160.html', 'schema', ('Visa M' + [char]0x1EF9 + ' ' + [char]0x00B7 + ' DS-160')), @('khach-khai-uc.html', 'schema-uc', ('Visa ' + [char]0x00DA + 'c ' + [char]0x00B7 + ' Subclass 600')), @('khach-khai-anh.html', 'schema-uk', ('Visa Anh ' + [char]0x00B7 + ' Standard Visitor')), @('khach-khai-schengen.html', 'schema-eu', ('Visa Schengen ' + [char]0x00B7 + ' Ng' + [char]0x1EAF + 'n h' + [char]0x1EA1 + 'n')), @('khach-khai-trung-quoc.html', 'schema-cn', ('Visa Trung Qu' + [char]0x1ED1 + 'c ' + [char]0x00B7 + ' COVA')), @('khach-khai-han-quoc.html', 'schema-kr', ('Visa H' + [char]0x00E0 + 'n Qu' + [char]0x1ED1 + 'c ' + [char]0x00B7 + ' Ng' + [char]0x1EAF + 'n h' + [char]0x1EA1 + 'n')), @('khach-khai-canada.html', 'schema-ca', ('Visa Canada ' + [char]0x00B7 + ' Du l' + [char]0x1ECB + 'ch')), @('khach-khai-new-zealand.html', 'schema-nz', ('Visa New Zealand ' + [char]0x00B7 + ' Visitor')))) {
  $js = ''
  foreach ($n in 'codes', $f[1], 'core', 'xlsx', 'import-mau-cu', 'ui', 'travel', 'scan') { $js += [IO.File]::ReadAllText((Join-Path $lib "$n.js"), $utf8) + "`n" }
  $html = $src.Replace($kt + 'DS-160', $f[2]).Replace('/*FONTS*/', $fonts).Replace('/*CSS*/', $css).Replace('/*JS*/', $js)
  $out = Join-Path $root $f[0]
  [IO.File]::WriteAllText($out, $html, $utf8)
  "Da tao $out ($([math]::Round((Get-Item $out).Length / 1KB)) KB)"
}
