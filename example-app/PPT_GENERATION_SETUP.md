# PPT生成功能设置指南

## 问题说明

当前WPS API返回404错误，说明API端点可能不正确或需要特殊权限。我们提供了两种解决方案：

## 解决方案1：使用本地生成（推荐，无需WPS API）

### 步骤1：安装PHPOffice库

```bash
composer require phpoffice/phppresentation
```

### 步骤2：配置环境变量

在 `.env` 文件中添加：

```env
# 使用本地生成方式
PPT_GENERATION_METHOD=local
```

### 步骤3：创建存储目录和符号链接

```bash
# 创建存储目录（如果不存在）
mkdir -p storage/app/public/ppts

# 创建符号链接（如果还没有）
php artisan storage:link
```

### 步骤4：测试

现在可以直接调用API接口：

```bash
curl -X POST http://www.test.com/api/qianwen-chat/2/generate-ppt \
  -H "Content-Type: application/json" \
  -d '{
    "content": "你的AI回复内容",
    "slide_count": 10,
    "file_name": "my_presentation"
  }'
```

## 解决方案2：修复WPS API配置

如果你想继续使用WPS API，需要：

### 步骤1：检查WPS开放平台配置

1. 访问 https://open.wps.cn/
2. 登录并创建应用
3. 获取正确的 `APP_ID` 和 `APP_SECRET`
4. 查看最新的API文档，确认正确的端点地址

### 步骤2：更新环境变量

在 `.env` 文件中配置：

```env
# WPS API配置
WPS_APP_ID=your_app_id
WPS_APP_SECRET=your_app_secret
WPS_API_BASE_URL=https://openapi.wps.cn  # 或根据文档使用正确的端点

# 强制使用WPS API（如果配置正确）
PPT_GENERATION_METHOD=wps
```

### 步骤3：测试WPS API

代码已经更新，会自动尝试多个可能的端点。如果WPS API配置正确，会自动使用WPS API；如果失败，会自动回退到本地生成。

## 自动回退机制

系统现在支持自动回退：

1. **默认行为（PPT_GENERATION_METHOD=auto）**：
   - 首先尝试使用WPS API
   - 如果WPS API失败，自动回退到本地生成

2. **强制使用本地生成（PPT_GENERATION_METHOD=local）**：
   - 直接使用本地生成，不尝试WPS API

3. **强制使用WPS API（PPT_GENERATION_METHOD=wps）**：
   - 只使用WPS API，如果失败会抛出错误

## API接口说明

接口地址：`POST /api/qianwen-chat/{user_id}/generate-ppt`

### 请求参数

```json
{
    "content": "AI回复的内容（必填）",
    "slide_count": 10,  // 可选：幻灯片数量（3-50）
    "file_name": "my_presentation",  // 可选：文件名
    "download_local": true  // 可选：是否下载到本地（默认true）
}
```

### 响应示例（本地生成）

```json
{
    "success": true,
    "data": {
        "file_name": "my_presentation_20241201120000.pptx",
        "local_path": "/path/to/storage/app/public/ppts/my_presentation_20241201120000.pptx",
        "local_url": "http://your-domain/storage/ppts/my_presentation_20241201120000.pptx",
        "slide_count": 10
    },
    "message": "PPT生成成功"
}
```

### 响应示例（WPS API）

```json
{
    "success": true,
    "data": {
        "file_id": "abc123",
        "file_name": "my_presentation.pptx",
        "edit_url": "https://wps.cn/xxx",
        "download_url": "https://wps.cn/download/xxx",
        "slide_count": 10
    },
    "message": "PPT生成成功"
}
```

## 文件访问

### 本地生成的文件

文件保存在：`storage/app/public/ppts/`

访问URL：`http://your-domain/storage/ppts/文件名.pptx`

### WPS API生成的文件

- **在线编辑**：使用 `edit_url` 在浏览器中打开
- **下载**：使用 `download_url` 下载文件（链接有时效性）

## 常见问题

### Q1: 提示"PHPOffice/PhpPresentation库未安装"

**解决方案**：运行 `composer require phpoffice/phppresentation`

### Q2: 文件无法访问

**解决方案**：
1. 确保已运行 `php artisan storage:link`
2. 检查 `storage/app/public/ppts/` 目录权限
3. 确保Web服务器可以访问 `public/storage` 目录

### Q3: WPS API仍然返回404

**解决方案**：
1. 检查WPS开放平台文档，确认正确的API端点
2. 确认应用已申请相关权限
3. 使用本地生成方式（设置 `PPT_GENERATION_METHOD=local`）

### Q4: 生成的PPT样式不满意

**解决方案**：
- 可以修改 `app/Services/LocalPptGenerationService.php` 中的样式设置
- 调整字体、颜色、布局等参数

## 下一步

1. **立即使用**：安装PHPOffice库并设置 `PPT_GENERATION_METHOD=local`
2. **长期方案**：联系WPS开放平台技术支持，获取正确的API配置

