@echo off
"F:\Program Files\Microsoft Visual Studio\2022\Community\Common7\Tools\VsDevCmd.bat"
msbuild LearnOpenGL.sln /p:Configuration=Debug /p:Platform=x64
pause