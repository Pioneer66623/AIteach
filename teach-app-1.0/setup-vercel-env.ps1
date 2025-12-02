# Vercel 环境变量设置脚本
# 使用方法：运行此脚本，然后按提示输入你的后端 API 地址

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Vercel 环境变量设置" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 提示用户输入后端 API 地址
Write-Host "请输入你的后端 API 地址：" -ForegroundColor Yellow
Write-Host "例如：https://api.example.com 或 http://your-backend-server.com" -ForegroundColor Gray
Write-Host ""

$apiUrl = Read-Host "后端 API 地址"

if ([string]::IsNullOrWhiteSpace($apiUrl)) {
    Write-Host "错误：API 地址不能为空！" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "正在设置环境变量..." -ForegroundColor Green
Write-Host "变量名：REACT_APP_API_BASE_URL" -ForegroundColor Gray
Write-Host "变量值：$apiUrl" -ForegroundColor Gray
Write-Host "环境：Production" -ForegroundColor Gray
Write-Host ""

# 设置生产环境变量
Write-Host "请在弹出的提示中输入以下值：" -ForegroundColor Yellow
Write-Host "  $apiUrl" -ForegroundColor Cyan
Write-Host ""

# 使用 echo 管道输入值（如果支持）
echo $apiUrl | vercel env add REACT_APP_API_BASE_URL production

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ 环境变量设置成功！" -ForegroundColor Green
    Write-Host ""
    Write-Host "下一步：重新部署项目" -ForegroundColor Yellow
    Write-Host "运行命令：vercel --prod" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "⚠️  如果上面的命令没有自动完成，请手动运行：" -ForegroundColor Yellow
    Write-Host "  vercel env add REACT_APP_API_BASE_URL production" -ForegroundColor Cyan
    Write-Host "  然后输入：$apiUrl" -ForegroundColor Cyan
}

