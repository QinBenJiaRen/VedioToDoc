// API配置
const API_BASE_URL = 'http://localhost:3001/api/v1';

// 全局状态
let currentMode = 'official'; // 'official' 或 'apikey'
let userToken = null;
let userInfo = null;
let currentVideo = null;

// 页面元素
const pages = {
  home: document.getElementById('homePage'),
  auth: document.getElementById('authPage'),
  settings: document.getElementById('settingsPage'),
  account: document.getElementById('accountPage')
};

// ============= 初始化 =============
document.addEventListener('DOMContentLoaded', async () => {
  console.log('Popup initialized');
  
  // 加载保存的状态
  await loadState();
  
  // 设置事件监听
  setupEventListeners();
  
  // 检测视频
  detectVideo();
  
  // 更新UI
  updateUI();
});

// 加载保存的状态
async function loadState() {
  const storage = await chrome.storage.local.get(['mode', 'userToken', 'userInfo', 'apiConfig']);
  
  currentMode = storage.mode || 'official';
  userToken = storage.userToken || null;
  userInfo = storage.userInfo || null;
  
  console.log('Loaded state:', { currentMode, hasToken: !!userToken });
}

// ============= 事件监听 =============
function setupEventListeners() {
  // 模式切换
  document.getElementById('officialModeBtn').addEventListener('click', () => switchMode('official'));
  document.getElementById('apiKeyModeBtn').addEventListener('click', () => switchMode('apikey'));
  
  // 头部按钮
  document.getElementById('settingsBtn').addEventListener('click', () => showPage('settings'));
  document.getElementById('userBtn').addEventListener('click', () => {
    if (currentMode === 'official') {
      if (userToken) {
        showPage('account');
      } else {
        showPage('auth');
      }
    } else {
      showPage('settings');
    }
  });
  
  // 处理按钮
  document.getElementById('processBtn').addEventListener('click', handleProcess);
  
  // 提示按钮
  document.getElementById('goToLoginBtn')?.addEventListener('click', () => showPage('auth'));
  document.getElementById('goToSettingsBtn')?.addEventListener('click', () => showPage('settings'));
  
  // 认证标签切换
  document.getElementById('loginTab').addEventListener('click', () => switchAuthTab('login'));
  document.getElementById('registerTab').addEventListener('click', () => switchAuthTab('register'));
  
  // 认证表单提交
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('registerForm').addEventListener('submit', handleRegister);
  
  // 设置页面
  document.getElementById('backFromSettings').addEventListener('click', () => showPage('home'));
  document.getElementById('providerSelect').addEventListener('change', handleProviderChange);
  document.getElementById('saveApiKeyBtn').addEventListener('click', handleSaveApiKey);
  
  // 账户页面
  document.getElementById('backFromAccount').addEventListener('click', () => showPage('home'));
  document.getElementById('logoutBtn').addEventListener('click', handleLogout);
  
  // 初始化API配置页面的模型列表
  initializeModelSelect();
}

// ============= 模式切换 =============
async function switchMode(mode) {
  currentMode = mode;
  await chrome.storage.local.set({ mode });
  
  // 更新按钮状态
  document.getElementById('officialModeBtn').classList.toggle('active', mode === 'official');
  document.getElementById('apiKeyModeBtn').classList.toggle('active', mode === 'apikey');
  
  console.log('Switched to mode:', mode);
  updateUI();
}

// ============= 页面切换 =============
function showPage(pageName) {
  Object.keys(pages).forEach(key => {
    pages[key].classList.add('hidden');
  });
  pages[pageName].classList.remove('hidden');
  
  // 如果显示账户页面，加载账户信息
  if (pageName === 'account') {
    loadAccountInfo();
  }
}

// ============= UI更新 =============
function updateUI() {
  const userInfoBar = document.getElementById('userInfo');
  const loginPrompt = document.getElementById('loginPrompt');
  const apiKeyPrompt = document.getElementById('apiKeyPrompt');
  const processBtn = document.getElementById('processBtn');
  
  if (currentMode === 'official') {
    // 官方服务模式
    if (userToken) {
      // 已登录
      userInfoBar.classList.remove('hidden');
      loginPrompt.classList.add('hidden');
      processBtn.disabled = false;
      
      // 显示用户信息
      if (userInfo) {
        document.getElementById('userEmail').textContent = userInfo.email || '用户';
        document.getElementById('quotaBadge').textContent = `${userInfo.quotaRemaining || 0}次`;
      }
    } else {
      // 未登录
      userInfoBar.classList.add('hidden');
      loginPrompt.classList.remove('hidden');
      processBtn.disabled = true;
    }
    apiKeyPrompt.classList.add('hidden');
  } else {
    // 自有API Key模式
    chrome.storage.local.get(['apiConfig'], (result) => {
      if (result.apiConfig && result.apiConfig.apiKey) {
        // 已配置API Key
        apiKeyPrompt.classList.add('hidden');
        processBtn.disabled = false;
      } else {
        // 未配置API Key
        apiKeyPrompt.classList.remove('hidden');
        processBtn.disabled = true;
      }
    });
    userInfoBar.classList.add('hidden');
    loginPrompt.classList.add('hidden');
  }
}

// ============= 视频检测 =============
async function detectVideo() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;
    
    // 发送消息到content script
    chrome.tabs.sendMessage(tab.id, { type: 'GET_VIDEO_INFO' }, (response) => {
      if (chrome.runtime.lastError) {
        console.log('No content script:', chrome.runtime.lastError.message);
        showNoVideo();
        return;
      }
      
      if (response && response.found) {
        currentVideo = response.video;
        showVideoInfo(response.video);
      } else {
        showNoVideo();
      }
    });
  } catch (error) {
    console.error('Error detecting video:', error);
    showNoVideo();
  }
}

function showVideoInfo(video) {
  document.getElementById('videoTitle').textContent = video.title || '未知标题';
  document.getElementById('videoPlatform').textContent = `${video.platform} • ${video.url}`;
}

function showNoVideo() {
  document.getElementById('videoTitle').textContent = '未检测到视频';
  document.getElementById('videoPlatform').textContent = '请在视频页面打开插件';
}

// ============= 认证功能 =============
function switchAuthTab(tab) {
  const loginTab = document.getElementById('loginTab');
  const registerTab = document.getElementById('registerTab');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  
  if (tab === 'login') {
    loginTab.classList.add('active');
    registerTab.classList.remove('active');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
  } else {
    loginTab.classList.remove('active');
    registerTab.classList.add('active');
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
  }
}

async function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const btn = e.target.querySelector('button[type="submit"]');
  
  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = '登录中...';
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
      userToken = data.data.token;
      userInfo = {
        email: data.data.email,
        username: data.data.username,
        quotaRemaining: data.data.subscription.quotaRemaining
      };
      
      // 保存到storage
      await chrome.storage.local.set({ userToken, userInfo });
      
      alert('登录成功！');
      showPage('home');
      updateUI();
    } else {
      alert('登录失败：' + (data.error.message || '未知错误'));
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('登录失败：网络错误');
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-text').textContent = '登录';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  
  const username = document.getElementById('registerUsername').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const btn = e.target.querySelector('button[type="submit"]');
  
  if (password.length < 6) {
    alert('密码至少需要6个字符');
    return;
  }
  
  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = '注册中...';
  
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, username })
    });
    
    const data = await response.json();
    
    if (data.success) {
      userToken = data.data.token;
      userInfo = {
        email: email,
        username: username,
        quotaRemaining: data.data.freeQuota
      };
      
      // 保存到storage
      await chrome.storage.local.set({ userToken, userInfo });
      
      alert(`注册成功！您获得了${data.data.freeQuota}次免费使用机会`);
      showPage('home');
      updateUI();
    } else {
      alert('注册失败：' + (data.error.message || '未知错误'));
    }
  } catch (error) {
    console.error('Register error:', error);
    alert('注册失败：网络错误');
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-text').textContent = '注册账号';
  }
}

async function handleLogout() {
  if (confirm('确定要退出登录吗？')) {
    userToken = null;
    userInfo = null;
    await chrome.storage.local.remove(['userToken', 'userInfo']);
    
    showPage('home');
    updateUI();
    alert('已退出登录');
  }
}

// ============= 账户信息 =============
async function loadAccountInfo() {
  if (!userToken) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/quota/status`, {
      headers: { 'Authorization': `Bearer ${userToken}` }
    });
    
    const data = await response.json();
    
    if (data.success) {
      const quota = data.data;
      
      // 更新UI
      document.getElementById('accountName').textContent = userInfo.username || '用户';
      document.getElementById('accountEmail').textContent = userInfo.email;
      document.getElementById('quotaPlan').textContent = getPlanName(quota.plan);
      document.getElementById('quotaUsed').textContent = quota.quotaUsed;
      document.getElementById('quotaTotal').textContent = quota.quotaTotal;
      
      // 更新进度条
      const percentage = (quota.quotaUsed / quota.quotaTotal) * 100;
      document.getElementById('quotaFill').style.width = `${percentage}%`;
      
      // 更新全局信息
      userInfo.quotaRemaining = quota.quotaRemaining;
      await chrome.storage.local.set({ userInfo });
    }
  } catch (error) {
    console.error('Load account info error:', error);
  }
}

function getPlanName(plan) {
  const names = {
    'free': '免费版',
    'basic': '基础版',
    'pro': '专业版'
  };
  return names[plan] || plan;
}

// ============= API Key配置 =============
// 初始化模型选择下拉列表
async function initializeModelSelect() {
  const storage = await chrome.storage.local.get(['apiConfig']);
  const apiConfig = storage.apiConfig || {};
  const provider = apiConfig.provider || 'openai';
  
  // 设置提供商选择器的值
  const providerSelect = document.getElementById('providerSelect');
  providerSelect.value = provider;
  
  // 初始化模型列表
  const modelSelect = document.getElementById('modelSelect');
  const models = getAvailableModels(provider);
  const savedModel = apiConfig.model || getDefaultModel(provider);
  
  if (provider === 'custom') {
    modelSelect.innerHTML = '<option value="">请手动在下方输入模型名称</option>';
    modelSelect.disabled = true;
    document.getElementById('endpointGroup').classList.remove('hidden');
  } else {
    modelSelect.disabled = false;
    modelSelect.innerHTML = models.map(model => 
      `<option value="${model.value}" ${model.value === savedModel ? 'selected' : ''}>
        ${model.label}
      </option>`
    ).join('');
    document.getElementById('endpointGroup').classList.add('hidden');
  }
  
  // 恢复其他保存的值
  if (apiConfig.apiKey) {
    document.getElementById('apiKeyInput').value = apiConfig.apiKey;
  }
  if (apiConfig.endpoint) {
    document.getElementById('endpointInput').value = apiConfig.endpoint;
  }
}

// 获取各个提供商可用的模型列表
function getAvailableModels(provider) {
  const models = {
    'openai': [
      { value: 'gpt-4', label: 'GPT-4 (推荐)' },
      { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
      { value: 'gpt-4-turbo-preview', label: 'GPT-4 Turbo Preview' },
      { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
      { value: 'gpt-3.5-turbo-16k', label: 'GPT-3.5 Turbo 16K' }
    ],
    'anthropic': [
      { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus (最强)' },
      { value: 'claude-3-sonnet-20240229', label: 'Claude 3 Sonnet (推荐)' },
      { value: 'claude-3-haiku-20240307', label: 'Claude 3 Haiku (最快)' },
      { value: 'claude-2.1', label: 'Claude 2.1' },
      { value: 'claude-2.0', label: 'Claude 2.0' }
    ],
    'google': [
      { value: 'gemini-pro', label: 'Gemini Pro (推荐)' },
      { value: 'gemini-pro-vision', label: 'Gemini Pro Vision' },
      { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
      { value: 'gemini-ultra', label: 'Gemini Ultra' }
    ],
    'custom': []
  };
  return models[provider] || [];
}

function getDefaultModel(provider) {
  const defaults = {
    'openai': 'gpt-4',
    'anthropic': 'claude-3-sonnet-20240229',
    'google': 'gemini-pro'
  };
  return defaults[provider] || '';
}

function handleProviderChange(e) {
  const provider = e.target.value;
  const endpointGroup = document.getElementById('endpointGroup');
  const modelSelect = document.getElementById('modelSelect');
  
  // 显示/隐藏自定义端点
  if (provider === 'custom') {
    endpointGroup.classList.remove('hidden');
    // 自定义提供商时显示提示信息
    modelSelect.innerHTML = '<option value="">请手动在下方输入模型名称</option>';
    modelSelect.disabled = true;
  } else {
    endpointGroup.classList.add('hidden');
    modelSelect.disabled = false;
    
    // 填充模型选项
    const models = getAvailableModels(provider);
    const defaultModel = getDefaultModel(provider);
    
    modelSelect.innerHTML = models.map(model => 
      `<option value="${model.value}" ${model.value === defaultModel ? 'selected' : ''}>
        ${model.label}
      </option>`
    ).join('');
  }
}

async function handleSaveApiKey() {
  const provider = document.getElementById('providerSelect').value;
  const apiKey = document.getElementById('apiKeyInput').value;
  const modelSelect = document.getElementById('modelSelect');
  const model = modelSelect.value;
  const endpoint = document.getElementById('endpointInput').value;
  
  if (!apiKey) {
    alert('请输入API密钥');
    return;
  }
  
  if (!model && provider !== 'custom') {
    alert('请选择模型');
    return;
  }
  
  const apiConfig = {
    provider,
    apiKey,
    model: model || getDefaultModel(provider),
    endpoint: provider === 'custom' ? endpoint : null
  };
  
  await chrome.storage.local.set({ apiConfig });
  alert('配置保存成功！');
  showPage('home');
  updateUI();
}

// ============= 视频处理 =============
async function handleProcess() {
  if (!currentVideo) {
    alert('未检测到视频');
    return;
  }
  
  const language = document.getElementById('languageSelect').value;
  const btn = document.getElementById('processBtn');
  
  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = '处理中...';
  
  try {
    if (currentMode === 'official') {
      // 使用官方服务
      await processWithOfficialService(currentVideo, language);
    } else {
      // 使用自有API Key
      await processWithApiKey(currentVideo, language);
    }
  } catch (error) {
    console.error('Process error:', error);
    alert('处理失败：' + error.message);
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-text').textContent = '开始处理';
  }
}

async function processWithOfficialService(video, language) {
  if (!userToken) {
    alert('请先登录');
    return;
  }
  
  const response = await fetch(`${API_BASE_URL}/video/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify({
      videoUrl: video.url,
      targetLanguage: language
    })
  });
  
  const data = await response.json();
  
  if (data.success) {
    alert(`处理任务已创建！\n任务ID: ${data.data.taskId}\n剩余次数: ${data.data.quotaRemaining}`);
    
    // 更新配额
    userInfo.quotaRemaining = data.data.quotaRemaining;
    await chrome.storage.local.set({ userInfo });
    updateUI();
  } else {
    if (data.error.code === 'QUOTA_EXCEEDED') {
      alert('配额已用完，请购买套餐');
      showPage('account');
    } else {
      throw new Error(data.error.message);
    }
  }
}

async function processWithApiKey(video, language) {
  const storage = await chrome.storage.local.get(['apiConfig']);
  
  if (!storage.apiConfig || !storage.apiConfig.apiKey) {
    alert('请先配置API Key');
    showPage('settings');
    return;
  }
  
  alert('使用自有API Key模式处理中...\n此功能正在开发中');
  // TODO: 实现使用自有API Key的处理逻辑
}

console.log('Popup script loaded');
