param([string]$Cli = (Get-Command codex.exe -ErrorAction Stop).Source)
$ErrorActionPreference = 'Stop'
$base = Split-Path -Parent $PSScriptRoot
$testDir = Join-Path ([IO.Path]::GetTempPath()) ("Ad-Astra-Setup-"+[guid]::NewGuid().ToString('N'))
$priorHome = $env:CODEX_HOME
$priorCli = $env:ASTRA_TEST_CLI
$setup = Join-Path $PSScriptRoot 'Setup-test.exe'
function Assert-AstraTest($OK, $Step) {
    if (!$OK) { throw "FAIL $Step" }
    Write-Output "PASS $Step"
}
function Invoke-AstraTest($Exe, $Arguments, $Expected=0) {
    $output = & $Exe @Arguments 2>&1 | Out-String
    if ($LASTEXITCODE -ne $Expected) { throw "$Exe $Arguments failed ($LASTEXITCODE) $output" }
}
try {
    & (Join-Path $PSScriptRoot 'build.ps1') -Isolated
    $env:CODEX_HOME = (New-Item -ItemType Directory -Path $testDir).FullName
    $env:ASTRA_TEST_CLI = $Cli
    New-Item -ItemType File -Path (Join-Path $testDir '.test-only') | Out-Null
    $file = Join-Path $testDir 'Codex.lnk'
    $config = Join-Path $testDir 'config.toml'
    $root = Join-Path $testDir 'isolated-install'
    $helper = Join-Path $root 'Ad-Astra-Host.exe'
    $shell = New-Object -ComObject WScript.Shell
    $link = $shell.CreateShortcut($file)
    $link.TargetPath = Join-Path $env:WINDIR 'explorer.exe'
    $link.Arguments = 'shell:AppsFolder\OpenAI.Codex_2p2nqsd0c76g0!App'
    $link.IconLocation = "$env:WINDIR\explorer.exe,0"
    $link.Save()
    $hash = (Get-FileHash $file).Hash
    Invoke-AstraTest $setup @('--install',$file)
    $installed = $shell.CreateShortcut($file)
    Assert-AstraTest ((Get-FileHash $installed.TargetPath).Hash -eq (Get-FileHash $helper).Hash -and !$installed.Arguments -and $installed.IconLocation -eq $link.IconLocation) 'same link and icon'
    Invoke-AstraTest $helper @('--check-plugin')
    [IO.File]::WriteAllText($config,[IO.File]::ReadAllText($config).Replace('enabled = true','enabled = false'))
    Invoke-AstraTest $setup @('--install',$file)
    Invoke-AstraTest $helper @('--check-plugin') 2
    Assert-AstraTest ((Get-FileHash (Join-Path $root 'Codex.lnk.bak')).Hash -eq $hash) 'repair retains original backup and disabled preference'
    Invoke-AstraTest $setup @('--uninstall')
    Assert-AstraTest (!(Test-Path $root) -and (Get-FileHash $file).Hash -eq $hash -and !([IO.File]::ReadAllText($config) -match 'astra-local')) 'fresh install rollback'
    Invoke-AstraTest $Cli @('plugin','marketplace','add',$base,'--json')
    Invoke-AstraTest $Cli @('plugin','add','ad-astra@astra-local','--json')
    [IO.File]::WriteAllText($config,[IO.File]::ReadAllText($config).Replace('enabled = true','enabled = false'))
    $hashConfig = (Get-FileHash $config).Hash
    Invoke-AstraTest $setup @('--install',$file)
    Invoke-AstraTest $helper @('--check-plugin') 2
    Invoke-AstraTest $setup @('--uninstall')
    Assert-AstraTest ((Get-FileHash $config).Hash -eq $hashConfig -and (Get-FileHash $file).Hash -eq $hash) 'manual marketplace and disabled plugin preserved'
    $link.Arguments = 'unrelated'
    $link.Save()
    $hash = (Get-FileHash $file).Hash
    $ErrorActionPreference = 'Continue'
    Invoke-AstraTest $setup @('--install',$file) 1
    $ErrorActionPreference = 'Stop'
    Assert-AstraTest (!(Test-Path $root) -and (Get-FileHash $file).Hash -eq $hash) 'reject unrelated target'
} finally {
    $env:CODEX_HOME = $priorHome
    $env:ASTRA_TEST_CLI = $priorCli
    if ((Test-Path -LiteralPath (Join-Path $testDir '.test-only')) -and
        ([IO.Path]::GetFullPath($testDir) -eq (Join-Path ([IO.Path]::GetTempPath()) (Split-Path $testDir -Leaf))) -and
        ((Split-Path $testDir -Leaf) -match '^Ad-Astra-Setup-[a-f0-9]{32}$')) {
        Remove-Item -LiteralPath $testDir -Recurse -Force
    }
}
