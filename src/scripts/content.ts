import type { VideoInfo, ExtensionMessage } from '../types';

// Chrome Extension APIs类型声明
declare const chrome: any;

console.log('Video to Doc content script loaded');

// 检测视频元素的函数
function detectVideos(): VideoInfo[] {
  const videos: VideoInfo[] = [];
  
  // 检测HTML5视频元素
  const videoElements = document.querySelectorAll('video');
  videoElements.forEach((video: HTMLVideoElement) => {
    if (video.src || video.currentSrc) {
      videos.push({
        url: video.src || video.currentSrc,
        title: document.title,
        duration: video.duration,
        platform: 'other'
      });
    }
  });

  // 检测特定平台的视频
  const currentUrl = window.location.href;
  const platform = detectPlatform(currentUrl);
  
  if (platform !== 'other') {
    const videoInfo = extractVideoInfo(platform, currentUrl);
    if (videoInfo) {
      videos.push(videoInfo);
    }
  }

  return videos;
}

// 检测视频平台
function detectPlatform(url: string): VideoInfo['platform'] {
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'youtube';
  }
  if (url.includes('bilibili.com')) {
    return 'bilibili';
  }
  if (url.includes('vimeo.com')) {
    return 'vimeo';
  }
  return 'other';
}

// 提取视频信息
function extractVideoInfo(platform: VideoInfo['platform'], url: string): VideoInfo | null {
  let title = document.title;
  let videoUrl = url;

  switch (platform) {
    case 'youtube':
      // YouTube特殊处理
      const ytTitleElement = document.querySelector('h1.ytd-video-primary-info-renderer, h1.ytd-watch-metadata');
      if (ytTitleElement) {
        title = ytTitleElement.textContent?.trim() || title;
      }
      break;

    case 'bilibili':
      // Bilibili特殊处理
      const biliTitleElement = document.querySelector('.video-title, h1[title]');
      if (biliTitleElement) {
        title = biliTitleElement.textContent?.trim() || title;
      }
      break;

    case 'vimeo':
      // Vimeo特殊处理
      const vimeoTitleElement = document.querySelector('.clip-title, h1');
      if (vimeoTitleElement) {
        title = vimeoTitleElement.textContent?.trim() || title;
      }
      break;
  }

  return {
    url: videoUrl,
    title: title,
    platform: platform
  };
}

// 发送视频检测消息到background script
function notifyVideoDetected(videos: VideoInfo[]) {
  if (videos.length > 0) {
    const message: ExtensionMessage = {
      type: 'VIDEO_DETECTED',
      data: videos[0] // 发送第一个检测到的视频
    };
    
    chrome.runtime.sendMessage(message);
  }
}

// 监听页面变化
function observePageChanges() {
  const observer = new MutationObserver((mutations) => {
    let shouldCheck = false;
    
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            if (element.tagName === 'VIDEO' || element.querySelector('video')) {
              shouldCheck = true;
            }
          }
        });
      }
    });

    if (shouldCheck) {
      setTimeout(() => {
        const videos = detectVideos();
        notifyVideoDetected(videos);
      }, 1000);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender: any, sendResponse: any) => {
  console.log('Content script received message:', message);
  
  switch (message.type) {
    case 'GET_VIDEO_INFO':
      const videos = detectVideos();
      sendResponse({ videos });
      break;
  }
  
  return true;
});

// 注入脚本来访问页面的JavaScript上下文
function injectScript() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injected.js');
  script.onload = function() {
    script.remove();
  };
  (document.head || document.documentElement).appendChild(script);
}

// 监听来自注入脚本的消息
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  
  if (event.data.type === 'VIDEO_TIME_UPDATE') {
    // 处理视频时间更新
    console.log('Video time update:', event.data.currentTime);
  }
});

// 页面加载完成后执行
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      const videos = detectVideos();
      notifyVideoDetected(videos);
      observePageChanges();
      injectScript();
    }, 2000);
  });
} else {
  setTimeout(() => {
    const videos = detectVideos();
    notifyVideoDetected(videos);
    observePageChanges();
    injectScript();
  }, 2000);
}