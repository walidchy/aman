@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>nul || (echo Install Node.js 22.13+ from https://nodejs.org/ first. & pause & exit /b 1)
if not exist "node_modules\.bin\vite.cmd" (
  call npm ci
  if errorlevel 1 (pause & exit /b 1)
)
call npm run dev -- --host 127.0.0.1 --open
if errorlevel 1 pause
