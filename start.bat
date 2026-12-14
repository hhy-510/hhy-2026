@echo off
REM Name: He Haoyan | Student ID: 24001010510 | Date: 2026-12-10 | Model: DeepSeek-V4.1-Flash
REM Project: H Rewards launcher - check deps, start backend on 8510, wait ready, open homepage
REM Keep this file ASCII-only with CRLF line endings: Chinese text breaks cmd parsing
REM when the console code page differs from the file encoding.

setlocal
cd /d "%~dp0"

echo ==========================================
echo   H Rewards - Project Launcher
echo   He Haoyan ^| 24001010510
echo ==========================================
echo.

echo [1/3] Checking backend dependencies...
if not exist "backend\node_modules" (
    echo         node_modules not found, installing...
    pushd backend
    call cnpm -v >nul 2>nul
    if errorlevel 1 (
        call npm i
    ) else (
        call cnpm i
    )
    if errorlevel 1 (
        echo.
        echo         Dependency install failed. Run "npm i" inside backend manually.
        popd
        pause
        exit /b 1
    )
    popd
    echo         Dependencies installed
) else (
    echo         Dependencies already present, skipped
)
echo.

echo [2/3] Starting backend service on port 8510...
netstat -ano | findstr ":8510 " | findstr "LISTENING" >nul
if errorlevel 1 (
    pushd backend
    start "he-server" cmd /k node app.js
    popd
    echo         Backend started in a new window
) else (
    echo         Port 8510 is already listening, reuse the running service
)
echo.

echo [3/3] Waiting for the service, then opening the homepage...
set /a he_retry=0
:he_wait
set /a he_retry+=1
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:8510/api/health' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1" >nul 2>nul
if not errorlevel 1 goto he_ready
if %he_retry% geq 20 goto he_timeout
timeout /t 1 /nobreak >nul
goto he_wait

:he_ready
echo         Service is ready, opening homepage...
start "" "http://localhost:8510/index.html"
goto he_done

:he_timeout
echo         [WARN] Service was not ready within 20s, opening homepage anyway...
start "" "http://localhost:8510/index.html"

:he_done
echo.
echo Done. If the browser did not open, visit http://localhost:8510/index.html
pause
