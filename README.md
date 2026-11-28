# BOSS直聘 推荐牛人：天津多岗位打招呼

一个 ScriptCat / Tampermonkey 用户脚本：在 BOSS 直聘「推荐牛人」页自动切换标题含「天津」的岗位，按年龄、性别、关键词匹配候选人，命中且按钮为「打招呼」时自动点击。

## 安装

### 方式一：链接安装（推荐）

在装有 ScriptCat / Tampermonkey 的浏览器里打开下面任一链接，会直接弹出安装页：

```
https://raw.githubusercontent.com/Zzzz041229/boss-recommend-greet/main/boss_zhipin_batch_greet.user.js
```

国内建议用 jsDelivr 镜像（更快、raw 被墙时也能用）：

```
https://cdn.jsdelivr.net/gh/Zzzz041229/boss-recommend-greet@main/boss_zhipin_batch_greet.user.js
```

### 方式二：本地文件安装

把 `boss_zhipin_batch_greet.user.js` 直接拖进浏览器窗口；或在脚本猫扩展里选「导入脚本」选择该文件。

## 使用

1. 打开 `https://www.zhipin.com/web/chat/recommend`（推荐牛人页）。
2. 页面右上角出现悬浮面板，先在页面自身筛好城市/岗位条件。
3. 在面板里设置：处理几个天津岗位、每岗打多少个、年龄区间、性别、包含/排除关键词。
4. 想先空跑核对命中情况，勾上「只预览不点击」。
5. 点「开始」，脚本会逐个天津岗位切换，每批查看 60 个候选人，命中就打招呼，总数封顶 150。

招呼语使用你在 BOSS 里已保存的内容，脚本不改文案、不提交任何数据，配置只存 `localStorage`。

## 开发

源码在 `boss-greet-src/`，构建产物是仓库根目录的 `boss_zhipin_batch_greet.user.js`（不要直接改产物）。

```bash
cd boss-greet-src
node scripts/build.js      # 打包 src -> ../boss_zhipin_batch_greet.user.js
node --test test/*.test.js # 纯规则单测
```

目录结构：

```
boss_zhipin_batch_greet.user.js   # 构建产物，脚本猫安装的就是它
boss-greet-src/
├─ scripts/build.js               # 无依赖打包脚本
├─ src/
│  ├─ meta.js                     # 用户脚本头（版本号改这里）
│  ├─ config.js / storage.js / state.js / styles.js
│  ├─ boss/selectors.js           # 页面选择器集中管理，BOSS 改版只改这里
│  ├─ boss/page.js                # DOM 读取、卡片/按钮识别
│  ├─ boss/jobs.js                # 天津岗位下拉识别与切换
│  ├─ rules/match.js              # 匹配规则（纯函数，可单测）
│  ├─ scanner.js                  # 扫描 → 匹配 → 打招呼主流程
│  ├─ ui/panel.js                 # 悬浮面板
│  └─ main.js                     # 启动入口
└─ test/match.test.js
```

## 注意

- 仅用于个人提效，请遵守 BOSS 直聘用户协议，控制频率，避免高频操作触发风控。
- BOSS 前端改版可能导致选择器失效，此时用面板里的「检测岗位和按钮」看识别结果，并修改 `src/boss/selectors.js`。

## License

MIT
