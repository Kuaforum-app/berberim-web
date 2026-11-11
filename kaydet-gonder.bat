@echo off
chcp 65001 >nul
rem Degisiklikleri git'e kaydeder (commit) ve GitHub'a gonderir (push).
rem Cift tikla. Bitince pencere acik kalir, sonucu okuyabilirsin.
cd /d "%~dp0"

echo.
echo === 1/4 Derleme kontrolu (npm run build) ===
call npm run build
if errorlevel 1 goto hata

echo.
echo === 2/4 Degisiklikler ekleniyor ===
git add src/ public/ index.html package.json package-lock.json vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json Dockerfile .dockerignore .oxlintrc.json .gitignore .env.example README.md kaydet-gonder.bat
git add -u
if errorlevel 1 goto hata

echo.
echo === 3/4 Kaydediliyor (commit) ===
git commit -m "Kaydet-gonder betigi eklendi"
if errorlevel 1 goto hata

echo.
echo === 4/4 GitHub'a gonderiliyor (push) ===
git push
if errorlevel 1 goto hata

echo.
echo ==========================================
echo   TAMAM: kaydedildi ve GitHub'a gonderildi
echo ==========================================
pause
exit /b 0

:hata
echo.
echo !!! Bir adimda hata oldu. Bu pencerenin ekran goruntusunu Claude'a at.
echo     Derleme adiminda hata varsa kod bozuk demektir; gonderilmedi.
pause
exit /b 1
