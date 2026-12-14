@echo off
rem ============================================================
rem  Starts WonderEngine on the main PC and restarts it if it
rem  ever stops. Task Scheduler runs this at startup
rem  (Installation Guide, Step 3).
rem
rem  Needs install\staff-pin.txt with your staff PIN on line 1.
rem  That file never goes to GitHub.
rem ============================================================
cd /d "%~dp0.."
if not exist "%~dp0staff-pin.txt" (
  echo Missing install\staff-pin.txt
  echo Create it with your staff PIN on the first line, then run this again.
  pause
  exit /b 1
)
set /p STAFF_PIN=<"%~dp0staff-pin.txt"
if not exist data mkdir data

:loop
echo [%date% %time%] Starting WonderEngine >> data\server.log
node server\server.js >> data\server.log 2>&1
echo [%date% %time%] WonderEngine stopped. Restarting in 5 seconds >> data\server.log
rem Wait about 5 seconds (ping works even without a console window, unlike timeout).
ping -n 6 127.0.0.1 >nul
goto loop
