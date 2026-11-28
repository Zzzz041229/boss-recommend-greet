import { BOSS } from './selectors.js';
import { state, log, sleep, slice } from '../state.js';

function visible(el) {
  if (!el) return false;
  var r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  var st = window.getComputedStyle(el);
  return st.display !== 'none' && st.visibility !== 'hidden';
}

function triggerText(el) {
  if (!el) return '';
  return ((el.innerText || el.textContent || el.value || '') + '').replace(/\s+/g, ' ').trim();
}

export function getJobTrigger() {
  var cfg = state.cfg;
  if (cfg.jobTriggerSelector) {
    try {
      var custom = document.querySelector(cfg.jobTriggerSelector);
      if (custom && visible(custom)) return custom;
    } catch (e) {}
  }
  for (var i = 0; i < BOSS.jobTriggerSelectors.length; i++) {
    var list = [];
    try { list = slice(document.querySelectorAll(BOSS.jobTriggerSelectors[i])); } catch (e) {}
    for (var j = 0; j < list.length; j++) {
      if (visible(list[j])) return list[j];
    }
  }

  // 兜底：顶部区域里同时含“天津”和薪资/单价文本的最深元素。
  var all = slice(document.querySelectorAll('div, span, input, button, a'));
  var top = all.filter(function (el) {
    if (!visible(el)) return false;
    var t = triggerText(el);
    if (t.indexOf(BOSS.tianjinKeyword) < 0) return false;
    if (!/元\/单|\d+-\d+K|K·|薪/.test(t)) return false;
    var r = el.getBoundingClientRect();
    return r.top >= 0 && r.top < 200 && r.width > 120 && r.height > 20 && r.height < 90;
  });
  top.sort(function (a, b) {
    var ra = a.getBoundingClientRect();
    var rb = b.getBoundingClientRect();
    return ra.width * ra.height - rb.width * rb.height;
  });
  return top[0] || null;
}

// 标准选择器命中后的过滤。BOSS 改版换了 class 名时这里会全部落空，走 looseScan 兜底。
function pickOptions(list) {
  var trigger = getJobTrigger();
  var tr = trigger ? trigger.getBoundingClientRect() : null;
  var seen = {};

  var items = list.filter(function (el) {
    if (!visible(el)) return false;
    var t = triggerText(el);
    if (!t || t.length > BOSS.jobTextMaxLen) return false;
    if (t.indexOf(BOSS.tianjinKeyword) < 0) return false;
    var r = el.getBoundingClientRect();
    if (r.height < 16 || r.height > BOSS.jobOptionMaxHeight || r.width < 100) return false;
    if (tr && r.top < tr.top - 10) return false;
    // 过滤卡片上的“天津 送餐员”这类短标签，保留完整岗位标题。
    if (!/元\/单|\d+-\d+K|\d+K|薪/.test(t) && t.length < 10) return false;
    return true;
  });

  items.sort(function (a, b) {
    var ra = a.getBoundingClientRect();
    var rb = b.getBoundingClientRect();
    return ra.width * ra.height - rb.width * rb.height;
  });

  var out = [];
  items.forEach(function (el) {
    var t = triggerText(el);
    if (seen[t]) return;
    seen[t] = true;
    out.push({ text: t, el: el });
  });
  return out;
}

// 几何 + 文本特征兜底：不依赖任何 class 名，只要求「在职位入口下方、可见、行高像选项、文本含天津」。
function looseScan(trigger) {
  var tr = trigger ? trigger.getBoundingClientRect() : null;
  var nodes = document.querySelectorAll('div, li, a, dd, dt, section, p');
  var cand = [];

  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    if (el.closest && el.closest('#wb-boss-greet-panel')) continue;
    var r = el.getBoundingClientRect();
    if (r.width < 150 || r.height < 18 || r.height > 110) continue;
    if (!visible(el)) continue;
    if (tr) {
      if (r.top < tr.top - 10) continue;
      if (r.top > tr.bottom + 900) continue;
    }
    cand.push({ el: el, area: r.width * r.height, top: r.top });
  }

  // 从上到下、同位置优先取最小（最内层）的那个，避免把整块容器当成选项。
  cand.sort(function (a, b) { return a.top - b.top || a.area - b.area; });

  var out = [];
  var seen = {};
  for (var j = 0; j < cand.length && out.length < 60; j++) {
    var t = triggerText(cand[j].el);
    if (!t || t.length > BOSS.jobTextMaxLen) continue;
    if (t.indexOf(BOSS.tianjinKeyword) < 0) continue;
    if (t.length < 10 && !/元\/单|\d+-\d+K|\d+K|薪/.test(t)) continue;
    if (seen[t]) continue;
    seen[t] = true;
    out.push({ text: t, el: cand[j].el });
  }
  return out;
}

export function findJobOptions(diag) {
  var cfg = state.cfg || {};
  var d = diag || null;
  var list = [];

  if (cfg.jobOptionSelector) {
    try { list = slice(document.querySelectorAll(cfg.jobOptionSelector)); } catch (e) {}
    if (d) d.push('自定义选择器命中 ' + list.length);
  } else {
    for (var i = 0; i < BOSS.jobOptionSelectors.length; i++) {
      var got = [];
      try { got = slice(document.querySelectorAll(BOSS.jobOptionSelectors[i])); } catch (e) {}
      if (got.length) {
        list = list.concat(got);
        if (d) d.push(BOSS.jobOptionSelectors[i] + ' 命中 ' + got.length);
      }
    }
    if (!list.length) {
      try { list = slice(document.querySelectorAll(BOSS.jobOptionFallback)); } catch (e) {}
      if (d) d.push('fallback 命中 ' + list.length);
    }
  }

  var out = pickOptions(list);
  if (out.length) {
    if (d) d.push('标准识别 ' + out.length);
    return out;
  }

  var loose = looseScan(getJobTrigger());
  if (d) d.push('几何兜底命中 ' + loose.length);
  return loose;
}

export async function openJobDropdown() {
  if (findJobOptions().length) return true;
  var trigger = getJobTrigger();
  if (!trigger) {
    log('未找到职位下拉入口，请在“高级设置”填写职位下拉选择器');
    return false;
  }
  try {
    trigger.scrollIntoView({ block: 'center', behavior: 'auto' });
    ['mousedown', 'mouseup', 'click'].forEach(function (type) {
      trigger.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window }));
    });
    if (trigger.tagName === 'INPUT') trigger.focus();
  } catch (e) {
    log('打开职位下拉失败：' + e.message);
    return false;
  }
  await sleep(700);
  return findJobOptions().length > 0;
}

export function closeJobDropdown() {
  try {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape', code: 'Escape', bubbles: true }));
  } catch (e) {}
}

export async function listTianjinJobs() {
  var ok = await openJobDropdown();
  if (!ok) return [];
  await sleep(400);
  var jobs = findJobOptions().filter(function (job) {
    return job.text.indexOf(BOSS.tianjinKeyword) >= 0;
  });
  closeJobDropdown();
  await sleep(300);
  return jobs;
}

export async function switchToJob(job) {
  var opened = await openJobDropdown();
  if (!opened) return false;
  await sleep(400);

  var options = findJobOptions();
  var target = options.find(function (o) { return o.text === job.text; }) ||
               options.find(function (o) {
                 return o.text.indexOf(job.text) >= 0 || job.text.indexOf(o.text) >= 0;
               });
  if (!target) {
    log('下拉里找不到岗位：' + job.text);
    closeJobDropdown();
    return false;
  }

  var trigger = getJobTrigger();
  var before = triggerText(trigger);
  try { target.el.click(); } catch (e) { log('点击岗位失败：' + e.message); return false; }

  for (var i = 0; i < 12; i++) {
    await sleep(500);
    var nowTrigger = getJobTrigger();
    var now = triggerText(nowTrigger);
    if (now && now !== before) return true;
    if (now && (now.indexOf(job.text) >= 0 || job.text.indexOf(now) >= 0)) return true;
  }
  log('已点击岗位，但标题未确认变化：' + job.text);
  return true;
}
