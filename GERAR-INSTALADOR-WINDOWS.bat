@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
echo ================================================
echo Instalador Windows - Gestão de Estoque Simples
echo ================================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale a versao LTS em https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules\ (
  echo Instalando dependencias pela primeira vez...
  call npm install
  if errorlevel 1 goto erro
)
call npm run dist:win
if errorlevel 1 goto erro
echo.
echo Concluido! A pasta portátil ficou em dist\win-unpacked. Abra Instalador-Gestao-de-Estoque-Simples.iss no Inno Setup para compilar o instalador que remove os dados na desinstalação.
echo Executável: Gestão de Estoque Simples.exe
echo A desinstalação pelo script Inno remove dados e anexos locais.
pause
exit /b 0
:erro
echo.
echo Falha na compilacao. Verifique a conexao e a instalacao do Node.js.
pause
exit /b 1
