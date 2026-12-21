$ErrorActionPreference = 'Stop'
Import-Module WebAdministration
$domain = 'core.bancro.io'
$sites = @(Get-Website | Where-Object {
    @($_.Bindings.Collection | Where-Object { ($_.bindingInformation -split ':')[-1] -eq $domain }).Count -gt 0
})
foreach ($site in $sites) {
    Write-Host ('SITE ' + (@{name=$site.Name;id=$site.Id;path=$site.PhysicalPath} | ConvertTo-Json -Compress))
    foreach ($binding in $site.Bindings.Collection | Where-Object { ($_.bindingInformation -split ':')[-1] -eq $domain }) {
        Write-Host ('BINDING ' + (@{protocol=$binding.protocol;binding=$binding.bindingInformation;store=$binding.certificateStoreName;thumbprint=[string]$binding.certificateHash} | ConvertTo-Json -Compress))
    }
}
foreach ($store in @('Cert:\LocalMachine\My','Cert:\LocalMachine\WebHosting')) {
    if (Test-Path $store) {
        Get-ChildItem $store | Where-Object { @($_.DnsNameList.Unicode) -contains $domain } | ForEach-Object {
            Write-Host ('CERTIFICATE ' + (@{subject=$_.Subject;dns=@($_.DnsNameList.Unicode);issuer=$_.Issuer;expires=$_.NotAfter.ToUniversalTime().ToString('o');thumbprint=$_.Thumbprint} | ConvertTo-Json -Compress))
        }
    }
}
$executables = [Collections.Generic.List[string]]::new()
Get-ScheduledTask | Where-Object { $_.TaskName -match 'win.acme|wacs|letsencrypt' } | ForEach-Object {
    Write-Host ('RENEWAL_TASK ' + (@{name=$_.TaskName;state=[string]$_.State} | ConvertTo-Json -Compress))
    foreach ($action in $_.Actions) {
        if ($action.Execute -match 'wacs\.exe"?$') {
            $executables.Add(([Environment]::ExpandEnvironmentVariables($action.Execute)).Trim('"'))
        }
    }
}
foreach ($root in @('C:\','C:\Tools','C:\Program Files','C:\Program Files (x86)')) {
    if (Test-Path $root) {
        Get-ChildItem -LiteralPath $root -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match 'win.acme|wacs|letsencrypt' } | ForEach-Object {
            Get-ChildItem -LiteralPath $_.FullName -Filter wacs.exe -File -Recurse -ErrorAction SilentlyContinue | ForEach-Object { $executables.Add($_.FullName) }
        }
    }
}
$executables | Sort-Object -Unique | ForEach-Object { Write-Host "WACS_PATH $_" }
$configRoot = Join-Path $env:ProgramData 'win-acme'
if (Test-Path $configRoot) {
    Get-ChildItem $configRoot -Filter '*.renewal.json' -Recurse -File | ForEach-Object {
        $renewal = Get-Content -LiteralPath $_.FullName -Raw | ConvertFrom-Json
        # Only public source identifiers; never emit account keys, validation credentials or private certificates.
        $sourceText = $renewal.TargetPluginOptions | ConvertTo-Json -Depth 8 -Compress
        if ($renewal.FriendlyName -like "*$domain*" -or $sourceText -like "*$domain*") {
            Write-Host ('RENEWAL ' + (@{id=$renewal.Id;friendlyName=$renewal.FriendlyName;configFile=$_.FullName;target=$renewal.TargetPluginOptions;installationPlugins=@($renewal.InstallationPluginOptions | ForEach-Object { $_.Plugin })} | ConvertTo-Json -Depth 8 -Compress))
        }
    }
}
