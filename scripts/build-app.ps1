$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
Push-Location $project
try {
    Write-Host '[1/3] Build frontend (React + Vite)'
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'KeepDesk frontend build failed.' }

    Write-Host '[2/3] Build KeepDesk release binary'
    cargo build --release --features custom-protocol --bin keepdesk --manifest-path src-tauri/Cargo.toml --target-dir src-tauri/target
    if ($LASTEXITCODE -ne 0) { throw 'KeepDesk Rust build failed.' }

    Write-Host '[3/3] Export portable KeepDesk.exe'
    Copy-Item -LiteralPath src-tauri/target/release/keepdesk.exe -Destination KeepDesk.exe -Force
    Get-Item -LiteralPath KeepDesk.exe | Select-Object FullName, Length
} finally {
    Pop-Location
}
