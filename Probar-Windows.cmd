@echo off
title Pulso - Vista previa Windows
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-windows-preview.ps1"
if errorlevel 1 pause
