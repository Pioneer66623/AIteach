# 项目配置说明

## 环境变量配置

本项目使用环境变量来管理不同环境下的配置，确保项目可以在不同电脑上正常运行。

### 配置步骤

1. **创建环境变量文件**

   在项目根目录创建 `.env.local` 文件（开发环境）或 `.env.production` 文件（生产环境）

2. **配置环境变量**

   在 `.env.local` 文件中添加以下配置：

   ```env
   # API基础URL - 根据实际后端服务地址修改
   REACT_APP_API_BASE_URL=http://www.test.com

   # 默认用户ID（可选，如果不设置则使用默认值6）
   REACT_APP_DEFAULT_USER_ID=6
   ```

3. **重启开发服务器**

   修改环境变量后，需要重启开发服务器才能生效：

   ```bash
   npm start
   ```

### 环境变量说明

| 变量名 | 说明 | 默认值 | 是否必需 |
|--------|------|--------|----------|
| `REACT_APP_API_BASE_URL` | 后端API的基础URL | `http://www.test.com` | 否 |
| `REACT_APP_DEFAULT_USER_ID` | 默认用户ID | `6` | 否 |

### 注意事项

1. **`.env.local` 文件不会被提交到Git**
   - 此文件包含本地配置，不应提交到版本控制系统
   - 每个开发者可以根据自己的环境创建自己的 `.env.local` 文件

2. **生产环境配置**
   - 生产环境部署时，请确保设置正确的 `REACT_APP_API_BASE_URL`
   - 可以通过服务器环境变量或构建时传入的方式设置
   - 例如：`REACT_APP_API_BASE_URL=https://api.yourdomain.com npm run build`

3. **配置优先级**
   - 环境变量 > 代码中的默认值
   - 如果未设置环境变量，将使用代码中的默认值

### 配置文件位置

所有API配置统一管理在 `src/config/api.js` 文件中，包括：
- API基础URL配置
- API端点定义
- 默认用户ID配置

### 修改API配置

如果需要修改API配置，请编辑 `src/config/api.js` 文件，而不是直接修改各个组件文件。

## 常见问题

**Q: 为什么我的API请求失败？**

A: 请检查以下几点：
1. 确认 `.env.local` 文件中的 `REACT_APP_API_BASE_URL` 是否正确
2. 确认后端服务是否正常运行
3. 检查浏览器控制台是否有CORS错误

**Q: 如何在不同环境使用不同的API地址？**

A: 可以创建多个环境变量文件：
- `.env.development.local` - 开发环境
- `.env.production.local` - 生产环境
- `.env.test.local` - 测试环境

React会自动根据 `NODE_ENV` 加载对应的环境变量文件。

**Q: 环境变量修改后不生效？**

A: 修改环境变量后必须重启开发服务器才能生效。

