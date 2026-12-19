@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo  Deploy lockitin.id ke Vercel
echo ============================================
echo.
echo Langkah 1: Login ke Vercel melalui browser...
call npx --yes vercel@latest login
if errorlevel 1 (
  echo.
  echo Login gagal atau dibatalkan.
  pause
  exit /b 1
)

echo.
echo Langkah 2: Build dan deploy production...
call npx --yes vercel@latest --prod --yes
if errorlevel 1 (
  echo.
  echo Deploy gagal. Periksa pesan di atas.
  pause
  exit /b 1
)

echo.
echo Deploy selesai. Buka URL https://... yang tampil di atas.
pause
