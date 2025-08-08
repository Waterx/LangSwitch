// 当设置页面加载完成时执行
document.addEventListener('DOMContentLoaded', function() {
  // 加载保存的设置
  loadSettings();
  
  // 为保存按钮添加点击事件
  document.getElementById('saveButton').addEventListener('click', saveSettings);
  
  // 为重置按钮添加点击事件
  document.getElementById('resetButton').addEventListener('click', resetSettings);
});

// 加载保存的设置
function loadSettings() {
  chrome.storage.local.get(['preferredLr', 'preferredGl', 'autoApply', 'fixedParams'], function(result) {
    
    // 设置默认搜索结果语言选择
    const lrSelect = document.getElementById('defaultLr');
    if (result.preferredLr) {
      lrSelect.value = result.preferredLr;
    }
    
    // 设置默认搜索地区选择
    const glSelect = document.getElementById('defaultGl');
    if (result.preferredGl) {
      glSelect.value = result.preferredGl;
    }
    
    // 设置自动应用开关状态
    const autoApplyCheckbox = document.getElementById('autoApply');
    autoApplyCheckbox.checked = result.autoApply === true;
  });
}

// 保存设置
function saveSettings() {
  const lrSelect = document.getElementById('defaultLr');
  const glSelect = document.getElementById('defaultGl');
  const autoApplyCheckbox = document.getElementById('autoApply');
  
  // 保存设置到存储
  chrome.storage.local.set({
    preferredLr: lrSelect.value,
    preferredGl: glSelect.value,
    autoApply: autoApplyCheckbox.checked
  }, function() {
    // 显示保存成功消息
    const status = document.getElementById('status');
    status.textContent = '设置已保存';
    status.className = 'status success';
    status.style.display = 'block';
    
    // 3秒后隐藏消息
    setTimeout(function() {
      status.style.display = 'none';
    }, 3000);
  });
}

// 重置设置
function resetSettings() {
  // 重置设置到默认值
  chrome.storage.local.set({
    preferredLr: 'auto',
    preferredGl: 'auto',
    autoApply: false,
    fixedParams: false
  }, function() {
    // 重新加载设置到界面
    loadSettings();
    
    // 显示重置成功消息
    const status = document.getElementById('status');
    status.textContent = '设置已重置';
    status.className = 'status success';
    status.style.display = 'block';
    
    // 3秒后隐藏消息
    setTimeout(function() {
      status.style.display = 'none';
    }, 3000);
  });
}