@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
echo ================================================
echo Gestão de Estoque Simples - aplicativo extraível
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
echo Concluido! A pasta dist\win-unpacked contem o programa extraivel.
echo Mantenha todos os arquivos juntos e execute Gestão de Estoque Simples.exe.
echo Nao ha instalador.
pause
exit /b 0
:erro
echo.
echo Falha na compilacao. Verifique a conexao e a instalacao do Node.js.
pause
exit /b 1
