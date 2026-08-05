@echo off
echo =========================================
echo Astromeyra Git Repository Setup ^& Push
echo =========================================

echo 1. Git deposu baslatiliyor (master branch)...
git init -b master

echo 2. Dosyalar ekleniyor...
git add .

echo 3. Ilk commit olusturuluyor...
git commit -m "Initial commit: Astromeyra project"

echo 4. Master branch kontrol ediliyor...
git branch -M master

echo 5. Remote adresi ekleniyor (https://github.com/cnrtrgt1453/astromeyra-web.git)...
git remote remove origin 2>nul
git remote add origin https://github.com/cnrtrgt1453/astromeyra-web.git

echo 6. GitHub'a yukleniyor...
git push -u origin master

echo =========================================
pause
