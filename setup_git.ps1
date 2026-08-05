# Astromeyra Git Repo Setup & Push Script

Write-Host "1. Git deposu başlatılıyor (master branch)..." -ForegroundColor Cyan
git init -b master

Write-Host "2. Dosyalar ekleniyor..." -ForegroundColor Cyan
git add .

Write-Host "3. İlk commit oluşturuluyor..." -ForegroundColor Cyan
git commit -m "Initial commit: Astromeyra project"

Write-Host "4. Master branch adı doğrulanıyor..." -ForegroundColor Cyan
git branch -M master

Write-Host "5. Remote adresi ekleniyor..." -ForegroundColor Cyan
git remote remove origin 2>$null
git remote add origin https://github.com/cnrtrgt1453/astromeyra-web.git

Write-Host "6. GitHub'a yükleniyor (master branch)..." -ForegroundColor Cyan
git push -u origin master

Write-Host "`nİşlem tamamlandı!" -ForegroundColor Green
