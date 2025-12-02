# 本地PPT生成解决方案（推荐）

由于WPS API可能存在配置问题或需要特殊权限，我们提供了一个使用PHPOffice库在本地生成PPT的替代方案。

## 方案优势

1. **无需第三方API**：不依赖WPS API，完全本地生成
2. **稳定可靠**：不受外部API限制
3. **完全控制**：可以自定义PPT的所有样式和内容
4. **免费使用**：无需API密钥或费用

## 安装依赖

首先需要安装PHPOffice/PhpPresentation库：

```bash
composer require phpoffice/phppresentation
```

## 使用方法

安装完成后，系统会自动使用本地生成方案（如果WPS API不可用）。

## 配置说明

在 `.env` 文件中可以配置：

```env
# PPT生成方式：local（本地生成）或 wps（WPS API）
PPT_GENERATION_METHOD=local

# 如果使用WPS API，需要配置以下参数
WPS_APP_ID=your_app_id
WPS_APP_SECRET=your_app_secret
WPS_API_BASE_URL=https://openapi.wps.cn
```

## API接口

接口地址和使用方法与之前完全相同：

```
POST /api/qianwen-chat/{user_id}/generate-ppt
```

请求参数：
```json
{
    "content": "AI回复的内容",
    "slide_count": 10,
    "file_name": "my_presentation",
    "download_local": true
}
```

## 返回结果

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

## 文件访问

生成的PPT文件会保存在 `storage/app/public/ppts/` 目录下，可以通过以下URL访问：

```
http://your-domain/storage/ppts/文件名.pptx
```

确保已创建符号链接（如果还没有）：

```bash
php artisan storage:link
```

## 注意事项

1. **存储空间**：本地生成的文件会占用服务器存储空间，建议定期清理旧文件
2. **文件权限**：确保 `storage/app/public/ppts/` 目录有写入权限
3. **文件大小**：生成的PPT文件大小取决于内容，通常几MB到几十MB

