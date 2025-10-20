# Video to Doc 商业模式设计

## 🎯 产品定位

提供视频转文档服务，支持：
- **自有API Key模式**：用户使用自己的AI服务API Key（免费使用所有功能）
- **官方服务模式**：用户使用我们提供的服务（有免费额度和付费套餐）

## 💰 收费策略

### 免费额度
- 新用户注册即获得 **5次免费使用**
- 每次处理计为1次使用（无论视频长度）
- 免费额度用完后需要购买套餐

### 付费套餐

#### 基础版 - ¥29/月
- **50次** 视频处理/月
- 支持视频长度：最长 **30分钟**
- 支持平台：YouTube, Bilibili, Vimeo
- 翻译语言：中英文互译
- 基础客服支持
- **适合**：轻度用户、个人学习

#### 专业版 - ¥99/月
- **200次** 视频处理/月
- 支持视频长度：最长 **2小时**
- 支持平台：所有主流平台
- 翻译语言：10+种语言
- 高级特性：
  - 批量处理
  - 导出多种格式（PDF、Word、Markdown）
  - 自定义模板
  - API访问
- 优先客服支持
- **适合**：重度用户、内容创作者、团队

### 按需购买（未来扩展）
- 单次购买：¥2/次
- 次数包：¥50/30次（有效期3个月）

## 🏗️ 技术架构

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Browser   │         │   Backend    │         │  AI Service │
│  Extension  │────────▶│   Server     │────────▶│  (OpenAI)   │
│  (Client)   │  HTTPS  │  (Node.js)   │  API    │  (Claude)   │
└─────────────┘         └──────────────┘         └─────────────┘
                               │
                               │
                        ┌──────▼──────┐
                        │  Database   │
                        │  (MySQL)    │
                        │  - Users    │
                        │  - Quotas   │
                        │  - Orders   │
                        └─────────────┘
```

## 📋 数据库设计

### 用户表 (users)
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 订阅表 (subscriptions)
```sql
CREATE TABLE subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  plan_type ENUM('free', 'basic', 'pro') DEFAULT 'free',
  quota_total INT DEFAULT 5,  -- 总次数
  quota_used INT DEFAULT 0,   -- 已使用次数
  quota_remaining INT AS (quota_total - quota_used) STORED,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  auto_renew BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 使用记录表 (usage_logs)
```sql
CREATE TABLE usage_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  video_url VARCHAR(1000),
  video_title VARCHAR(500),
  video_duration INT,  -- 秒
  processing_time INT, -- 处理耗时（秒）
  status ENUM('success', 'failed', 'processing') DEFAULT 'processing',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 订单表 (orders)
```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  order_no VARCHAR(100) UNIQUE NOT NULL,
  plan_type ENUM('basic', 'pro') NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('alipay', 'wechat', 'stripe'),
  payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
  transaction_id VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## 🔌 API 接口设计

### 基础URL
```
https://api.videotodoc.com/v1
```

### 认证方式
使用 JWT Token，在请求头中携带：
```
Authorization: Bearer <token>
```

### 接口列表

#### 1. 用户认证

**注册**
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "username": "张三"
}

Response 200:
{
  "success": true,
  "data": {
    "userId": 1,
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "freeQuota": 5
  }
}
```

**登录**
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response 200:
{
  "success": true,
  "data": {
    "userId": 1,
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "username": "张三",
    "subscription": {
      "plan": "basic",
      "quotaRemaining": 45,
      "quotaTotal": 50,
      "expiresAt": "2025-11-20T00:00:00Z"
    }
  }
}
```

#### 2. 视频处理

**提交处理任务**
```http
POST /video/process
Authorization: Bearer <token>
Content-Type: application/json

{
  "videoUrl": "https://www.youtube.com/watch?v=xxxxx",
  "targetLanguage": "zh-CN",
  "options": {
    "extractTimestamps": true,
    "generateSummary": true,
    "exportFormat": "markdown"
  }
}

Response 200:
{
  "success": true,
  "data": {
    "taskId": "task_abc123",
    "status": "processing",
    "estimatedTime": 120,  // 秒
    "quotaRemaining": 44
  }
}

Response 402 (配额不足):
{
  "success": false,
  "error": {
    "code": "QUOTA_EXCEEDED",
    "message": "配额已用完，请购买套餐",
    "quotaRemaining": 0,
    "upgradeUrl": "https://videotodoc.com/pricing"
  }
}
```

**查询任务状态**
```http
GET /video/task/{taskId}
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "taskId": "task_abc123",
    "status": "completed",
    "progress": 100,
    "result": {
      "documentId": "doc_xyz789",
      "title": "视频标题",
      "content": "处理后的文档内容...",
      "timestamps": [...],
      "downloadUrl": "https://api.videotodoc.com/v1/documents/doc_xyz789/download"
    }
  }
}
```

#### 3. 配额管理

**查询配额**
```http
GET /quota/status
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "plan": "basic",
    "quotaTotal": 50,
    "quotaUsed": 6,
    "quotaRemaining": 44,
    "periodStart": "2025-10-01T00:00:00Z",
    "periodEnd": "2025-11-01T00:00:00Z",
    "usageHistory": [
      {
        "date": "2025-10-20",
        "count": 3
      }
    ]
  }
}
```

#### 4. 订阅管理

**获取套餐列表**
```http
GET /subscription/plans

Response 200:
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "basic",
        "name": "基础版",
        "price": 29,
        "currency": "CNY",
        "period": "month",
        "features": {
          "quota": 50,
          "maxDuration": 1800,
          "languages": ["zh-CN", "en-US"],
          "support": "basic"
        }
      },
      {
        "id": "pro",
        "name": "专业版",
        "price": 99,
        "currency": "CNY",
        "period": "month",
        "features": {
          "quota": 200,
          "maxDuration": 7200,
          "languages": "all",
          "batchProcessing": true,
          "apiAccess": true,
          "support": "priority"
        }
      }
    ]
  }
}
```

**购买套餐**
```http
POST /subscription/purchase
Authorization: Bearer <token>
Content-Type: application/json

{
  "planId": "basic",
  "paymentMethod": "alipay"
}

Response 200:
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

**取消订阅**
```http
POST /subscription/cancel
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "message": "订阅将在当前周期结束后取消",
  "cancelAt": "2025-11-01T00:00:00Z"
}
```

## 🔐 安全措施

### API安全
- HTTPS加密传输
- JWT Token过期时间：7天
- Refresh Token轮换机制
- Rate Limiting：100请求/分钟/用户
- API请求签名验证

### 数据安全
- 密码使用bcrypt加密（salt rounds: 10）
- 敏感数据加密存储
- 定期数据备份
- GDPR合规（用户数据删除权）

### 防滥用
- 同一IP注册限制：5个账号/天
- 处理任务队列限制
- 异常检测和自动封禁
- 视频时长限制（按套餐）

## 📊 监控指标

### 关键指标 (KPI)
- 注册用户数
- 日活跃用户 (DAU)
- 月活跃用户 (MAU)
- 付费转化率
- 月度经常性收入 (MRR)
- 客户生命周期价值 (LTV)
- 流失率 (Churn Rate)

### 技术指标
- API响应时间
- 视频处理成功率
- 系统可用性 (99.9%目标)
- AI服务调用成本

## 🚀 实施步骤

### Phase 1 - 核心功能 (2-3周)
- [ ] 搭建后端服务器框架
- [ ] 实现用户认证系统
- [ ] 创建数据库和表结构
- [ ] 实现视频处理API代理
- [ ] 配额管理系统

### Phase 2 - 支付集成 (1-2周)
- [ ] 接入支付宝支付
- [ ] 接入微信支付
- [ ] 订单管理系统
- [ ] 支付回调处理

### Phase 3 - 插件改造 (1周)
- [ ] 添加登录/注册界面
- [ ] 实现双模式切换
- [ ] 配额显示和提醒
- [ ] 套餐购买入口

### Phase 4 - 测试上线 (1周)
- [ ] 功能测试
- [ ] 安全测试
- [ ] 压力测试
- [ ] Beta用户测试
- [ ] 正式上线

## 💡 未来扩展

- 企业版套餐（团队协作）
- API开放平台
- 积分系统（推荐奖励）
- 内容市场（用户分享文档）
- 多端同步（Web端、移动端）
- AI模型选择（用户选择不同AI服务商）