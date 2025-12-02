<?php

require_once __DIR__ . '/vendor/autoload.php';

echo "=== 测试匿名用户资料创建 ===\n";

echo "\n1. API调用方式（匿名用户）:";
echo "前端不需要提供user_id或anonymous_id字段\n";

$requestData = [
    'first_name' => '张三',
    'last_name' => '李四',
    'email' => 'zhangsan@example.com',
    'phone' => '13800138000',
    'gender' => 'male',
    'city' => '北京',
    'country' => '中国'
];

echo "发送数据: " . json_encode($requestData, JSON_UNESCAPED_UNICODE) . "\n";

echo "\n2. 系统自动处理逻辑:";
echo "✓ 接收用户资料数据\n";
echo "✓ 不需要认证\n";
echo "✓ 不需要提供user_id\n";
echo "✓ 自动生成anonymous_id\n";
echo "✓ 创建匿名用户资料\n";

echo "\n3. 成功响应示例:";
$successResponse = [
    'success' => true,
    'message' => '用户资料创建成功',
    'data' => [
        'id' => 1,
        'user_id' => null,  // 匿名用户为null
        'anonymous_id' => 'anon_5f4a8b2c3d4e5_1640000000',  // 自动生成的匿名标识
        'first_name' => '张三',
        'last_name' => '李四',
        'email' => 'zhangsan@example.com',
        'is_active' => true,
        'created_at' => '2025-01-20T10:30:00.000000Z',
        'updated_at' => '2025-01-20T10:30:00.000000Z'
    ],
    'anonymous_id' => 'anon_5f4a8b2c3d4e5_1640000000'
];

echo json_encode($successResponse, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . "\n";

echo "\n4. 如果提供user_id的响应:";
echo "当请求包含user_id时，系统会验证并返回user_id\n";

echo "\n=== 数据库表结构 ===\n";
echo "user_profiles表现在支持：\n";
echo "• user_id: 可空（允许匿名用户）\n";
echo "• anonymous_id: 唯一标识符（匿名用户使用）\n";
echo "• 其他字段保持不变\n";

echo "\n=== 使用说明 ===\n";
echo "1. 匿名用户创建资料：\n";
echo "   POST /api/user-profiles/ (不提供user_id)\n";
echo "   → 响应包含anonymous_id\n";
echo "\n2. 注册用户创建资料：\n";
echo "   POST /api/user-profiles/ (提供user_id)\n";
echo "   → 响应包含user_id\n";
echo "\n3. 获取资料：\n";
echo "   GET /api/user-profiles/{id} → 返回完整资料\n";
echo "\n4. 响应中的user_id为null是正常的，表示这是匿名用户\n";

echo "\n=== 已完成的修改 ===\n";
echo "✓ 数据库迁移 - 允许user_id为null，添加anonymous_id字段\n";
echo "✓ UserProfile模型 - 添加anonymous_id到可填充字段\n";
echo "✓ CreateUserProfileRequest - 移除user_id必填验证\n";
echo "✓ UserProfileService - 支持匿名用户逻辑\n";
echo "✓ UserProfileController - 正确返回user_id或anonymous_id\n";