import { state, log, clampInt, updateUI } from '../state.js';
import { loadCfg, saveCfg } from '../storage.js';
import { scan } from '../scanner.js';
import { findCards, findGreetButton, parseCard } from '../boss/page.js';
import { getJobTrigger, findJobOptions, openJobDropdown } from '../boss/jobs.js';
import { VERSION } from '../config.js';

// 部分站点启用 Trusted Types / 严格 CSP 后，直接给 innerHTML 赋值会抛错。
// 这里退化为 DOMParser 解析后逐节点导入，避开 innerHTML sink。
function setHTML(el, html) {
  try { el.innerHTML = html; return true; } catch (e) {}
  try {
    var doc = new DOMParser().parseFromString('<div id="__wb_root">' + html + '</div>', 'text/html');
    var root = doc.getElementById('__wb_root');
    if (!root) return false;
    while (root.firstChild) el.appendChild(document.importNode(root.firstChild, true));
    return true;
  } catch (e) {
    console.error('[BOSS打招呼] 面板 DOM 构建失败', e);
    return false;
  }
}

function readInputs() {
  var cfg = state.cfg;
  cfg.totalCap = clampInt(document.getElementById('wb-totalcap').value, 1, 150, 150);
  cfg.jobLimit = clampInt(document.getElementById('wb-joblimit').value, 0, 50, 0);
  cfg.perJobTarget = clampInt(document.getElementById('wb-perjob').value, 1, 150, 30);
  cfg.batchSize = clampInt(document.getElementById('wb-batch').value, 5, 200, 60);
  cfg.autoScroll = !!document.getElementById('wb-scroll').checked;
  cfg.previewOnly = !!document.getElementById('wb-previewonly').checked;
  cfg.singleJob = !!document.getElementById('wb-singlejob').checked;
  cfg.minAge = clampInt(document.getElementById('wb-minage').value, 0, 100, 0);
  cfg.maxAge = clampInt(document.getElementById('wb-maxage').value, 0, 100, 100);
  cfg.gender = document.getElementById('wb-gender').value;
  cfg.includeKeyword = document.getElementById('wb-include').value.trim();
  cfg.excludeKeyword = document.getElementById('wb-exclude').value.trim();
  cfg.minDelay = clampInt(document.getElementById('wb-min').value, 300, 60000, 1200);
  cfg.maxDelay = clampInt(document.getElementById('wb-maxdelay').value, 300, 120000, 2500);
  cfg.cardSelector = document.getElementById('wb-cardsel').value.trim();
  cfg.btnSelector = document.getElementById('wb-btnsel').value.trim();
  cfg.jobTriggerSelector = document.getElementById('wb-jobtriggersel').value.trim();
  cfg.jobOptionSelector = document.getElementById('wb-joboptionsel').value.trim();
  saveCfg(cfg);
  updateUI();
}

function syncInputs() {
  var cfg = state.cfg;
  document.getElementById('wb-totalcap').value = cfg.totalCap;
  document.getElementById('wb-joblimit').value = cfg.jobLimit;
  document.getElementById('wb-perjob').value = cfg.perJobTarget;
  document.getElementById('wb-batch').value = cfg.batchSize;
  document.getElementById('wb-scroll').checked = !!cfg.autoScroll;
  document.getElementById('wb-previewonly').checked = !!cfg.previewOnly;
  document.getElementById('wb-singlejob').checked = !!cfg.singleJob;
  document.getElementById('wb-minage').value = cfg.minAge;
  document.getElementById('wb-maxage').value = cfg.maxAge;
  document.getElementById('wb-gender').value = cfg.gender;
  document.getElementById('wb-include').value = cfg.includeKeyword || '';
  document.getElementById('wb-exclude').value = cfg.excludeKeyword || '';
  document.getElementById('wb-min').value = cfg.minDelay;
  document.getElementById('wb-maxdelay').value = cfg.maxDelay;
  document.getElementById('wb-cardsel').value = cfg.cardSelector || '';
  document.getElementById('wb-btnsel').value = cfg.btnSelector || '';
  document.getElementById('wb-jobtriggersel').value = cfg.jobTriggerSelector || '';
  document.getElementById('wb-joboptionsel').value = cfg.jobOptionSelector || '';
  updateUI();
}

async function detect() {
  readInputs();
  log('—— 开始检测 ——');
  var trigger = getJobTrigger();
  log('职位下拉入口：' + (trigger
    ? '已找到（' + ((trigger.innerText || trigger.textContent || trigger.value || '') + '').replace(/\s+/g, ' ').trim().slice(0, 40) + '）'
    : '未找到'));

  var diag = [];
  var jobs = findJobOptions(diag);
  if (diag.length) log('选择器诊断：' + diag.join(' | '));
  log('识别到职位选项：' + jobs.length + ' 个');
  jobs.slice(0, 10).forEach(function (job, i) { log('  #' + (i + 1) + ' ' + job.text.slice(0, 50)); });

  if (!jobs.length) {
    log('下拉可能没打开，正在自动尝试打开...');
    var ok = await openJobDropdown();
    log('自动打开下拉：' + (ok ? '成功' : '失败'));
    var diag2 = [];
    jobs = findJobOptions(diag2);
    if (diag2.length) log('再次诊断：' + diag2.join(' | '));
    log('再次识别到职位选项：' + jobs.length + ' 个');
    jobs.slice(0, 10).forEach(function (job, i) { log('  #' + (i + 1) + ' ' + job.text.slice(0, 50)); });
  }

  var cards = findCards(state.cfg.cardSelector);
  log('当前识别到牛人卡片：' + cards.length + ' 个');
  cards.slice(0, 3).forEach(function (c, i) {
    var info = parseCard(c);
    var btn = findGreetButton(c, state.cfg.btnSelector);
    log('  #' + (i + 1) + ' ' + (info.name || '?') + ' | ' + (info.age ? info.age + '岁' : '年龄未知') + ' | ' + info.gender + ' | 按钮=' + (btn ? (btn.innerText || btn.textContent || '').trim() : '未找到'));
  });
}

function stopAll() {
  if (!state.running) return;
  state.running = false;
  log('已手动停止');
  updateUI();
}

export function buildPanel() {
  var panel = document.createElement('div');
  panel.id = 'wb-boss-greet-panel';
  // 页面 CSP 拦掉 <style> 时的兜底：关键定位与配色走内联样式，保证面板至少可见可用。
  var base = {
    position: 'fixed', top: '16px', right: '16px', width: '340px', zIndex: '2147483647',
    background: '#fff', color: '#222', border: '1px solid #d9d9d9', borderRadius: '8px',
    boxShadow: '0 4px 16px rgba(0,0,0,.14)', textAlign: 'left',
    font: '12px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif'
  };
  Object.keys(base).forEach(function (k) { try { panel.style[k] = base[k]; } catch (e) {} });
  setHTML(panel, '' +
    '<div class="wb-hd"><span>推荐牛人 · 天津多岗位打招呼 <i class="wb-ver">v' + VERSION + '</i></span><span id="wb-fold">－</span></div>' +
    '<div class="wb-bd" id="wb-body">' +
      '<div class="wb-row"><span>状态：</span><b id="wb-status">空闲</b><span class="wb-spacer"></span><span id="wb-count">已看 0 · 匹配 0 · 招呼 0/150</span></div>' +
      '<div class="wb-btns">' +
        '<button id="wb-scan" type="button">开始扫描并打招呼</button>' +
        '<button id="wb-stop" type="button" disabled>停止</button>' +
        '<button id="wb-clear" type="button">清空日志</button>' +
      '</div>' +
      '<details open><summary>岗位设置</summary>' +
        '<label class="wb-field"><span>总封顶（最多 150）</span><input type="number" id="wb-totalcap" min="1" max="150" value="150"></label>' +
        '<label class="wb-field"><span>处理几个天津岗位（0=全部）</span><input type="number" id="wb-joblimit" min="0" max="50" value="0"></label>' +
        '<label class="wb-field"><span>每个岗位打多少个（最后一个补满总封顶）</span><input type="number" id="wb-perjob" min="1" max="150" value="30"></label>' +
        '<label class="wb-field"><span>每批查看多少个牛人</span><input type="number" id="wb-batch" min="5" max="200" value="60"></label>' +
      '</details>' +
      '<details open><summary>匹配条件</summary>' +
        '<div class="wb-grid">' +
          '<label class="wb-field"><span>最小年龄</span><input type="number" id="wb-minage" min="0" max="100" value="0"></label>' +
          '<label class="wb-field"><span>最大年龄</span><input type="number" id="wb-maxage" min="0" max="100" value="100"></label>' +
        '</div>' +
        '<label class="wb-field"><span>性别</span><select id="wb-gender"><option>不限</option><option>男</option><option>女</option></select></label>' +
        '<label class="wb-field"><span>包含关键词（可留空）</span><input type="text" id="wb-include" placeholder="例如 天津"></label>' +
        '<label class="wb-field"><span>排除关键词（可留空）</span><input type="text" id="wb-exclude" placeholder="可留空"></label>' +
      '</details>' +
      '<details><summary>打招呼设置</summary>' +
        '<label class="wb-field"><span>最小间隔（毫秒）</span><input type="number" id="wb-min" min="300" step="100" value="1200"></label>' +
        '<label class="wb-field"><span>最大间隔（毫秒）</span><input type="number" id="wb-maxdelay" min="300" step="100" value="2500"></label>' +
        '<label class="wb-field"><span><input type="checkbox" id="wb-scroll" checked> 自动下滑看完全部</span></label>' +
        '<label class="wb-field"><span><input type="checkbox" id="wb-previewonly"> 只预览不点击（先看会命中谁）</span></label>' +
        '<label class="wb-field"><span><input type="checkbox" id="wb-singlejob"> 只跑当前岗位（不自动切换，下拉识别不到时用）</span></label>' +
      '</details>' +
      '<details><summary>高级设置（识别不准时填）</summary>' +
        '<label class="wb-field"><span>职位下拉入口 CSS 选择器</span><input type="text" id="wb-jobtriggersel" placeholder="例如 .job-select"></label>' +
        '<label class="wb-field"><span>职位选项 CSS 选择器</span><input type="text" id="wb-joboptionsel" placeholder="例如 .dropdown-menu li"></label>' +
        '<label class="wb-field"><span>牛人卡片 CSS 选择器</span><input type="text" id="wb-cardsel" placeholder="例如 .card-item"></label>' +
        '<label class="wb-field"><span>打招呼按钮 CSS 选择器</span><input type="text" id="wb-btnsel" placeholder="例如 .btn-greeting"></label>' +
        '<button id="wb-detect" type="button">检测岗位和按钮</button>' +
      '</details>' +
      '<div class="wb-log" id="wb-log"></div>' +
      '<div class="wb-tip">只处理标题含“天津”的岗位；跳过“继续沟通”；每批查看指定数量，命中就打招呼，不保存/导出信息。</div>' +
    '</div>');
  document.body.appendChild(panel);
  if (!panel.firstChild) console.error('[BOSS打招呼] 面板构建结果为空，可能被页面 CSP 拦截');
  return panel;
}

export function initPanel() {
  state.cfg = loadCfg();
  buildPanel();
  state.logBox = document.getElementById('wb-log');
  syncInputs();

  document.getElementById('wb-fold').addEventListener('click', function () {
    var body = document.getElementById('wb-body');
    var folded = body.classList.toggle('folded');
    document.getElementById('wb-fold').textContent = folded ? '＋' : '－';
  });
  document.getElementById('wb-scan').addEventListener('click', scan);
  document.getElementById('wb-stop').addEventListener('click', stopAll);
  document.getElementById('wb-clear').addEventListener('click', function () { state.logBox.innerHTML = ''; });
  document.getElementById('wb-detect').addEventListener('click', detect);

  ['wb-totalcap', 'wb-joblimit', 'wb-perjob', 'wb-batch', 'wb-scroll', 'wb-previewonly', 'wb-singlejob',
   'wb-minage', 'wb-maxage', 'wb-gender', 'wb-include', 'wb-exclude', 'wb-min', 'wb-maxdelay',
   'wb-cardsel', 'wb-btnsel', 'wb-jobtriggersel', 'wb-joboptionsel'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', readInputs);
  });

  log('脚本已就绪：设置天津岗位数、每岗目标后点“开始扫描并打招呼”');
}
