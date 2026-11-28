export const CSS = [
  '#wb-boss-greet-panel{position:fixed;top:16px;right:16px;width:340px;z-index:2147483647;background:#fff;color:#222;border:1px solid #d9d9d9;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.14);font:12px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;}',
  '#wb-boss-greet-panel *{box-sizing:border-box;}',
  '#wb-boss-greet-panel .wb-hd{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#f5f5f5;border-bottom:1px solid #eee;border-radius:8px 8px 0 0;font-weight:600;cursor:pointer;}',
  '#wb-boss-greet-panel .wb-bd{padding:10px 12px;max-height:80vh;overflow:auto;}',
  '#wb-boss-greet-panel .wb-bd.folded{display:none;}',
  '#wb-boss-greet-panel .wb-row{display:flex;align-items:center;gap:6px;margin-bottom:8px;}',
  '#wb-boss-greet-panel .wb-spacer{flex:1;}',
  '#wb-boss-greet-panel input[type=number],#wb-boss-greet-panel input[type=text],#wb-boss-greet-panel select,#wb-boss-greet-panel textarea{width:100%;padding:4px 6px;border:1px solid #d9d9d9;border-radius:4px;font-size:12px;background:#fff;color:#222;}',
  '#wb-boss-greet-panel label.wb-field{display:block;margin-bottom:6px;}',
  '#wb-boss-greet-panel label.wb-field span{display:block;margin-bottom:2px;color:#555;}',
  '#wb-boss-greet-panel .wb-grid{display:flex;gap:8px;}',
  '#wb-boss-greet-panel .wb-grid label{flex:1;}',
  '#wb-boss-greet-panel .wb-btns{display:flex;gap:6px;margin:8px 0;flex-wrap:wrap;}',
  '#wb-boss-greet-panel button{padding:5px 10px;border:1px solid #d9d9d9;border-radius:4px;background:#fff;cursor:pointer;font-size:12px;color:#222;}',
  '#wb-boss-greet-panel button:hover{background:#f0f0f0;}',
  '#wb-boss-greet-panel #wb-collect{background:#1677ff;color:#fff;border-color:#1677ff;}',
  '#wb-boss-greet-panel #wb-scan{background:#52c41a;color:#fff;border-color:#52c41a;}',
  '#wb-boss-greet-panel #wb-stop{background:#ff4d4f;color:#fff;border-color:#ff4d4f;}',
  '#wb-boss-greet-panel button:disabled{opacity:.5;cursor:not-allowed;}',
  '#wb-boss-greet-panel .wb-log{max-height:150px;overflow:auto;background:#fafafa;border:1px solid #eee;border-radius:4px;padding:6px 8px;margin-top:6px;color:#333;word-break:break-all;}',
  '#wb-boss-greet-panel .wb-log div{margin-bottom:2px;}',
  '#wb-boss-greet-panel details{margin-top:6px;border-top:1px solid #f0f0f0;padding-top:6px;}',
  '#wb-boss-greet-panel summary{cursor:pointer;color:#1677ff;}',
  '#wb-boss-greet-panel .wb-tip{color:#888;font-size:11px;margin-top:6px;}',
  '#wb-boss-greet-panel .wb-ver{font-style:normal;font-weight:400;font-size:11px;color:#999;}'
].join('\n');

export function injectCSS() {
  if (document.getElementById('wb-greet-style')) return true;
  // CSP 的 style-src 拦截后不会抛错，只会让 sheet 为 null，所以显式检测一次。
  try {
    var s = document.createElement('style');
    s.id = 'wb-greet-style';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
    return !!s.sheet;
  } catch (e) {
    return false;
  }
}
