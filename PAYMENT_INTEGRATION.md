# 支付系统集成指南

## 概述

Video to Doc支持三种支付方式：
- 支付宝（国内用户）
- 微信支付（国内用户）
- Stripe（国际用户）

## 一、支付宝集成

### 1.1 申请开发者账号

1. 访问 https://open.alipay.com
2. 注册企业账号
3. 创建应用
4. 获取以下信息：
   - APP_ID：应用ID
   - 应用私钥（private_key）
   - 支付宝公钥（public_key）

### 1.2 安装依赖

```bash
cd server
npm install alipay-sdk --save
```

### 1.3 配置环境变量

在 `server/.env` 中添加：

```env
# 支付宝配置
ALIPAY_APP_ID=your_app_id
ALIPAY_PRIVATE_KEY=your_private_key
ALIPAY_PUBLIC_KEY=alipay_public_key
ALIPAY_GATEWAY=https://openapi.alipay.com/gateway.do  # 正式环境
# ALIPAY_GATEWAY=https://openapi.alipaydev.com/gateway.do  # 沙箱环境
```

### 1.4 创建支付服务

创建 `server/src/services/alipayService.js`:

```javascript
const AlipaySdk = require('alipay-sdk').default;
const AlipayFormData = require('alipay-sdk/lib/form').default;

class AlipayService {
  constructor() {
    this.alipaySdk = new AlipaySdk({
      appId: process.env.ALIPAY_APP_ID,
      privateKey: process.env.ALIPAY_PRIVATE_KEY,
      alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY,
      gateway: process.env.ALIPAY_GATEWAY,
      charset: 'utf-8',
      version: '1.0',
      signType: 'RSA2',
    });
  }

  /**
   * 创建支付订单
   */
  async createPayment(orderNo, amount, subject) {
    const formData = new AlipayFormData();
    
    formData.setMethod('get');
    formData.addField('returnUrl', `${process.env.FRONTEND_URL}/payment/success`);
    formData.addField('notifyUrl', `${process.env.API_BASE_URL}/api/v1/subscription/alipay-callback`);
    formData.addField('bizContent', {
      outTradeNo: orderNo,  // 商户订单号
      productCode: 'FAST_INSTANT_TRADE_PAY',
      totalAmount: amount,  // 订单金额
      subject: subject,  // 订单标题
      body: '视频转文档服务套餐',
      timeoutExpress: '30m'  // 30分钟超时
    });

    const result = await this.alipaySdk.exec(
      'alipay.trade.page.pay',
      {},
      { formData }
    );

    return result;  // 返回支付URL
  }

  /**
   * 验证支付宝回调签名
   */
  checkNotifySign(postData) {
    return this.alipaySdk.checkNotifySign(postData);
  }

  /**
   * 查询订单状态
   */
  async queryPayment(orderNo) {
    const result = await this.alipaySdk.exec('alipay.trade.query', {
      bizContent: {
        outTradeNo: orderNo
      }
    });

    return result;
  }

  /**
   * 退款
   */
  async refund(orderNo, amount, reason) {
    const result = await this.alipaySdk.exec('alipay.trade.refund', {
      bizContent: {
        outTradeNo: orderNo,
        refundAmount: amount,
        refundReason: reason
      }
    });

    return result;
  }
}

module.exports = new AlipayService();
```

### 1.5 修改购买接口

在 `server/src/routes/subscription.js` 中修改购买接口：

```javascript
const alipayService = require('../services/alipayService');

// 购买套餐
router.post('/purchase', authenticate, async (req, res, next) => {
  try {
    const userId = req.userId;
    const { planId, paymentMethod } = req.body;

    const plan = PLANS[planId];
    const orderNo = `VTD${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // 创建订单
    await query(
      `INSERT INTO orders 
       (user_id, order_no, plan_type, amount, payment_method, payment_status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, orderNo, planId, plan.price, paymentMethod, 'pending']
    );

    let paymentUrl = '';
    let qrCode = '';

    if (paymentMethod === 'alipay') {
      // 调用支付宝支付
      paymentUrl = await alipayService.createPayment(
        orderNo,
        plan.price,
        `Video to Doc - ${plan.name}`
      );
    }

    res.json({
      success: true,
      data: {
        orderId: orderNo,
        orderNo,
        amount: plan.price,
        paymentMethod,
        paymentUrl
      }
    });
  } catch (error) {
    logger.error('购买套餐失败:', error);
    next(error);
  }
});

// 支付宝回调
router.post('/alipay-callback', async (req, res) => {
  try {
    // 验证签名
    const isValid = alipayService.checkNotifySign(req.body);
    
    if (!isValid) {
      logger.error('支付宝回调签名验证失败');
      return res.send('fail');
    }

    const {
      out_trade_no: orderNo,
      trade_no: transactionId,
      trade_status: tradeStatus
    } = req.body;

    if (tradeStatus === 'TRADE_SUCCESS' || tradeStatus === 'TRADE_FINISHED') {
      // 处理支付成功逻辑（与原来的payment-callback相同）
      await processPaymentSuccess(orderNo, transactionId);
      res.send('success');
    } else {
      res.send('fail');
    }
  } catch (error) {
    logger.error('支付宝回调处理失败:', error);
    res.send('fail');
  }
});
```

---

## 二、微信支付集成

### 2.1 申请商户号

1. 访问 https://pay.weixin.qq.com
2. 注册成为微信支付商户
3. 获取以下信息：
   - 商户号（mch_id）
   - API密钥（api_key）
   - 应用ID（app_id）

### 2.2 安装依赖

```bash
npm install wechatpay-node-v3 --save
```

### 2.3 配置环境变量

```env
# 微信支付配置
WECHAT_APP_ID=your_app_id
WECHAT_MCH_ID=your_merchant_id
WECHAT_API_KEY=your_api_key
WECHAT_SERIAL_NO=your_cert_serial_no
WECHAT_PRIVATE_KEY_PATH=./certs/apiclient_key.pem
WECHAT_CERT_PATH=./certs/apiclient_cert.pem
```

### 2.4 创建支付服务

创建 `server/src/services/wechatpayService.js`:

```javascript
const Payment = require('wechatpay-node-v3');
const fs = require('fs');
const path = require('path');

class WechatPayService {
  constructor() {
    this.payment = new Payment({
      appid: process.env.WECHAT_APP_ID,
      mchid: process.env.WECHAT_MCH_ID,
      private_key: fs.readFileSync(process.env.WECHAT_PRIVATE_KEY_PATH, 'utf-8'),
      serial_no: process.env.WECHAT_SERIAL_NO,
      apiv3_private_key: process.env.WECHAT_API_KEY,
      notify_url: `${process.env.API_BASE_URL}/api/v1/subscription/wechat-callback`
    });
  }

  /**
   * 创建Native支付（二维码）
   */
  async createNativePayment(orderNo, amount, description) {
    const params = {
      description: description,
      out_trade_no: orderNo,
      notify_url: this.payment.notify_url,
      amount: {
        total: Math.round(amount * 100),  // 转换为分
        currency: 'CNY'
      }
    };

    const result = await this.payment.native(params);
    return result.code_url;  // 返回二维码URL
  }

  /**
   * 查询订单
   */
  async queryOrder(orderNo) {
    const result = await this.payment.query({
      out_trade_no: orderNo
    });
    return result;
  }

  /**
   * 退款
   */
  async refund(orderNo, transactionId, refundNo, amount, refundAmount, reason) {
    const params = {
      transaction_id: transactionId,
      out_refund_no: refundNo,
      notify_url: `${process.env.API_BASE_URL}/api/v1/subscription/wechat-refund-callback`,
      amount: {
        refund: Math.round(refundAmount * 100),
        total: Math.round(amount * 100),
        currency: 'CNY'
      },
      reason: reason
    };

    const result = await this.payment.refund(params);
    return result;
  }

  /**
   * 验证回调签名
   */
  verifySignature(headers, body) {
    return this.payment.verifySign(headers, body);
  }
}

module.exports = new WechatPayService();
```

---

## 三、Stripe集成（国际支付）

### 3.1 注册Stripe

1. 访问 https://stripe.com
2. 注册账号
3. 获取API密钥（Publishable Key 和 Secret Key）

### 3.2 安装依赖

```bash
npm install stripe --save
```

### 3.3 配置环境变量

```env
# Stripe配置
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### 3.4 创建支付服务

创建 `server/src/services/stripeService.js`:

```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

class StripeService {
  /**
   * 创建支付会话
   */
  async createCheckoutSession(orderNo, planId, amount, description) {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: description,
              description: '视频转文档服务套餐'
            },
            unit_amount: Math.round(amount * 100)  // 转换为分
          },
          quantity: 1
        }
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
      client_reference_id: orderNo,
      metadata: {
        orderNo,
        planId
      }
    });

    return session;
  }

  /**
   * 查询支付会话
   */
  async getSession(sessionId) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return session;
  }

  /**
   * 创建退款
   */
  async createRefund(paymentIntentId, amount, reason) {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: Math.round(amount * 100),
      reason: reason
    });
    return refund;
  }

  /**
   * 验证Webhook签名
   */
  constructEvent(body, signature) {
    return stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  }
}

module.exports = new StripeService();
```

### 3.5 添加Webhook接口

```javascript
// Stripe Webhook
router.post('/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const signature = req.headers['stripe-signature'];

  try {
    const event = stripeService.constructEvent(req.body, signature);

    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        const orderNo = session.client_reference_id;
        const paymentIntentId = session.payment_intent;
        
        await processPaymentSuccess(orderNo, paymentIntentId);
        break;

      case 'charge.refunded':
        // 处理退款
        break;
    }

    res.json({ received: true });
  } catch (error) {
    logger.error('Stripe webhook error:', error);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
});
```

---

## 四、前端集成

### 4.1 修改popup-v2.js

在账户页面添加支付处理：

```javascript
// 监听购买按钮
document.querySelectorAll('.plan-btn').forEach((btn, index) => {
  btn.addEventListener('click', () => handlePurchasePlan(index === 0 ? 'basic' : 'pro'));
});

async function handlePurchasePlan(planId) {
  if (!userToken) {
    alert('请先登录');
    showPage('auth');
    return;
  }

  // 选择支付方式
  const paymentMethod = await showPaymentMethodDialog();
  if (!paymentMethod) return;

  try {
    const response = await fetch(`${API_BASE_URL}/subscription/purchase`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userToken}`
      },
      body: JSON.stringify({ planId, paymentMethod })
    });

    const data = await response.json();

    if (data.success) {
      // 打开支付页面
      if (paymentMethod === 'stripe') {
        window.open(data.data.paymentUrl, '_blank');
      } else {
        // 支付宝/微信支付显示二维码
        showPaymentQR(data.data.paymentUrl, data.data.qrCode);
      }
    } else {
      alert('创建订单失败：' + data.error.message);
    }
  } catch (error) {
    console.error('Purchase error:', error);
    alert('购买失败：网络错误');
  }
}

function showPaymentMethodDialog() {
  return new Promise((resolve) => {
    const methods = ['alipay', 'wechat', 'stripe'];
    const choice = prompt('选择支付方式：\n1. 支付宝\n2. 微信支付\n3. Stripe（国际）\n\n请输入数字(1-3)：');
    
    if (choice && choice >= 1 && choice <= 3) {
      resolve(methods[parseInt(choice) - 1]);
    } else {
      resolve(null);
    }
  });
}

function showPaymentQR(url, qrCode) {
  // 创建支付二维码弹窗
  const dialog = document.createElement('div');
  dialog.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  `;

  dialog.innerHTML = `
    <div style="background: white; padding: 24px; border-radius: 12px; text-align: center;">
      <h3 style="color: #0a0a0a; margin-bottom: 16px;">请扫码支付</h3>
      <img src="${qrCode}" alt="支付二维码" style="width: 200px; height: 200px;">
      <p style="color: #666; margin-top: 16px;">支付完成后请刷新页面</p>
      <button onclick="this.parentElement.parentElement.remove()" 
        style="margin-top: 16px; padding: 8px 24px; background: #22c55e; color: white; border: none; border-radius: 6px; cursor: pointer;">
        关闭
      </button>
    </div>
  `;

  document.body.appendChild(dialog);
}
```

---

## 五、测试流程

### 5.1 支付宝沙箱测试

1. 在支付宝开放平台启用沙箱环境
2. 下载沙箱版支付宝APP
3. 使用沙箱账号登录
4. 测试支付流程

### 5.2 微信支付测试

1. 申请微信支付沙箱环境
2. 获取沙箱密钥
3. 使用测试账号进行支付
4. 验证回调处理

### 5.3 Stripe测试

1. 使用测试API密钥
2. 使用Stripe提供的测试卡号：
   - 成功: 4242 4242 4242 4242
   - 失败: 4000 0000 0000 0002
3. 使用Stripe CLI监听Webhook

---

## 六、安全注意事项

1. **验证签名**：所有支付回调必须验证签名
2. **防重放攻击**：记录已处理的订单号
3. **金额校验**：回调中再次验证订单金额
4. **HTTPS**：生产环境必须使用HTTPS
5. **密钥安全**：不要将密钥提交到代码仓库
6. **日志记录**：记录所有支付相关操作
7. **异常处理**：妥善处理支付异常情况

---

## 七、常见问题

### Q1: 支付宝回调收不到？
A: 检查服务器防火墙、确保回调URL可公网访问

### Q2: 微信支付二维码扫不出来？
A: 确认code_url格式正确、证书配置正确

### Q3: Stripe webhook验证失败？
A: 使用raw body parser、检查webhook密钥

### Q4: 如何处理支付超时？
A: 定时任务查询订单状态、30分钟后自动关闭未支付订单

### Q5: 如何处理退款？
A: 调用对应支付平台的退款API、更新订单状态、恢复或扣除配额

---

## 八、上线检查清单

- [ ] 支付宝企业认证完成
- [ ] 微信支付商户认证完成
- [ ] Stripe账户验证完成
- [ ] 生产环境密钥配置正确
- [ ] Webhook URL配置正确
- [ ] HTTPS证书配置
- [ ] 支付回调测试通过
- [ ] 退款流程测试通过
- [ ] 订单状态同步正常
- [ ] 日志监控配置
- [ ] 异常告警配置

---

完成以上集成后，你的支付系统就可以正常工作了！
