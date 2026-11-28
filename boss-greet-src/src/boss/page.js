import { BOSS } from './selectors.js';
import { slice, log } from '../state.js';

export function getCard(el, cardSelector) {
  if (cardSelector) {
    try { return el.closest(cardSelector) || el; } catch (e) { return el; }
  }
  var p = el;
  for (var i = 0; i < 7 && p && p !== document.body; i++) {
    p = p.parentElement;
    if (!p) break;
    var cls = (typeof p.className === 'string') ? p.className : '';
    if (BOSS.cardClassPattern.test(cls)) {
      var r = p.getBoundingClientRect();
      if (r.height > 60 && r.width > 150) return p;
    }
  }
  return el;
}

export function fingerprintFromCard(card) {
  if (card && card.getAttribute) {
    for (var i = 0; i < BOSS.idAttrs.length; i++) {
      var id = card.getAttribute(BOSS.idAttrs[i]);
      if (id) return 'id:' + id;
    }
  }
  var t = ((card && (card.innerText || card.textContent)) || '').replace(/\s+/g, ' ').trim().slice(0, 180);
  return 'txt:' + t;
}

function nodeBlob(node) {
  var cls = '';
  if (typeof node.className === 'string') cls = node.className;
  else if (node.className && node.className.baseVal) cls = node.className.baseVal;
  return [
    cls,
    node.getAttribute && node.getAttribute('aria-label'),
    node.getAttribute && node.getAttribute('title'),
    node.getAttribute && node.getAttribute('alt'),
    node.getAttribute && node.getAttribute('data-gender'),
    node.getAttribute && node.getAttribute('data-sex')
  ].join(' ').toLowerCase();
}

export function detectGender(card, text) {
  var hasMale = /男/.test(text);
  var hasFemale = /女/.test(text);
  if (hasMale && !hasFemale) return '男';
  if (hasFemale && !hasMale) return '女';

  var nodes = [];
  try { nodes = slice(card.querySelectorAll(BOSS.genderSelector)); } catch (e) {}
  for (var i = 0; i < nodes.length; i++) {
    var blob = nodeBlob(nodes[i]);
    if (!blob.trim()) continue;
    if (/(^|[\s_-])(male|man|boy|gender-m|sex-m)([\s_-]|$)/.test(blob) || blob.indexOf('男') >= 0) return '男';
    if (/(^|[\s_-])(female|woman|girl|gender-f|sex-f)([\s_-]|$)/.test(blob) || blob.indexOf('女') >= 0) return '女';
  }
  return '未知';
}

export function parseCard(card, fp) {
  var text = ((card && (card.innerText || card.textContent)) || '').replace(/\u00a0/g, ' ').trim();
  var lines = text.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  var name = lines[0] || '';
  var m = text.match(/(\d{1,2})\s*岁/);
  var age = m ? parseInt(m[1], 10) : 0;
  var gender = detectGender(card, text);
  return { fp: fp || fingerprintFromCard(card), name: name, age: age, gender: gender, text: text };
}

export function findCards(cardSelector) {
  var cards = [];
  if (cardSelector) {
    try { cards = slice(document.querySelectorAll(cardSelector)); }
    catch (e) { log('卡片选择器无效：' + e.message); return []; }
  } else {
    var all = slice(document.querySelectorAll(BOSS.genericSelector));
    var seeds = all.filter(function (el) {
      var t = (el.innerText || el.textContent || '').trim();
      return BOSS.greetTexts.some(function (word) { return t.indexOf(word) >= 0; });
    });
    seeds = seeds.filter(function (el) {
      return !seeds.some(function (o) { return o !== el && el.contains(o); });
    });
    var map = new Map();
    seeds.forEach(function (b) {
      var c = getCard(b, cardSelector);
      if (c) map.set(c, true);
    });
    cards = Array.prototype.slice.call(map.keys());
    if (!cards.length) {
      cards = slice(document.querySelectorAll(BOSS.cardFallbackSelector)).filter(function (el) {
        var cls = (typeof el.className === 'string') ? el.className : '';
        if (!BOSS.cardClassPattern.test(cls)) return false;
        var r = el.getBoundingClientRect();
        if (r.height < 80 || r.width < 200) return false;
        return !!((el.innerText || el.textContent || '').trim());
      });
      cards = cards.filter(function (el) {
        return !cards.some(function (o) { return o !== el && el.contains(o); });
      });
    }
  }
  return cards.filter(function (el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

export function findGreetButton(card, btnSelector) {
  if (!card) return null;
  if (btnSelector) {
    try {
      var custom = card.querySelector(btnSelector);
      if (custom) return custom;
    } catch (e) {}
  }
  var all = slice(card.querySelectorAll(BOSS.genericSelector));
  var hits = all.filter(function (el) {
    var t = (el.innerText || el.textContent || '').trim();
    return BOSS.greetTexts.some(function (word) { return t === word || t.indexOf(word) >= 0; });
  });
  hits = hits.filter(function (el) {
    return !hits.some(function (o) { return o !== el && el.contains(o); });
  });
  hits = hits.filter(function (el) {
    var t = (el.innerText || el.textContent || '').trim();
    if (BOSS.greetedTexts.some(function (word) { return t.indexOf(word) >= 0; })) return false;
    if (el.disabled) return false;
    return true;
  });
  return hits[0] || null;
}
