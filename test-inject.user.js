// ==UserScript==
// @name         注入探针（临时测试用）
// @namespace    https://github.com/Zzzz041229/boss-recommend-greet
// @version      1.0.0
// @description  仅用于验证 ScriptCat / Tampermonkey 能否在 BOSS 推荐页注入并操作 DOM
// @author       WorkBuddy
// @match        https://www.zhipin.com/web/chat*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  var MARK = '★注入成功';

  function paint() {
    try {
      // 探针一：改标题，能看出脚本是否真的执行了
      if (document.title.indexOf(MARK) < 0) document.title = MARK + ' - ' + document.title;

      // 探针二：往页面插一个红块，能看出 DOM 操作是否被允许
      if (document.getElementById('wb-inject-probe')) return;
      var box = document.createElement('div');
      box.id = 'wb-inject-probe';
      box.textContent = '★ 脚本管理器可以运行（探针 v1.0.0）' + ' | ' + location.pathname;
      box.style.cssText = 'position:fixed;left:12px;top:12px;z-index:2147483647;' +
        'background:#e60012;color:#fff;padding:10px 14px;border-radius:6px;' +
        'font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;' +
        'box-shadow:0 4px 12px rgba(0,0,0,.3);';
      (document.body || document.documentElement).appendChild(box);
      console.info('[探针] 注入成功：' + location.href);
    } catch (e) {
      console.error('[探针] 注入后操作失败', e);
    }
  }

  if (document.body) paint();
  else document.addEventListener('DOMContentLoaded', paint, { once: true });
  // SPA 会重写标题，补一次
  setTimeout(paint, 1500);
})();
