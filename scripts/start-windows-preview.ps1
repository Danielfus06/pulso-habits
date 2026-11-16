$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$url = 'http://127.0.0.1:4173'
try {
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    $ready = $false
    try { $health = Invoke-RestMethod "$url/pulso-health" -TimeoutSec 2; $ready = $health.app -eq 'pulso-preview' -and $health.root -eq $projectRoot } catch {}
    if (-not $ready) {
        $logs = Join-Path $projectRoot '.local\windows-preview'
        New-Item -ItemType Directory -Force $logs | Out-Null
        $server = Join-Path $projectRoot 'scripts\serve.cjs'
        $process = Start-Process -FilePath $node -ArgumentList ('"'+$server+'"') -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $logs 'server.log') -RedirectStandardError (Join-Path $logs 'server-error.log')
        for ($attempt=0; $attempt -lt 20; $attempt++) {
            try { $health = Invoke-RestMethod "$url/pulso-health" -TimeoutSec 1; $ready = $health.app -eq 'pulso-preview' -and $health.root -eq $projectRoot } catch {}
            if ($ready) { break }
            if ($process.HasExited) { throw 'No se pudo abrir el servidor local. El puerto 4173 puede estar ocupado. Consulta .local/windows-preview/server-error.log.' }
            Start-Sleep -Milliseconds 300
        }
    }
    if (-not $ready) { throw 'La vista previa no responde. Vuelve a intentarlo.' }
    Start-Process $url
    Write-Host 'Pulso esta abierto en tu navegador. Puedes probar habitos, graficos y enfoque.'
    Write-Host 'El uso del movil se registra manualmente aqui. Para uso automatico y bloqueo real, utiliza Pulso - Android.'
} catch { Write-Host $_.Exception.Message -ForegroundColor Red; exit 1 }
