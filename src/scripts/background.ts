import type { ExtensionMessage } from '../types';

// Chrome Extension APIs类型声明
declare const chrome: any;

// 监听插件安装事件
chrome.runtime.onInstalled.addListener(() => {
  console.log('Video to Doc extension installed');
});

// 监听来自content script的消息
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender: any, sendResponse: (response?: any) => void) => {
  console.log('Background received message:', message);

  switch (message.type) {
    case 'VIDEO_DETECTED':
      handleVideoDetected(message.data, sender.tab?.id);
      break;
    
    case 'PROCESS_VIDEO':
      handleProcessVideo(message.data);
      break;
    
    default:
      console.log('Unknown message type:', message.type);
  }

  return true; // 保持消息通道开放
});

// 处理视频检测
async function handleVideoDetected(videoInfo: any, tabId?: number) {
  try {
    // 存储视频信息
    await chrome.storage.local.set({
      currentVideo: videoInfo,
      lastDetected: Date.now()
    });

    // 通知popup更新
    if (tabId) {
      chrome.action.setBadgeText({
        text: '●',
        tabId: tabId
      });
      chrome.action.setBadgeBackgroundColor({
        color: '#22c55e',
        tabId: tabId
      });
    }
  } catch (error) {
    console.error('Error handling video detection:', error);
  }
}

// 处理视频处理请求
async function handleProcessVideo(data: any) {
  try {
    // 获取存储的配置
    const { aiConfig } = await chrome.storage.local.get(['aiConfig']);
    
    if (!aiConfig || !aiConfig.apiKey) {
      throw new Error('AI configuration not found. Please configure your API key.');
    }

    // 发送到处理服务
    await processVideoWithAI(data, aiConfig);
    
  } catch (error) {
    console.error('Error processing video:', error);
    // 通知popup处理错误
    chrome.runtime.sendMessage({
      type: 'ERROR',
      data: { message: (error as Error).message }
    });
  }
}

// 使用AI处理视频
async function processVideoWithAI(videoData: any, config: any) {
  // 这里会调用你的AI服务API
  console.log('Processing video with AI:', videoData, config);
  
  // 模拟处理步骤
  const steps = [
    'Extracting audio from video',
    'Transcribing audio to text',
    'Translating content',
    'Structuring document',
    'Enhancing content',
    'Generating timestamps'
  ];

  for (let i = 0; i < steps.length; i++) {
    // 发送进度更新
    chrome.runtime.sendMessage({
      type: 'UPDATE_PROGRESS',
      data: {
        step: i + 1,
        total: steps.length,
        message: steps[i],
        progress: ((i + 1) / steps.length) * 100
      }
    });

    // 模拟处理时间
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // 完成处理
  chrome.runtime.sendMessage({
    type: 'PROCESSING_COMPLETE',
    data: {
      success: true,
      documentId: 'doc_' + Date.now()
    }
  });
}

// 监听标签页更新
chrome.tabs.onUpdated.addListener((tabId: number, changeInfo: any, tab: any) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // 清除徽章如果不在视频页面
    if (!isVideoUrl(tab.url)) {
      chrome.action.setBadgeText({
        text: '',
        tabId: tabId
      });
    }
  }
});

// 检查是否为视频URL
function isVideoUrl(url: string): boolean {
  const videoSites = [
    'youtube.com',
    'youtu.be',
    'bilibili.com',
    'vimeo.com',
    'dailymotion.com',
    'twitch.tv'
  ];
  
  return videoSites.some(site => url.includes(site));
}