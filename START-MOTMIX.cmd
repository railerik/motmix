@echo off
setlocal
cd /d "%~dp0"
set "MOTMIX_NODE=node"
where node >nul 2>nul
if errorlevel 1 (
 set "MOTMIX_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
)
if not "%MOTMIX_NODE%"=="node" if not exist "%MOTMIX_NODE%" (
 echo Node.js was not found. You can still double-click Play-MotMix.html to play.
 echo To run the local web server, install Node.js 22 or newer and try again.
 pause
 exit /b 1
)
echo.
echo MotMix will run at http://127.0.0.1:4173
echo Open that address in your browser. Keep this window open while playing.
echo Press Ctrl+C when finished.
echo.
"%MOTMIX_NODE%" scripts\serve.mjs
pause
