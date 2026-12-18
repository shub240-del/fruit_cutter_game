@echo off
cd /d "%~dp0"
if not exist AirSlice-Webcam.html goto missing
py -3 -c "import http.server; assert hasattr(http.server,'ThreadingHTTPServer')" >nul 2>&1
if not errorlevel 1 (
 py -3 launch.py
 if errorlevel 1 goto direct
 exit /b
)
python -c "import http.server; assert hasattr(http.server,'ThreadingHTTPServer')" >nul 2>&1
if not errorlevel 1 (
 python launch.py
 if errorlevel 1 goto direct
 exit /b
)
:direct
start "" "%~dp0AirSlice-Webcam.html"
exit /b
:missing
echo Choose Extract All on the zip first, then run this launcher again.
pause
