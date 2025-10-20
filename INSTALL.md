# 插件安装指南

## 浏览器插件安装步骤

### Chrome 浏览器

1. 打开 Chrome 浏览器
2. 在地址栏输入 `chrome://extensions/` 并回车
3. 在右上角启用「开发者模式」
4. 点击「加载已解压的扩展程序」按钮
5. 选择 `dist/extension` 文件夹
6. 插件应该会出现在扩展列表中

### Edge 浏览器

1. 打开 Edge 浏览器
2. 在地址栏输入 `edge://extensions/` 并回车
3. 在左下角启用「开发人员模式」
4. 点击「加载解压缩的扩展」按钮
5. 选择 `dist/extension` 文件夹
6. 插件应该会出现在扩展列表中

## 故障排除

### 常见问题

1. **插件无法加载**
   - 确保已启用开发者模式
   - 检查 `dist/extension` 文件夹是否包含所有必要文件
   - 查看浏览器控制台是否有错误信息

2. **图标不显示**
   - 重新运行 `npm run build:extension`
   - 确保 `dist/extension/icons/` 文件夹包含PNG图标文件

3. **Content Script错误**
   - 插件目前只在以下网站工作：
     - YouTube (youtube.com, youtu.be)
     - Bilibili (bilibili.com)
     - Vimeo (vimeo.com)
   - 在其他网站上插件不会激活

### 验证安装

1. 插件加载成功后，工具栏应该出现 Video to Doc 图标
2. 在 YouTube 等支持的视频网站上，图标应该显示绿色徽章
3. 点击图标应该打开插件弹窗

## 使用前配置

### AI 服务配置

在使用插件前，你需要：

1. 点击插件图标
2. 点击设置按钮（⚙️）
3. 选择 AI 服务提供商
4. 输入有效的 API 密钥
5. 保存配置

### 支持的 AI 服务

- **OpenAI**: GPT-4, GPT-3.5-turbo
- **Anthropic**: Claude-3-sonnet, Claude-3-haiku
- **Google**: Gemini Pro
- **自定义**: 兼容 OpenAI API 的自部署服务

## 开发调试

### 查看日志

1. 打开浏览器开发者工具 (F12)
2. 切换到 Console 标签页
3. 查看插件相关的日志信息

### 重新加载插件

修改代码后：
1. 运行 `npm run build:extension`
2. 在扩展管理页面点击插件的「刷新」按钮
3. 或者移除插件后重新加载

## 文件结构说明

构建后的插件包含以下文件：

```
dist/extension/
├── manifest.json         # 插件清单
├── background.js         # 后台服务
├── content.js           # 内容脚本
├── injected.js          # 注入脚本
├── popup.html           # 弹窗界面
├── popup.js             # 弹窗逻辑
├── document-viewer.html # 文档查看器
└── icons/              # 图标文件
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```