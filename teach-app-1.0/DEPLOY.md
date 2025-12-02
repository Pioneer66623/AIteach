# 项目部署指南

本指南将帮助您将项目部署到互联网，让其他人可以通过URL直接访问。

## 📦 构建项目

首先，需要将项目构建为生产版本：

```bash
# 1. 确保已安装所有依赖
npm install

# 2. 配置生产环境变量（可选，如果API地址与默认值不同）
# 创建 .env.production 文件，设置生产环境的API地址
echo "REACT_APP_API_BASE_URL=https://your-api-domain.com" > .env.production

# 3. 构建生产版本
npm run build
```

构建完成后，会在项目根目录生成 `build` 文件夹，里面包含了所有静态文件。

## 🚀 部署方案

### 方案一：Vercel（推荐，最简单）

Vercel 是最简单的部署方案，支持自动部署和免费HTTPS。

**步骤：**

1. **注册 Vercel 账号**
   - 访问 https://vercel.com
   - 使用 GitHub/GitLab/Bitbucket 账号登录

2. **导入项目**
   - 点击 "New Project"
   - 选择你的 Git 仓库（如果没有，可以先推送到 GitHub）
   - 或者直接上传 `build` 文件夹

3. **配置环境变量**
   - 在项目设置中添加环境变量：
     - `REACT_APP_API_BASE_URL`: 你的API地址
     - `REACT_APP_DEFAULT_USER_ID`: 默认用户ID（可选）

4. **部署**
   - Vercel 会自动构建和部署
   - 部署完成后会获得一个URL，例如：`https://your-project.vercel.app`

**优点：**
- ✅ 完全免费
- ✅ 自动HTTPS
- ✅ 自动部署（每次Git推送自动更新）
- ✅ 全球CDN加速
- ✅ 支持自定义域名

---

### 方案二：Netlify

Netlify 也是一个优秀的静态网站托管平台。

**步骤：**

1. **注册 Netlify 账号**
   - 访问 https://www.netlify.com
   - 使用 GitHub/GitLab/Bitbucket 账号登录

2. **部署项目**
   - 方式一：拖拽 `build` 文件夹到 Netlify 网站
   - 方式二：连接 Git 仓库自动部署

3. **配置环境变量**
   - 在 Site settings > Environment variables 中添加：
     - `REACT_APP_API_BASE_URL`
     - `REACT_APP_DEFAULT_USER_ID`

4. **获取URL**
   - 部署完成后会获得一个URL，例如：`https://your-project.netlify.app`

**优点：**
- ✅ 免费套餐
- ✅ 自动HTTPS
- ✅ 支持表单处理
- ✅ 支持自定义域名

---

### 方案三：GitHub Pages

如果你使用 GitHub，可以使用 GitHub Pages 免费托管。

**步骤：**

1. **安装 gh-pages 包**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **修改 package.json**
   在 `package.json` 中添加：
   ```json
   {
     "homepage": "https://your-username.github.io/your-repo-name",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

3. **部署**
   ```bash
   npm run deploy
   ```

4. **启用 GitHub Pages**
   - 在 GitHub 仓库设置中，找到 Pages 选项
   - 选择 `gh-pages` 分支作为源

**注意：**
- ⚠️ GitHub Pages 不支持环境变量，需要将API地址硬编码到代码中
- ⚠️ 或者使用构建时注入的方式

---

### 方案四：自建服务器（Nginx）

如果你有自己的服务器，可以使用 Nginx 部署。

**步骤：**

1. **构建项目**
   ```bash
   npm run build
   ```

2. **上传文件**
   将 `build` 文件夹中的所有文件上传到服务器的 `/var/www/html` 目录（或其他目录）

3. **配置 Nginx**
   创建或编辑 `/etc/nginx/sites-available/default`：
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       root /var/www/html;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

4. **启用HTTPS（推荐）**
   使用 Let's Encrypt 免费SSL证书：
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

5. **重启 Nginx**
   ```bash
   sudo systemctl restart nginx
   ```

---

### 方案五：其他静态托管服务

- **Firebase Hosting**: https://firebase.google.com/docs/hosting
- **Cloudflare Pages**: https://pages.cloudflare.com
- **Surge.sh**: https://surge.sh
- **Render**: https://render.com

## 🔧 生产环境配置

### 环境变量设置

在生产环境部署时，确保设置了正确的环境变量：

```env
# 生产环境API地址（必须修改为实际的后端API地址）
REACT_APP_API_BASE_URL=https://api.yourdomain.com

# 默认用户ID（可选）
REACT_APP_DEFAULT_USER_ID=6
```

### 构建时设置环境变量

如果部署平台不支持环境变量，可以在构建时设置：

```bash
REACT_APP_API_BASE_URL=https://api.yourdomain.com npm run build
```

## ✅ 部署检查清单

部署前请确认：

- [ ] 已构建生产版本（`npm run build`）
- [ ] 已设置正确的生产环境API地址
- [ ] 已测试API连接正常
- [ ] 已配置HTTPS（推荐）
- [ ] 已测试所有功能正常
- [ ] 已检查浏览器控制台无错误

## 🐛 常见问题

### 1. 页面刷新后404错误

**原因：** React Router 使用客户端路由，需要服务器配置支持。

**解决：**
- Vercel/Netlify：会自动处理，无需配置
- Nginx：添加 `try_files $uri $uri/ /index.html;` 配置
- Apache：创建 `.htaccess` 文件，添加重写规则

### 2. API请求失败（CORS错误）

**原因：** 后端API未配置CORS，不允许跨域请求。

**解决：**
- 在后端API服务器配置CORS，允许你的前端域名
- 或者使用代理服务器转发请求

### 3. 环境变量不生效

**原因：** React 的环境变量必须以 `REACT_APP_` 开头。

**解决：**
- 确认环境变量名称正确
- 重新构建项目
- 清除浏览器缓存

### 4. 静态资源404错误

**原因：** `package.json` 中的 `homepage` 配置不正确。

**解决：**
- 如果部署到根目录，删除或设置为 `"/"`
- 如果部署到子目录，设置为完整路径，如 `"/your-app/"`

## 📝 快速部署命令（Vercel CLI）

如果使用 Vercel，可以使用命令行工具快速部署：

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel

# 生产环境部署
vercel --prod
```

## 🎯 推荐方案

**对于初学者：** 推荐使用 **Vercel** 或 **Netlify**
- 操作简单
- 完全免费
- 自动HTTPS
- 自动部署

**对于有服务器：** 推荐使用 **Nginx + Let's Encrypt**
- 完全控制
- 性能优秀
- 免费SSL证书

部署完成后，将获得的URL分享给其他人即可访问！

