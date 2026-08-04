param(
  [string]$Sdk = "$PSScriptRoot\tools\android-sdk"
)

$ErrorActionPreference = 'Stop'
$buildTools = Join-Path $Sdk 'build-tools\35.0.0'
$platformJar = Join-Path $Sdk 'platforms\android-35\android.jar'
$project = Join-Path $PSScriptRoot 'android'
$build = Join-Path $project 'build'
$assets = Join-Path $build 'assets'
$classes = Join-Path $build 'classes'
$dex = Join-Path $build 'dex'
$output = Join-Path $PSScriptRoot 'dist'

Remove-Item -LiteralPath $build -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Path $assets, $classes, $dex, $output -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'index.html'), (Join-Path $PSScriptRoot 'styles.css'), (Join-Path $PSScriptRoot 'game.js') -Destination $assets

& (Join-Path $buildTools 'aapt2.exe') compile --dir (Join-Path $project 'res') -o (Join-Path $build 'resources.zip')
& (Join-Path $buildTools 'aapt2.exe') link -o (Join-Path $build 'unsigned.apk') -I $platformJar --manifest (Join-Path $project 'AndroidManifest.xml') -A $assets (Join-Path $build 'resources.zip') --java (Join-Path $build 'generated') --min-sdk-version 23 --target-sdk-version 35 --version-code 1 --version-name 0.1.0

& javac -encoding UTF-8 -source 8 -target 8 -bootclasspath $platformJar -d $classes (Join-Path $project 'src\com\workshopjam\game\MainActivity.java')
& (Join-Path $buildTools 'd8.bat') --lib $platformJar --output $dex (Join-Path $classes 'com\workshopjam\game\MainActivity.class')
Push-Location $dex
try {
  & (Join-Path $buildTools 'aapt.exe') add (Join-Path $build 'unsigned.apk') 'classes.dex'
} finally {
  Pop-Location
}
& (Join-Path $buildTools 'zipalign.exe') -f 4 (Join-Path $build 'unsigned.apk') (Join-Path $build 'aligned.apk')

$keyStore = Join-Path $project 'debug.keystore'
if (-not (Test-Path -LiteralPath $keyStore)) {
  $keyTool = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME 'bin\keytool.exe' } else { '' }
  if (-not $keyTool -or -not (Test-Path -LiteralPath $keyTool)) { $keyTool = 'C:\Program Files\Java\jdk-17\bin\keytool.exe' }
  & $keyTool -genkeypair -keystore $keyStore -storepass android -alias androiddebugkey -keypass android -dname 'CN=Android Debug,O=Workshop Jam,C=US' -keyalg RSA -keysize 2048 -validity 10000
}

$apk = Join-Path $output 'workshop-jam-debug.apk'
& (Join-Path $buildTools 'apksigner.bat') sign --ks $keyStore --ks-pass pass:android --key-pass pass:android --out $apk (Join-Path $build 'aligned.apk')
& (Join-Path $buildTools 'apksigner.bat') verify --verbose $apk
"APK: $apk"
