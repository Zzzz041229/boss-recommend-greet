import { injectCSS } from './styles.js';
import { initPanel } from './ui/panel.js';

function boot() {
  injectCSS();
  initPanel();
}

// document-idle 时 body 通常已存在；兼容个别注入更晚的环境。
if (document.body) boot();
else window.addEventListener('load', boot, { once: true });
