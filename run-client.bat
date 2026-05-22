@echo off
cd /d "%~dp0client"
if not exist "node_modules\" (
  echo Installing npm packages...
  call npm install
)
echo Starting Vite dev server...
echo Open the URL shown below (usually http://localhost:5173)
call npm run dev
pause
