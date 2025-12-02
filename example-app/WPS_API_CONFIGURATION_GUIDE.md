# WPS API 配置问题排查指南

## 问题描述

如果遇到以下错误：
```
获取 WPS Access Token 失败：Client error: `POST https://open.wps.cn/api/v3/oauth/2/token` resulted in a `404 Not Found` response
```

这说明WPS API的端点配置不正确。

## 问题原因

WPS开放平台可能有以下几种情况：

1. **API端点已变更**：WPS开放平台的API端点可能已经更新
2. **API版本不同**：不同版本的WPS开放平台API使用不同的端点
3. **需要企业版**：某些功能可能需要WPS 365企业版才能使用

## 解决方案

### 方案1：检查WPS开放平台文档

请访问WPS开放平台官方文档，确认正确的API端点：
- WPS开放平台：https://open.wps.cn/
- WPS 365文档：https://open.wps.cn/documents/

### 方案2：更新API端点配置

在 `.env` 文件中尝试以下不同的API端点：

```env
# 选项1：WPS开放平台（个人开发者）
WPS_API_BASE_URL=https://open.wps.cn/api/v3

# 选项2：WPS 365（企业版）
WPS_API_BASE_URL=https://openapi.wps.cn

# 选项3：如果WPS提供了新的端点，请使用新端点
WPS_API_BASE_URL=https://新端点地址
```

### 方案3：检查认证方式

WPS开放平台可能使用不同的认证方式：

#### 方式1：客户端凭证模式（Client Credentials）
```php
// 当前使用的方式
grant_type=client_credentials
appid=您的APPID
secret=您的APPSECRET
```

#### 方式2：授权码模式（Authorization Code）
```php
// 可能需要的方式
grant_type=authorization_code
client_id=您的APPID
client_secret=您的APPSECRET
code=授权码
redirect_uri=重定向地址
```

### 方案4：使用替代方案

如果WPS API不可用，可以考虑以下替代方案：

#### 1. 使用PHPOffice/PhpPresentation库（本地生成）

安装库：
```bash
composer require phpoffice/phppresentation
```

使用示例：
```php
use PhpOffice\PhpPresentation\PhpPresentation;
use PhpOffice\PhpPresentation\IOFactory;

$ppt = new PhpPresentation();
// ... 添加幻灯片内容
$writer = IOFactory::createWriter($ppt, 'PowerPoint2007');
$writer->save('presentation.pptx');
```

#### 2. 使用Google Slides API

需要Google Cloud账号和API密钥。

#### 3. 使用Microsoft Graph API（Office 365）

需要Microsoft 365账号和Azure AD应用注册。

## 当前配置检查清单

请确认以下配置：

- [ ] `.env` 文件中已设置 `WPS_APP_ID`
- [ ] `.env` 文件中已设置 `WPS_APP_SECRET`
- [ ] `WPS_API_BASE_URL` 配置正确
- [ ] WPS开放平台应用已创建并审核通过
- [ ] 应用已申请PPT相关接口权限
- [ ] 网络可以访问WPS开放平台域名

## 测试API端点

可以使用以下命令测试API端点是否可用：

```bash
# 测试当前配置的端点
curl -X POST https://open.wps.cn/api/v3/oauth/2/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&appid=您的APPID&secret=您的APPSECRET"

# 测试WPS 365端点
curl -X POST https://openapi.wps.cn/oauth2/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=您的APPID&client_secret=您的APPSECRET"
```

## 联系支持

如果以上方案都无法解决问题，建议：

1. 查看WPS开放平台官方文档：https://open.wps.cn/documents/
2. 联系WPS开放平台技术支持
3. 查看WPS开放平台社区论坛

## 临时解决方案

如果急需使用PPT生成功能，可以：

1. **暂时禁用WPS集成**：修改代码，直接返回错误提示，引导用户手动创建PPT
2. **使用本地生成**：集成PHPOffice/PhpPresentation库，在服务器本地生成PPT文件
3. **使用其他云服务**：考虑使用Google Slides API或Microsoft Graph API

## 更新日志

如果找到正确的API端点，请更新 `app/Services/WpsApiService.php` 中的默认配置。

