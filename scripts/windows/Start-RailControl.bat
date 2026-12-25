@echo off
setlocal
REM Startet RailControl Portable unter Windows mit nativem Statusfenster
powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0RailControl-Launcher.ps1"
