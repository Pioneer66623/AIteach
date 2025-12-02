#!/bin/bash

# 快速部署脚本
# 使用方法: ./deploy.sh [vercel|netlify|build]

echo "🚀 AI教师工作台 - 快速部署工具"
echo "================================"

# 检查参数
DEPLOY_TYPE=${1:-build}

case $DEPLOY_TYPE in
  build)
    echo ""
    echo "📦 正在构建生产版本..."
    npm run build
    
    if [ $? -eq 0 ]; then
      echo ""
      echo "✅ 构建成功！"
      echo ""
      echo "📁 构建文件位于 build/ 目录"
      echo ""
      echo "下一步："
      echo "1. 使用 Vercel: 访问 https://vercel.com，拖拽 build 文件夹"
      echo "2. 使用 Netlify: 访问 https://www.netlify.com，拖拽 build 文件夹"
      echo "3. 自建服务器: 将 build 文件夹内容上传到服务器"
      echo ""
      echo "详细说明请查看 DEPLOY.md"
    else
      echo "❌ 构建失败，请检查错误信息"
      exit 1
    fi
    ;;
    
  vercel)
    echo ""
    echo "检查 Vercel CLI..."
    if ! command -v vercel &> /dev/null; then
      echo "⚠️  Vercel CLI 未安装"
      echo "正在安装..."
      npm install -g vercel
    fi
    
    echo ""
    echo "📦 正在构建..."
    npm run build
    
    echo ""
    echo "🚀 正在部署到 Vercel..."
    vercel --prod
    
    ;;
    
  netlify)
    echo ""
    echo "检查 Netlify CLI..."
    if ! command -v netlify &> /dev/null; then
      echo "⚠️  Netlify CLI 未安装"
      echo "正在安装..."
      npm install -g netlify-cli
    fi
    
    echo ""
    echo "📦 正在构建..."
    npm run build
    
    echo ""
    echo "🚀 正在部署到 Netlify..."
    netlify deploy --prod --dir=build
    
    ;;
    
  *)
    echo ""
    echo "❌ 未知的部署类型: $DEPLOY_TYPE"
    echo ""
    echo "使用方法:"
    echo "  ./deploy.sh build    - 仅构建项目（默认）"
    echo "  ./deploy.sh vercel   - 构建并部署到 Vercel"
    echo "  ./deploy.sh netlify  - 构建并部署到 Netlify"
    exit 1
    ;;
esac

