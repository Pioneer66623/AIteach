<?php
/**
 * PPT 生成功能测试脚本
 * 
 * 使用方法：
 * php test_ppt_generation.php
 */

require __DIR__ . '/vendor/autoload.php';

use App\Services\PptGenerationService;
use App\Services\QianwenApiService;
use App\Services\WpsApiService;

// 加载 Laravel 环境
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "========================================\n";
echo "WPS + 千问 PPT 生成功能测试\n";
echo "========================================\n\n";

try {
    // 1. 检查配置
    echo "1. 检查配置...\n";
    
    $wpsAppId = env('WPS_APP_ID');
    $wpsAppSecret = env('WPS_APP_SECRET');
    $qianwenApiKey = env('QIANWEN_API_KEY');
    
    if (empty($wpsAppId) || empty($wpsAppSecret)) {
        throw new \Exception('WPS 配置未完成！请在 .env 文件中设置 WPS_APP_ID 和 WPS_APP_SECRET');
    }
    
    if (empty($qianwenApiKey)) {
        throw new \Exception('千问 API 配置未完成！请在 .env 文件中设置 QIANWEN_API_KEY');
    }
    
    echo "   ✓ WPS AppID: " . substr($wpsAppId, 0, 10) . "...\n";
    echo "   ✓ WPS AppSecret: " . (empty($wpsAppSecret) ? '未设置' : '已设置') . "\n";
    echo "   ✓ 千问 API Key: " . (empty($qianwenApiKey) ? '未设置' : '已设置') . "\n\n";
    
    // 2. 测试 WPS API 连接
    echo "2. 测试 WPS API 连接...\n";
    $wpsService = new WpsApiService();
    
    try {
        $accessToken = $wpsService->getAccessToken();
        echo "   ✓ 成功获取 Access Token\n";
        echo "   Token: " . substr($accessToken, 0, 20) . "...\n\n";
    } catch (\Exception $e) {
        echo "   ✗ 获取 Access Token 失败: " . $e->getMessage() . "\n";
        echo "   请检查 WPS_APP_ID 和 WPS_APP_SECRET 是否正确\n\n";
        exit(1);
    }
    
    // 3. 测试千问 API 连接
    echo "3. 测试千问 API 连接...\n";
    $qianwenService = new QianwenApiService();
    
    try {
        $testResponse = $qianwenService->sendMessage([
            ['role' => 'user', 'content' => '你好']
        ], ['max_tokens' => 10]);
        echo "   ✓ 千问 API 连接正常\n\n";
    } catch (\Exception $e) {
        echo "   ✗ 千问 API 连接失败: " . $e->getMessage() . "\n";
        echo "   请检查 QIANWEN_API_KEY 是否正确\n\n";
        exit(1);
    }
    
    // 4. 询问是否生成测试 PPT
    echo "4. 准备生成测试 PPT...\n";
    echo "   主题: 人工智能在教育中的应用\n";
    echo "   幻灯片数量: 5\n";
    echo "\n是否继续？(y/n): ";
    
    $handle = fopen("php://stdin", "r");
    $line = fgets($handle);
    $answer = trim(strtolower($line));
    fclose($handle);
    
    if ($answer !== 'y' && $answer !== 'yes') {
        echo "\n测试已取消。\n";
        exit(0);
    }
    
    // 5. 生成 PPT
    echo "\n5. 开始生成 PPT...\n";
    echo "   这可能需要 30-60 秒，请耐心等待...\n\n";
    
    $pptService = new PptGenerationService($qianwenService, $wpsService);
    
    $startTime = microtime(true);
    
    $result = $pptService->generatePpt(
        topic: '人工智能在教育中的应用',
        slideCount: 5,
        options: [
            'file_name' => 'test_ai_education',
            'download_local' => false, // 先不下载，只获取在线链接
        ]
    );
    
    $endTime = microtime(true);
    $duration = round($endTime - $startTime, 2);
    
    // 6. 显示结果
    echo "\n========================================\n";
    echo "PPT 生成成功！\n";
    echo "========================================\n\n";
    
    echo "文件信息:\n";
    echo "  文件ID: " . $result['file_id'] . "\n";
    echo "  文件名: " . $result['file_name'] . "\n";
    echo "  幻灯片数量: " . $result['slide_count'] . "\n";
    echo "  生成耗时: {$duration} 秒\n\n";
    
    if (!empty($result['edit_url'])) {
        echo "在线编辑链接:\n";
        echo "  " . $result['edit_url'] . "\n\n";
    }
    
    if (!empty($result['download_url'])) {
        echo "下载链接:\n";
        echo "  " . $result['download_url'] . "\n";
        echo "  (注意：下载链接有时效性，通常为1小时)\n\n";
    }
    
    echo "========================================\n";
    echo "测试完成！\n";
    echo "========================================\n";
    
} catch (\Exception $e) {
    echo "\n========================================\n";
    echo "测试失败！\n";
    echo "========================================\n\n";
    echo "错误信息: " . $e->getMessage() . "\n";
    echo "\n错误详情:\n";
    echo $e->getTraceAsString() . "\n";
    exit(1);
}

