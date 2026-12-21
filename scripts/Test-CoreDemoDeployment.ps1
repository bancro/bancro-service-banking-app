$ErrorActionPreference = 'Stop'
# Isolated filesystem acceptance; IIS and public HTTP are mocked. No server writes.
$testRoot = Join-Path ([IO.Path]::GetTempPath()) ('bancro-core-demo-test-' + [guid]::NewGuid())
$hostingRoot = Join-Path $testRoot 'hosting'
$siteRoot = Join-Path $hostingRoot 'core.bancro.io\wwwroot'
$sourceRoot = Join-Path $testRoot 'release'
New-Item -ItemType Directory -Path $siteRoot, "$sourceRoot\assets" -Force | Out-Null
Set-Content -LiteralPath "$sourceRoot\index.html" -Value '<html>Bancro new login</html>'
Set-Content -LiteralPath "$sourceRoot\main.a123b456.js" -Value '/* synthetic compiled application */'
Set-Content -LiteralPath "$sourceRoot\assets\env.js" -Value 'window.env={};'
Set-Content -LiteralPath "$siteRoot\index.html" -Value '<html>previous frontend</html>'
Set-Content -LiteralPath "$siteRoot\web.config" -Value '<configuration><system.webServer><directoryBrowse enabled="false"/></system.webServer></configuration>'
$scriptText = Get-Content "$PSScriptRoot\Deploy-CoreDemo.ps1" -Raw
$scriptText = $scriptText.Replace('Import-Module WebAdministration','').Replace('C:\HostingSpaces\admin', $hostingRoot)
$scriptPath = Join-Path $testRoot 'deployment-under-test.ps1'
Set-Content -LiteralPath $scriptPath -Value $scriptText
$global:coreDemoTestRoot = $siteRoot
$global:coreDemoTestBinding = 'core.bancro.io'
function Get-Website {
    @{PhysicalPath=$global:coreDemoTestRoot;Bindings=@{Collection=@(@{protocol='https';bindingInformation="*:443:$global:coreDemoTestBinding"})}}
}
function Invoke-WebRequest {
    param($Uri,$TimeoutSec,[switch]$UseBasicParsing)
    if ($Uri -like '*deployment.json*') {
        if ($global:coreDemoTestFailVersion) { return @{StatusCode=200;Content='{"revision":"wrong"}'} }
        return @{StatusCode=200;Content=(Get-Content "$siteRoot\deployment.json" -Raw)}
    }
    if ($Uri -like '*assets/env.js*') { return @{StatusCode=200;Content=(Get-Content "$siteRoot\assets\env.js" -Raw)} }
    @{StatusCode=200;Content=(Get-Content "$siteRoot\index.html" -Raw)}
}
$revision = '1234567890123456789012345678901234567890'
& $scriptPath -Source $sourceRoot -Revision $revision
if ((Get-Content "$siteRoot\index.html" -Raw) -notmatch 'new login') { throw 'Publish failed' }
if ((Get-Content "$siteRoot\assets\env.js" -Raw) -notmatch "fineractApiUrl='https://bancro.io:8443'") { throw 'Backend binding failed' }
[xml]$config = Get-Content "$siteRoot\web.config" -Raw
if ($config.configuration.'system.webServer'.defaultDocument.files.add.value -ne 'index.html' -or
    $config.configuration.'system.webServer'.directoryBrowse.enabled -ne 'false') { throw 'IIS preservation failed' }
Write-Host 'PASS: static publication, backend destination, revision marker and preserved IIS settings.'
$previous = Get-Content "$siteRoot\assets\env.js" -Raw
Set-Content "$sourceRoot\index.html" '<html>Bancro rejected release</html>'
Set-Content "$sourceRoot\extra.txt" 'new file from rejected release'
$global:coreDemoTestFailVersion = $true
try { & $scriptPath -Source $sourceRoot -Revision ('a' * 40); throw 'Expected failure missing' }
catch { if ($_.Exception.Message -notmatch 'prior files restored') { throw } }
if ((Get-Content "$siteRoot\index.html" -Raw) -notmatch 'new login' -or
    (Get-Content "$siteRoot\assets\env.js" -Raw) -ne $previous -or
    (Test-Path "$siteRoot\extra.txt")) { throw 'Rollback failed' }
Write-Host 'PASS: wrong public version restores previous files and removes only newly added release files.'
$global:coreDemoTestFailVersion = $false
$global:coreDemoTestBinding = 'unconfigured.example'
try { & $scriptPath -Source $sourceRoot -Revision $revision; throw 'Expected failure missing' }
catch { if ($_.Exception.Message -notmatch 'HTTPS IIS binding') { throw } }
Write-Host 'PASS: absent HTTPS binding stops before publication.'
$global:coreDemoTestBinding = 'core.bancro.io'
$global:coreDemoTestRoot = Join-Path $hostingRoot 'bancro.io\wwwroot'
try { & $scriptPath -Source $sourceRoot -Revision $revision; throw 'Expected failure missing' }
catch { if ($_.Exception.Message -notmatch 'dedicated folder') { throw } }
Write-Host 'PASS: main Bancro website cannot be overwritten.'
$global:coreDemoTestRoot = $siteRoot
Set-Content "$sourceRoot\setup.ps1" '# non-static file'
try { & $scriptPath -Source $sourceRoot -Revision $revision; throw 'Expected failure missing' }
catch { if ($_.Exception.Message -notmatch 'static frontend files only') { throw } }
Write-Host 'PASS: non-static release rejected before writes.'
Write-Host "Synthetic test evidence retained at $testRoot"

