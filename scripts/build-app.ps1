$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
Push-Location $project
try {
    cargo build --release --features custom-protocol --bin personal-dashboard --manifest-path src-tauri/Cargo.toml --target-dir src-tauri/target
    if ($LASTEXITCODE -ne 0) { throw 'PersonalDashboard build failed.' }
    Copy-Item -LiteralPath src-tauri/target/release/personal-dashboard.exe -Destination PersonalDashboard.exe -Force
    Get-Item -LiteralPath PersonalDashboard.exe | Select-Object FullName, Length
} finally {
    Pop-Location
}
