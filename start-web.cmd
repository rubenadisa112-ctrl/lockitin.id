@echo off
setlocal
cd /d "%~dp0"

powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 (
  echo Web lockitin.id sudah berjalan di http://localhost:3000
  start "" "http://localhost:3000"
  timeout /t 2 >nul
  exit /b 0
)

if not exist ".next\BUILD_ID" (
  echo Build belum tersedia. Menjalankan build...
  call npm run build
  if errorlevel 1 (
    echo.
    echo Build gagal. Periksa pesan di atas.
    pause
    exit /b 1
  )
)

echo Membuka http://localhost:3000
echo Biarkan jendela ini terbuka selama web dipakai.
start "" "http://localhost:3000"
call npm run start
pause
