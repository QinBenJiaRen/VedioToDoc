# Video to Doc - 快速开始指南

## 🎯 项目概述

Video to Doc 是一个浏览器插件，可以将视频内容转换为结构化文档。支持两种使用模式：

1. **自有API Key模式**：使用自己的AI服务API Key（完全免费，无限制）
2. **官方服务模式**：使用我们提供的服务（免费5次 + 付费套餐）

---

## 📦 客户端安装

### 前置要求
- Node.js 16+
- Chrome 或 Edge 浏览器

### 安装步骤

```bash
# 1. 安装依赖
npm install

# 2. 构建插件
npm run build:extension

# 3. 加载到浏览器
# Chrome: chrome://extensions/ → 开发者模式 → 加载已解压的扩展程序 → 选择 dist/extension
# Edge: edge://extensions/ → 开发者模式 → 加载解压缩的扩展 → 选择 dist/extension
```

### 两种使用模式

#### 模式1：自有API Key（推荐给有API Key的用户）

1. 点击插件图标
2. 点击设置（⚙️）
3. 选择「自有API Key」模式
4. 选择AI服务商（OpenAI/Anthropic/Google）
5. 输入API密钥
6. 保存

**优点**：
- ✅ 完全免费
- ✅ 无次数限制
- ✅ 数据隐私（直接调用AI服务）

#### 模式2：官方服务（推荐给没有API Key的用户）

1. 点击插件图标
2. 点击「登录/注册」
3. 注册账号
4. 获得**5次免费额度**
5. 额度用完后可购买套餐

**优点**：
- ✅ 无需自己的API Key
- ✅ 新用户免费5次
- ✅ 价格优惠（套餐比单独购买便宜）

---

## 🖥️ 服务器安装（仅模式2需要）

> **重要提示**: 服务器代码已迁移到独立项目  
> 📦 GitHub: https://github.com/QinBenJiaRen/VedioToDocServer  
> 📂 本地路径: E:\github\VedioToDocServer

如果你要提供官方服务给其他用户，需要部署服务器。

### 前置要求
- Node.js 16+
- MySQL 8.0+

### 快速安装

```bash
# 1. 克隆或进入服务器项目
cd E:\github\VedioToDocServer

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库和API密钥

# 4. 创建数据库
mysql -u root -p
CREATE DATABASE videotodoc CHARACTER SET utf8mb4;
exit

# 5. 初始化数据库表
npm run migrate

# 6. 启动服务器
npm run dev  # 开发模式
# 或
npm start    # 生产模式
```

### 关键配置 (.env)

```env
# 数据库
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=videotodoc

# JWT密钥（务必修改）
JWT_SECRET=your-random-secret-key

# AI服务（服务器使用）
OPENAI_API_KEY=sk-xxx
ANTHROPIC_API_KEY=sk-ant-xxx

# 免费配额
FREE_QUOTA=5

# 套餐价格
BASIC_PLAN_PRICE=29    # 基础版 ¥29/月
BASIC_PLAN_QUOTA=50    # 50次/月
PRO_PLAN_PRICE=99      # 专业版 ¥99/月  
PRO_PLAN_QUOTA=200     # 200次/月
```

### 生产部署

使用PM2：
```bash
npm install -g pm2
pm2 start src/index.js --name videotodoc-server
pm2 startup
pm2 save
```

使用Docker：
```bash
docker build -t videotodoc-server .
docker run -d -p 3001:3001 --env-file .env videotodoc-server
```

---

## 💰 收费套餐配置

### 套餐设置

**免费版**
- 5次免费额度（新用户注册即得）
- 用完后需购买套餐

**基础版 - ¥29/月**
- 50次视频处理
- 最长30分钟视频
- 支持中英日韩4种语言
- 基础客服

**专业版 - ¥99/月**
- 200次视频处理
- 最长2小时视频
- 支持10+种语言
- 批量处理
- 导出PDF/Word/Markdown
- 优先客服
- API访问

### 修改套餐

> 注意：以下文件位于独立的服务器项目中 (VedioToDocServer)

在服务器项目的 `.env` 文件中修改：

```env
# 修改价格
BASIC_PLAN_PRICE=29
PRO_PLAN_PRICE=99

# 修改配额
BASIC_PLAN_QUOTA=50
PRO_PLAN_QUOTA=200

# 修改免费次数
FREE_QUOTA=5
```

在 `src/routes/subscription.js` 中修改套餐功能特性。

详见：https://github.com/QinBenJiaRen/VedioToDocServer

---

## 🔌 API接口文档

### 基础URL
```
http://localhost:3001/api/v1
```

### 认证
所有需要认证的接口在请求头携带Token：
```
Authorization: Bearer <jwt-token>
```

### 核心接口

#### 1. 用户注册
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "username": "张三"
}

Response:
{
  "success": true,
  "data": {
    "userId": 1,
    "token": "eyJhbGci...",
    "freeQuota": 5
  }
}
```

#### 2. 用户登录
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### 3. 处理视频
```http
POST /video/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "videoUrl": "https://www.youtube.com/watch?v=xxxxx",
  "targetLanguage": "zh-CN",
  "options": {}
}

Response:
{
  "success": true,
  "data": {
    "taskId": "task_abc123",
    "status": "processing",
    "quotaRemaining": 4
  }
}
```

#### 4. 查询任务
```http
GET /video/task/{taskId}
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "taskId": "task_abc123",
    "status": "completed",
    "result": {
      "title": "视频标题",
      "content": "...",
      "timestamps": [...]
    }
  }
}
```

#### 5. 查询配额
```http
GET /quota/status
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "plan": "basic",
    "quotaTotal": 50,
    "quotaUsed": 6,
    "quotaRemaining": 44
  }
}
```

#### 6. 购买套餐
```http
POST /subscription/purchase
Authorization: Bearer <token>
Content-Type: application/json

{
  "planId": "basic",
  "paymentMethod": "alipay"
}

Response:
{
  "success": true,
  "data": {
    "orderId": "order_123456",
    "orderNo": "VTD20251020001",
    "amount": 29.00,
    "paymentUrl": "https://pay.alipay.com/...",
    "qrCode": "data:image/png;base64,..."
  }
}
```

完整API文档见 [BUSINESS_MODEL.md](./BUSINESS_MODEL.md)

---

## 📊 数据库结构

### 核心表

**users - 用户表**
```sql
id, email, password_hash, username, created_at
```

**subscriptions - 订阅表**
```sql
id, user_id, plan_type (free/basic/pro), 
quota_total, quota_used, quota_remaining,
start_date, end_date, auto_renew
```

**usage_logs - 使用记录**
```sql
id, user_id, video_url, video_title, 
status (success/failed), created_at
```

**orders - 订单表**
```sql
id, user_id, order_no, plan_type, amount,
payment_method, payment_status, paid_at
```

**processing_tasks - 处理任务**
```sql
id, task_id, user_id, video_url,
status, progress, result, created_at
```

---

## 🔐 支付集成（可选）

### 支付宝

1. 注册支付宝开放平台：https://open.alipay.com
2. 创建应用获取APP_ID
3. 配置公钥私钥
4. 更新.env配置

### 微信支付

1. 注册微信商户平台：https://pay.weixin.qq.com
2. 获取商户号和API密钥
3. 更新.env配置

### Stripe（国际）

1. 注册Stripe：https://stripe.com
2. 获取API密钥
3. 配置Webhook
4. 更新.env配置

支付回调处理见 `server/src/routes/subscription.js` 中的 `payment-callback` 接口。

---

## 🧪 测试

### 测试服务器

```bash
# 健康检查
curl http://localhost:3001/health

# 注册测试用户
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","username":"测试用户"}'

# 登录获取Token
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### 测试插件

1. 加载插件到浏览器
2. 访问 YouTube
3. 打开任意视频
4. 点击插件图标
5. 测试处理功能

---

## 🚀 上线清单

### 服务器上线

- [ ] 修改JWT_SECRET为随机字符串
- [ ] 配置生产环境数据库
- [ ] 配置HTTPS（使用Nginx反向代理）
- [ ] 配置域名（如 api.videotodoc.com）
- [ ] 启用日志轮转
- [ ] 配置数据库备份
- [ ] 设置监控和告警
- [ ] 配置防火墙规则
- [ ] 启用Rate Limiting
- [ ] 测试所有API接口

### 插件上线

- [ ] 修改API_BASE_URL为生产服务器地址
- [ ] 创建真实图标（替换占位符）
- [ ] 测试两种模式（自有Key + 官方服务）
- [ ] 准备Chrome Web Store截图
- [ ] 准备应用商店描述
- [ ] 提交审核

### 支付上线

- [ ] 完成支付宝企业认证
- [ ] 配置微信支付
- [ ] 测试支付流程
- [ ] 测试支付回调
- [ ] 准备退款流程

---

## 📚 相关文档

- [README.md](./README.md) - 项目概述和快速开始
- [BUSINESS_MODEL.md](./BUSINESS_MODEL.md) - 商业模式和API详细文档
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - 故障排除指南
- [VedioToDocServer](https://github.com/QinBenJiaRen/VedioToDocServer) - 后端服务器项目（独立仓库）
- [.github/copilot-instructions.md](./.github/copilot-instructions.md) - 开发指南

---

## ❓ 常见问题

**Q: 两种模式有什么区别？**
A: 自有API Key模式适合有OpenAI等API密钥的用户，完全免费无限制。官方服务模式适合普通用户，新用户免费5次，之后付费购买套餐。

**Q: 如何修改免费次数？**
A: 修改服务器项目 (VedioToDocServer) 中 `.env` 文件的 `FREE_QUOTA=5` 为你想要的数字。

**Q: 如何修改套餐价格？**
A: 修改服务器项目中 `.env` 文件的 `BASIC_PLAN_PRICE` 和 `PRO_PLAN_PRICE`。

**Q: 支持哪些视频平台？**
A: 目前支持YouTube、Bilibili、Vimeo。可在 `src/scripts/content.js` 中添加更多平台。

**Q: 如何添加新的支付方式？**
A: 在服务器项目的 `src/routes/subscription.js` 中的 `purchase` 接口添加新的支付渠道处理逻辑。

---

## 📞 技术支持

如有问题：
1. 查看 [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
2. 检查服务器日志 (VedioToDocServer项目的 `logs/` 目录)
3. 查看浏览器控制台错误
4. 提交 GitHub Issue

---

## 📄 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件
