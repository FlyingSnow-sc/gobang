@echo off
REM Gobang v3 Launcher (Windows)
setlocal
set "SCRIPT_DIR=%~dp0"

if exist "%SCRIPT_DIR%runtime\node.exe" (
    set "NODE=%SCRIPT_DIR%runtime\node.exe"
) else (
    where node >nul 2>nul
    if %errorlevel%==0 (
        set "NODE=node"
    ) else (
        echo [Error] Node.js not found. Install Node.js 14+ or place node.exe in runtime\ directory.
        pause
        exit /b 1
    )
)

cd /d "%SCRIPT_DIR%"
"%NODE%" server.js
endlocal
