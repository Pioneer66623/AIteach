// Vercel Serverless Function - API 代理
// 使用 rewrites 将所有 /api/* 请求重定向到此函数

import http from 'http';
import https from 'https';
import { URL } from 'url';

export default async function handler(req, res) {
  console.log('=== API 代理函数被调用 ===');
  console.log('请求方法:', req.method);
  console.log('请求 URL:', req.url);
  
  // 设置 CORS 响应头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // 处理 OPTIONS 预检请求
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  // 从 URL 或查询参数中提取路径
  // 当使用 rewrites 时，路径可能作为查询参数传递
  let apiPath = '';
  
  // 方法1：从查询参数 path 中获取（rewrites 传递的）
  if (req.query.path) {
    apiPath = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path;
  } else {
    // 方法2：从 URL 路径中提取
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;
    apiPath = pathname.replace(/^\/api\//, '').replace(/^\/api$/, '');
    
    // 如果有查询参数（除了 path），保留它们
    if (url.search) {
      const searchParams = new URLSearchParams(url.search);
      searchParams.delete('path'); // 移除 path 参数
      const remainingQuery = searchParams.toString();
      if (remainingQuery) {
        apiPath += `?${remainingQuery}`;
      }
    }
  }
  
  console.log('原始 URL:', req.url);
  console.log('查询参数:', JSON.stringify(req.query));
  console.log('API 路径:', apiPath);
  
  if (!apiPath) {
    return res.status(400).json({ error: 'API 路径不能为空', url: req.url, query: req.query });
  }
  
  // 获取后端 API 地址
  let backendUrlRaw = process.env.REACT_APP_API_BASE_URL || 'http://www.test.com';
  backendUrlRaw = backendUrlRaw.trim().replace(/[\r\n]/g, '');
  
  // 如果后端地址是 HTTP，自动尝试 HTTPS（避免重定向问题）
  let backendUrl = backendUrlRaw;
  if (backendUrlRaw.startsWith('http://') && !backendUrlRaw.includes('localhost') && !backendUrlRaw.includes('127.0.0.1')) {
    // 尝试 HTTPS 版本
    const httpsUrl = backendUrlRaw.replace('http://', 'https://');
    console.log('检测到 HTTP，自动尝试 HTTPS:', httpsUrl);
    backendUrl = httpsUrl;
  }
  
  // 构建目标 URL
  const backendUrlTrimmed = backendUrl.replace(/\/$/, '');
  const backendHasApi = backendUrlTrimmed.endsWith('/api');
  
  // 分离路径和查询参数
  const [pathPart, queryPart] = apiPath.split('?');
  const targetUrl = backendHasApi 
    ? `${backendUrlTrimmed}/${pathPart}${queryPart ? '?' + queryPart : ''}`
    : `${backendUrlTrimmed}/api/${pathPart}${queryPart ? '?' + queryPart : ''}`;
  
  console.log('后端地址:', backendUrl);
  console.log('目标 URL:', targetUrl);
  
  try {
    const options = {
      method: req.method,
      headers: {},
    };
    
    // 复制请求头
    if (req.headers.authorization) {
      options.headers['Authorization'] = req.headers.authorization;
    }
    if (req.headers['content-type']) {
      options.headers['Content-Type'] = req.headers['content-type'];
    } else {
      options.headers['Content-Type'] = 'application/json';
    }
    
    // 处理请求体
    if (req.body) {
      if (req.headers['content-type'] && req.headers['content-type'].includes('multipart/form-data')) {
        options.body = req.body;
        delete options.headers['Content-Type'];
      } else {
        options.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      }
    }
    
    console.log('发送请求到:', targetUrl);
    
    // 使用 Node.js 原生 http/https 模块替代 fetch
    const targetUrlObj = new URL(targetUrl);
    const isHttps = targetUrlObj.protocol === 'https:';
    const httpModule = isHttps ? https : http;
    
    // 准备请求选项
    const requestOptions = {
      hostname: targetUrlObj.hostname,
      port: targetUrlObj.port || (isHttps ? 443 : 80),
      path: targetUrlObj.pathname + targetUrlObj.search,
      method: req.method,
      headers: {
        'Host': targetUrlObj.hostname + (targetUrlObj.port ? ':' + targetUrlObj.port : ''),
        'User-Agent': 'Vercel-Serverless-Function',
        'Accept': 'application/json, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive',
        ...options.headers
      },
      timeout: 30000 // 30 秒超时
    };
    
    // 移除可能冲突的头部
    delete requestOptions.headers['content-length'];
    
    // 发送请求（支持重定向）
    const makeRequest = (url, redirectCount = 0) => {
      return new Promise((resolve, reject) => {
        // 保存 backendUrl 以便在重定向验证中使用
        const backendUrlForValidation = backendUrl;
        const urlObj = new URL(url);
        const isHttps = urlObj.protocol === 'https:';
        const httpMod = isHttps ? https : http;
        
        // 获取客户端 IP（如果有）
        const clientIp = req.headers['x-forwarded-for']?.split(',')[0] || 
                        req.headers['x-real-ip'] || 
                        req.connection?.remoteAddress || 
                        '127.0.0.1';
        
        const reqOptions = {
          hostname: urlObj.hostname,
          port: urlObj.port || (isHttps ? 443 : 80),
          path: urlObj.pathname + urlObj.search,
          method: req.method,
          headers: {
            // 不手动设置 Host 头，让 Node.js 自动设置（避免 Host 头错误导致重定向）
            // 使用浏览器 User-Agent，避免后端根据 User-Agent 返回不同响应
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Origin': `${urlObj.protocol}//${urlObj.hostname}`,
            'Referer': `${urlObj.protocol}//${urlObj.hostname}/`,
            'Cache-Control': 'no-cache',
            'X-Requested-With': 'XMLHttpRequest', // 标识这是一个 AJAX 请求
            // 尝试使用客户端 IP，让后端认为请求来自浏览器
            'X-Forwarded-For': clientIp,
            'X-Real-IP': clientIp,
            // 保留原始请求头（如 Authorization）
            ...options.headers
          },
          timeout: 30000
        };
        
        // 移除可能冲突的头部
        delete reqOptions.headers['content-length'];
        delete reqOptions.headers['host']; // 确保不手动设置 Host
        
        console.log('请求选项:', {
          hostname: reqOptions.hostname,
          port: reqOptions.port,
          path: reqOptions.path,
          method: reqOptions.method,
          headers: reqOptions.headers
        });
        
        console.log(`请求 ${redirectCount > 0 ? '(重定向 ' + redirectCount + ')' : ''}:`, url);
        
        const request = httpMod.request(reqOptions, (response) => {
          console.log('响应状态:', response.statusCode);
          console.log('响应头:', response.headers);
          
          // 处理重定向 (301, 302, 307, 308)
          if ([301, 302, 307, 308].includes(response.statusCode) && response.headers.location) {
            if (redirectCount >= 5) {
              return reject(new Error('重定向次数过多（超过5次）'));
            }
            
            let redirectUrl = response.headers.location;
            // 如果是相对路径，转换为绝对路径
            if (!redirectUrl.startsWith('http')) {
              redirectUrl = new URL(redirectUrl, url).href;
            }
            
            console.log('检测到重定向:', response.statusCode);
            console.log('Location 头:', response.headers.location);
            console.log('重定向 URL:', redirectUrl);
            
            // 简单粗暴：跟随所有重定向，不做验证
            // 如果重定向到不同域名，也尝试跟随（可能是后端配置问题，但先尝试）
            console.log('跟随重定向:', redirectUrl);
            
            console.log('跟随重定向到:', redirectUrl);
            // 递归调用处理重定向
            return makeRequest(redirectUrl, redirectCount + 1).then(resolve).catch(reject);
          }
          
          let responseData = '';
          
          response.on('data', (chunk) => {
            responseData += chunk;
          });
          
          response.on('end', () => {
            const contentType = response.headers['content-type'] || '';
            
            console.log('响应内容长度:', responseData.length);
            console.log('响应内容前500字符:', responseData.substring(0, 500));
            
            // 检查是否是 HTML 响应
            if (contentType.includes('text/html') || responseData.trim().startsWith('<!')) {
              // 检查是否是 React 应用的 HTML（说明请求被重定向到了前端）
              if (responseData.includes('您需要启用JavaScript') || responseData.includes('root')) {
                return res.status(502).json({
                  error: '请求被重定向到了前端页面',
                  message: '后端路径可能不正确，或者后端服务器配置错误',
                  url: url
                });
              }
              
              return res.status(502).json({
                error: '后端返回了 HTML 响应',
                message: '后端服务器可能配置错误或路径不正确',
                url: url,
                contentType: contentType,
                preview: responseData.substring(0, 500)
              });
            }
          
          // 解析响应
          let data;
          if (contentType.includes('application/json')) {
            try {
              data = JSON.parse(responseData);
            } catch (e) {
              data = { error: '响应不是有效的 JSON', content: responseData.substring(0, 200) };
            }
          } else {
            data = responseData;
          }
          
          // 复制响应头
          Object.keys(response.headers).forEach(key => {
            if (!key.toLowerCase().startsWith('access-control-')) {
              res.setHeader(key, response.headers[key]);
            }
          });
          
          res.status(response.statusCode).json(data);
          resolve();
        });
      });
      
      request.on('error', (error) => {
        console.error('请求错误:', error);
        reject(error);
      });
      
      request.on('timeout', () => {
        request.destroy();
        reject(new Error('请求超时'));
      });
      
      // 发送请求体
      if (options.body) {
        request.write(options.body);
      }
      
      request.end();
      });
    };
    
    return makeRequest(targetUrl);
    
  } catch (error) {
    console.error('API 代理错误:', error);
    console.error('错误名称:', error.name);
    console.error('错误消息:', error.message);
    console.error('错误代码:', error.code);
    console.error('错误原因:', error.cause);
    console.error('错误堆栈:', error.stack);
    console.error('错误类型:', error.constructor.name);
    console.error('完整错误对象:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
    
    // 提供更详细的错误信息
    let errorMessage = error.message || '未知错误';
    let errorCode = error.code || error.name || 'UNKNOWN';
    
    // 检查错误类型
    if (error.code === 'ENOTFOUND' || error.message?.includes('getaddrinfo')) {
      errorMessage = '无法解析后端服务器地址，请检查后端 URL 是否正确';
      errorCode = 'ENOTFOUND';
    } else if (error.code === 'ECONNREFUSED' || error.message?.includes('ECONNREFUSED')) {
      errorMessage = '连接被拒绝，后端服务器可能未运行或无法访问';
      errorCode = 'ECONNREFUSED';
    } else if (error.code === 'ETIMEDOUT' || error.message?.includes('timeout')) {
      errorMessage = '请求超时，后端服务器响应时间过长';
      errorCode = 'ETIMEDOUT';
    } else if (error.message?.includes('fetch failed')) {
      errorMessage = '网络请求失败，可能是后端服务器无法访问或网络连接问题';
    }
    
    res.status(500).json({ 
      error: '代理请求失败', 
      message: errorMessage,
      code: errorCode,
      name: error.name,
      url: targetUrl,
      originalMessage: error.message,
      details: {
        stack: error.stack,
        cause: error.cause
      }
    });
  }
}

