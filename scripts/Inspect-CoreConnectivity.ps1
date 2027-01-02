$ErrorActionPreference = 'Stop'
# Read-only diagnostics. Never print credentials, request bodies, JVM arguments or raw application logs.
$report = [ordered]@{ checkedAtUtc = [DateTime]::UtcNow.ToString('o') }
$os = Get-CimInstance Win32_OperatingSystem
$report.memory = @{ freeMB = [math]::Round($os.FreePhysicalMemory / 1024); totalMB = [math]::Round($os.TotalVisibleMemorySize / 1024) }
$report.java = @(Get-Process java -ErrorAction SilentlyContinue | ForEach-Object {
    @{ pid = $_.Id; startedUtc = $_.StartTime.ToUniversalTime().ToString('o'); workingSetMB = [math]::Round($_.WorkingSet64 / 1MB); cpuSeconds = $_.CPU }
})
$report.listeners = @(Get-NetTCPConnection -LocalPort 8443 -State Listen -ErrorAction SilentlyContinue | Select-Object LocalAddress, LocalPort, OwningProcess)
$probes = @()
foreach ($route in @('loopback', 'public')) {
    for ($i = 0; $i -lt 3; $i++) {
        $arguments = @('-sS', '-o', 'NUL', '--connect-timeout', '5', '--max-time', '12', '-w', '%{http_code} %{time_connect} %{time_appconnect} %{time_starttransfer}')
        if ($route -eq 'loopback') { $arguments += @('--resolve', 'bancro.io:8443:127.0.0.1') }
        $arguments += 'https://bancro.io:8443/fineract-provider/actuator/health'
        $timing = & curl.exe @arguments 2>$null
        $probes += @{ route = $route; exitCode = $LASTEXITCODE; timing = "$timing" }
    }
}
$report.probes = $probes
$report.recentLogSignals = @(Get-ChildItem -LiteralPath 'C:\fineract-core' -Filter '*.log' -File -Recurse -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTime -gt (Get-Date).AddDays(-1) } | Select-Object -First 8 | ForEach-Object {
        $tail = Get-Content -LiteralPath $_.FullName -Tail 1000 -ErrorAction SilentlyContinue
        @{ modifiedUtc = $_.LastWriteTimeUtc.ToString('o'); outOfMemory = @($tail | Select-String 'OutOfMemoryError').Count; poolTimeout = @($tail | Select-String 'Connection is not available|HikariPool.*[Tt]imeout').Count; startup = @($tail | Select-String 'Started .* in .* seconds').Count; connectionTimeout = @($tail | Select-String 'SocketTimeoutException|ConnectException').Count }
    })
$report | ConvertTo-Json -Depth 6
