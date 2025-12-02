# 飞象大模型API配置说明

## 环境变量配置

在项目的 `.env` 文件中添加以下配置：

```env
# 飞象大模型API配置
FEIXIANG_API_KEY=your_api_key_here
FEIXIANG_API_URL=https://api.feixiang.com/v1/chat/completions
FEIXIANG_MODEL=feixiang-teacher-agent
```

### 配置项说明

- **FEIXIANG_API_KEY**: 飞象大模型的API密钥，必填
  - 获取方式：请联系飞象大模型服务提供商获取API密钥
  - 格式：根据实际API要求填写

- **FEIXIANG_API_URL**: 飞象大模型API的请求地址，必填
  - 默认值：无（需要填写实际的API地址）
  - 示例：`https://api.feixiang.com/v1/chat/completions`
  - 请根据飞象大模型的实际API文档填写正确的地址

- **FEIXIANG_MODEL**: 使用的模型名称，可选（有默认值）
  - 默认值：`feixiang-teacher-agent`
  - 请根据飞象大模型的实际模型名称填写

## 数据库迁移

运行以下命令创建数据库表：

```bash
php artisan migrate
```

这将创建 `feixiang_chat_messages` 表用于存储飞象大模型的聊天消息。

## API使用示例

### 1. 发送消息并获取AI回复（推荐）

**接口地址：** `POST /api/feixiang-chat/{user_id}/chat`

**请求示例：**
```json
{
  "content": "你好，请介绍一下你自己",
  "session_id": "feixiang_session_1234567890_abc",  // 可选，不传则创建新会话
  "model": "feixiang-teacher-agent",  // 可选
  "temperature": 0.7,  // 可选，0-2之间
  "max_tokens": 1000,  // 可选，最大输出token数
  "system_prompt": "你是一个专业的AI助手，擅长用简洁明了的语言回答问题。请用中文回复，语气要友好亲切。"  // 可选，系统提示词（最大2000字符），用于指导AI的回复风格和行为
}
```

**响应示例：**
```json
{
  "success": true,
  "data": {
    "session_id": "feixiang_session_1234567890_abc",
    "user_message": {
      "id": 1,
      "user_id": 1,
      "session_id": "feixiang_session_1234567890_abc",
      "role": "user",
      "content": "你好，请介绍一下你自己",
      "status": "success",
      "created_at": "2025-12-02T01:00:00.000000Z"
    },
    "ai_message": {
      "id": 2,
      "user_id": 1,
      "session_id": "feixiang_session_1234567890_abc",
      "role": "assistant",
      "content": "你好！我是飞象大模型AI助手...",
      "status": "success",
      "created_at": "2025-12-02T01:00:01.000000Z"
    }
  },
  "message": "飞象大模型AI回复成功"
}
```

### 2. 获取聊天消息列表

**接口地址：** `GET /api/feixiang-chat/{user_id}/getlist`

**查询参数：**
- `session_id`: 会话ID（可选）
- `role`: 消息角色（可选：user, assistant, system）
- `status`: 消息状态（可选：pending, success, failed）
- `model`: 模型名称（可选）
- `created_at_from`: 开始时间（可选）
- `created_at_to`: 结束时间（可选）
- `search`: 搜索关键词（可选）
- `per_page`: 每页数量（可选，默认15）
- `sort_field`: 排序字段（可选）
- `sort_direction`: 排序方向（可选：asc, desc）

### 3. 获取会话的所有消息

**接口地址：** `GET /api/feixiang-chat/session/{session_id}/getMessages`

**查询参数：**
- `per_page`: 每页数量（可选，默认50）

### 4. 创建聊天消息（手动创建，不调用AI）

**接口地址：** `POST /api/feixiang-chat/{user_id}/createMessage`

**请求示例：**
```json
{
  "session_id": "feixiang_session_1234567890_abc",
  "role": "user",
  "content": "这是一条手动创建的消息",
  "model": "feixiang-teacher-agent"
}
```

### 5. 更新聊天消息

**接口地址：** `PUT /api/feixiang-chat/{id}` 或 `POST /api/feixiang-chat/{id}/updateMessage`

### 6. 删除聊天消息

**接口地址：** `DELETE /api/feixiang-chat/{id}` 或 `DELETE /api/feixiang-chat/{id}/deleteMessage`

### 7. 删除会话的所有消息

**接口地址：** `DELETE /api/feixiang-chat/session/{session_id}/deleteMessages`

### 8. 更新消息状态

**接口地址：** `POST /api/feixiang-chat/{id}/updateStatus`

**请求示例：**
```json
{
  "status": "success",
  "error_message": null,
  "error_code": null
}
```

## 支持的参数

### 聊天接口参数

- `content` (必填): 用户消息内容，最大5000字符
- `file_id` (可选): 文件ID，如果提供则提取文件内容并附加到消息中
- `session_id` (可选): 会话ID，不传则创建新会话
- `model` (可选): 模型名称
- `temperature` (可选): 温度参数，0-2之间，默认0.7
- `max_tokens` (可选): 最大输出token数，1-2000之间
- `system_prompt` (可选): 系统提示词，最大2000字符
- `top_p` (可选): Top-p采样参数，0-1之间
- `top_k` (可选): Top-k采样参数，最小1
- `repetition_penalty` (可选): 重复惩罚参数，0-2之间
- `location` (可选): 用户位置信息（城市或地区），最大200字符

## 注意事项

1. **API格式调整**: 飞象大模型的API请求/响应格式可能与示例不同，需要根据实际API文档调整 `FeixiangApiService.php` 中的请求体构建和响应解析逻辑。

2. **认证方式**: 请确认飞象大模型API的认证方式（Bearer Token、API Key等），并在 `FeixiangApiService.php` 中调整请求头。

3. **响应格式**: 代码中已支持多种常见的响应格式，如果飞象大模型的响应格式不同，请修改 `FeixiangApiService.php` 中的响应解析逻辑。

4. **错误处理**: 如果API调用失败，错误信息会记录在日志中，并返回给客户端。

5. **文件支持**: 支持上传文件并提取文件内容，目前支持TXT、PDF、DOCX等格式（需要安装相应的PHP库）。

## 与千问大模型的区别

- 使用独立的数据表 `feixiang_chat_messages`
- 使用独立的服务类 `FeixiangApiService` 和 `FeixiangChatMessageService`
- 使用独立的控制器 `FeixiangChatMessageController`
- 使用独立的路由前缀 `/api/feixiang-chat`
- 会话ID前缀为 `feixiang_session_`

这样可以确保飞象大模型和千问大模型完全独立运行，互不影响。

