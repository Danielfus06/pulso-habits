param([switch]$InitializeSigning)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$androidSdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
if (-not (Test-Path $androidSdk)) { throw 'No se encuentra el SDK de Android.' }
if (-not $env:JAVA_HOME) { $env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr' }
$signingDir = Join-Path $projectRoot '.local\signing'
$properties = Join-Path $signingDir 'key.properties'
$keystore = Join-Path $signingDir 'pulso-release.jks'
if ($InitializeSigning -and -not (Test-Path $properties)) {
    if (Test-Path $keystore) { throw 'Ya existe una clave sin configuración. Recupérala; no se sustituirá.' }
    New-Item -ItemType Directory -Force $signingDir | Out-Null
    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $password = [Convert]::ToBase64String($bytes)
    $previousPassword = $env:PULSO_SIGNING_PASSWORD
    try {
        $env:PULSO_SIGNING_PASSWORD = $password
        & (Join-Path $env:JAVA_HOME 'bin\keytool.exe') -genkeypair -noprompt -keystore $keystore -storetype JKS -alias pulso -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Pulso Habits' -storepass:env PULSO_SIGNING_PASSWORD -keypass:env PULSO_SIGNING_PASSWORD
        if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear la firma privada.' }
        [IO.File]::WriteAllText($properties, "storeFile=pulso-release.jks`nstorePassword=$password`nkeyAlias=pulso`nkeyPassword=$password`n")
    } finally { $env:PULSO_SIGNING_PASSWORD = $previousPassword; $password = $null }
}
if (-not (Test-Path $properties)) { throw 'Primera compilación: añade -InitializeSigning. Conserva una copia privada de .local/signing.' }
[IO.File]::WriteAllText((Join-Path $projectRoot 'android\local.properties'), "sdk.dir=$($androidSdk.Replace('\','/'))`n")
Push-Location (Join-Path $projectRoot 'android')
try {
    & '.\gradlew.bat' --no-daemon assembleRelease bundleRelease
    if ($LASTEXITCODE -ne 0) { throw 'La compilación de distribución ha fallado.' }
    $outputDir = Join-Path $projectRoot 'release'
    New-Item -ItemType Directory -Force $outputDir | Out-Null
    Copy-Item -LiteralPath 'app\build\outputs\apk\release\app-release.apk' -Destination (Join-Path $outputDir 'Pulso-Android-1.3.2-release.apk') -Force
    Copy-Item -LiteralPath 'app\build\outputs\bundle\release\app-release.aab' -Destination (Join-Path $outputDir 'Pulso-Android-1.3.2-release.aab') -Force
    Get-FileHash (Join-Path $outputDir 'Pulso-Android-1.3.2-release.apk') -Algorithm SHA256 | Format-List
} finally { Pop-Location }
