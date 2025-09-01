@echo off
"F:\Program Files\Microsoft Visual Studio\2022\Community\Common7\Tools\VsDevCmd.bat"
cl /EHsc test_path.cpp
if %errorlevel% equ 0 (
    echo Compilation successful, running test program...
    test_path.exe
) else (
    echo Compilation failed
)
pause