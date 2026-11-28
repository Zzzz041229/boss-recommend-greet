import { STORE_KEY, DEFAULTS } from './config.js';

export function loadCfg() {
  try {
    var obj = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    var out = {};
    Object.keys(DEFAULTS).forEach(function (k) {
      out[k] = (obj[k] !== undefined && obj[k] !== null) ? obj[k] : DEFAULTS[k];
    });
    return out;
  } catch (e) {
    return Object.assign({}, DEFAULTS);
  }
}

export function saveCfg(cfg) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (e) {}
}
