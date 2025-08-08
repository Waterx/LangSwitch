// 更新徽章函数，显示当前的lr值
function updateBadge(tabId, url) {
  if (!url || !url.includes('google.') || !url.includes('/search')) {
    // 如果不是谷歌搜索页面，清除徽章
    chrome.action.setBadgeText({ text: '' });
    return;
  }
  
  try {
    const urlObj = new URL(url);
    const lrParam = urlObj.searchParams.get('lr');
    
    if (lrParam) {
      // 从lr参数中提取语言代码
      let badgeText = '';
      if (lrParam.startsWith('lang_')) {
        const langCode = lrParam.replace('lang_', '');
        // 特殊处理中文简体和繁体
        if (langCode === 'zh-CN') {
          badgeText = '简';
        } else if (langCode === 'zh-TW') {
          badgeText = '繁';
        } else if (langCode.includes('-')) {
          // 其他带连字符的语言代码，只取第一部分
          badgeText = langCode.split('-')[0];
        } else {
          badgeText = langCode;
        }
      } else {
        badgeText = lrParam;
      }
      
      // 设置徽章文本和颜色
      chrome.action.setBadgeText({ text: badgeText });
      chrome.action.setBadgeBackgroundColor({ color: '#CCCCCC' }); // 灰色背景
      // 尝试设置徽章文字颜色（仅Chrome 110+支持）
      try {
        if (chrome.action.setBadgeTextColor) {
          chrome.action.setBadgeTextColor({ color: '#000000' }); // 黑色文字
        }
      } catch (e) {
        console.log('setBadgeTextColor不受支持，使用默认文字颜色');
      }
    } else {
      // 如果没有lr参数，显示'auto'
      chrome.action.setBadgeText({ text: 'auto' });
      chrome.action.setBadgeBackgroundColor({ color: '#CCCCCC' }); // 灰色背景
      // 尝试设置徽章文字颜色（仅Chrome 110+支持）
      try {
        if (chrome.action.setBadgeTextColor) {
          chrome.action.setBadgeTextColor({ color: '#000000' }); // 黑色文字
        }
      } catch (e) {
        console.log('setBadgeTextColor不受支持，使用默认文字颜色');
      }
    }
  } catch (e) {
    console.error('更新徽章时出错:', e);
    chrome.action.setBadgeText({ text: '' });
  }
}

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
        } else {
          // 即使不需要更新URL，也更新徽章
          updateBadge(tabId, tab.url);
        }
      } else {
        // 即使不自动应用，也更新徽章
        updateBadge(tabId, tab.url);
      }
    });
  } else if (changeInfo.status === 'complete') {
    // 如果不是谷歌搜索页面，清除徽章
    chrome.action.setBadgeText({ text: '' });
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

// 监听标签页激活事件，更新徽章
chrome.tabs.onActivated.addListener(function(activeInfo) {
  chrome.tabs.get(activeInfo.tabId, function(tab) {
    if (tab && tab.url) {
      updateBadge(activeInfo.tabId, tab.url);
    }
  });
});

// 监听消息，用于从popup.js更新徽章
chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
  if (message.action === 'updateBadge') {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs && tabs[0]) {
        updateBadge(tabs[0].id, tabs[0].url);
      }
    });
    sendResponse({success: true});
  }
  return true;
});