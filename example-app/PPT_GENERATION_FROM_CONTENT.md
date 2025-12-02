# 从AI回复内容生成PPT功能使用指南

## 功能概述

本功能允许前端在获取到AI回复后，直接将回复的 `content` 内容转换为PPT演示文稿。

## API接口

### 接口地址
```
POST /api/qianwen-chat/{user_id}/generate-ppt
```

### 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| content | string | 是 | AI回复的内容（最大10000字符） |
| slide_count | integer | 否 | 幻灯片数量（3-50页，不传则AI自动决定） |
| file_name | string | 否 | 文件名（不含扩展名，不传则自动生成） |
| download_local | boolean | 否 | 是否下载到本地（默认false） |

### 请求示例

#### JavaScript (fetch)
```javascript
// 假设你已经从 /api/qianwen-chat/{user_id}/chat 获取到了AI回复
const aiResponse = {
  success: true,
  data: {
    ai_message: {
      content: "人工智能在教育中的应用非常广泛。首先，它可以提供个性化学习体验..."
    }
  }
};

// 调用PPT生成接口
const response = await fetch(`/api/qianwen-chat/${userId}/generate-ppt`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    content: aiResponse.data.ai_message.content,
    slide_count: 10, // 可选：指定幻灯片数量
    file_name: 'ai_education_ppt', // 可选：指定文件名
    download_local: false // 可选：是否下载到本地
  })
});

const result = await response.json();
console.log(result);
```

#### Axios
```javascript
import axios from 'axios';

// 获取AI回复后生成PPT
async function generatePptFromAiContent(userId, aiContent) {
  try {
    const response = await axios.post(
      `/api/qianwen-chat/${userId}/generate-ppt`,
      {
        content: aiContent,
        slide_count: 10,
        file_name: 'my_presentation',
        download_local: false
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('PPT生成失败:', error);
    throw error;
  }
}

// 使用示例
const aiResponse = await axios.post(`/api/qianwen-chat/${userId}/chat`, {
  content: '请介绍一下人工智能在教育中的应用'
});

if (aiResponse.data.success) {
  const pptResult = await generatePptFromAiContent(
    userId,
    aiResponse.data.data.ai_message.content
  );
  
  console.log('PPT生成成功:', pptResult);
  // 可以打开编辑链接或下载链接
  window.open(pptResult.data.edit_url);
}
```

#### cURL
```bash
curl -X POST http://your-domain/api/qianwen-chat/1/generate-ppt \
  -H "Content-Type: application/json" \
  -d '{
    "content": "人工智能在教育中的应用非常广泛。首先，它可以提供个性化学习体验...",
    "slide_count": 10,
    "file_name": "ai_education",
    "download_local": false
  }'
```

### 响应示例

#### 成功响应
```json
{
  "success": true,
  "data": {
    "file_id": "abc123def456",
    "file_name": "ai_education_20241201120000.pptx",
    "edit_url": "https://wps.cn/xxx",
    "download_url": "https://wps.cn/download/xxx",
    "slide_count": 10
  },
  "message": "PPT生成成功"
}
```

#### 如果设置了 download_local: true
```json
{
  "success": true,
  "data": {
    "file_id": "abc123def456",
    "file_name": "ai_education_20241201120000.pptx",
    "edit_url": "https://wps.cn/xxx",
    "download_url": "https://wps.cn/download/xxx",
    "slide_count": 10,
    "local_path": "/path/to/storage/app/public/ppts/ai_education_20241201120000.pptx",
    "local_url": "http://your-domain/storage/ppts/ai_education_20241201120000.pptx"
  },
  "message": "PPT生成成功"
}
```

#### 错误响应
```json
{
  "success": false,
  "message": "PPT生成失败：具体错误信息"
}
```

## 完整使用流程

### 前端完整示例

```javascript
// 1. 调用AI聊天接口获取回复
async function chatWithAI(userId, userMessage) {
  const response = await fetch(`/api/qianwen-chat/${userId}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      content: userMessage,
      session_id: 'session_123' // 可选
    })
  });
  
  return await response.json();
}

// 2. 从AI回复生成PPT
async function generatePpt(userId, aiContent) {
  const response = await fetch(`/api/qianwen-chat/${userId}/generate-ppt`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      content: aiContent,
      slide_count: 10
    })
  });
  
  return await response.json();
}

// 3. 使用示例
async function handleGeneratePpt() {
  try {
    // 步骤1: 获取AI回复
    const chatResult = await chatWithAI(userId, '请介绍一下人工智能在教育中的应用');
    
    if (!chatResult.success) {
      alert('AI回复失败');
      return;
    }
    
    const aiContent = chatResult.data.ai_message.content;
    console.log('AI回复:', aiContent);
    
    // 步骤2: 生成PPT
    const pptResult = await generatePpt(userId, aiContent);
    
    if (pptResult.success) {
      // 步骤3: 处理结果
      console.log('PPT生成成功!');
      console.log('文件ID:', pptResult.data.file_id);
      console.log('编辑链接:', pptResult.data.edit_url);
      console.log('下载链接:', pptResult.data.download_url);
      
      // 可以打开编辑链接
      window.open(pptResult.data.edit_url, '_blank');
      
      // 或者显示下载按钮
      // <a href={pptResult.data.download_url} download>下载PPT</a>
    } else {
      alert('PPT生成失败: ' + pptResult.message);
    }
  } catch (error) {
    console.error('错误:', error);
    alert('操作失败: ' + error.message);
  }
}
```

## 工作原理

1. **内容转换**: 使用千问AI将AI回复的文本内容转换为结构化的PPT内容格式
2. **文件创建**: 调用WPS API创建新的演示文稿文件
3. **内容更新**: 将转换后的PPT内容更新到WPS演示文稿中
4. **链接获取**: 获取在线编辑链接和下载链接

## 注意事项

1. **内容长度**: content参数最大10000字符，如果AI回复内容过长，建议截取或分段处理
2. **幻灯片数量**: 如果不指定slide_count，AI会根据内容长度自动决定（建议5-15页）
3. **文件命名**: 如果不指定file_name，系统会自动生成（基于内容标题+时间戳）
4. **下载链接**: 下载链接有时效性（通常1小时），建议及时使用
5. **网络环境**: 需要能够访问WPS开放平台API（open.wps.cn）

## 错误处理

常见错误及解决方法：

1. **内容为空**: 确保content参数不为空
2. **内容过长**: 如果超过10000字符，需要截取或分段
3. **WPS配置错误**: 检查.env文件中的WPS_APP_ID和WPS_APP_SECRET配置
4. **网络错误**: 检查服务器网络连接，确保能访问open.wps.cn

## 相关接口

- AI聊天接口: `POST /api/qianwen-chat/{user_id}/chat`
- 获取聊天消息: `GET /api/qianwen-chat/{user_id}/getlist`

## 技术支持

如有问题，请查看：
- PHP服务日志: `storage/logs/laravel.log`
- WPS API响应日志: 查看Laravel日志中的WPS相关记录

