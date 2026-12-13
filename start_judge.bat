@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting Final Exam Judge Server at http://127.0.0.1:8765 ...
where py >nul 2>&1
if %errorlevel%==0 (
    py -X utf8 server.py
) else (
    python -X utf8 server.py
)
pause
