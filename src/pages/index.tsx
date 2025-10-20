import { useState, useEffect } from 'react';
import { Play, Settings, FileText, Clock, Globe, Zap } from 'lucide-react';
import type { VideoInfo, ProcessingStep, SupportedLanguage } from '../types';

const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' }
];

export default function PopupPage() {
  const [currentVideo, setCurrentVideo] = useState<VideoInfo | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // 检查是否配置了API密钥
    checkApiConfiguration();
    
    // 获取当前视频信息
    getCurrentVideoInfo();

    // 监听background script的消息
    const messageListener = (message: any) => {
      switch (message.type) {
        case 'UPDATE_PROGRESS':
          updateProgress(message.data);
          break;
        case 'PROCESSING_COMPLETE':
          handleProcessingComplete(message.data);
          break;
        case 'ERROR':
          handleError(message.data);
          break;
      }
    };

    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.onMessage.addListener(messageListener);
    }

    return () => {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.onMessage.removeListener(messageListener);
      }
    };
  }, []);

  const checkApiConfiguration = async () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const { aiConfig } = await chrome.storage.local.get(['aiConfig']);
        setHasApiKey(!!aiConfig?.apiKey);
      }
    } catch (error) {
      console.error('Error checking API configuration:', error);
    }
  };

  const getCurrentVideoInfo = async () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const { currentVideo } = await chrome.storage.local.get(['currentVideo']);
        setCurrentVideo(currentVideo);
      }
    } catch (error) {
      console.error('Error getting current video info:', error);
    }
  };

  const updateProgress = (data: any) => {
    setCurrentStep(data.step);
    // 更新处理步骤状态
    setProcessingSteps(prev => prev.map((step, index) => ({
      ...step,
      status: index < data.step ? 'completed' : index === data.step - 1 ? 'processing' : 'pending',
      progress: index === data.step - 1 ? data.progress : index < data.step ? 100 : 0
    })));
  };

  const handleProcessingComplete = (data: any) => {
    setIsProcessing(false);
    setCurrentStep(0);
    // 这里可以打开处理结果页面
    alert('视频处理完成！文档已生成。');
  };

  const handleError = (data: any) => {
    setIsProcessing(false);
    setCurrentStep(0);
    alert(`处理错误: ${data.message}`);
  };

  const startProcessing = async () => {
    if (!currentVideo) {
      alert('未检测到视频，请在视频页面使用此功能。');
      return;
    }

    if (!hasApiKey) {
      setShowSettings(true);
      return;
    }

    setIsProcessing(true);
    setCurrentStep(1);
    
    // 初始化处理步骤
    const steps: ProcessingStep[] = [
      { id: 1, name: '提取音频', status: 'processing', progress: 0 },
      { id: 2, name: '语音转文字', status: 'pending', progress: 0 },
      { id: 3, name: '内容翻译', status: 'pending', progress: 0 },
      { id: 4, name: '结构化处理', status: 'pending', progress: 0 },
      { id: 5, name: '内容增强', status: 'pending', progress: 0 },
      { id: 6, name: '时间戳映射', status: 'pending', progress: 0 }
    ];
    setProcessingSteps(steps);

    // 发送处理请求到background script
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({
        type: 'PROCESS_VIDEO',
        data: {
          videoUrl: currentVideo.url,
          targetLanguage: selectedLanguage,
          videoInfo: currentVideo
        }
      });
    }
  };

  const openSettings = () => {
    setShowSettings(true);
  };

  if (showSettings) {
    return <SettingsPage onBack={() => setShowSettings(false)} onSave={checkApiConfiguration} />;
  }

  return (
    <div className="w-96 h-auto bg-extension-bg text-extension-text font-sans">
      {/* 头部 */}
      <div className="bg-extension-gradient p-4 border-b border-extension-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-extension-accent rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-extension-bg" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Video to Doc</h1>
              <p className="text-xs text-extension-text-secondary">AI视频文档转换</p>
            </div>
          </div>
          <button
            onClick={openSettings}
            className="p-2 hover:bg-extension-card rounded-lg transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="p-4">
        {/* 视频信息 */}
        {currentVideo ? (
          <div className="bg-extension-card p-3 rounded-lg mb-4 border border-extension-border">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-extension-accent rounded-lg flex items-center justify-center flex-shrink-0">
                <Play className="w-5 h-5 text-extension-bg" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium line-clamp-2 mb-1">{currentVideo.title}</h3>
                <p className="text-xs text-extension-text-secondary">{currentVideo.platform}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-extension-card p-3 rounded-lg mb-4 border border-extension-border text-center">
            <p className="text-sm text-extension-text-secondary">未检测到视频</p>
            <p className="text-xs text-extension-text-secondary mt-1">请在视频页面使用此插件</p>
          </div>
        )}

        {/* 语言选择 */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2 flex items-center">
            <Globe className="w-4 h-4 mr-1" />
            目标语言
          </label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="w-full p-2 bg-extension-card border border-extension-border rounded-lg text-sm focus:outline-none focus:border-extension-accent"
            disabled={isProcessing}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name} ({lang.nativeName})
              </option>
            ))}
          </select>
        </div>

        {/* 处理按钮 */}
        <button
          onClick={startProcessing}
          disabled={isProcessing || !currentVideo}
          className="w-full bg-extension-accent hover:bg-extension-accent-hover disabled:bg-gray-600 disabled:cursor-not-allowed text-extension-bg font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-extension-bg border-t-transparent"></div>
              <span>处理中...</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>开始处理</span>
            </>
          )}
        </button>

        {/* 处理步骤 */}
        {isProcessing && (
          <div className="mt-4 space-y-2">
            <h4 className="text-sm font-medium flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              处理进度
            </h4>
            {processingSteps.map((step, index) => (
              <div key={step.id} className="flex items-center space-x-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  step.status === 'completed' ? 'bg-extension-accent text-extension-bg' :
                  step.status === 'processing' ? 'bg-extension-accent text-extension-bg animate-pulse' :
                  'bg-extension-border text-extension-text-secondary'
                }`}>
                  {step.status === 'completed' ? '✓' : index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className={`text-sm ${
                      step.status === 'processing' ? 'text-extension-accent' : 
                      step.status === 'completed' ? 'text-extension-text' : 
                      'text-extension-text-secondary'
                    }`}>
                      {step.name}
                    </span>
                    {step.status === 'processing' && (
                      <span className="text-xs text-extension-accent">{Math.round(step.progress)}%</span>
                    )}
                  </div>
                  {step.status === 'processing' && (
                    <div className="mt-1 w-full bg-extension-border rounded-full h-1">
                      <div 
                        className="bg-extension-accent h-1 rounded-full transition-all duration-300"
                        style={{ width: `${step.progress}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* API配置提示 */}
        {!hasApiKey && !isProcessing && (
          <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-sm text-yellow-400">
              需要配置AI模型API密钥才能使用此功能
            </p>
            <button
              onClick={openSettings}
              className="mt-2 text-xs text-extension-accent hover:underline"
            >
              点击配置 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsPage({ onBack, onSave }: { onBack: () => void; onSave: () => void }) {
  const [provider, setProvider] = useState('openai');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gpt-4');
  const [endpoint, setEndpoint] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const { aiConfig } = await chrome.storage.local.get(['aiConfig']);
        if (aiConfig) {
          setProvider(aiConfig.provider || 'openai');
          setApiKey(aiConfig.apiKey || '');
          setModel(aiConfig.model || 'gpt-4');
          setEndpoint(aiConfig.endpoint || '');
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      const config = {
        provider,
        apiKey,
        model,
        endpoint: endpoint || undefined
      };

      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({ aiConfig: config });
        onSave();
        onBack();
        alert('设置已保存！');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('保存设置失败，请重试。');
    }
  };

  return (
    <div className="w-96 h-auto bg-extension-bg text-extension-text">
      {/* 头部 */}
      <div className="bg-extension-gradient p-4 border-b border-extension-border">
        <div className="flex items-center space-x-2">
          <button onClick={onBack} className="p-1 hover:bg-extension-card rounded">
            ←
          </button>
          <h1 className="text-lg font-bold">AI模型配置</h1>
        </div>
      </div>

      {/* 设置表单 */}
      <div className="p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">AI服务提供商</label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className="w-full p-2 bg-extension-card border border-extension-border rounded-lg text-sm focus:outline-none focus:border-extension-accent"
          >
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic (Claude)</option>
            <option value="google">Google (Gemini)</option>
            <option value="custom">自定义</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">API密钥</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="输入你的API密钥"
            className="w-full p-2 bg-extension-card border border-extension-border rounded-lg text-sm focus:outline-none focus:border-extension-accent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">模型名称</label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="例如: gpt-4, claude-3-sonnet"
            className="w-full p-2 bg-extension-card border border-extension-border rounded-lg text-sm focus:outline-none focus:border-extension-accent"
          />
        </div>

        {provider === 'custom' && (
          <div>
            <label className="block text-sm font-medium mb-2">自定义端点</label>
            <input
              type="url"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder="https://api.example.com/v1"
              className="w-full p-2 bg-extension-card border border-extension-border rounded-lg text-sm focus:outline-none focus:border-extension-accent"
            />
          </div>
        )}

        <div className="pt-4">
          <button
            onClick={saveSettings}
            disabled={!apiKey.trim()}
            className="w-full bg-extension-accent hover:bg-extension-accent-hover disabled:bg-gray-600 disabled:cursor-not-allowed text-extension-bg font-medium py-2 px-4 rounded-lg transition-colors"
          >
            保存配置
          </button>
        </div>

        <div className="text-xs text-extension-text-secondary space-y-1">
          <p>• API密钥仅存储在本地浏览器中</p>
          <p>• 支持OpenAI、Anthropic、Google等主流AI服务</p>
          <p>• 自定义端点适用于私有部署的AI服务</p>
        </div>
      </div>
    </div>
  );
}