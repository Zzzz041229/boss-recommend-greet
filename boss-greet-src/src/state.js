export const state = {
  cfg: null,
  running: false,
  scanned: 0,
  matched: 0,
  greeted: 0,
  seen: new Set(),
  logBox: null
};

export function log(msg) {
  if (!state.logBox) return;
  var t = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  var line = document.createElement('div');
  line.textContent = '[' + t + '] ' + msg;
  state.logBox.appendChild(line);
  state.logBox.scrollTop = state.logBox.scrollHeight;
  while (state.logBox.childElementCount > 180) state.logBox.removeChild(state.logBox.firstChild);
}

export function sleep(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

export function slice(list) {
  return Array.prototype.slice.call(list);
}

export function clampInt(v, min, max, fallback) {
  var n = parseInt(v, 10);
  if (isNaN(n)) n = fallback;
  return Math.min(max, Math.max(min, n));
}

export function randDelay() {
  var cfg = state.cfg || {};
  var min = clampInt(cfg.minDelay, 300, 60000, 1200);
  var max = clampInt(cfg.maxDelay, min, 120000, 2500);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function updateCount() {
  var el = document.getElementById('wb-count');
  if (!el || !state.cfg) return;
  el.textContent = '已看 ' + state.scanned + ' · 匹配 ' + state.matched + ' · 招呼 ' + state.greeted + '/' + Math.min(state.cfg.totalCap, 150);
}

export function updateUI() {
  var statusEl = document.getElementById('wb-status');
  if (!statusEl) return;
  statusEl.textContent = state.running ? (state.cfg && state.cfg.previewOnly ? '预览中' : '扫描中') : '空闲';
  statusEl.style.color = state.running ? '#d4380d' : '#389e0d';
  var scan = document.getElementById('wb-scan');
  if (scan) scan.disabled = state.running;
  var stop = document.getElementById('wb-stop');
  if (stop) stop.disabled = !state.running;
  updateCount();
}
