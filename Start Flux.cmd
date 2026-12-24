@echo off
setlocal
title Flux - Power Systems
cd /d "%~dp0" || exit /b 1
node -e "process.exit(Number(process.versions.node.split('.')[0])>=22?0:1)" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22.12 or newer from https://nodejs.org/en/download
  echo Then double-click Start Flux again.
  pause
  exit /b 1
)
node tutor-server.mjs
if errorlevel 1 pause
