// 注入到页面中的脚本，可以访问页面的JavaScript上下文
(function() {
  console.log('Video to Doc injected script loaded');

  // 监听视频播放事件
  function setupVideoListeners() {
    const videos = document.querySelectorAll('video');
    
    videos.forEach((video) => {
      // 监听时间更新
      video.addEventListener('timeupdate', () => {
        window.postMessage({
          type: 'VIDEO_TIME_UPDATE',
          currentTime: video.currentTime,
          duration: video.duration
        }, '*');
      });

      // 监听播放状态变化
      video.addEventListener('play', () => {
        window.postMessage({
          type: 'VIDEO_PLAY',
          currentTime: video.currentTime
        }, '*');
      });

      video.addEventListener('pause', () => {
        window.postMessage({
          type: 'VIDEO_PAUSE',
          currentTime: video.currentTime
        }, '*');
      });
    });
  }

  // 跳转到指定时间
  function seekToTime(time: number) {
    const videos = document.querySelectorAll('video');
    videos.forEach((video) => {
      video.currentTime = time;
    });
  }

  // 监听来自content script的消息
  window.addEventListener('message', (event) => {
    if (event.data.type === 'SEEK_TO_TIME') {
      seekToTime(event.data.time);
    }
  });

  // 页面特定的处理
  const currentUrl = window.location.href;
  
  if (currentUrl.includes('youtube.com')) {
    // YouTube特殊处理
    setupYouTubeHandlers();
  } else if (currentUrl.includes('bilibili.com')) {
    // Bilibili特殊处理
    setupBilibiliHandlers();
  } else {
    // 通用处理
    setupVideoListeners();
  }

  function setupYouTubeHandlers() {
    // YouTube Player API处理
    const checkForPlayer = setInterval(() => {
      // @ts-ignore
      if (window.YT && window.YT.Player) {
        clearInterval(checkForPlayer);
        
        // 尝试获取YouTube播放器实例
        const playerElement = document.querySelector('#movie_player, .html5-video-player');
        if (playerElement) {
          setupVideoListeners();
        }
      }
    }, 1000);
  }

  function setupBilibiliHandlers() {
    // Bilibili播放器处理
    const checkForPlayer = setInterval(() => {
      const video = document.querySelector('video');
      if (video) {
        clearInterval(checkForPlayer);
        setupVideoListeners();
      }
    }, 1000);
  }

  // 观察DOM变化，处理动态加载的视频
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            if (element.tagName === 'VIDEO') {
              setupVideoListeners();
            } else if (element.querySelector && element.querySelector('video')) {
              setupVideoListeners();
            }
          }
        });
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

})();