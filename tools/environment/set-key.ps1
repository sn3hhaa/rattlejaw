# Stores the GMI key encrypted for this Windows user (DPAPI), outside the project folder.
# The key is typed into a hidden prompt; it is never printed or written in plain text.
$ErrorActionPreference = 'Stop'
$dir = Join-Path $env:USERPROFILE '.neon-dino'
$secure = Read-Host 'Paste your GMI Cloud API key (input is hidden), then press Enter' -AsSecureString
if ($secure.Length -lt 10) { Write-Host 'That is too short to be a key. Nothing was saved.'; exit 1 }
New-Item -ItemType Directory -Force $dir | Out-Null
ConvertFrom-SecureString $secure | Set-Content -Encoding ascii (Join-Path $dir 'gmi-key.dpapi')
Write-Host "Saved, encrypted, to $dir. Tell Claude you are ready."
