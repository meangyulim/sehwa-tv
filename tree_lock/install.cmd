@echo off
if not exist "%~dp0install.ps1" (
  echo Please extract the ZIP first, then run install.cmd again.
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1"
pause
