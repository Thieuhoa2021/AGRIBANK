@echo off
chcp 65001 > nul
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║      AGRIBANK HRM - Cai dat va Khoi chay            ║
echo ╚══════════════════════════════════════════════════════╝
echo.

echo [1/4] Cai dat Backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo LOI: Khong the cai dat backend packages
    pause
    exit /b 1
)
echo OK - Backend da cai dat xong
echo.

echo [2/4] Cai dat Frontend dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo LOI: Khong the cai dat frontend packages
    pause
    exit /b 1
)
echo OK - Frontend da cai dat xong
echo.

cd ..
echo [3/4] Kiem tra Node.js...
node -v
echo.

echo [4/4] Hoan tat!
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo  De chay app, su dung lenh: start.bat
echo  Hoac chay thu cong:
echo    Terminal 1: cd backend  ^& npm run dev
echo    Terminal 2: cd frontend ^& npm run dev
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
pause
