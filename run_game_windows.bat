@echo off
call conda activate jueguito-onlain
if errorlevel 1 exit /b 1
python -m src.main
