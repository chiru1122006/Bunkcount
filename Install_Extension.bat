@echo off
title Amrita Attendance Intelligence Installer
color 0A
echo ===================================================
echo   Amrita Attendance Intelligence - 1-Click Setup
echo ===================================================
echo.
echo Opening Chrome Extensions page...
start chrome "chrome://extensions"

echo.
echo Opening extension folder...
explorer.exe "%~dp0"

echo.
echo ===================================================
echo INSTRUCTIONS (Super Easy):
echo 1. In Chrome, enable "Developer mode" (top-right toggle).
echo 2. Drag and drop this folder directly into Chrome!
echo ===================================================
echo.
pause
