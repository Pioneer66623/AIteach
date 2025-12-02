# WPS + 千问 PPT 生成功能 - 下一步操作指南

## ✅ 已完成配置

您已经完成了 WPS 开放平台的配置，现在可以开始使用 PPT 生成功能了。

## 📋 下一步操作

### 步骤 1: 验证配置

运行测试脚本验证所有配置是否正确：

```bash
php test_ppt_generation.php
```

测试脚本会：
1. ✅ 检查 WPS 和千问 API 配置
2. ✅ 测试 WPS API 连接（获取 Access Token）
3. ✅ 测试千问 API 连接
4. ✅ 生成一个测试 PPT（可选）

### 步骤 2: 在代码中使用服务

#### 方式一：在 Controller 中使用

创建一个 Controller 或使用现有的 Controller：

```php
<?php

namespace App\Http\Controllers;

use App\Services\PptGenerationService;
use App\Services\QianwenApiService;
use App\Services\WpsApiService;
use Illuminate\Http\Request;

class YourController extends Controller
{
    public function generatePpt(Request $request)
    {
        $request->validate([
            'topic' => 'required|string|max:200',
            'slide_count' => 'integer|min:1|max:50',
        ]);

        try {
            $qianwenService = new QianwenApiService();
            $wpsService = new WpsApiService();
            $pptService = new PptGenerationService($qianwenService, $wpsService);

            $result = $pptService->generatePpt(
                topic: $request->input('topic'),
                slideCount: $request->input('slide_count', 10),
                options: [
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
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
```

#### 方式二：在 Artisan 命令中使用

创建 Artisan 命令：

```bash
php artisan make:command GeneratePpt
```

然后在命令中：

```php
use App\Services\PptGenerationService;
use App\Services\QianwenApiService;
use App\Services\WpsApiService;

public function handle()
{
    $qianwenService = new QianwenApiService();
    $wpsService = new WpsApiService();
    $pptService = new PptGenerationService($qianwenService, $wpsService);

    $result = $pptService->generatePpt(
        topic: $this->argument('topic'),
        slideCount: $this->argument('slide_count'),
    );

    $this->info('PPT 生成成功！');
    $this->info('编辑链接: ' . $result['edit_url']);
    $this->info('下载链接: ' . $result['download_url']);
}
```

#### 方式三：在队列任务中使用（推荐用于大量生成）

创建队列任务：

```bash
php artisan make:job GeneratePptJob
```

### 步骤 3: 添加 API 路由（可选）

如果需要通过 API 调用，可以在 `routes/api.php` 中添加路由：

```php
use App\Http\Controllers\YourController;

Route::prefix('ppt')->group(function () {
    Route::post('/generate', [YourController::class, 'generatePpt']);
});
```

### 步骤 4: 测试完整流程

#### 测试 1: 基本生成（仅在线）

```php
$result = $pptService->generatePpt(
    topic: '我的主题',
    slideCount: 10
);

// 返回结果包含：
// - file_id: 文件ID
// - edit_url: 在线编辑链接
// - download_url: 下载链接
```

#### 测试 2: 生成并下载到本地

```php
$result = $pptService->generatePpt(
    topic: '我的主题',
    slideCount: 10,
    options: [
        'download_local' => true,
        'file_name' => 'my_presentation',
    ]
);

// 返回结果额外包含：
// - local_path: 本地文件路径
// - local_url: 本地访问 URL
```

## 🔍 常见问题排查

### 问题 1: Access Token 获取失败

**错误**: `获取 WPS Access Token 失败`

**解决方法**:
1. 检查 `.env` 文件中的 `WPS_APP_ID` 和 `WPS_APP_SECRET` 是否正确
2. 确认 WPS 开放平台应用状态正常
3. 检查网络连接是否正常
4. 查看 `storage/logs/laravel.log` 了解详细错误

### 问题 2: 创建文件失败

**错误**: `创建 WPS 演示文稿失败`

**解决方法**:
1. 确认应用已申请 PPT 相关接口权限
2. 检查 API 调用频率是否超限
3. 验证文件名是否符合要求

### 问题 3: 千问 API 调用失败

**错误**: `千问API调用失败`

**解决方法**:
1. 检查 `.env` 文件中的 `QIANWEN_API_KEY` 是否正确
2. 确认 API 余额是否充足
3. 检查网络连接

## 📝 使用示例

### 示例 1: 简单生成

```php
$qianwenService = new QianwenApiService();
$wpsService = new WpsApiService();
$pptService = new PptGenerationService($qianwenService, $wpsService);

$result = $pptService->generatePpt('人工智能发展历程', 8);

echo "编辑链接: " . $result['edit_url'];
echo "下载链接: " . $result['download_url'];
```

### 示例 2: 生成并保存到本地

```php
$result = $pptService->generatePpt(
    topic: '机器学习基础',
    slideCount: 12,
    options: [
        'file_name' => 'ml_basics',
        'download_local' => true,
    ]
);

// 文件保存在: storage/app/public/ppts/ml_basics.pptx
// 访问 URL: http://your-domain/storage/ppts/ml_basics.pptx
```

### 示例 3: 获取文件下载链接

```php
$wpsService = new WpsApiService();
$downloadInfo = $wpsService->getFileDownloadUrl('file_id_here');

echo "下载链接: " . $downloadInfo['download_url'];
echo "有效期: " . $downloadInfo['expires_in'] . " 秒";
```

## 🎯 最佳实践

1. **错误处理**: 始终使用 try-catch 捕获异常
2. **日志记录**: 所有操作都会自动记录到 Laravel 日志
3. **缓存优化**: Access Token 已自动缓存，无需手动管理
4. **异步处理**: 对于大量生成任务，建议使用队列异步处理
5. **文件管理**: 定期清理本地下载的文件，避免占用过多存储空间

## 📚 相关文档

- 详细使用指南: `WPS_PPT_GENERATION_GUIDE.md`
- WPS 开放平台文档: https://open.wps.cn/docs
- 千问 API 文档: https://help.aliyun.com/zh/model-studio/

## 🚀 开始使用

现在您可以：

1. ✅ 运行测试脚本验证配置: `php test_ppt_generation.php`
2. ✅ 在代码中集成服务
3. ✅ 开始生成您的第一个 PPT！

如有任何问题，请查看日志文件 `storage/logs/laravel.log` 获取详细错误信息。

