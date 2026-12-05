$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
$emulator = Join-Path $sdk 'emulator\emulator.exe'
$adb = Join-Path $sdk 'platform-tools\adb.exe'
$apk = Join-Path $projectRoot 'release\Pulso-Android-1.4.1-debug.apk'
$avdName = 'Pulso_Demo'
$serial = 'emulator-5562'
$demoRoot = Join-Path $projectRoot '.local\android-demo'
$avdRoot = Join-Path $demoRoot 'avd'
$deviceRoot = Join-Path $avdRoot "$avdName.avd"
$started = $null

function Invoke-Adb {
    $output = & $adb -s $serial @args 2>&1
    if ($LASTEXITCODE -ne 0) { throw ($output -join "`n") }
    return ($output -join "`n").Trim()
}

try {
    foreach ($file in @($emulator,$adb)) {
        if (-not (Test-Path -LiteralPath $file)) { throw 'Falta Android Emulator o Platform Tools. Instalalos desde el SDK Manager de Android Studio.' }
    }
    if (-not (Test-Path -LiteralPath $apk)) { throw 'Falta release/Pulso-Android-1.4.1-debug.apk. Genera la app con npm run build:android.' }
    $images = @(Get-ChildItem (Join-Path $sdk 'system-images') -Recurse -Filter 'system.img' -ErrorAction SilentlyContinue | Where-Object { $_.Directory.Name -eq 'x86_64' -and $_.Directory.Parent.Parent.Name -match '^android-(\d+)' -and [int]$Matches[1] -ge 26 } | Sort-Object FullName -Descending)
    if ($images.Count -eq 0) { throw 'Instala una imagen Android x86_64 (API 26 o posterior) desde Device Manager de Android Studio.' }
    New-Item -ItemType Directory -Path $deviceRoot -Force | Out-Null
    $configPath = Join-Path $deviceRoot 'config.ini'
    if (-not (Test-Path -LiteralPath $configPath)) {
        $imagePath = $images[0].Directory.FullName
        $target = $images[0].Directory.Parent.Parent.Name
        $tag = $images[0].Directory.Parent.Name
        $config = @"
AvdId=$avdName
avd.ini.displayname=Pulso - Android de prueba
avd.ini.encoding=UTF-8
abi.type=x86_64
hw.cpu.arch=x86_64
hw.cpu.ncore=4
hw.ramSize=2048
hw.lcd.width=1080
hw.lcd.height=1920
hw.lcd.density=420
hw.keyboard=yes
hw.mainKeys=no
hw.gpu.enabled=yes
hw.gpu.mode=swiftshader
hw.audioInput=no
hw.camera.back=none
hw.camera.front=none
hw.battery=yes
hw.accelerometer=yes
disk.dataPartition.size=4G
hw.sdCard=no
image.sysdir.1=$imagePath\
tag.id=$tag
target=$target
skin.dynamic=yes
skin.name=1080x1920
showDeviceFrame=no
fastboot.forceColdBoot=yes
"@
        [System.IO.File]::WriteAllText($configPath,$config)
    }
    # Rebuild the index with the current path if the project folder was renamed.
    [System.IO.File]::WriteAllText((Join-Path $avdRoot "$avdName.ini"),"avd.ini.encoding=UTF-8`npath=$deviceRoot`n")
    & $adb start-server | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo iniciar la conexion con Android.' }
    $devices = & $adb devices
    $existing = @($devices | Where-Object { $_ -match "^$serial\s" })
    if ($existing.Count -gt 0) {
        $runningName = Invoke-Adb emu avd name
        if (($runningName -split "`n")[0].Trim() -ne $avdName) { throw 'El puerto 5562 esta ocupado por otro emulador. Cierra ese dispositivo antes de abrir Pulso.' }
        Write-Host 'El telefono virtual de Pulso ya esta abierto.'
    } else {
        Write-Host 'Abriendo el telefono virtual. La primera vez puede tardar unos minutos...'
        $previousAvdHome = $env:ANDROID_AVD_HOME
        try {
            $env:ANDROID_AVD_HOME = $avdRoot
            # Hide only the console stub; without -no-window, Android opens its interactive window.
            $started = Start-Process -PassThru -FilePath $emulator -ArgumentList '-avd',$avdName,'-port','5562','-no-snapshot','-no-audio','-gpu','swiftshader' -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $demoRoot 'emulator.log') -RedirectStandardError (Join-Path $demoRoot 'emulator-error.log')
        } finally { $env:ANDROID_AVD_HOME = $previousAvdHome }
    }
    $deadline = (Get-Date).AddMinutes(5)
    $booted = $false
    while ((Get-Date) -lt $deadline) {
        if ($started -and $started.HasExited) { throw 'El emulador se ha cerrado durante el arranque. Consulta .local/android-demo/emulator-error.log.' }
        try { $booted = (Invoke-Adb shell getprop sys.boot_completed) -eq '1' } catch { $booted = $false }
        if ($booted) { break }
        Start-Sleep -Seconds 2
    }
    if (-not $booted) { throw 'Android no ha terminado de arrancar. Consulta .local/android-demo/emulator-error.log e intentalo de nuevo.' }
    if (((Invoke-Adb emu avd name) -split "`n")[0].Trim() -ne $avdName) { throw 'El dispositivo no es Pulso_Demo. Se ha cancelado la instalacion.' }
    Write-Host 'Preparando Pulso sin borrar tus datos...'
    Invoke-Adb install -r $apk | Write-Host
    Invoke-Adb shell am start -n 'app.pulso.habits/.MainActivity' | Write-Host
    Write-Host ''
    Write-Host 'Pulso esta listo en la ventana de Android.'
    Write-Host 'Para probar el bloqueo: Ajustes > Permisos de Android dentro de Pulso.'
    Write-Host 'Elige aplicaciones en Enfoque. Los permisos solo afectan al telefono virtual.'
    Write-Host 'Cierra la ventana de Android para terminar. Tus habitos se conservan.'
} catch {
    Write-Host "No se pudo abrir Pulso: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
