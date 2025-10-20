# 动态模型选择功能说明

## 功能概述
现在API密钥配置页面支持根据选择的AI服务提供商，动态显示该提供商支持的所有模型列表。

## 支持的提供商和模型

### OpenAI
- **GPT-4** (推荐) - `gpt-4`
- **GPT-4 Turbo** - `gpt-4-turbo`
- **GPT-4 Turbo Preview** - `gpt-4-turbo-preview`
- **GPT-3.5 Turbo** - `gpt-3.5-turbo`
- **GPT-3.5 Turbo 16K** - `gpt-3.5-turbo-16k`

### Anthropic (Claude)
- **Claude 3 Opus** (最强) - `claude-3-opus-20240229`
- **Claude 3 Sonnet** (推荐) - `claude-3-sonnet-20240229`
- **Claude 3 Haiku** (最快) - `claude-3-haiku-20240307`
- **Claude 2.1** - `claude-2.1`
- **Claude 2.0** - `claude-2.0`

### Google (Gemini)
- **Gemini Pro** (推荐) - `gemini-pro`
- **Gemini Pro Vision** - `gemini-pro-vision`
- **Gemini 1.5 Pro** - `gemini-1.5-pro`
- **Gemini Ultra** - `gemini-ultra`

### 自定义提供商
当选择"自定义"时，模型选择框会被禁用，用户需要在自定义端点字段中配置API地址。

## 实现细节

### 1. HTML变更
将原来的文本输入框改为下拉选择框：
```html
<!-- 原来 -->
<input type="text" class="form-input" id="modelInput" placeholder="例如: gpt-4">

<!-- 现在 -->
<select class="form-select" id="modelSelect">
  <option value="">请选择模型</option>
</select>
```

### 2. JavaScript新增函数

#### getAvailableModels(provider)
返回指定提供商的所有可用模型列表：
```javascript
{
  value: 'gpt-4',           // 模型标识符
  label: 'GPT-4 (推荐)'     // 显示给用户的名称
}
```

#### initializeModelSelect()
页面加载时初始化模型选择器，包括：
- 从chrome.storage恢复上次保存的提供商和模型
- 填充对应提供商的模型列表
- 恢复其他配置字段的值（API密钥、端点等）

#### handleProviderChange(e)
当用户切换提供商时：
- 显示/隐藏自定义端点字段
- 动态更新模型下拉列表
- 自动选择该提供商的推荐模型

### 3. 工作流程

```
用户打开设置页面
    ↓
initializeModelSelect() 执行
    ↓
显示上次保存的提供商和模型
    ↓
用户选择不同的提供商
    ↓
handleProviderChange() 触发
    ↓
模型列表自动更新为新提供商的模型
    ↓
用户选择模型并保存
    ↓
配置保存到 chrome.storage.local
```

## 测试方法

### 1. 加载插件
```bash
1. 在Chrome浏览器中打开 chrome://extensions/
2. 启用"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择 dist/extension 目录
```

### 2. 测试步骤

#### 测试OpenAI模型列表
1. 点击插件图标打开popup
2. 切换到"API Key模式"
3. 点击右上角设置按钮⚙️
4. 确认"AI服务提供商"默认选择为"OpenAI"
5. 查看"模型名称"下拉框，应显示5个OpenAI模型
6. 确认"GPT-4 (推荐)"被默认选中

#### 测试提供商切换
1. 将提供商改为"Anthropic (Claude)"
2. 模型列表应立即更新，显示5个Claude模型
3. 确认"Claude 3 Sonnet (推荐)"被自动选中
4. 将提供商改为"Google (Gemini)"
5. 模型列表应更新为4个Gemini模型
6. 确认"Gemini Pro (推荐)"被选中

#### 测试自定义提供商
1. 将提供商改为"自定义"
2. 模型下拉框应被禁用，显示提示文字
3. 自定义端点字段应显示出来

#### 测试配置保存和恢复
1. 选择"OpenAI" + "GPT-4 Turbo"
2. 输入API密钥（可以是测试值）
3. 点击"保存配置"
4. 关闭popup
5. 重新打开popup
6. 进入设置页面
7. 确认提供商和模型选择都被正确恢复

### 3. 验证Chrome存储
在浏览器控制台中执行：
```javascript
chrome.storage.local.get(['apiConfig'], (result) => {
  console.log('保存的API配置:', result.apiConfig);
  // 应该看到: { provider: 'openai', model: 'gpt-4-turbo', apiKey: '...' }
});
```

## 用户体验改进

### 改进前
- ❌ 用户需要手动输入模型名称
- ❌ 容易拼写错误（如 gpt4 vs gpt-4）
- ❌ 不知道有哪些可用模型
- ❌ 需要查阅文档确认模型名称

### 改进后
- ✅ 从下拉列表中选择，无需手动输入
- ✅ 避免拼写错误
- ✅ 清楚看到所有可用模型
- ✅ 推荐模型有明确标识
- ✅ 自动选择推荐模型，开箱即用

## 未来扩展

### 可能的增强功能
1. **实时模型可用性检测**：调用API检查模型是否真实可用
2. **模型能力说明**：为每个模型添加tooltip，说明其特点和适用场景
3. **成本估算**：显示不同模型的大致成本差异
4. **速度指标**：标注每个模型的响应速度等级
5. **动态获取**：从API提供商动态获取最新模型列表

### 添加新提供商的方法

如需添加新的AI提供商（如Cohere、Mistral等），只需修改`getAvailableModels()`函数：

```javascript
function getAvailableModels(provider) {
  const models = {
    'openai': [...],
    'anthropic': [...],
    'google': [...],
    'cohere': [  // 新增提供商
      { value: 'command', label: 'Command (推荐)' },
      { value: 'command-light', label: 'Command Light' },
      { value: 'command-nightly', label: 'Command Nightly' }
    ],
    'custom': []
  };
  return models[provider] || [];
}

function getDefaultModel(provider) {
  const defaults = {
    'openai': 'gpt-4',
    'anthropic': 'claude-3-sonnet-20240229',
    'google': 'gemini-pro',
    'cohere': 'command'  // 新增默认模型
  };
  return defaults[provider] || '';
}
```

然后在HTML中添加选项：
```html
<select class="form-select" id="providerSelect">
  <option value="openai">OpenAI</option>
  <option value="anthropic">Anthropic (Claude)</option>
  <option value="google">Google (Gemini)</option>
  <option value="cohere">Cohere</option>  <!-- 新增 -->
  <option value="custom">自定义</option>
</select>
```

## 技术细节

### 文件变更清单
- ✅ `public/popup-v2.html` - 模型输入框改为选择框
- ✅ `public/popup-v2.js` - 添加3个新函数，修改1个函数
- ✅ `dist/extension/popup-v2.html` - 已同步
- ✅ `dist/extension/popup-v2.js` - 已同步

### 代码行数变化
- popup-v2.js: 496行 → 546行（+50行）
- popup-v2.html: 272行（不变，仅修改1个input标签）

### 兼容性
- ✅ Chrome Manifest V3
- ✅ Edge Manifest V3
- ✅ 向后兼容旧配置（自动转换为下拉选择）
- ✅ Chrome Storage API

### 性能影响
- 模型列表数据静态存储在JavaScript中
- 无额外网络请求
- 下拉框渲染时间 < 1ms
- 对popup加载时间影响可忽略

## 问题排查

### 问题：模型列表为空
**原因**：提供商值不匹配
**解决**：检查providerSelect.value是否为'openai', 'anthropic', 'google'之一

### 问题：切换提供商后模型未更新
**原因**：事件监听器未正确绑定
**解决**：确认setupEventListeners()中包含：
```javascript
document.getElementById('providerSelect').addEventListener('change', handleProviderChange);
```

### 问题：保存后重新打开，模型未恢复
**原因**：initializeModelSelect未执行或存储读取失败
**解决**：
1. 检查setupEventListeners()末尾是否调用了initializeModelSelect()
2. 在控制台运行chrome.storage.local.get(['apiConfig'])查看存储内容

## 总结

这个功能通过简单的下拉选择替代文本输入，大幅提升了用户体验，同时为未来扩展更多AI提供商打下了良好基础。实现方式简洁高效，无需外部依赖，完全符合Chrome扩展的最佳实践。
