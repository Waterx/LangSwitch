// 当弹出窗口加载完成时执行
document.addEventListener('DOMContentLoaded', function() {
  // 获取当前标签页信息
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const currentTab = tabs[0];
    const url = new URL(currentTab.url);
    
    // 检查是否是谷歌搜索页面
    if (url.hostname.includes('google.') && url.pathname.includes('/search')) {
      // 获取当前URL中的语言参数
      const currentLr = url.searchParams.get('lr') || 'auto';
      const currentGl = url.searchParams.get('gl') || 'auto';
      
      // 加载固定参数设置
      chrome.storage.local.get(['fixedParams'], function(result) {
        const fixedParamsCheckbox = document.getElementById('fixedParams');
        fixedParamsCheckbox.checked = result.fixedParams === true;
      });
      
      // 设置当前搜索结果语言选项为选中状态
      // 注意：lr参数格式为 lang_en, lang_zh-CN 等，需要处理
      let lrValue = currentLr;
      
      // 将URL中的lr参数值映射到对应的HTML元素ID
      if (currentLr === 'auto' || !currentLr) {
        // 如果是auto或未设置，使用auto
        document.getElementById('lr-auto').checked = true;
      } else {
        // 从完整的lr参数值（如lang_en）中提取语言代码部分
        const langCode = currentLr.replace('lang_', '');
        const lrRadioElement = document.getElementById(`lr-${langCode}`);
        
        if (lrRadioElement) {
          lrRadioElement.checked = true;
        } else {
          // 如果找不到对应的语言选项，则默认选中自动
          document.getElementById('lr-auto').checked = true;
        }
      }
      
      // 设置当前搜索地区选项为选中状态
      const glRadioElement = document.getElementById(`gl-${currentGl}`);
      if (glRadioElement) {
        glRadioElement.checked = true;
      } else {
        // 如果找不到对应的地区选项，则默认选中自动
        document.getElementById('gl-auto').checked = true;
      }
      
      // 为应用按钮添加点击事件
      document.getElementById('applyButton').addEventListener('click', function() {
        applyLanguageSettings(currentTab);
      });
      
      // 为重置按钮添加点击事件
      document.getElementById('resetButton').addEventListener('click', function() {
        resetSettings(currentTab);
      });
    } else {
      // 如果不是谷歌搜索页面，显示提示信息
      document.body.innerHTML = '<div style="padding: 20px; text-align: center;">请在谷歌搜索页面使用此插件</div>';
    }
  });
});

// 应用语言设置函数
function applyLanguageSettings(tab) {
  const url = new URL(tab.url);
  
  // 获取选中的搜索结果语言
  const selectedLr = document.querySelector('input[name="lr"]:checked').value;
  // 获取选中的搜索地区
  const selectedGl = document.querySelector('input[name="gl"]:checked').value;
  // 获取固定参数设置
  const fixedParams = document.getElementById('fixedParams').checked;
  
  // 处理搜索结果语言参数 (lr)
  if (selectedLr === 'auto') {
    url.searchParams.delete('lr');
  } else {
    url.searchParams.set('lr', selectedLr);
  }
  
  // 处理搜索地区参数 (gl)
  if (selectedGl === 'auto') {
    url.searchParams.delete('gl');
  } else {
    url.searchParams.set('gl', selectedGl);
  }
  
  // 更新标签页URL
  chrome.tabs.update(tab.id, {url: url.toString()});
  
  // 保存用户选择的语言偏好和固定参数设置
  chrome.storage.local.set({
    preferredLr: selectedLr,
    preferredGl: selectedGl,
    fixedParams: fixedParams
  });
  
  // 通知background.js更新徽章
  chrome.runtime.sendMessage({action: 'updateBadge'});
  
  // 关闭弹出窗口
  window.close();
}

// 重置设置函数
function resetSettings(tab) {
  const url = new URL(tab.url);
  
  // 删除URL中的语言参数
  url.searchParams.delete('lr');
  url.searchParams.delete('gl');
  
  // 更新标签页URL
  chrome.tabs.update(tab.id, {url: url.toString()});
  
  // 重置存储中的设置
  chrome.storage.local.set({
    preferredLr: 'auto',
    preferredGl: 'auto',
    fixedParams: false,
    autoApply: false
  });
  
  // 通知background.js更新徽章
  chrome.runtime.sendMessage({action: 'updateBadge'});
  
  // 关闭弹出窗口
  window.close();
}