// Vercel Serverless Function - API 代理
// 将所有 /api/* 请求代理到后端服务器

export default async function handler(req, res) {
  // 立即返回响应，确保函数被调用
  console.log('=== API 代理函数被调用 ===');
  console.log('请求方法:', req.method);
  console.log('请求 URL:', req.url);
  console.log('完整查询参数:', JSON.stringify(req.query, null, 2));
  console.log('请求头:', JSON.stringify(req.headers));
  
  // 设置 CORS 响应头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // 处理 OPTIONS 预检请求
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  // 调试：先返回查询参数信息，确认函数被调用和路径解析
  // 临时返回调试信息，帮助诊断问题
  // 对于所有请求，先返回调试信息
  if (req.url && (req.url.includes('course-schedules') || req.url.includes('test-path') || req.url.includes('api/'))) {
    return res.status(200).json({ 
      message: '函数被调用',
      url: req.url,
      query: req.query,
      queryKeys: Object.keys(req.query),
      pathParam: req.query['...path'],
      pathParamType: typeof req.query['...path'],
      isArray: Array.isArray(req.query['...path']),
      allQueryParams: req.query
    });
  }
  
  // 获取后端 API 地址（从环境变量读取）
  // 清理环境变量中的换行符和空格
  const backendUrlRaw = process.env.REACT_APP_API_BASE_URL || 'http://www.test.com';
  const backendUrl = backendUrlRaw.trim().replace(/[\r\n]/g, '');
  console.log('后端地址（原始）:', JSON.stringify(backendUrlRaw));
  console.log('后端地址（清理后）:', backendUrl);
  
  // 获取请求路径
  // Vercel 的 catch-all 路由 [...path].js 会将路径解析为 req.query['...path']
  // 例如：/api/user-profiles/6/getUserinfo 会被解析为 req.query['...path'] = ['user-profiles', '6', 'getUserinfo']
  // 或者在某些情况下可能是字符串 'user-profiles/6/getUserinfo'
  let path = req.query['...path'] || req.query.path || [];
  let apiPath;
  
  if (Array.isArray(path)) {
    // 如果是数组，例如 ['user-profiles', '6', 'getUserinfo']
    apiPath = path.join('/');
  } else if (typeof path === 'string') {
    // 如果是字符串，例如 'user-profiles/6/getUserinfo'
    apiPath = path;
  } else {
    apiPath = '';
  }
  
  console.log('原始路径参数:', path);
  console.log('解析后的 API 路径:', apiPath);
  
  // 如果没有路径，返回错误
  if (!apiPath) {
    console.error('API 路径为空');
    return res.status(400).json({ error: 'API 路径不能为空', query: req.query });
  }
  
  // 构建完整的后端 URL
  // 前端请求：/api/course-schedules/getlist
  // apiPath = 'course-schedules/getlist'
  // 
  // Laravel 路由格式：/api/course-schedules/getlist
  // 所以最终 URL 应该是：http://www.test.com/api/course-schedules/getlist
  //
  // 检查后端地址是否已经包含 /api
  const backendUrlTrimmed = backendUrl.replace(/\/$/, ''); // 移除末尾的斜杠
  const backendHasApi = backendUrlTrimmed.endsWith('/api');
  
  let targetUrl;
  if (backendHasApi) {
    // 后端地址已经包含 /api，例如：http://www.test.com/api
    // 直接拼接路径：http://www.test.com/api/course-schedules/getlist
    targetUrl = `${backendUrlTrimmed}/${apiPath}`;
  } else {
    // 后端地址不包含 /api，例如：http://www.test.com
    // 添加 /api 前缀：http://www.test.com/api/course-schedules/getlist
    targetUrl = `${backendUrlTrimmed}/api/${apiPath}`;
  }
  
  console.log('后端地址:', backendUrl);
  console.log('API 路径:', apiPath);
  console.log('目标 URL:', targetUrl);
  console.log('后端已包含 /api:', backendHasApi);
  
  // 处理查询参数（排除 path 和 ...path 参数）
  const queryParams = new URLSearchParams();
  Object.keys(req.query).forEach(key => {
    if (key !== 'path' && key !== '...path') {
      queryParams.append(key, req.query[key]);
    }
  });
  const queryString = queryParams.toString();
  if (queryString) {
    targetUrl += `?${queryString}`;
  }
  
  try {
    // 准备请求选项
    const options = {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
      },
    };
    
    // 复制必要的请求头
    if (req.headers.authorization) {
      options.headers['Authorization'] = req.headers.authorization;
    }
    if (req.headers['content-type']) {
      options.headers['Content-Type'] = req.headers['content-type'];
    }
    
    // 处理请求体
    if (req.body) {
      if (req.headers['content-type'] && req.headers['content-type'].includes('multipart/form-data')) {
        // 文件上传请求，直接传递 body
        options.body = req.body;
        delete options.headers['Content-Type']; // 让 fetch 自动设置
      } else {
        // JSON 请求
        options.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      }
    }
    
    // 发送请求到后端
    console.log('发送请求到:', targetUrl);
    const response = await fetch(targetUrl, options);
    console.log('响应状态:', response.status);
    console.log('响应 Content-Type:', response.headers.get('content-type'));
    
    // 获取响应数据
    const contentType = response.headers.get('content-type') || '';
    const responseText = await response.text();
    console.log('响应内容长度:', responseText.length);
    console.log('响应内容前200字符:', responseText.substring(0, 200));
    
    // 首先检查是否是 HTML 响应（包括检查内容本身）
    const isHtmlResponse = contentType.includes('text/html') || 
                          responseText.trim().startsWith('<!') ||
                          responseText.includes('您需要启用JavaScript') ||
                          responseText.includes('<html') ||
                          responseText.includes('<body');
    
    if (isHtmlResponse) {
      // HTML 响应 - 返回 JSON 错误
      console.error('后端返回了 HTML 而不是 JSON');
      console.error('响应内容:', responseText.substring(0, 500));
      
      return res.status(502).json({
        error: '后端返回了 HTML 响应',
        message: '后端服务器返回了 HTML 页面而不是 JSON 数据',
        details: {
          url: targetUrl,
          contentType: contentType,
          statusCode: response.status,
          preview: responseText.substring(0, 300)
        },
        suggestion: '请检查：1. 后端地址是否正确 2. 后端服务器是否正常运行 3. 后端路由配置是否正确'
      });
    }
    
    let data;
    let shouldReturnJson = true;
    
    // 检查响应内容类型
    if (contentType.includes('application/json')) {
      // JSON 响应
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error('JSON 解析失败:', e);
        data = { error: '响应不是有效的 JSON', content: responseText.substring(0, 200) };
      }
    } else if (contentType.includes('text/')) {
      // 文本响应，尝试解析为 JSON
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        // 不是 JSON，返回文本
        data = responseText;
        shouldReturnJson = false;
      }
    } else {
      // 其他类型，返回原始数据
      data = responseText;
      shouldReturnJson = false;
    }
    
    // 设置响应头 - 确保 Content-Type 正确
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    
    // 复制其他响应头（除了 CORS 和 Content-Type）
    response.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (!lowerKey.startsWith('access-control-') && 
          lowerKey !== 'content-type' &&
          lowerKey !== 'content-length') {
        res.setHeader(key, value);
      }
    });
    
    // 返回响应
    if (shouldReturnJson) {
      res.status(response.status).json(data);
    } else {
      res.status(response.status).send(data);
    }
    
  } catch (error) {
    console.error('API 代理错误:', error);
    console.error('目标 URL:', targetUrl);
    res.status(500).json({ 
      error: '代理请求失败', 
      message: error.message,
      url: targetUrl 
    });
  }
}
