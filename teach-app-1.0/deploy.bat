@echo off
REM Windows 快速部署脚本
REM 使用方法: deploy.bat [build|vercel|netlify]

echo.
echo 🚀 AI教师工作台 - 快速部署工具
echo ================================
echo.

set DEPLOY_TYPE=%1
if "%DEPLOY_TYPE%"=="" set DEPLOY_TYPE=build

if "%DEPLOY_TYPE%"=="build" goto :build
if "%DEPLOY_TYPE%"=="vercel" goto :vercel
if "%DEPLOY_TYPE%"=="netlify" goto :netlify
goto :usage

:build
echo.
echo 📦 正在构建生产版本...
call npm run build

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ 构建成功！
    echo.
    echo 📁 构建文件位于 build\ 目录
    echo.
    echo 下一步：
    echo 1. 使用 Vercel: 访问 https://vercel.com，拖拽 build 文件夹
    echo 2. 使用 Netlify: 访问 https://www.netlify.com，拖拽 build 文件夹
    echo 3. 自建服务器: 将 build 文件夹内容上传到服务器
    echo.
    echo 详细说明请查看 DEPLOY.md
) else (
    echo.
    echo ❌ 构建失败，请检查错误信息
    exit /b 1
)
goto :end

:vercel
echo.
echo 检查 Vercel CLI...
where vercel >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Vercel CLI 未安装
    echo 正在安装...
    call npm install -g vercel
)

echo.
echo 📦 正在构建...
call npm run build

echo.
echo 🚀 正在部署到 Vercel...
call vercel --prod
goto :end

:netlify
echo.
echo 检查 Netlify CLI...
where netlify >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Netlify CLI 未安装
    echo 正在安装...
    call npm install -g netlify-cli
)

echo.
echo 📦 正在构建...
call npm run build

echo.
echo 🚀 正在部署到 Netlify...
call netlify deploy --prod --dir=build
goto :end

:usage
echo.
echo ❌ 未知的部署类型: %DEPLOY_TYPE%
echo.
echo 使用方法:
echo   deploy.bat build    - 仅构建项目（默认）
echo   deploy.bat vercel   - 构建并部署到 Vercel
echo   deploy.bat netlify  - 构建并部署到 Netlify
exit /b 1

:end

