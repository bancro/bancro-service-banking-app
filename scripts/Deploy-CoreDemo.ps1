[CmdletBinding()]
param(
    [Parameter(Mandatory)][string]$Source,
    [Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{40}$')][string]$Revision
)
$ErrorActionPreference = 'Stop'
$hostName = 'core.bancro.io'
$backend = 'https://bancro.io:8443'
$hostingRoot = 'C:\HostingSpaces\admin\'
$backupRoot = 'C:\HostingSpaces\admin\core-demo-backups'
Import-Module WebAdministration
$sites = @(Get-Website | Where-Object {
    @($_.Bindings.Collection | Where-Object {
        $_.protocol -eq 'https' -and ($_.bindingInformation -split ':')[-1] -eq $hostName
    }).Count -gt 0
})
if ($sites.Count -ne 1) {
    throw 'Configure one existing HTTPS IIS binding for core.bancro.io first. DNS, certificates and bindings were not changed.'
}
$destination = [IO.Path]::GetFullPath([Environment]::ExpandEnvironmentVariables($sites[0].PhysicalPath)).TrimEnd('\')
if (!$destination.StartsWith($hostingRoot, [StringComparison]::OrdinalIgnoreCase) -or
    $destination -eq $hostingRoot.TrimEnd('\') -or
    $destination -eq ($hostingRoot + 'bancro.io\wwwroot') -or
    $destination.StartsWith($backupRoot, [StringComparison]::OrdinalIgnoreCase)) {
    throw 'The core-demo webroot must be a dedicated folder inside the approved hosting area, separate from the Bancro website and backend.'
}
$sourceRoot = (Resolve-Path -LiteralPath $Source).Path.TrimEnd('\')
if ($sourceRoot -eq $destination -or $destination.StartsWith($sourceRoot + '\', [StringComparison]::OrdinalIgnoreCase) -or
    $sourceRoot.StartsWith($destination + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Release and destination must be separate folders.' }
foreach ($required in @('index.html', 'assets\env.js')) {
    if (!(Test-Path -LiteralPath (Join-Path $sourceRoot $required) -PathType Leaf)) { throw "Missing frontend build file: $required" }
}
if (!(Get-ChildItem -LiteralPath $sourceRoot -File | Where-Object { $_.Name -match '^main(?:[.-][a-zA-Z0-9_-]+)?\.js$' })) {
    throw 'Missing compiled frontend main JavaScript bundle.'
}
if ((Get-Content -LiteralPath (Join-Path $sourceRoot 'index.html') -Raw) -notmatch 'Bancro') { throw 'Expected Bancro frontend content is missing.' }
if (Get-ChildItem -LiteralPath $sourceRoot -Recurse -Force | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) {
    throw 'Release must not contain filesystem links.'
}
$files = @(Get-ChildItem -LiteralPath $sourceRoot -Recurse -File)
if ($files | Where-Object { $_.Name -eq 'web.config' -or $_.Extension -in @('.exe','.dll','.ps1','.aspx','.cmd','.bat') -or $_.Name -like '.env*' }) {
    throw 'Release must contain static frontend files only.'
}
if (Test-Path -LiteralPath $destination) {
    if ((Get-Item -LiteralPath $destination -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Webroot must not be a filesystem link.' }
    if (Get-ChildItem -LiteralPath $destination -Recurse -Force | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) { throw 'Webroot contains filesystem links.' }
}
New-Item -ItemType Directory -Path $destination -Force | Out-Null
$backup = Join-Path $backupRoot ((Get-Date -Format 'yyyyMMdd-HHmmss') + '-' + $Revision.Substring(0,7) + '-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $backup -Force | Out-Null
Get-ChildItem -LiteralPath $destination -Force | Copy-Item -Destination $backup -Recurse -Force
$added = [Collections.Generic.List[string]]::new()
$utf8 = New-Object Text.UTF8Encoding($false)
try {
    foreach ($file in ($files | Sort-Object @{Expression={if ($_.Name -eq 'index.html') {1} else {0}}})) {
        $relative = $file.FullName.Substring($sourceRoot.Length + 1)
        $target = [IO.Path]::GetFullPath((Join-Path $destination $relative))
        if (!$target.StartsWith($destination + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Release target escaped the webroot.' }
        if (!(Test-Path -LiteralPath $target)) { $added.Add($target) }
        New-Item -ItemType Directory -Path (Split-Path $target) -Force | Out-Null
        Copy-Item -LiteralPath $file.FullName -Destination $target -Force
        if ((Get-FileHash -LiteralPath $file.FullName).Hash -ne (Get-FileHash -LiteralPath $target).Hash) { throw "Copy verification failed: $relative" }
    }
    # Explicit browser routing; no backend configuration, credentials or tenant data are changed.
    $envPath = Join-Path $destination 'assets\env.js'
    [IO.File]::AppendAllText($envPath, "`n(function(w){w.env=w.env||{};w.env.fineractApiUrl='$backend';w.env.fineractApiUrls='$backend';w.env.baseApiUrl='$backend';})(window);`n", $utf8)
    $configPath = Join-Path $destination 'web.config'
    if (Test-Path -LiteralPath $configPath) { [xml]$config = Get-Content -LiteralPath $configPath -Raw }
    else { [xml]$config = '<configuration><system.webServer/></configuration>'; $added.Add($configPath) }
    $server = $config.SelectSingleNode('/configuration/system.webServer')
    if (!$server) { $server = $config.DocumentElement.AppendChild($config.CreateElement('system.webServer')) }
    $default = $server.SelectSingleNode('defaultDocument')
    if (!$default) { $default = $server.AppendChild($config.CreateElement('defaultDocument')) }
    $default.SetAttribute('enabled','true')
    $defaults = $default.SelectSingleNode('files')
    if (!$defaults) { $defaults = $default.AppendChild($config.CreateElement('files')) }
    $defaults.RemoveAll()
    [void]$defaults.AppendChild($config.CreateElement('clear'))
    $index = $config.CreateElement('add'); $index.SetAttribute('value','index.html'); [void]$defaults.AppendChild($index)
    $config.Save($configPath)
    $markerPath = Join-Path $destination 'deployment.json'
    if (!(Test-Path -LiteralPath $markerPath)) { $added.Add($markerPath) }
    $marker = @{revision=$Revision;branch='core-demo';backend=$backend;deployedAt=(Get-Date).ToUniversalTime().ToString('o')} | ConvertTo-Json
    [IO.File]::WriteAllText($markerPath,$marker,$utf8)
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $response = Invoke-WebRequest -Uri "https://$hostName/?revision=$Revision" -UseBasicParsing -TimeoutSec 30
    if ($response.StatusCode -ne 200 -or $response.Content -notmatch 'Bancro') { throw 'The published login page failed its HTTP check.' }
    $live = (Invoke-WebRequest -Uri "https://$hostName/deployment.json?revision=$Revision" -UseBasicParsing -TimeoutSec 30).Content.TrimStart([char]0xFEFF) | ConvertFrom-Json
    if ($live.revision -ne $Revision -or $live.backend -ne $backend) { throw 'The public deployment marker does not match this release.' }
    $liveEnv = (Invoke-WebRequest -Uri "https://$hostName/assets/env.js?revision=$Revision" -UseBasicParsing -TimeoutSec 30).Content
    if (!$liveEnv.Contains("fineractApiUrl='$backend'")) { throw 'The public frontend is not configured for the Bancro backend.' }
    Write-Host "Published and verified $Revision at https://$hostName. Backend: $backend. Backup: $backup. DNS and bindings unchanged."
} catch {
    foreach ($path in $added) {
        $resolved = [IO.Path]::GetFullPath($path)
        if (!$resolved.StartsWith($destination + '\',[StringComparison]::OrdinalIgnoreCase)) { throw 'Rollback path escaped the webroot.' }
        if (Test-Path -LiteralPath $resolved -PathType Leaf) { Remove-Item -LiteralPath $resolved -Force }
    }
    Get-ChildItem -LiteralPath $backup -Force | Copy-Item -Destination $destination -Recurse -Force
    throw "Deployment failed; prior files restored from $backup. $($_.Exception.Message)"
}
