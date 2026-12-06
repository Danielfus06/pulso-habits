$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$androidSdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } elseif ($env:ANDROID_SDK_ROOT) { $env:ANDROID_SDK_ROOT } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
$javaRuntime = 'C:\Program Files\Android\Android Studio\jbr'
if (-not (Test-Path $androidSdk)) { throw 'No se encuentra el SDK de Android. Instala Android Studio y Android SDK 36.' }
if (-not $env:JAVA_HOME -and (Test-Path $javaRuntime)) { $env:JAVA_HOME = $javaRuntime }
$env:ANDROID_HOME = $androidSdk
$gradleExecutable = Join-Path $projectRoot 'android\gradlew.bat'
if (-not (Test-Path $gradleExecutable)) { throw 'No se encuentra android/gradlew.bat. Descarga el proyecto completo.' }
$propertiesPath = Join-Path $projectRoot 'android\local.properties'
$sdkValue = $androidSdk.Replace('\','/')
[System.IO.File]::WriteAllText($propertiesPath, "sdk.dir=$sdkValue`n")
Push-Location (Join-Path $projectRoot 'android')
try {
    & $gradleExecutable --no-daemon assembleDebug
    if ($LASTEXITCODE -ne 0) { throw 'La compilación de Android ha fallado.' }
    New-Item -ItemType Directory -Force (Join-Path $projectRoot 'release') | Out-Null
    Copy-Item -LiteralPath (Join-Path $projectRoot 'android\app\build\outputs\apk\debug\app-debug.apk') -Destination (Join-Path $projectRoot 'release\Pulso-Android-1.5.0-debug.apk') -Force
} finally { Pop-Location }
