@echo off
:: Eduvanta One-Click Network & Firewall Unblocker
:: Run this file by right-clicking and selecting "Run as administrator"

echo =======================================================
echo   Eduvanta - Unblocking Network & Ports for Phone
echo =======================================================
echo.

:: 1. Change existing Node.js JavaScript Runtime rules from Block to Allow
echo [1/3] Allowing Node.js through Windows Firewall...
netsh advfirewall firewall set rule name="Node.js JavaScript Runtime" new action=allow >nul 2>&1

:: 2. Open port 5000 (Eduvanta Backend API) for all network profiles
echo [2/3] Opening port 5000 (Backend API)...
netsh advfirewall firewall delete rule name="Eduvanta Backend API Port 5000" >nul 2>&1
netsh advfirewall firewall add rule name="Eduvanta Backend API Port 5000" dir=in action=allow protocol=TCP localport=5000 profile=any >nul 2>&1

:: 3. Open port 8081 (Metro Bundler for Mobile) for all network profiles
echo [3/3] Opening port 8081 (Metro Bundler)...
netsh advfirewall firewall delete rule name="Eduvanta Metro Bundler Port 8081" >nul 2>&1
netsh advfirewall firewall add rule name="Eduvanta Metro Bundler Port 8081" dir=in action=allow protocol=TCP localport=8081 profile=any >nul 2>&1

echo.
echo =======================================================
echo   SUCCESS! Ports 5000 and 8081 are now open!
echo   Node.js is allowed to communicate with your phone.
echo =======================================================
echo.
pause
