@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
title BananaGoal - Inicializador

cd /d "%~dp0"

echo ========================================================
echo   BananaGoal - Dashboard de Metas Pessoais
echo ========================================================
echo.

:: Carrega variaveis do arquivo .env se existir
if not exist ".env" goto CHECK_TOOLS
echo [INFO] Carregando configuracoes de .env...
for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
    set "KEY=%%A"
    if not "!KEY!"=="" (
        if not "!KEY:~0,1!"=="#" set "%%A=%%B"
    )
)

:CHECK_TOOLS
where java >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Java nao encontrado no PATH. Instale o JDK 21+ para continuar.
    pause
    exit /b 1
)

where mvn >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Maven nao encontrado no PATH.
    pause
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado no PATH.
    pause
    exit /b 1
)

echo Escolha o modo de banco de dados:
echo   [1] PostgreSQL - usa .env ou localhost:5432/bananagoal
echo   [2] Modo rapido em memoria H2 - sem precisar de senha do Postgres
echo.
set "MODO="
set /p "MODO=Digite 1 ou 2 e aperte Enter [padrao 1]: "
if "%MODO%"=="" set "MODO=1"

set "SPRING_ARGS="
if "%MODO%"=="2" goto MODO_H2
goto MODO_POSTGRES

:MODO_H2
set "SPRING_ARGS=-Dspring-boot.run.profiles=h2"
echo [INFO] Modo rapido selecionado: H2 compativel com PostgreSQL.
goto CHECK_PORTS

:MODO_POSTGRES
if "%DB_URL%"=="" set "DB_URL=jdbc:postgresql://localhost:5432/bananagoal"
if "%DB_USERNAME%"=="" set "DB_USERNAME=postgres"
if not "%DB_PASSWORD%"=="" goto POSTGRES_READY
set /p "DB_PASSWORD=Senha do PostgreSQL para usuario %DB_USERNAME% [Enter = postgres]: "
if "%DB_PASSWORD%"=="" set "DB_PASSWORD=postgres"

:POSTGRES_READY
echo [INFO] PostgreSQL selecionado: %DB_URL%

:CHECK_PORTS
if "%SERVER_PORT%"=="" set "SERVER_PORT=8080"
netstat -ano | findstr /R /C:":%SERVER_PORT% .*LISTENING" >nul 2>&1
if errorlevel 1 goto CHECK_FRONT_PORT
echo [AVISO] Porta %SERVER_PORT% ja esta em uso. Usando porta 8181 para o backend.
set "SERVER_PORT=8181"

:CHECK_FRONT_PORT
set "FRONTEND_PORT=5173"
netstat -ano | findstr /R /C:":%FRONTEND_PORT% .*LISTENING" >nul 2>&1
if errorlevel 1 goto SETUP_ENV
echo [AVISO] Porta %FRONTEND_PORT% ja esta em uso. Usando porta 5175 para o frontend.
set "FRONTEND_PORT=5175"

:SETUP_ENV
set "VITE_PROXY_TARGET=http://localhost:%SERVER_PORT%"
if "%CORS_ALLOWED_ORIGINS%"=="" set "CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175,http://localhost:%FRONTEND_PORT%,http://localhost:3000"

if exist "frontend\node_modules" goto START_SERVERS
echo.
echo [INFO] Instalando dependencias do frontend...
pushd frontend
call npm.cmd install
if errorlevel 1 (
    echo [ERRO] Falha ao instalar dependencias do frontend.
    popd
    pause
    exit /b 1
)
popd

:START_SERVERS
echo.
echo [1/2] Iniciando Backend Spring Boot na porta %SERVER_PORT%...
start "BananaGoal - Backend" /D "%~dp0backend" cmd /k mvn spring-boot:run %SPRING_ARGS%

echo [2/2] Iniciando Frontend React + Vite na porta %FRONTEND_PORT%...
start "BananaGoal - Frontend" /D "%~dp0frontend" cmd /k npm.cmd run dev -- --port %FRONTEND_PORT%

echo.
echo Aguardando servidores inicializarem...
timeout /t 6 /nobreak >nul

echo Abrindo BananaGoal no navegador: http://localhost:%FRONTEND_PORT%
start "" "http://localhost:%FRONTEND_PORT%"

echo.
echo ========================================================
echo   BananaGoal iniciado!
echo   Frontend:   http://localhost:%FRONTEND_PORT%
echo   Backend:    http://localhost:%SERVER_PORT%
echo   Conta Demo: demo@bananagoal.app / banana123
echo ========================================================
echo.
pause
