import { clampInt } from '../state.js';

// 纯函数：不依赖 DOM，便于单独测试。
export function matchCriteria(item, cfg) {
  var min = clampInt(cfg.minAge, 0, 100, 0);
  var max = clampInt(cfg.maxAge, 0, 100, 100);
  if (min > max) { var t = min; min = max; max = t; }
  if (min > 0 || max < 100) {
    if (!item.age) return false;
    if (item.age < min || item.age > max) return false;
  }
  if (cfg.gender && cfg.gender !== '不限' && item.gender !== cfg.gender) return false;
  if (cfg.includeKeyword && item.text.indexOf(cfg.includeKeyword) < 0) return false;
  if (cfg.excludeKeyword && item.text.indexOf(cfg.excludeKeyword) >= 0) return false;
  return true;
}
