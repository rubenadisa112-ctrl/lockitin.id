@echo off
setlocal
cd /d "%~dp0"
set "TOOLS=%~dp0.tools"
set "CF=%TOOLS%\cloudflared.exe"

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

powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if errorlevel 1 (
  echo Menjalankan server lokal...
  start "lockitin local server" /min cmd /c "npm run start"
  powershell -NoProfile -Command "for ($i = 0; $i -lt 30; $i++) { if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 }; Start-Sleep -Milliseconds 500 }; exit 1"
  if errorlevel 1 (
    echo Server lokal gagal dijalankan.
    pause
    exit /b 1
  )
)

if not exist "%CF%" (
  echo Mengunduh cloudflared ^(sekali saja^)...
  if not exist "%TOOLS%" mkdir "%TOOLS%"
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile '%CF%'"
  if errorlevel 1 (
    echo Gagal mengunduh cloudflared.
    pause
    exit /b 1
  )
)

echo.
echo ============================================
echo  Akses online gratis via Cloudflare Tunnel
echo ============================================
echo URL https://... akan muncul di bawah.
echo Biarkan jendela ini terbuka selama web diakses.
echo Tekan Ctrl+C untuk menghentikan akses publik.
echo.
"%CF%" tunnel --url http://localhost:3000
pause
