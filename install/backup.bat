@echo off
rem ============================================================
rem  Copies everyone's progress (data\db.json) into a backup
rem  folder with the date and time in the file name, and keeps
rem  the newest 90 copies. Task Scheduler runs this every night
rem  (Installation Guide, Step 3).
rem
rem  Point BACKUP_DIR at a folder that syncs to the cloud.
rem ============================================================
if not defined BACKUP_DIR set BACKUP_DIR=%USERPROFILE%\OneDrive\Wonderwyld-Backups
cd /d "%~dp0.."
if not exist "data\db.json" (
  echo Nothing to back up yet: data\db.json does not exist.
  exit /b 0
)
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"
powershell -NoProfile -Command "$name = 'db-' + (Get-Date -Format 'yyyy-MM-dd_HHmm') + '.json'; Copy-Item 'data\db.json' (Join-Path $env:BACKUP_DIR $name); Get-ChildItem $env:BACKUP_DIR -Filter 'db-*.json' | Sort-Object LastWriteTime -Descending | Select-Object -Skip 90 | Remove-Item"
echo Backed up to %BACKUP_DIR%
