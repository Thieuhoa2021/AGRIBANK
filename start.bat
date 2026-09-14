@echo off
chcp 65001 > nul
echo.
echo ╔══════════════════════════════════════════════════════╗
echo ║          AGRIBANK HRM - KHOI DONG HE THONG          ║
echo ╚══════════════════════════════════════════════════════╝
echo.
echo  Backend  : http://localhost:5000
echo  Frontend : http://localhost:3000
echo.
echo  Dang nhap:
echo    admin    / admin123   (Quan tri vien)
echo    hr       / hr123456   (Nhan su)
echo    nhanvien / nv123456   (Nhan vien)
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

echo Dang khoi dong Backend...
start "Agribank HRM - Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 3 /nobreak > nul

echo Dang khoi dong Frontend...
start "Agribank HRM - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 4 /nobreak > nul

echo Dang mo trinh duyet...
start http://localhost:3000

echo.
echo He thong dang chay. Dong cua so nay khi muon dung.
