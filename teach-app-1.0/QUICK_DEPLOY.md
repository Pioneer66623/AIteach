# 🚀 快速部署指南

想要让别人通过URL访问你的项目？按照以下步骤操作：

## 最简单的方法（推荐）

### 方法一：使用 Vercel（3分钟完成）

1. **构建项目**
   ```bash
   npm run build
   ```

2. **访问 Vercel**
   - 打开 https://vercel.com
   - 使用 GitHub/GitLab/Bitbucket 账号登录（或注册）

3. **部署项目**
   - 点击 "Add New..." → "Project"
   - 选择你的 Git 仓库（如果没有，先推送到 GitHub）
   - 或者直接拖拽 `build` 文件夹到网站

4. **配置环境变量**（如果API地址不是默认值）
   - 在项目设置中找到 "Environment Variables"
   - 添加：`REACT_APP_API_BASE_URL` = 你的API地址

5. **完成！**
   - 部署完成后会获得一个URL，例如：`https://your-project.vercel.app`
   - 将这个URL分享给别人即可访问

---

### 方法二：使用 Netlify（同样简单）

1. **构建项目**
   ```bash
   npm run build
   ```

2. **访问 Netlify**
   - 打开 https://www.netlify.com
   - 使用 GitHub/GitLab/Bitbucket 账号登录

3. **部署项目**
   - 直接拖拽 `build` 文件夹到网站
   - 或者连接 Git 仓库自动部署

4. **配置环境变量**（如果API地址不是默认值）
   - 在 Site settings → Environment variables
   - 添加：`REACT_APP_API_BASE_URL` = 你的API地址

5. **完成！**
   - 获得URL，例如：`https://your-project.netlify.app`

---

## 使用部署脚本（更快捷）

### Windows 用户：
```bash
# 仅构建
deploy.bat build

# 构建并部署到 Vercel（需要先安装 Vercel CLI）
deploy.bat vercel
```

### Mac/Linux 用户：
```bash
# 给脚本添加执行权限
chmod +x deploy.sh

# 仅构建
./deploy.sh build

# 构建并部署到 Vercel（需要先安装 Vercel CLI）
./deploy.sh vercel
```

---

## 完整步骤示例

### 示例：使用 Vercel 部署

```bash
# 1. 确保项目可以正常运行
npm install
npm start  # 测试本地运行是否正常

# 2. 构建生产版本
npm run build

# 3. 检查 build 文件夹是否生成
# 应该看到 build/index.html 等文件

# 4. 访问 https://vercel.com
# 5. 拖拽 build 文件夹到网站
# 6. 等待部署完成
# 7. 获得URL，分享给别人！
```

---

## 重要提示

### ⚠️ 生产环境API配置

部署前，确保设置了正确的API地址：

**方式一：通过环境变量（推荐）**
- 在 Vercel/Netlify 的项目设置中添加环境变量
- 变量名：`REACT_APP_API_BASE_URL`
- 变量值：你的实际API地址，例如：`https://api.yourdomain.com`

**方式二：构建时设置**
```bash
REACT_APP_API_BASE_URL=https://api.yourdomain.com npm run build
```

### ✅ 部署后检查

1. 打开部署后的URL
2. 打开浏览器开发者工具（F12）
3. 检查 Console 是否有错误
4. 测试主要功能是否正常
5. 检查API请求是否成功

---

## 常见问题

**Q: 部署后页面是空白的？**
- 检查浏览器控制台是否有错误
- 确认API地址配置正确
- 检查网络请求是否成功

**Q: 页面刷新后404？**
- Vercel/Netlify 会自动处理，无需担心
- 如果使用自建服务器，需要配置路由重定向

**Q: API请求失败？**
- 检查API地址是否正确
- 检查后端API是否允许跨域（CORS）
- 检查网络连接

**Q: 如何更新部署？**
- Vercel/Netlify：重新运行 `npm run build` 并上传新的 build 文件夹
- 或者连接 Git 仓库，每次推送代码自动部署

---

## 需要帮助？

- 查看详细部署文档：[DEPLOY.md](DEPLOY.md)
- 查看配置说明：[CONFIG.md](CONFIG.md)

---

**🎉 部署完成后，将URL分享给别人，他们就可以在浏览器中直接访问了！**

