@echo off
title Pulso - Android en tu PC
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-android-demo.ps1"
if errorlevel 1 (
  echo.
  echo No se ha podido abrir el telefono virtual. Revisa el mensaje anterior.
  pause
)
