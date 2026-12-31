param([switch]$Isolated)
$ErrorActionPreference = 'Stop'
$base = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content -LiteralPath (Join-Path $base 'codexpp.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$code = ($manifest.renderer | ForEach-Object { [IO.File]::ReadAllText((Join-Path $base $_)) }) -join "`n"
$code = $code.Replace('window.codexPlus.extension(ctx=>','extension(ctx=>')
$bridge = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'bridge.js'))
$bundle = Join-Path $PSScriptRoot 'theme.generated.js'
$exe = Join-Path $base 'Isolated-Star-Setup.exe'
$test = Join-Path $PSScriptRoot 'contrast-test.js'
$ico = Join-Path $base 'assets\launcher.ico'
$src = Join-Path $PSScriptRoot 'Launcher.cs'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
[IO.File]::WriteAllText($bundle,$bridge.Replace('/* THEME_BUNDLE */',$code))
$helper = Join-Path $PSScriptRoot 'Ad-Astra-Host.exe'
$common = Join-Path $PSScriptRoot 'CodexApp.cs'
$setup = Join-Path $PSScriptRoot 'Setup.cs'
$flags = @('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',
    '/reference:System.Web.Extensions.dll','/reference:System.Windows.Forms.dll',
    '/reference:System.Drawing.dll','/reference:Microsoft.CSharp.dll',"/win32icon:$ico")
try {
    & $csc @flags "/resource:$bundle,theme.js" "/resource:$test,contrast-test.js" "/out:$helper" $common $src
    if ($LASTEXITCODE -ne 0) { throw 'Helper build failed' }
    $resources = @("/resource:$helper,payload/Ad-Astra-Host.exe")
    $files = @('LICENSE','.agents/plugins/marketplace.json','plugins/ad-astra/.codex-plugin/plugin.json',
        'plugins/ad-astra/assets/icon.svg','plugins/ad-astra/skills/astra-help/SKILL.md',
        'plugins/ad-astra/skills/astra-help/colors/lunar.txt','plugins/ad-astra/skills/astra-help/colors/rhine.txt',
        'plugins/ad-astra/skills/astra-help/colors/monochrome.txt')
    foreach ($file in $files) {
        $resources += "/resource:$(Join-Path $base $file),payload/$file"
    }
    if ($Isolated) {
        $flags += '/define:ISOLATED_SETUP'
        $exe = Join-Path $PSScriptRoot 'Setup-test.exe'
    }
    & $csc @flags @resources "/out:$exe" $common $setup
    if ($LASTEXITCODE -ne 0) { throw 'Setup build failed' }
} finally {
    Remove-Item -LiteralPath $bundle,$helper -ErrorAction SilentlyContinue
}
