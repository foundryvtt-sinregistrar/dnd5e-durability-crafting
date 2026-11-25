[CmdletBinding()]
param([switch]$Release)

$ErrorActionPreference = 'Stop'
$sourceRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$manifest = Get-Content -LiteralPath (Join-Path $sourceRoot 'module.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$package = Get-Content -LiteralPath (Join-Path $sourceRoot 'package.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($manifest.id -cne $package.name -or $manifest.version -cne $package.version) {
    throw 'module.json and package.json must declare the same id and version.'
}

$files = @(git -c "safe.directory=$sourceRoot" -C $sourceRoot ls-files -- module.json README.md CHANGELOG.md NOTICE.md LICENSE docs scripts data lang styles templates)
if ($LASTEXITCODE -ne 0) { throw 'Git could not list the module files.' }
$files = @($files | Where-Object { $_ -notmatch '(^|/)\.' })
$required = @('module.json', 'README.md', 'CHANGELOG.md', 'NOTICE.md') +
    @($manifest.esmodules) + @($manifest.styles) + @($manifest.languages.path)
$suffix = '-qa'
if ($Release) {
    $required += 'LICENSE'
    $suffix = ''
}
foreach ($file in $required) {
    if ($file -cnotin $files) { throw "Required file must be tracked in Git: $file" }
}

$outputDirectory = Join-Path $sourceRoot 'dist'
New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null
$output = Join-Path $outputDirectory "$($manifest.id)-v$($manifest.version)$suffix.zip"
$temporary = Join-Path $outputDirectory "$([guid]::NewGuid()).zip"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
try {
    $archive = [IO.Compression.ZipFile]::Open($temporary, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in $files) {
            $source = Join-Path $sourceRoot $file
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive, $source, "$($manifest.id)/$file", [IO.Compression.CompressionLevel]::Optimal
            ) | Out-Null
        }
    } finally {
        $archive.Dispose()
    }
    Move-Item -LiteralPath $temporary -Destination $output -Force
} finally {
    if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary }
}
Get-FileHash -LiteralPath $output -Algorithm SHA256
