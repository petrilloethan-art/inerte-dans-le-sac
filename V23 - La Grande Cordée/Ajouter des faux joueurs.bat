@echo off
chcp 65001 >nul
cd /d "%~dp0"
set /p CODE=Code affiche sur la TV :
echo Les faux joueurs restent connectes tant que cette fenetre est ouverte.
set PORTJEU=3000
set /p PORTJEU=Port affiche apres les deux-points [3000] :
node test\bots.js %CODE% 8 ws://localhost:%PORTJEU%
pause
