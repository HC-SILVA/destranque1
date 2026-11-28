$ErrorActionPreference = "Stop"

if (-not (Get-Command mkcert -ErrorAction SilentlyContinue)) {
    throw "mkcert não foi encontrado. Instale-o antes de continuar: https://github.com/FiloSottile/mkcert"
}

$projectRoot = Split-Path -Parent $PSScriptRoot
$certDirectory = Join-Path $projectRoot "certs"
New-Item -ItemType Directory -Path $certDirectory -Force | Out-Null

mkcert -install
if ($LASTEXITCODE -ne 0) {
    throw "Não foi possível instalar a CA local do mkcert."
}

Push-Location $certDirectory
try {
    mkcert -cert-file destranque.local.pem -key-file destranque.local-key.pem destranque.local localhost 127.0.0.1 ::1
    if ($LASTEXITCODE -ne 0) {
        throw "Não foi possível gerar o certificado local."
    }
}
finally {
    Pop-Location
}

$hostsPath = "$env:SystemRoot\System32\drivers\etc\hosts"
$hostsEntry = "127.0.0.1 destranque.local"
$hostsContent = Get-Content -LiteralPath $hostsPath
if ($hostsContent -notcontains $hostsEntry) {
    Add-Content -LiteralPath $hostsPath -Value "`r`n$hostsEntry"
}

Write-Host "Certificado local criado em $certDirectory"
