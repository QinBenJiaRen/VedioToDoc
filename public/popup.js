// Popup页面的JavaScript逻辑

class PopupController {
  constructor() {
    this.currentVideo = null;
    this.selectedLanguage = 'en';
    this.isProcessing = false;
    this.hasApiKey = false;
    this.processingSteps = [];

    this.initializeElements();
    this.attachEventListeners();
    this.loadData();
  }

  initializeElements() {
    // 主要元素
    this.mainContent = document.getElementById('mainContent');
    this.settingsPage = document.getElementById('settingsPage');
    
    // 视频信息元素
    this.videoTitle = document.getElementById('videoTitle');
    this.videoPlatform = document.getElementById('videoPlatform');
    
    // 控制元素
    this.languageSelect = document.getElementById('languageSelect');
    this.processBtn = document.getElementById('processBtn');
    this.settingsBtn = document.getElementById('settingsBtn');
    this.backBtn = document.getElementById('backBtn');
    
    // 进度元素
    this.progressSection = document.getElementById('progressSection');
    this.progressSteps = document.getElementById('progressSteps');
    
    // API警告
    this.apiWarning = document.getElementById('apiWarning');
    this.configLink = document.getElementById('configLink');
    
    // 设置页面元素
    this.providerSelect = document.getElementById('providerSelect');
    this.apiKeyInput = document.getElementById('apiKeyInput');
    this.modelInput = document.getElementById('modelInput');
    this.endpointInput = document.getElementById('endpointInput');
    this.endpointGroup = document.getElementById('endpointGroup');
    this.saveBtn = document.getElementById('saveBtn');
  }

  attachEventListeners() {
    // 按钮事件
    this.processBtn.addEventListener('click', () => this.startProcessing());
    this.settingsBtn.addEventListener('click', () => this.showSettings());
    this.backBtn.addEventListener('click', () => this.showMain());
    this.configLink.addEventListener('click', (e) => {
      e.preventDefault();
      this.showSettings();
    });
    
    // 语言选择
    this.languageSelect.addEventListener('change', (e) => {
      this.selectedLanguage = e.target.value;
    });
    
    // 设置页面事件
    this.providerSelect.addEventListener('change', () => this.updateEndpointVisibility());
    this.apiKeyInput.addEventListener('input', () => this.updateSaveButton());
    this.modelInput.addEventListener('input', () => this.updateSaveButton());
    this.saveBtn.addEventListener('click', () => this.saveSettings());
    
    // 监听来自background的消息
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.onMessage.addListener((message) => {
        this.handleMessage(message);
      });
    }
  }

  async loadData() {
    try {
      await this.checkApiConfiguration();
      await this.getCurrentVideoInfo();
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  async checkApiConfiguration() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const { aiConfig } = await chrome.storage.local.get(['aiConfig']);
        this.hasApiKey = !!aiConfig?.apiKey;
        this.updateApiWarning();
      }
    } catch (error) {
      console.error('Error checking API configuration:', error);
    }
  }

  async getCurrentVideoInfo() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const { currentVideo } = await chrome.storage.local.get(['currentVideo']);
        this.currentVideo = currentVideo;
        this.updateVideoDisplay();
      }
    } catch (error) {
      console.error('Error getting current video info:', error);
    }
  }

  updateVideoDisplay() {
    if (this.currentVideo) {
      this.videoTitle.textContent = this.currentVideo.title;
      this.videoPlatform.textContent = this.currentVideo.platform;
      this.processBtn.disabled = false;
    } else {
      this.videoTitle.textContent = '未检测到视频';
      this.videoPlatform.textContent = '请在视频页面使用此插件';
      this.processBtn.disabled = true;
    }
  }

  updateApiWarning() {
    if (this.hasApiKey) {
      this.apiWarning.classList.add('hidden');
    } else {
      this.apiWarning.classList.remove('hidden');
    }
  }

  async startProcessing() {
    if (!this.currentVideo) {
      alert('未检测到视频，请在视频页面使用此功能。');
      return;
    }

    if (!this.hasApiKey) {
      this.showSettings();
      return;
    }

    this.isProcessing = true;
    this.updateProcessButton();
    this.initializeProgressSteps();
    this.progressSection.classList.remove('hidden');

    // 发送处理请求到background script
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({
        type: 'PROCESS_VIDEO',
        data: {
          videoUrl: this.currentVideo.url,
          targetLanguage: this.selectedLanguage,
          videoInfo: this.currentVideo
        }
      });
    }
  }

  initializeProgressSteps() {
    const steps = [
      { id: 1, name: '提取音频', status: 'processing' },
      { id: 2, name: '语音转文字', status: 'pending' },
      { id: 3, name: '内容翻译', status: 'pending' },
      { id: 4, name: '结构化处理', status: 'pending' },
      { id: 5, name: '内容增强', status: 'pending' },
      { id: 6, name: '时间戳映射', status: 'pending' }
    ];

    this.processingSteps = steps;
    this.renderProgressSteps();
  }

  renderProgressSteps() {
    this.progressSteps.innerHTML = '';
    
    this.processingSteps.forEach((step, index) => {
      const stepElement = document.createElement('div');
      stepElement.className = 'progress-step';
      
      const indicator = document.createElement('div');
      indicator.className = `step-indicator ${step.status}`;
      indicator.textContent = step.status === 'completed' ? '✓' : (index + 1).toString();
      
      const content = document.createElement('div');
      content.className = 'step-content';
      
      const name = document.createElement('div');
      name.className = `step-name ${step.status}`;
      name.textContent = step.name;
      
      content.appendChild(name);
      
      if (step.status === 'processing' && step.progress !== undefined) {
        const progressContainer = document.createElement('div');
        progressContainer.className = 'progress-bar';
        
        const progressFill = document.createElement('div');
        progressFill.className = 'progress-fill';
        progressFill.style.width = `${step.progress}%`;
        
        progressContainer.appendChild(progressFill);
        content.appendChild(progressContainer);
        
        const progressText = document.createElement('div');
        progressText.className = 'step-progress';
        progressText.textContent = `${Math.round(step.progress)}%`;
        
        stepElement.appendChild(indicator);
        stepElement.appendChild(content);
        stepElement.appendChild(progressText);
      } else {
        stepElement.appendChild(indicator);
        stepElement.appendChild(content);
      }
      
      this.progressSteps.appendChild(stepElement);
    });
  }

  updateProcessButton() {
    if (this.isProcessing) {
      this.processBtn.innerHTML = `
        <div class="spinner"></div>
        <span>处理中...</span>
      `;
      this.processBtn.disabled = true;
    } else {
      this.processBtn.innerHTML = `
        <span>⚡</span>
        <span>开始处理</span>
      `;
      this.processBtn.disabled = !this.currentVideo;
    }
  }

  handleMessage(message) {
    switch (message.type) {
      case 'UPDATE_PROGRESS':
        this.updateProgress(message.data);
        break;
      case 'PROCESSING_COMPLETE':
        this.handleProcessingComplete(message.data);
        break;
      case 'ERROR':
        this.handleError(message.data);
        break;
    }
  }

  updateProgress(data) {
    // 更新处理步骤状态
    this.processingSteps = this.processingSteps.map((step, index) => ({
      ...step,
      status: index < data.step ? 'completed' : 
              index === data.step - 1 ? 'processing' : 'pending',
      progress: index === data.step - 1 ? data.progress : 
               index < data.step ? 100 : 0
    }));
    
    this.renderProgressSteps();
  }

  handleProcessingComplete(data) {
    this.isProcessing = false;
    this.updateProcessButton();
    this.progressSection.classList.add('hidden');
    alert('视频处理完成！文档已生成。');
  }

  handleError(data) {
    this.isProcessing = false;
    this.updateProcessButton();
    this.progressSection.classList.add('hidden');
    alert(`处理错误: ${data.message}`);
  }

  showSettings() {
    this.mainContent.classList.add('hidden');
    this.settingsPage.classList.remove('hidden');
    this.loadSettings();
  }

  showMain() {
    this.settingsPage.classList.add('hidden');
    this.mainContent.classList.remove('hidden');
  }

  async loadSettings() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const { aiConfig } = await chrome.storage.local.get(['aiConfig']);
        if (aiConfig) {
          this.providerSelect.value = aiConfig.provider || 'openai';
          this.apiKeyInput.value = aiConfig.apiKey || '';
          this.modelInput.value = aiConfig.model || 'gpt-4';
          this.endpointInput.value = aiConfig.endpoint || '';
        }
      }
      this.updateEndpointVisibility();
      this.updateSaveButton();
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  updateEndpointVisibility() {
    if (this.providerSelect.value === 'custom') {
      this.endpointGroup.classList.remove('hidden');
    } else {
      this.endpointGroup.classList.add('hidden');
    }
  }

  updateSaveButton() {
    const hasApiKey = this.apiKeyInput.value.trim().length > 0;
    const hasModel = this.modelInput.value.trim().length > 0;
    this.saveBtn.disabled = !hasApiKey || !hasModel;
  }

  async saveSettings() {
    try {
      const config = {
        provider: this.providerSelect.value,
        apiKey: this.apiKeyInput.value.trim(),
        model: this.modelInput.value.trim(),
        endpoint: this.endpointInput.value.trim() || undefined
      };

      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({ aiConfig: config });
        this.hasApiKey = true;
        this.updateApiWarning();
        this.showMain();
        alert('设置已保存！');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('保存设置失败，请重试。');
    }
  }
}

// 初始化popup控制器
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});