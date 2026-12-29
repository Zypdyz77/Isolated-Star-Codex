$ErrorActionPreference = 'Stop'
$base = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content -LiteralPath (Join-Path $base 'codexpp.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$code = ($manifest.renderer | ForEach-Object { [IO.File]::ReadAllText((Join-Path $base $_)) }) -join "`n"
$code = $code.Replace('window.codexPlus.extension(ctx=>','extension(ctx=>')
$bridge = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'bridge.js'))
$bundle = Join-Path $PSScriptRoot 'theme.generated.js'
$exe = Join-Path $base 'Ad-Astra-Launcher-v1.1.exe'
$test = Join-Path $PSScriptRoot 'contrast-test.js'
$ico = Join-Path $base 'assets\launcher.ico'
$src = Join-Path $PSScriptRoot 'Launcher.cs'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
[IO.File]::WriteAllText($bundle,$bridge.Replace('/* THEME_BUNDLE */',$code))
try {
    & $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /reference:System.Web.Extensions.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "/resource:$bundle,theme.js" "/resource:$test,contrast-test.js" "/win32icon:$ico" "/out:$exe" $src
    if ($LASTEXITCODE -ne 0) {throw 'Build failed'}
} finally {Remove-Item -LiteralPath $bundle}
