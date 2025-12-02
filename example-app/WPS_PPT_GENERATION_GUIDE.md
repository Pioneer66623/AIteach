# WPS 演示 + 千问 PPT 生成功能使用指南

## 功能概述

本功能实现了使用 WPS 演示免费接口和千问 AI 协同生成 PPT 文件。WPS 开放平台提供免费的 API 接口，适合国内网络环境，生成后可获取在线编辑链接或下载地址。

## 架构说明

1. **WPS API 服务层** (`app/Services/WpsApiService.php`)
   - 封装 WPS 开放平台 API 调用
   - 处理 OAuth 认证和 Access Token 管理
   - 提供创建、更新、下载文件等功能

2. **PPT 生成服务层** (`app/Services/PptGenerationService.php`)
   - 调用千问 API 生成 PPT 文本内容
   - 调用 WPS API 创建和更新演示文稿
   - 管理文件下载和本地存储

## 环境配置

### 1. 注册 WPS 开放平台账号

1. 访问 WPS 开放平台: https://open.wps.cn/
2. 注册/登录账号
3. 创建应用，获取 `AppID` 和 `AppSecret`
4. 申请接入 WPS 演示（PPT）相关接口权限

### 2. 配置环境变量

在 `.env` 文件中添加以下配置：

```env
# WPS 开放平台配置
WPS_APP_ID=your_app_id_here
WPS_APP_SECRET=your_app_secret_here
WPS_API_BASE_URL=https://open.wps.cn/api/v3

# 千问 API 配置（如果尚未配置）
QIANWEN_API_KEY=your_api_key_here
QIANWEN_API_URL=https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation
QIANWEN_MODEL=qwen-turbo
```

### 3. 确保缓存配置正确

WPS Access Token 会缓存到 Laravel 缓存中，确保缓存驱动已配置（默认使用 `file` 驱动即可）。

## 使用方法

### 在 Controller 中使用

```php
<?php

namespace App\Http\Controllers;

use App\Services\PptGenerationService;
use App\Services\QianwenApiService;
use App\Services\WpsApiService;
use Illuminate\Http\Request;

class PptController extends Controller
{
    protected $pptService;

    public function __construct()
    {
        $qianwenService = new QianwenApiService();
        $wpsService = new WpsApiService();
        $this->pptService = new PptGenerationService($qianwenService, $wpsService);
    }

    /**
     * 生成 PPT
     */
    public function generate(Request $request)
    {
        $request->validate([
            'topic' => 'required|string|max:200',
            'slide_count' => 'integer|min:1|max:50',
            'file_name' => 'string|max:100',
            'download_local' => 'boolean',
        ]);

        try {
            $result = $this->pptService->generatePpt(
                topic: $request->input('topic'),
                slideCount: $request->input('slide_count', 10),
                options: [
                    'file_name' => $request->input('file_name'),
                    'download_local' => $request->input('download_local', false),
                ]
            );

            return response()->json([
                'success' => true,
                'data' => $result,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => '生成 PPT 失败: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * 获取文件下载链接
     */
    public function getDownloadUrl(Request $request, string $fileId)
    {
        try {
            $wpsService = new WpsApiService();
            $downloadInfo = $wpsService->getFileDownloadUrl($fileId);

            return response()->json([
                'success' => true,
                'data' => $downloadInfo,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => '获取下载链接失败: ' . $e->getMessage(),
            ], 500);
        }
    }
}
```

### API 调用示例

#### 生成 PPT（仅在线）

```bash
curl -X POST http://your-domain/api/ppt/generate \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "人工智能在教育中的应用",
    "slide_count": 10
  }'
```

#### 生成 PPT 并下载到本地

```bash
curl -X POST http://your-domain/api/ppt/generate \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "人工智能在教育中的应用",
    "slide_count": 10,
    "file_name": "ai_education",
    "download_local": true
  }'
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "file_id": "abc123def456",
    "file_name": "人工智能在教育中的应用_20241201120000.pptx",
    "edit_url": "https://wps.cn/xxx",
    "download_url": "https://wps.cn/download/xxx",
    "topic": "人工智能在教育中的应用",
    "slide_count": 10,
    "local_path": "/path/to/storage/app/public/ppts/xxx.pptx",
    "local_url": "http://your-domain/storage/ppts/xxx.pptx"
  }
}
```

## 工作流程

1. **内容生成阶段**
   - PHP 服务调用千问 API，传入主题和幻灯片数量
   - 千问返回结构化的 PPT 内容（JSON 格式）
   - 内容包含标题、副标题和每页的标题、要点列表

2. **文件创建阶段**
   - 调用 WPS API 创建新的演示文稿
   - 获取文件 ID 和编辑链接

3. **内容更新阶段**
   - 将千问生成的内容通过 WPS API 更新到演示文稿
   - WPS 云端处理并生成 PPT

4. **文件获取阶段**
   - 获取在线编辑链接（可在浏览器中编辑）
   - 获取下载链接（可下载 PPTX 文件）
   - 可选：下载文件到本地服务器

## API 接口说明

### WpsApiService 主要方法

#### 1. getAccessToken()
获取访问令牌，自动处理缓存和刷新。

#### 2. createPresentation(string $fileName)
创建新的演示文稿。

**参数:**
- `$fileName`: 文件名（不含扩展名）

**返回:**
```php
[
    'file_id' => '文件ID',
    'file_name' => '文件名',
    'edit_url' => '编辑链接',
    'download_url' => '下载链接',
]
```

#### 3. updatePresentationContent(string $fileId, array $slides)
更新演示文稿内容。

**参数:**
- `$fileId`: 文件ID
- `$slides`: 幻灯片数组，格式：
```php
[
    ['title' => '标题1', 'content' => ['要点1', '要点2']],
    ['title' => '标题2', 'content' => ['要点1', '要点2']],
]
```

#### 4. getFileDownloadUrl(string $fileId)
获取文件下载链接。

#### 5. getFileEditUrl(string $fileId)
获取文件在线编辑链接。

#### 6. downloadFile(string $fileId, string $savePath)
下载文件到本地。

## 注意事项

1. **API 限制**: WPS 免费版可能有调用频率限制，建议：
   - 实现请求限流
   - 缓存 Access Token（已实现）
   - 处理 API 错误和重试机制

2. **文件存储**: 
   - 在线文件存储在 WPS 云端
   - 本地文件存储在 `storage/app/public/ppts/` 目录
   - 确保该目录有写入权限

3. **网络环境**: 
   - WPS API 需要能够访问 `open.wps.cn`
   - 确保服务器网络正常

4. **文件访问**: 
   - 在线编辑链接可直接在浏览器中打开
   - 下载链接有时效性（通常1小时）
   - 本地文件可通过 Laravel 的 `asset()` 函数访问

5. **错误处理**: 
   - 所有 API 调用都有异常处理
   - 错误信息会记录到 Laravel 日志
   - 建议在生产环境中添加更详细的错误处理

## 故障排除

### 问题1: 无法获取 Access Token

**错误**: `获取 WPS Access Token 失败`

**解决方法**:
- 检查 `WPS_APP_ID` 和 `WPS_APP_SECRET` 是否正确
- 确认 WPS 开放平台应用状态正常
- 检查网络连接是否正常
- 查看 Laravel 日志了解详细错误信息

### 问题2: 创建文件失败

**错误**: `创建 WPS 演示文稿失败`

**解决方法**:
- 确认应用已申请 PPT 相关接口权限
- 检查 API 调用频率是否超限
- 验证文件名是否符合要求（不含特殊字符）

### 问题3: 更新内容失败

**错误**: `更新 WPS 演示文稿内容失败`

**解决方法**:
- 检查文件ID是否正确
- 验证幻灯片数据格式是否符合要求
- 确认文件状态是否正常

### 问题4: 下载文件失败

**错误**: `下载 WPS 文件失败`

**解决方法**:
- 检查下载链接是否过期（重新获取）
- 确认本地存储目录权限
- 验证网络连接和磁盘空间

## 性能优化建议

1. **异步处理**: 对于大量生成任务，建议使用 Laravel 队列异步处理
2. **缓存优化**: Access Token 已实现缓存，可考虑缓存文件信息
3. **批量操作**: 如需批量生成，可以实现批量接口
4. **错误重试**: 实现自动重试机制处理临时网络错误

## 扩展功能

未来可以考虑添加的功能：

1. **模板支持**: 支持使用 WPS 提供的模板
2. **图片插入**: 支持在幻灯片中插入图片
3. **样式定制**: 支持自定义字体、颜色、布局等
4. **批量生成**: 支持一次生成多个主题的 PPT
5. **文件管理**: 实现文件列表、删除、重命名等功能
6. **协作功能**: 支持多人协作编辑

## 相关资源

- WPS 开放平台文档: https://open.wps.cn/docs
- WPS API 参考: https://open.wps.cn/docs/office
- 千问 API 文档: https://help.aliyun.com/zh/model-studio/

## 技术支持

如有问题，请查看：
- PHP 服务日志: `storage/logs/laravel.log`
- WPS API 响应日志: 查看 Laravel 日志中的 WPS 相关记录
- WPS 开放平台控制台: 查看 API 调用统计和错误信息

