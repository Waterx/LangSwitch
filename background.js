// 监听标签页更新事件
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  // 当标签页完成加载且URL包含google搜索
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('google.') && tab.url.includes('/search')) {
    // 获取用户保存的语言偏好
    chrome.storage.local.get(['preferredLr', 'preferredGl', 'autoApply', 'fixedParams'], function(result) {
      // 如果设置了自动应用或固定参数
      if (result.autoApply === true || result.fixedParams === true) {
        const url = new URL(tab.url);
        let needsUpdate = false;
        
        // 处理搜索结果语言参数 (lr)
        if (result.preferredLr && result.preferredLr !== 'auto') {
          const currentLr = url.searchParams.get('lr');
          // 如果当前搜索结果语言与偏好不同，则应用偏好语言
          if (currentLr !== result.preferredLr) {
            url.searchParams.set('lr', result.preferredLr);
            needsUpdate = true;
          }
        } else if (result.preferredLr === 'auto') {
          // 如果偏好设置为auto，则删除lr参数
          if (url.searchParams.has('lr')) {
            url.searchParams.delete('lr');
            needsUpdate = true;
          }
        }
        
        // 处理搜索地区参数 (gl)
        if (result.preferredGl && result.preferredGl !== 'auto') {
          const currentGl = url.searchParams.get('gl');
          // 如果当前搜索地区与偏好不同，则应用偏好地区
          if (currentGl !== result.preferredGl) {
            url.searchParams.set('gl', result.preferredGl);
            needsUpdate = true;
          }
        }
        
        // 如果需要更新，则更新标签页URL
        if (needsUpdate) {
          chrome.tabs.update(tabId, {url: url.toString()});
        }
      }
    });
  }
});

// 安装插件时初始化设置
chrome.runtime.onInstalled.addListener(function() {
  // 设置默认配置
  chrome.storage.local.set({
    preferredLr: 'auto',
    preferredGl: 'auto',
    autoApply: false,
    fixedParams: false
  });
});