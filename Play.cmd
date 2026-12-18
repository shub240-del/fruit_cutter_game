@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js LTS from https://nodejs.org and open Play.cmd again.
 pause
 exit /b
)
node serve.mjs
if errorlevel 1 pause
