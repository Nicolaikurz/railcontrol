# Native Windows-Statusfenster fuer RailControl Portable (Windows 10/11)
# Speichert Konfiguration, Datenbank und Log portabel im Unterordner .\data\

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$AppDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ExePath = Join-Path $AppDir "railcontrol.exe"
$DataDir = Join-Path $AppDir "data"
$ConfDist = Join-Path $AppDir "railcontrol.conf.dist"
$ConfFile = Join-Path $DataDir "railcontrol.conf"
$LogFile  = Join-Path $DataDir "railcontrol.log"
$DbFile   = Join-Path $DataDir "railcontrol.sqlite"

if (-not (Test-Path $ExePath)) {
    [System.Windows.Forms.MessageBox]::Show("railcontrol.exe wurde nicht gefunden.", "RailControl", "OK", "Error")
    exit 1
}

if (-not (Test-Path $DataDir)) {
    New-Item -ItemType Directory -Path $DataDir | Out-Null
}

# Standardkonfiguration beim ersten Start erzeugen
if (-not (Test-Path $ConfFile)) {
    $content = Get-Content $ConfDist -Raw
    $dbPosix = $DbFile -replace '\\', '/'
    if ($content -match '(?m)^dbfilename\s*=') {
        $content = $content -replace '(?m)^dbfilename\s*=.*', "dbfilename = $dbPosix"
    } else {
        $content += "`ndbfilename = $dbPosix`n"
    }
    Set-Content -Path $ConfFile -Value $content -Encoding UTF8
}

# Port aus railcontrol.conf lesen (Standard: 8082)
$Port = "8082"
$confLines = Get-Content $ConfFile -ErrorAction SilentlyContinue
foreach ($line in $confLines) {
    if ($line -match '^\s*webserverport\s*=\s*(\d+)') {
        $Port = $Matches[1]
        break
    }
}

# Lokale LAN-IP ermitteln
$LanIp = "127.0.0.1"
try {
    $ips = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
        Where-Object { $_.AddressFamily -eq 'InterNetwork' -and -not $_.IPAddressToString.StartsWith('127.') -and -not $_.IPAddressToString.StartsWith('169.254.') }
    if ($ips -and $ips.Count -gt 0) {
        $LanIp = $ips[0].IPAddressToString
    }
} catch {}

$LocalUrl = if ($Port -eq "80") { "http://localhost" } else { "http://localhost:$Port" }
$LanUrl   = if ($Port -eq "80") { "http://$LanIp" } else { "http://${LanIp}:$Port" }

# RailControl im Hintergrund starten (Arbeitsverzeichnis = AppDir, damit .\html gefunden wird)
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $ExePath
$psi.Arguments = "--config=`"$ConfFile`" --logfile=`"$LogFile`" -s"
$psi.WorkingDirectory = $AppDir
$psi.UseShellExecute = $false
$psi.CreateNoWindow = $true
$proc = [System.Diagnostics.Process]::Start($psi)

Start-Sleep -Milliseconds 800
if ($proc.HasExited) {
    [System.Windows.Forms.MessageBox]::Show("RailControl konnte nicht gestartet werden.`nBitte Log pruefen: $LogFile", "RailControl - Fehler", "OK", "Error")
    exit 1
}

# Statusfenster bauen
$form = New-Object System.Windows.Forms.Form
$form.Text = "RailControl"
$form.Size = New-Object System.Drawing.Size(470, 260)
$form.StartPosition = "CenterScreen"
$form.FormBorderStyle = "FixedDialog"
$form.MaximizeBox = $false
$form.BackColor = [System.Drawing.Color]::FromArgb(15, 23, 42)
$form.ForeColor = [System.Drawing.Color]::FromArgb(241, 245, 249)

$titleLbl = New-Object System.Windows.Forms.Label
$titleLbl.Text = "RailControl laeuft!"
$titleLbl.Font = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold)
$titleLbl.Location = New-Object System.Drawing.Point(20, 16)
$titleLbl.AutoSize = $true
$form.Controls.Add($titleLbl)

$localLink = New-Object System.Windows.Forms.LinkLabel
$localLink.Text = "Dieser PC:  $LocalUrl"
$localLink.LinkColor = [System.Drawing.Color]::FromArgb(56, 189, 248)
$localLink.Font = New-Object System.Drawing.Font("Segoe UI", 10)
$localLink.Location = New-Object System.Drawing.Point(20, 52)
$localLink.AutoSize = $true
$localLink.Add_LinkClicked({ Start-Process $LocalUrl })
$form.Controls.Add($localLink)

$lanLink = New-Object System.Windows.Forms.LinkLabel
$lanLink.Text = "Handy / Tablet (WLAN):  $LanUrl"
$lanLink.LinkColor = [System.Drawing.Color]::FromArgb(56, 189, 248)
$lanLink.Font = New-Object System.Drawing.Font("Segoe UI", 10)
$lanLink.Location = New-Object System.Drawing.Point(20, 80)
$lanLink.AutoSize = $true
$lanLink.Add_LinkClicked({ Start-Process $LanUrl })
$form.Controls.Add($lanLink)

$dataLbl = New-Object System.Windows.Forms.Label
$dataLbl.Text = "Datenordner (portabel):`n$DataDir"
$dataLbl.ForeColor = [System.Drawing.Color]::FromArgb(148, 163, 184)
$dataLbl.Font = New-Object System.Drawing.Font("Segoe UI", 9)
$dataLbl.Location = New-Object System.Drawing.Point(20, 114)
$dataLbl.Size = New-Object System.Drawing.Size(420, 42)
$form.Controls.Add($dataLbl)

$openBtn = New-Object System.Windows.Forms.Button
$openBtn.Text = "Im Browser oeffnen"
$openBtn.Size = New-Object System.Drawing.Size(160, 36)
$openBtn.Location = New-Object System.Drawing.Point(20, 170)
$openBtn.BackColor = [System.Drawing.Color]::FromArgb(6, 182, 212)
$openBtn.ForeColor = [System.Drawing.Color]::White
$openBtn.FlatStyle = "Flat"
$openBtn.Add_Click({ Start-Process $LocalUrl })
$form.Controls.Add($openBtn)

$quitBtn = New-Object System.Windows.Forms.Button
$quitBtn.Text = "RailControl beenden"
$quitBtn.Size = New-Object System.Drawing.Size(170, 36)
$quitBtn.Location = New-Object System.Drawing.Point(265, 170)
$quitBtn.BackColor = [System.Drawing.Color]::FromArgb(220, 38, 38)
$quitBtn.ForeColor = [System.Drawing.Color]::White
$quitBtn.FlatStyle = "Flat"
$quitBtn.Add_Click({ $form.Close() })
$form.Controls.Add($quitBtn)

$form.Add_FormClosing({
    if (-not $proc.HasExited) {
        try { $proc.Kill() } catch {}
    }
})

[void]$form.ShowDialog()
