@echo off
rem ============================================================
rem  Opens one Wonderwyld screen full-screen (kiosk mode).
rem
rem  Usage:   station-kiosk.bat rootbeard
rem           station-kiosk.bat board      (the lobby leaderboard)
rem
rem  Put a shortcut to this in the Startup folder of each screen's
rem  mini PC (Installation Guide, Step 4). Change SERVER below if
rem  your main PC uses a different address.
rem ============================================================
if not defined SERVER set SERVER=http://192.168.10.10:8080
set STATION=%~1
if "%STATION%"=="" (
  echo Usage: station-kiosk.bat station-id    for example: station-kiosk.bat rootbeard
  pause
  exit /b 1
)
set PAGE=%SERVER%/station.html?id=%STATION%
if "%STATION%"=="board" set PAGE=%SERVER%/board.html

rem Wait until the main PC answers, so the screen never shows an error page.
:wait
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 '%SERVER%/api/content' | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
  echo Waiting for the main PC at %SERVER% ...
  rem Wait about 5 seconds (ping works even without a console window, unlike timeout).
ping -n 6 127.0.0.1 >nul
  goto wait
)

set EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe
if not exist "%EDGE%" set EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe

if "%DRYRUN%"=="1" (
  echo Would open: "%EDGE%" --kiosk "%PAGE%"
  exit /b 0
)

rem Close any Edge window left over, then open the screen full-screen.
taskkill /im msedge.exe /f >nul 2>&1
start "" "%EDGE%" --kiosk "%PAGE%" --edge-kiosk-type=fullscreen --no-first-run --autoplay-policy=no-user-gesture-required
