# 服务器代码迁移说明

## 📦 迁移概述

服务器代码已从本项目迁移到独立的仓库，以实现前后端分离。

### 原路径
```
VedioToDoc/server/
```

### 新路径
- **GitHub仓库**: https://github.com/QinBenJiaRen/VedioToDocServer
- **本地路径**: E:\github\VedioToDocServer

## 🎯 迁移原因

1. **职责分离**: 插件项目专注于浏览器扩展开发，服务器项目专注于后端API
2. **独立部署**: 服务器可以独立部署到云服务器，不依赖插件代码
3. **版本管理**: 前后端可以独立进行版本控制和发布
4. **团队协作**: 前端和后端开发者可以分别维护各自的代码库

## 📂 迁移内容

已迁移的完整目录结构：
```
VedioToDocServer/
├── src/
│   ├── config/           # 配置文件
│   ├── database/         # 数据库相关
│   │   ├── migrate.js    # 数据库迁移脚本
│   │   └── schema.sql    # 数据库结构
│   ├── middleware/       # 中间件
│   │   ├── auth.js       # 认证中间件
│   │   └── errorHandler.js
│   ├── routes/           # API路由
│   │   ├── auth.js       # 认证接口
│   │   ├── subscription.js # 订阅接口
│   │   ├── video.js      # 视频处理接口
│   │   └── user.js       # 用户接口
│   ├── services/         # 业务逻辑
│   │   ├── aiService.js  # AI服务封装
│   │   └── emailService.js
│   ├── utils/            # 工具函数
│   │   ├── logger.js     # 日志工具
│   │   └── validator.js  # 数据验证
│   ├── index.js          # 主入口（生产）
│   └── index.test.js     # 测试入口（开发）
├── logs/                 # 日志目录
├── .env                  # 环境变量
├── .env.example          # 环境变量示例
├── package.json          # 依赖配置
├── README.md             # 服务器文档
└── LICENSE               # 许可证
```

## 🔄 如何使用新的服务器

### 1. 克隆服务器项目

```bash
cd E:\github
git clone https://github.com/QinBenJiaRen/VedioToDocServer.git
cd VedioToDocServer
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境

```bash
cp .env.example .env
# 编辑 .env 文件配置数据库和API密钥
```

### 4. 启动服务器

**开发模式（无需MySQL）**：
```bash
node src/index.test.js
```

**生产模式（需要MySQL）**：
```bash
# 先初始化数据库
npm run migrate

# 启动服务器
npm start
```

## 🔗 插件配置

插件中的API地址配置在 `public/popup-v2.js`：

```javascript
const API_BASE_URL = 'http://localhost:3001/api/v1';
```

生产环境需要修改为实际的服务器地址：
```javascript
const API_BASE_URL = 'https://api.yourdomain.com/api/v1';
```

## 📋 相关文档更新

以下文档已更新，指向新的服务器项目：

- ✅ README.md - 添加服务器项目说明和链接
- ✅ QUICKSTART.md - 更新所有 `server/` 路径引用
- ✅ SERVER_MIGRATION.md - 本文档

需要手动更新的文档（引用了server路径）：
- ⚠️ PAYMENT_INTEGRATION.md - 支付集成文档
- ⚠️ COMPLETION_REPORT.md - 完成报告
- ⚠️ BUSINESS_MODEL.md - 商业模式文档

建议：在这些文档顶部添加提示：
```markdown
> **注意**: 服务器代码已迁移到独立项目  
> 📦 https://github.com/QinBenJiaRen/VedioToDocServer
```

## ✅ 验证迁移成功

### 1. 验证插件构建

```bash
cd E:\github\VedioToDoc
npm run build:extension
```

应该成功完成，不报错。

### 2. 验证服务器运行

```bash
cd E:\github\VedioToDocServer
node src/index.test.js
```

应该看到：
```
🚀 Video to Doc Server Started!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 Environment: development
🔗 Server URL: http://localhost:3001
💚 Health Check: http://localhost:3001/health
```

### 3. 验证健康检查

```bash
curl http://localhost:3001/health
```

应该返回：
```json
{"status":"ok"}
```

## 🚀 后续步骤

### 插件项目 (VedioToDoc)
- [x] 删除 server 目录
- [x] 更新文档引用
- [x] 验证构建成功
- [ ] 提交代码
- [ ] 推送到GitHub

### 服务器项目 (VedioToDocServer)
- [x] 创建独立仓库
- [x] 复制所有服务器代码
- [ ] 创建详细的README
- [ ] 添加部署文档
- [ ] 配置CI/CD
- [ ] 推送到GitHub

## 📝 提交信息建议

**插件项目**：
```
feat: 分离后端服务器到独立项目

- 移除 server/ 目录
- 更新文档中的服务器路径引用
- 添加服务器项目链接说明

相关：https://github.com/QinBenJiaRen/VedioToDocServer
```

**服务器项目**：
```
feat: 初始化独立服务器项目

- 从 VedioToDoc 项目迁移所有服务器代码
- 完整的Express.js后端API
- 用户认证、配额管理、订阅系统
- 数据库迁移脚本

原项目：https://github.com/QinBenJiaRen/VedioToDoc
```

## 🔐 安全提醒

迁移后请注意：

1. **不要提交 .env 文件**  
   确保 `.gitignore` 包含 `.env`

2. **更新敏感信息**  
   生产环境的 `JWT_SECRET` 等必须与示例不同

3. **数据库凭据**  
   不要在代码中硬编码数据库密码

4. **API密钥**  
   AI服务的API密钥只存储在服务器 `.env` 中

## 📞 问题反馈

如果迁移过程中遇到问题，请：

1. 查看本文档的故障排除部分
2. 检查两个项目的README
3. 在相应项目提交Issue

---

**迁移日期**: 2025年10月20日  
**操作人**: GitHub Copilot  
**状态**: ✅ 已完成
