# 千问大模型API配置说明

## 环境变量配置

在项目的 `.env` 文件中添加以下配置：

```env
# 千问大模型API配置
QIANWEN_API_KEY=your_api_key_here
QIANWEN_API_URL=https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation
QIANWEN_MODEL=qwen-turbo
```

### 配置项说明

- **QIANWEN_API_KEY**: 阿里云DashScope的API密钥，必填
  - 获取方式：登录阿里云控制台 -> DashScope -> API-KEY管理
  - 格式：`sk-xxxxxxxxxxxxxxxxxxxxx`

- **QIANWEN_API_URL**: 千问API的请求地址，可选（有默认值）
  - 默认值：`https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation`
  - 如需使用其他端点，可修改此值

- **QIANWEN_MODEL**: 使用的模型名称，可选（有默认值）
  - 默认值：`qwen-turbo`
  - 可选值：
    - `qwen-turbo` - 快速响应版本
    - `qwen-plus` - 增强版本
    - `qwen-max` - 最强版本
    - `qwen-max-longcontext` - 长上下文版本

## API使用示例

### 1. 发送消息并获取AI回复（推荐）

**接口地址：** `POST /api/qianwen-chat/{user_id}/chat`

**请求示例：**
```json
{
  "content": "你好，请介绍一下你自己",
  "session_id": "session_1234567890_abc",  // 可选，不传则创建新会话
  "model": "qwen-turbo",  // 可选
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
    "session_id": "session_1234567890_abc",
    "user_message": {
      "id": 1,
      "user_id": 1,
      "session_id": "session_1234567890_abc",
      "role": "user",
      "content": "你好，请介绍一下你自己",
      "status": "success",
      ...
    },
    "ai_message": {
      "id": 2,
      "user_id": 1,
      "session_id": "session_1234567890_abc",
      "role": "assistant",
      "content": "你好！我是通义千问...",
      "status": "success",
      "input_tokens": 15,
      "output_tokens": 50,
      "total_tokens": 65,
      ...
    }
  },
  "message": "AI回复成功"
}
```

### 2. 获取会话历史消息

**接口地址：** `GET /api/qianwen-chat/session/{session_id}/getMessages`

**响应示例：**
```json
{
  "success": true,
  "data": {
    "current_page": 1,
    "data": [
      {
        "id": 1,
        "role": "user",
        "content": "你好",
        "created_at": "2025-11-27 10:00:00"
      },
      {
        "id": 2,
        "role": "assistant",
        "content": "你好！有什么可以帮助你的吗？",
        "created_at": "2025-11-27 10:00:01"
      }
    ]
  }
}
```

## 功能特性

1. **会话管理**：支持多会话，每个会话独立维护对话历史
2. **上下文记忆**：自动加载最近20条历史消息作为上下文
3. **Token统计**：自动记录输入、输出和总Token使用量
4. **错误处理**：完善的错误处理和日志记录
5. **状态跟踪**：记录每条消息的处理状态（pending/success/failed）

## 注意事项

1. **API密钥安全**：请妥善保管API密钥，不要提交到代码仓库
2. **Token限制**：注意API的Token限制，避免超出配额
3. **会话历史**：系统会自动保留最近20条消息作为上下文，避免Token超限
4. **错误处理**：如果API调用失败，用户消息会标记为failed状态，并记录错误信息

## 测试

配置完成后，可以使用以下命令测试API连接：

```bash
# 使用curl测试
curl -X POST http://your-domain/api/qianwen-chat/1/chat \
  -H "Content-Type: application/json" \
  -d '{
    "content": "你好"
  }'
```

## 常见问题

1. **Q: API调用失败，提示"API密钥未配置"**
   - A: 检查.env文件中是否设置了QIANWEN_API_KEY

2. **Q: 返回错误"网络请求失败"**
   - A: 检查网络连接，确认可以访问dashscope.aliyuncs.com

3. **Q: Token使用量如何查看**
   - A: 查看数据库qianwen_chat_messages表中的input_tokens、output_tokens字段

4. **Q: 如何切换不同的模型**
   - A: 在请求中传入model参数，或在.env中修改QIANWEN_MODEL默认值

