import test from 'node:test';
import assert from 'node:assert/strict';
import { matchCriteria } from '../src/rules/match.js';

const baseCfg = {
  minAge: 20,
  maxAge: 35,
  gender: '男',
  includeKeyword: '天津',
  excludeKeyword: '外包',
  minDelay: 1200,
  maxDelay: 2500
};

const item = (name, age, gender, text) => ({ name, age, gender, text, fp: name });

test('matchCriteria 按年龄、性别、关键词筛选', () => {
  assert.equal(matchCriteria(item('张三', 28, '男', '天津 本科 前端'), baseCfg), true);
  assert.equal(matchCriteria(item('李四', 40, '男', '天津 前端'), baseCfg), false);
  assert.equal(matchCriteria(item('王五', 28, '女', '天津 前端'), baseCfg), false);
  assert.equal(matchCriteria(item('赵六', 28, '男', '北京 前端'), baseCfg), false);
  assert.equal(matchCriteria(item('钱七', 28, '男', '天津 外包 前端'), baseCfg), false);
});

test('未设年龄或性别时不限', () => {
  const loose = { ...baseCfg, minAge: 0, maxAge: 100, gender: '不限', includeKeyword: '', excludeKeyword: '' };
  assert.equal(matchCriteria(item('某人', 0, '不限', '任意文本'), loose), true);
});

test('年龄区间上下限颠倒时自动纠正', () => {
  const reversed = { ...baseCfg, minAge: 35, maxAge: 20, gender: '不限', includeKeyword: '', excludeKeyword: '' };
  assert.equal(matchCriteria(item('张三', 28, '男', '任意文本'), reversed), true);
  assert.equal(matchCriteria(item('李四', 40, '男', '任意文本'), reversed), false);
});
