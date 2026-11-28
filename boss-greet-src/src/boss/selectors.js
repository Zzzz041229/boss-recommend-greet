// BOSS 页面相关的选择器与按钮文字集中在这里。
// BOSS 改版后优先修改这个文件，而不是散落到各流程里。
export const BOSS = {
  genericSelector: 'button, a, [role="button"], div, span',
  cardFallbackSelector: 'div, li, section',
  cardClassPattern: /card|item|geek|recommend|user|list/i,
  greetTexts: ['打招呼', '立即沟通', '马上沟通', '聊一聊', '沟通'],
  greetedTexts: ['已打招呼', '已沟通', '继续沟通', '已申请', '已投递'],
  idAttrs: ['data-geek-id', 'data-id', 'data-user-id', 'data-uid'],

  // 顶部职位下拉：先找输入框/常见选择器，再按顶部文本兜底。
  jobTriggerSelectors: [
    'input[placeholder*="职位"]',
    'input[placeholder*="岗位"]',
    '[class*="job-select"]',
    '[class*="jobSelect"]',
    '[class*="position-select"]',
    '[class*="positionSelect"]'
  ],
  jobOptionSelectors: [
    '.dropdown-menu li',
    '.select-list li',
    '[role="option"]',
    '.job-list li',
    '.position-list li',
    '.ui-dropdown li'
  ],
  jobOptionFallback: 'li, a, [role="option"], div[class*="item"]',
  tianjinKeyword: '天津',
  jobTextMaxLen: 120,
  jobOptionMaxHeight: 90,

  // 性别优先看头像/标签上的 class、aria-label、title、alt。
  genderSelector: '[class*="gender"], [class*="sex"], [class*="male"], [class*="female"], [aria-label*="男"], [aria-label*="女"], [title*="男"], [title*="女"], img'
};
