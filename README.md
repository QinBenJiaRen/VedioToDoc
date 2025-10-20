# Video to Doc - AI视频文档转换插件

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-brightgreen)](https://chrome.google.com/webstore)
[![Edge Add-ons](https://img.shields.io/badge/Edge-Extension-blue)](https://microsoftedge.microsoft.com/addons/)

一个基于Next.js开发的浏览器插件，支持Chrome和Edge浏览器，能够将视频内容转换为结构化文档。

## ✨ 功能特点

### 核心功能
- 🎥 **视频检测**: 自动检测当前页面的视频内容（支持YouTube、Bilibili、Vimeo等主流平台）
- 🌍 **多语言翻译**: 支持全球主流语种之间的智能翻译
- 📝 **结构化处理**: 自动将视频内容分片段、分章节
- 🔍 **内容增强**: 提取关键信息并生成总结
- ⏰ **时间戳映射**: 点击文本段落可定位到视频的对应时间点

### 技术特色
- 🚀 基于Next.js框架开发，符合现代Web开发规范
- 🎨 绿黑色主题设计，界面简洁优雅
- 🔗 支持Chrome和Edge浏览器的Manifest V3规范
- 🤖 支持多种AI服务提供商（OpenAI、Anthropic、Google等）

## 🎯 处理流程

1. **音频提取与转录**: 从视频中提取音频并转换为文字
2. **智能翻译**: 根据用户选择将内容翻译成目标语言
3. **结构化处理**: 对文本进行逻辑分段和章节划分
4. **内容增强**: 识别关键信息点并生成摘要
5. **时间戳映射**: 建立文本段落与视频时间的对应关系

## 🛠️ 技术栈

- **前端框架**: Next.js 14 + TypeScript
- **样式系统**: Tailwind CSS
- **图标库**: Lucide React
- **浏览器API**: Chrome Extension APIs (Manifest V3)
- **AI集成**: 支持OpenAI、Anthropic、Google等多家AI服务商

## 📦 安装与使用

### 开发环境设置

1. **克隆项目**
   ```bash
   git clone https://github.com/QinBenJiaRen/VedioToDoc.git
   cd VedioToDoc
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **构建插件**
   ```bash
   npm run build:extension
   ```

4. **加载插件到浏览器**
   - 打开Chrome/Edge浏览器
   - 进入扩展管理页面 (`chrome://extensions/` 或 `edge://extensions/`)
   - 启用"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择 `dist/extension` 文件夹

### 配置AI服务

#### 方式一：使用官方服务（推荐新手）
1. 注册账户即可获得5次免费使用机会
2. 无需配置API密钥，开箱即用
3. 可购买套餐解锁更多使用次数

#### 方式二：使用自有API密钥（推荐开发者）
1. 点击插件图标打开设置页面
2. 切换到"API Key模式"
3. 选择AI服务提供商：
   - **OpenAI**: 支持GPT-4、GPT-4 Turbo、GPT-3.5等模型
   - **Anthropic**: 支持Claude 3 Opus/Sonnet/Haiku、Claude 2.x系列
   - **Google**: 支持Gemini Pro/Pro Vision/Ultra等模型
   - **自定义**: 支持私有部署的AI服务
4. 从下拉列表中选择具体模型（自动显示该提供商的所有可用模型）
5. 输入你的API密钥
6. 保存配置

> 💡 **新功能**: 模型选择现在支持智能下拉列表，根据所选AI提供商自动显示该提供商的所有可用模型，避免手动输入错误。每个提供商都有推荐模型标注。

### 使用步骤

1. 在支持的视频网站打开任意视频
2. 点击浏览器工具栏中的插件图标
3. 选择目标翻译语言
4. 点击"开始处理"按钮
5. 等待AI处理完成
6. 查看生成的结构化文档

## 🌐 支持的平台

### 视频平台
- YouTube (youtube.com, youtu.be)
- Bilibili (bilibili.com)
- Vimeo (vimeo.com)
- 其他包含HTML5视频的网站

### 浏览器
- Google Chrome (版本88+)
- Microsoft Edge (版本88+)

### 支持的语言
- 中文 (简体/繁体)
- 英语
- 日语
- 韩语
- 西班牙语
- 法语
- 德语
- 俄语
- 阿拉伯语
- 葡萄牙语

### 支持的AI模型

#### OpenAI
- GPT-4 (推荐) - 最强大的模型，适合复杂文档处理
- GPT-4 Turbo - 更快的处理速度，支持更长上下文
- GPT-4 Turbo Preview - 预览版本，体验最新功能
- GPT-3.5 Turbo - 快速且经济的选择
- GPT-3.5 Turbo 16K - 支持16K tokens的扩展版本

#### Anthropic (Claude)
- Claude 3 Opus - 最强大的模型，适合复杂任务
- Claude 3 Sonnet (推荐) - 平衡性能和成本的最佳选择
- Claude 3 Haiku - 最快的响应速度，适合简单任务
- Claude 2.1 - 稳定的上一代模型
- Claude 2.0 - 经典版本

#### Google (Gemini)
- Gemini Pro (推荐) - 谷歌的主力模型
- Gemini Pro Vision - 支持视觉理解
- Gemini 1.5 Pro - 增强版，支持更长上下文
- Gemini Ultra - 最强大的Gemini模型

## 🏗️ 项目结构

```
VedioToDoc/
├── public/                 # 静态资源
│   ├── manifest.json      # 插件清单文件
│   ├── popup-v2.html      # 插件弹窗页面（双模式）
│   ├── popup-v2.js        # 弹窗逻辑
│   ├── document-viewer.html # 文档查看器
│   └── icons/             # 插件图标
├── src/
│   ├── pages/             # Next.js页面
│   ├── components/        # React组件
│   ├── scripts/           # 插件脚本
│   │   ├── background.js  # 后台脚本（Service Worker）
│   │   ├── content.js     # 内容脚本
│   │   └── injected.js    # 注入脚本
│   ├── types/            # TypeScript类型定义
│   ├── utils/            # 工具函数
│   └── styles/           # 样式文件
├── scripts/              # 构建脚本
└── dist/                 # 构建输出

注意：后端服务器代码已迁移到独立项目
👉 服务器项目：https://github.com/QinBenJiaRen/VedioToDocServer
```

## 🔧 开发指南

### 本地开发

```bash
# 启动开发服务器
npm run dev

# 构建插件
npm run build:extension

# 类型检查
npm run type-check

# 代码检查
npm run lint
```

### 核心组件说明

- **Background Script**: 处理插件的后台逻辑和AI API调用
- **Content Script**: 检测页面视频并与页面交互
- **Popup Interface**: 用户界面，支持双模式（官方服务/自有API Key）
- **AI Service**: 封装了多种AI服务提供商的API调用

## 🖥️ 后端服务器

后端服务器已迁移到独立项目，用于提供官方服务模式的API支持。

### 服务器项目地址
- **GitHub**: https://github.com/QinBenJiaRen/VedioToDocServer
- **本地开发**: E:\github\VedioToDocServer

### 主要功能
- 用户认证（注册/登录）
- 配额管理（免费5次 + 付费套餐）
- 视频处理API
- 支付集成接口

### 快速启动服务器
```bash
# 进入服务器项目目录
cd E:\github\VedioToDocServer

# 安装依赖（首次）
npm install

# 启动测试服务器（不需要MySQL）
node src/index.test.js

# 服务器运行在 http://localhost:3001
```

详细文档请参阅服务器项目的README.md。

## 🤝 贡献指南

我们欢迎所有形式的贡献！请阅读以下指南：

1. Fork本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

## 📝 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详细信息。

## 🔒 隐私说明

- API密钥仅存储在用户本地浏览器中
- 不会收集或传输用户的个人数据
- 视频处理完全通过用户配置的AI服务进行

## 🆘 常见问题

### Q: 插件无法检测到视频怎么办？
A: 请确保：
- 视频已完全加载
- 页面包含HTML5视频元素
- 刷新页面后重试

### Q: AI处理失败怎么办？
A: 请检查：
- API密钥是否正确配置
- 网络连接是否正常
- AI服务商是否有使用限制

### Q: 如何获取AI服务的API密钥？
A: 
- OpenAI: 访问 [OpenAI Platform](https://platform.openai.com/api-keys)
- Anthropic: 访问 [Anthropic Console](https://console.anthropic.com/)
- Google: 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)

## 📞 支持与反馈

- 🐛 问题报告: [GitHub Issues](https://github.com/QinBenJiaRen/VedioToDoc/issues)
- 💬 功能建议: [GitHub Discussions](https://github.com/QinBenJiaRen/VedioToDoc/discussions)
- 📧 联系邮箱: qinbenjiaren@example.com

---

⭐ 如果这个项目对你有帮助，请给我们一个星标！