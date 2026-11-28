import { injectCSS } from './styles.js';
import { initPanel } from './ui/panel.js';
import { VERSION } from './config.js';

function boot() {
  // 两个脚本管理器同时启用时会注入两次，避免出现重叠面板。
  var existed = document.getElementById('wb-boss-greet-panel');
  if (existed) {
    console.warn('[BOSS打招呼] v' + VERSION + ' 检测到已有面板，疑似重复注入（请只保留一个脚本管理器）');
    return;
  }
  injectCSS();
  initPanel();
  console.info('[BOSS打招呼] v' + VERSION + ' 已注入：' + location.href);
}

// document-idle 时 body 通常已存在；兼容个别注入更晚的环境。
if (document.body) boot();
else window.addEventListener('load', boot, { once: true });
