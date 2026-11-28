import { injectCSS } from './styles.js';
import { initPanel } from './ui/panel.js';
import { VERSION } from './config.js';

// 面板都画不出来时，用一个极简浮标把原因显示在页面上，
// 避免「脚本在跑但什么都看不到」这种瞎猜局面。
function showFatal(msg) {
  try {
    var old = document.getElementById('wb-boss-greet-error');
    if (old) old.parentNode.removeChild(old);
    var box = document.createElement('div');
    box.id = 'wb-boss-greet-error';
    box.style.cssText = 'position:fixed;top:12px;left:12px;z-index:2147483647;max-width:420px;' +
      'padding:8px 12px;background:#fff2f0;border:1px solid #ff4d4f;border-radius:6px;' +
      'color:#a8071a;font:12px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;white-space:pre-wrap;';
    box.textContent = '[BOSS打招呼] v' + VERSION + ' 启动失败：' + msg;
    (document.body || document.documentElement).appendChild(box);
  } catch (e) {}
}

function boot() {
  if (document.getElementById('wb-boss-greet-panel')) {
    console.warn('[BOSS打招呼] v' + VERSION + ' 已存在面板，疑似重复注入（请只保留一个脚本管理器）');
    return;
  }
  try {
    injectCSS();
    initPanel();
    console.info('[BOSS打招呼] v' + VERSION + ' 已注入：' + location.href);
  } catch (e) {
    console.error('[BOSS打招呼] 启动失败', e);
    showFatal((e && e.message) || String(e));
  }
}

// body 可能比脚本注入更晚出现，轮询等待而不是依赖单次事件。
var tries = 0;
(function attempt() {
  if (document.getElementById('wb-boss-greet-panel')) return;
  if (document.body) { boot(); return; }
  if (++tries > 40) {
    console.error('[BOSS打招呼] 等待 document.body 超时');
    return;
  }
  setTimeout(attempt, 250);
})();
