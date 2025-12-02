// AI对话API服务 - 接入千问大模型
import { API_BASE_URL, getCurrentUserId } from '../config/api';

/**
 * 调用千问大模型进行对话
 * @param {string} content - 用户输入的内容
 * @param {Object} options - 可选参数
 * @param {number} options.userId - 用户ID（可选，默认使用当前登录用户ID）
 * @returns {Promise<Object>} 返回对象，包含content（AI回复）和sessionId（会话ID，如果有）
 */
export const chatWithAI = async (content, options = {}) => {
  try {
    const userId = options.userId || getCurrentUserId();
    const url = `${API_BASE_URL}/api/qianwen-chat/${userId}/chat`;
    
    // 构建请求体 - 只需要user_id和content
    const requestBody = {
      user_id: userId,
      content: content,
    };

    console.log('发送AI对话请求:', {
      url,
      userId,
      content: content.substring(0, 100), // 只打印前100个字符
      contentLength: content.length,
      requestBody: requestBody
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI对话请求失败:', response.status, errorText);
      throw new Error(`AI对话请求失败: ${response.status} - ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    let result;
    
    if (contentType && contentType.includes('application/json')) {
      result = await response.json();
    } else {
      const text = await response.text();
      try {
        result = JSON.parse(text);
      } catch (e) {
        // 如果不是JSON，返回包含文本的对象
        return {
          content: text,
          sessionId: null
        };
      }
    }

    console.log('AI对话响应原始数据:', result);
    console.log('AI对话响应类型:', typeof result);
    console.log('AI对话响应键:', result && typeof result === 'object' ? Object.keys(result) : 'N/A');

    // 处理不同的响应格式
    // 格式1: { data: { content: '...', session_id: '...' } }
    // 格式2: { content: '...', session_id: '...' }
    // 格式3: { message: '...', session_id: '...' }
    // 格式4: { response: '...', session_id: '...' }
    // 格式5: { response_data: '...', session_id: '...' }
    // 格式6: 直接返回字符串
    
    let aiContent = '';
    let sessionId = null;
    
    // 提取session_id（如果存在）
    if (result.session_id) {
      sessionId = result.session_id;
    } else if (result.data?.session_id) {
      sessionId = result.data.session_id;
    }
    
    // 提取AI回复内容
    // 优先查找 ai_message.content 字段
    if (typeof result === 'string') {
      aiContent = result;
    } else if (result.ai_message?.content) {
      // 优先使用 ai_message.content
      aiContent = result.ai_message.content;
    } else if (result.data?.ai_message?.content) {
      aiContent = result.data.ai_message.content;
    } else if (result.data?.content) {
      aiContent = result.data.content;
    } else if (result.content) {
      aiContent = result.content;
    } else if (result.message) {
      aiContent = result.message;
    } else if (result.response) {
      aiContent = result.response;
    } else if (result.response_data) {
      // 如果response_data是字符串，直接返回；如果是对象，尝试提取content
      if (typeof result.response_data === 'string') {
        aiContent = result.response_data;
      } else if (result.response_data.content) {
        aiContent = result.response_data.content;
      } else if (result.response_data.text) {
        aiContent = result.response_data.text;
      }
    } else if (result.text) {
      aiContent = result.text;
    } else if (result.answer) {
      aiContent = result.answer;
    } else if (result.reply) {
      aiContent = result.reply;
    } else if (result.ai_response) {
      aiContent = result.ai_response;
    } else {
      // 如果都不匹配，尝试返回整个结果对象（转换为字符串）
      console.warn('未识别的响应格式，返回原始结果:', result);
      aiContent = JSON.stringify(result);
    }
    
    // 如果提取的内容就是用户发送的内容，说明API可能有问题
    if (aiContent === content) {
      console.error('警告：API返回的内容与用户发送的内容相同，可能是API响应格式问题');
      console.error('完整响应:', JSON.stringify(result, null, 2));
      // 尝试查找其他可能的字段
      if (result && typeof result === 'object') {
        for (const key in result) {
          if (key !== 'content' && key !== 'user_id' && key !== 'session_id') {
            const value = result[key];
            if (typeof value === 'string' && value !== content && value.length > 0) {
              console.log(`尝试使用字段 ${key} 作为AI回复:`, value.substring(0, 50));
              aiContent = value;
              break;
            }
          }
        }
      }
    }
    
    console.log('提取的AI回复内容:', aiContent.substring(0, 100));
    
    // 返回包含内容和session_id的对象
    return {
      content: aiContent,
      sessionId: sessionId
    };
    
  } catch (error) {
    console.error('AI对话API调用失败:', error);
    
    // 如果是网络错误，返回友好的错误消息
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('网络连接失败，请检查网络连接后重试');
    }
    
    throw error;
  }
};

/**
 * 流式调用千问大模型进行对话
 * @param {string} content - 用户输入的内容
 * @param {Object} options - 可选参数
 * @param {number} options.userId - 用户ID（可选，默认使用当前登录用户ID）
 * @param {Function} options.onChunk - 接收每个数据块的回调函数 (chunk: string) => void
 * @param {Function} options.onComplete - 完成时的回调函数 (fullContent: string, sessionId: string|null) => void
 * @param {Function} options.onError - 错误时的回调函数 (error: Error) => void
 * @returns {Promise<void>}
 */
export const chatWithAIStream = async (content, options = {}) => {
  try {
    const userId = options.userId || getCurrentUserId();
    const url = `${API_BASE_URL}/api/qianwen-chat/${userId}/chat`;
    
    // 构建请求体
    const requestBody = {
      user_id: userId,
      content: content,
      stream: true, // 请求流式输出
    };

    console.log('发送AI流式对话请求:', {
      url,
      userId,
      content: content.substring(0, 100),
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream, application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI流式对话请求失败:', response.status, errorText);
      throw new Error(`AI对话请求失败: ${response.status} - ${errorText}`);
    }

    const contentType = response.headers.get('content-type') || '';
    
    // 检查是否是流式响应
    if (contentType.includes('text/event-stream') || contentType.includes('text/plain')) {
      // 处理Server-Sent Events或文本流
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullContent = '';
      let sessionId = null;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // 保留最后一个不完整的行

          for (const line of lines) {
            if (line.trim() === '') continue;
            
            // 处理SSE格式: data: {...}
            if (line.startsWith('data: ')) {
              const dataStr = line.substring(6);
              try {
                const data = JSON.parse(dataStr);
                if (data.content) {
                  fullContent += data.content;
                  if (options.onChunk) {
                    options.onChunk(data.content);
                  }
                }
                if (data.session_id) {
                  sessionId = data.session_id;
                }
              } catch (e) {
                // 如果不是JSON，直接作为文本处理
                if (dataStr.trim()) {
                  fullContent += dataStr;
                  if (options.onChunk) {
                    options.onChunk(dataStr);
                  }
                }
              }
            } else if (line.trim()) {
              // 直接文本流
              fullContent += line;
              if (options.onChunk) {
                options.onChunk(line);
              }
            }
          }
        }

        // 处理剩余的buffer
        if (buffer.trim()) {
          fullContent += buffer;
          if (options.onChunk) {
            options.onChunk(buffer);
          }
        }

        if (options.onComplete) {
          options.onComplete(fullContent, sessionId);
        }
      } finally {
        reader.releaseLock();
      }
    } else {
      // 如果不是流式响应，回退到普通请求
      const result = await response.json();
      let aiContent = '';
      let sessionId = null;

      // 提取内容（复用原有逻辑）
      if (result.ai_message?.content) {
        aiContent = result.ai_message.content;
      } else if (result.data?.ai_message?.content) {
        aiContent = result.data.ai_message.content;
      } else if (result.data?.content) {
        aiContent = result.data.content;
      } else if (result.content) {
        aiContent = result.content;
      } else {
        aiContent = JSON.stringify(result);
      }

      if (result.session_id) {
        sessionId = result.session_id;
      } else if (result.data?.session_id) {
        sessionId = result.data.session_id;
      }

      // 模拟流式输出
      const words = aiContent.split('');
      for (let i = 0; i < words.length; i++) {
        if (options.onChunk) {
          options.onChunk(words[i]);
        }
        // 添加小延迟以模拟流式效果
        await new Promise(resolve => setTimeout(resolve, 20));
      }

      if (options.onComplete) {
        options.onComplete(aiContent, sessionId);
      }
    }
  } catch (error) {
    console.error('AI流式对话API调用失败:', error);
    if (options.onError) {
      options.onError(error);
    } else {
      throw error;
    }
  }
};

export default {
  chatWithAI,
  chatWithAIStream,
};

