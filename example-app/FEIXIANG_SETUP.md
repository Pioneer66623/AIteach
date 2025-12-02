# 飞象大模型接入设置指南

## 已完成的工作

已创建一套完整的飞象大模型接入脚本，与现有的千问大模型完全独立，互不影响。

## 文件清单

### 1. 数据库相关
- `database/migrations/2025_12_02_012652_create_feixiang_chat_messages_table.php` - 数据库迁移文件

### 2. 模型文件
- `app/Models/FeixiangChatMessage.php` - 飞象大模型聊天消息模型

### 3. 服务类
- `app/Services/FeixiangApiService.php` - 飞象大模型API服务类
- `app/Services/FeixiangChatMessageService.php` - 飞象大模型聊天消息服务类

### 4. 控制器
- `app/Http/Controllers/FeixiangChatMessageController.php` - 飞象大模型聊天消息控制器

### 5. 路由配置
- `routes/api.php` - 已添加飞象大模型路由（前缀：`/api/feixiang-chat`）

### 6. 文档
- `FEIXIANG_API_CONFIG.md` - API配置和使用文档

## 设置步骤

### 步骤1：配置环境变量

在 `.env` 文件中添加以下配置：

```env
# 飞象大模型API配置
FEIXIANG_API_KEY=your_api_key_here
FEIXIANG_API_URL=https://api.feixiang.com/v1/chat/completions
FEIXIANG_MODEL=feixiang-teacher-agent
```

**重要提示：**
- `FEIXIANG_API_KEY`: 请填写飞象大模型的实际API密钥
- `FEIXIANG_API_URL`: 请填写飞象大模型的实际API地址
- `FEIXIANG_MODEL`: 请填写飞象大模型的实际模型名称

### 步骤2：运行数据库迁移

运行以下命令创建数据表：

```bash
php artisan migrate
```

如果遇到其他表的迁移错误，可以只运行飞象大模型的迁移：

```bash
php artisan migrate --path=database/migrations/2025_12_02_012652_create_feixiang_chat_messages_table.php
```

### 步骤3：根据实际API调整代码（重要）

由于飞象大模型的实际API格式可能与代码中的假设不同，需要根据实际API文档调整以下文件：

#### 3.1 调整 `app/Services/FeixiangApiService.php`

**需要调整的部分：**

1. **请求体格式**（第43-72行）
   - 根据飞象大模型API的实际请求格式调整 `$requestBody` 的构建方式
   - 确认参数名称和结构

2. **认证方式**（第79-88行）
   - 根据飞象大模型API的实际认证方式调整 `$headers`
   - 可能是 Bearer Token、API Key、或其他方式

3. **响应解析**（第111-145行）
   - 根据飞象大模型API的实际响应格式调整响应解析逻辑
   - 代码中已支持多种常见格式，但可能需要根据实际情况调整

**示例调整：**

如果飞象大模型API使用以下格式：

请求格式：
```json
{
  "model": "feixiang-teacher-agent",
  "messages": [
    {"role": "user", "content": "你好"}
  ],
  "temperature": 0.7
}
```

响应格式：
```json
{
  "code": 200,
  "data": {
    "content": "你好！我是飞象大模型...",
    "usage": {
      "input_tokens": 10,
      "output_tokens": 20
    }
  }
}
```

则需要修改响应解析部分：
```php
// 在 FeixiangApiService.php 的 sendMessage 方法中
if (isset($responseBody['data']['content'])) {
    $content = $responseBody['data']['content'];
    $usage = $responseBody['data']['usage'] ?? [];
    $requestId = $responseBody['request_id'] ?? '';
}
```

### 步骤4：测试API

使用以下命令测试API是否正常工作：

```bash
# 测试聊天接口
curl -X POST http://your-domain/api/feixiang-chat/1/chat \
  -H "Content-Type: application/json" \
  -d '{
    "content": "你好",
    "temperature": 0.7
  }'
```

## API路由列表

所有飞象大模型的路由都使用 `/api/feixiang-chat` 前缀：

1. `POST /api/feixiang-chat/{user_id}/chat` - 发送消息并获取AI回复
2. `POST /api/feixiang-chat/{user_id}/createMessage` - 创建聊天消息（手动）
3. `GET /api/feixiang-chat/{user_id}/getlist` - 获取聊天消息列表
4. `GET /api/feixiang-chat/{id}/getMessage` - 获取单个聊天消息
5. `PUT /api/feixiang-chat/{id}` - 更新聊天消息
6. `POST /api/feixiang-chat/{id}/updateMessage` - 更新聊天消息（POST方式）
7. `DELETE /api/feixiang-chat/{id}` - 删除聊天消息
8. `DELETE /api/feixiang-chat/{id}/deleteMessage` - 删除聊天消息（POST方式）
9. `GET /api/feixiang-chat/session/{session_id}/getMessages` - 获取会话的所有消息
10. `DELETE /api/feixiang-chat/session/{session_id}/deleteMessages` - 删除会话的所有消息
11. `POST /api/feixiang-chat/{id}/updateStatus` - 更新消息状态

## 与千问大模型的区别

| 特性 | 千问大模型 | 飞象大模型 |
|------|-----------|-----------|
| 数据表 | `qianwen_chat_messages` | `feixiang_chat_messages` |
| API服务类 | `QianwenApiService` | `FeixiangApiService` |
| 聊天服务类 | `QianwenChatMessageService` | `FeixiangChatMessageService` |
| 控制器 | `QianwenChatMessageController` | `FeixiangChatMessageController` |
| 路由前缀 | `/api/qianwen-chat` | `/api/feixiang-chat` |
| 会话ID前缀 | `session_` | `feixiang_session_` |

## 故障排查

### 问题1：API调用失败

**可能原因：**
- API密钥未配置或错误
- API地址不正确
- API请求格式不匹配

**解决方法：**
1. 检查 `.env` 文件中的配置是否正确
2. 查看日志文件 `storage/logs/laravel.log` 中的错误信息
3. 根据错误信息调整 `FeixiangApiService.php` 中的请求格式

### 问题2：响应解析失败

**可能原因：**
- API响应格式与代码中的假设不同

**解决方法：**
1. 查看日志中的 `response_body` 字段，了解实际响应格式
2. 根据实际响应格式调整 `FeixiangApiService.php` 中的响应解析逻辑

### 问题3：数据库迁移失败

**可能原因：**
- 表已存在
- 数据库连接问题

**解决方法：**
1. 如果表已存在，可以跳过迁移或手动删除表后重新运行
2. 检查数据库连接配置

## 下一步

1. 根据飞象大模型的实际API文档调整 `FeixiangApiService.php`
2. 配置环境变量
3. 运行数据库迁移
4. 测试API接口
5. 根据测试结果进一步调整代码

## 支持

如有问题，请查看：
- `FEIXIANG_API_CONFIG.md` - 详细的API配置和使用文档
- `storage/logs/laravel.log` - 应用日志文件

