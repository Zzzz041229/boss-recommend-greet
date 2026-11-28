import { state, log, sleep, randDelay, updateUI } from './state.js';
import { GREET_CAP } from './config.js';
import { findCards, fingerprintFromCard, parseCard, findGreetButton } from './boss/page.js';
import { listTianjinJobs, switchToJob } from './boss/jobs.js';
import { matchCriteria } from './rules/match.js';

async function processJob(target, jobTitle) {
  var cfg = state.cfg;
  var seen = new Set();
  var got = 0;
  var batch = 0;
  var noNew = 0;

  window.scrollTo({ top: 0, behavior: 'auto' });
  await sleep(500);

  while (state.running && got < target) {
    var cards = findCards(cfg.cardSelector);
    var newThisRound = 0;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var fp = fingerprintFromCard(card);
      if (seen.has(fp)) continue;
      seen.add(fp);
      newThisRound++;
      batch++;
      state.scanned++;

      var info = parseCard(card, fp);
      if (matchCriteria(info, cfg)) {
        state.matched++;
        log('匹配：' + (info.name || '?') + ' | ' + (info.age ? info.age + '岁' : '年龄未知') + ' | ' + info.gender);

        if (cfg.previewOnly) {
          got++;
        } else {
          var btn = findGreetButton(card, cfg.btnSelector);
          if (!btn) {
            log('按钮是“继续沟通”或未找到，跳过：' + (info.name || '?'));
          } else {
            try {
              btn.scrollIntoView({ block: 'center', behavior: 'auto' });
              await sleep(120);
              btn.click();
              got++;
              state.greeted++;
              log('已打招呼 ' + state.greeted + '/' + Math.min(cfg.totalCap, GREET_CAP) + '：' + (info.name || '?'));
              updateUI();
              await sleep(randDelay());
            } catch (e) {
              log('点击失败：' + e.message);
            }
          }
        }
      }

      if (batch >= cfg.batchSize) {
        log('本批已看 ' + cfg.batchSize + ' 个，本岗累计打招呼 ' + got + '/' + target);
        batch = 0;
      }
      if (!state.running || got >= target) break;
    }

    updateUI();
    if (!state.running || got >= target) break;
    if (!cfg.autoScroll) { log('未开启自动下滑，停止'); break; }

    if (!newThisRound) {
      noNew++;
      log('没有新牛人，第 ' + noNew + ' 次下滑...');
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      await sleep(1000);
      if (noNew >= 4) { log('岗位列表到底：' + jobTitle); break; }
    } else {
      noNew = 0;
      window.scrollBy(0, Math.max(400, window.innerHeight * 0.7));
      await sleep(600);
    }
  }
  return got;
}

export async function scan() {
  if (state.running) return;
  var cfg = state.cfg;
  state.running = true;
  state.scanned = 0;
  state.matched = 0;
  state.greeted = 0;
  state.seen.clear();
  updateUI();

  log(cfg.previewOnly
    ? '开始预览：会切换天津岗位并扫描，但不实际点击'
    : '开始执行：自动切换天津岗位，按每岗目标扫描并打招呼');

  // 降级模式：不碰职位下拉，只处理当前页面已经加载出来的这个岗位列表。
  if (cfg.singleJob) {
    log('单岗位模式：只处理当前列表，不切换岗位（请手动切到目标岗位）');
    var soloTarget = cfg.previewOnly ? Infinity : Math.min(cfg.totalCap, GREET_CAP);
    await processJob(soloTarget, '当前岗位');
    state.running = false;
    updateUI();
    log('全部结束：共看 ' + state.scanned + ' 人，匹配 ' + state.matched + ' 人，已打招呼 ' + state.greeted + ' 个');
    return;
  }

  var jobs = await listTianjinJobs();
  if (!jobs.length) {
    log('没有找到标题含“天津”的岗位，请确认职位下拉已打开，或在高级设置里填选择器');
    state.running = false;
    updateUI();
    return;
  }

  var limit = cfg.jobLimit > 0 ? Math.min(cfg.jobLimit, jobs.length) : jobs.length;
  var selected = jobs.slice(0, limit);
  log('找到 ' + jobs.length + ' 个天津岗位，本次处理 ' + selected.length + ' 个');

  var remaining = Math.min(cfg.totalCap, GREET_CAP);

  for (var i = 0; i < selected.length; i++) {
    if (!state.running) break;
    if (!cfg.previewOnly && remaining <= 0) break;

    var isLast = i === selected.length - 1;
    var target = cfg.previewOnly
      ? Infinity
      : (isLast ? remaining : Math.min(cfg.perJobTarget, remaining));

    log('切换到岗位 ' + (i + 1) + '/' + selected.length + '：' + selected[i].text + '（目标 ' + (target === Infinity ? '全部' : target) + '）');
    var ok = await switchToJob(selected[i]);
    if (!ok) {
      log('切换失败，跳过该岗位');
      continue;
    }

    var got = await processJob(target, selected[i].text);
    if (cfg.previewOnly) {
      log('该岗位预览完成：命中 ' + got + ' 人');
    } else {
      remaining -= got;
      log('该岗位完成：本岗 ' + got + '/' + target + '，总已打招呼 ' + state.greeted + '/' + Math.min(cfg.totalCap, GREET_CAP));
    }
  }

  state.running = false;
  updateUI();
  log('全部结束：共看 ' + state.scanned + ' 人，匹配 ' + state.matched + ' 人，已打招呼 ' + state.greeted + ' 个');
}
