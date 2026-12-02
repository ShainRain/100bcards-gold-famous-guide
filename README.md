# 1000亿分之一（100bcards.com）黄金名人包修改指南

> 纯前端存档原理解析 · 3 种无限开「黄金名人包（95% SSR / 5% UR）」实用方案

## 仓库目录结构

```text
100bcards-gold-famous-guide/
├── README.md                                  # 本指南（完整图文/代码说明）
├── scripts/
│   ├── console-gold-famous.js                 # 方案一：浏览器控制台一键修改脚本
│   ├── 100bcards-gold-famous.user.js          # 方案三：油猴脚本（支持 GitHub Raw 一键安装）
│   └── backup-restore.js                      # 存档备份与恢复代码片段
└── docs/
    ├── 100bcards_黄金名人包修改指南.pdf        # 完整排版 PDF 指南（4 页）
    └── wechat_moments/                        # 适配朋友圈分享的 4 张卡片图 + 1 张长图
```

---

## 一、修改原理解析（一句话看懂）

**1000亿分之一**（`https://100bcards.com/`）是一款**纯前端单机运行**的网页抽卡游戏，没有后端服务器或账号验证，所有抽卡结果、卡包库存与图鉴进度都保存在你本地浏览器的 `localStorage` 中（键名为 `human-archive-pixel-2`）。

游戏内最高规格的名人卡包叫做**「黄金名人包」**（代码 `goldFamous:1`），内置概率为：**100% 抽中历史名人，其中 95% 为 SSR，5% 为 UR**（普通基础包的 UR 概率仅约 `0.002%`）。只需修改本地存档 JSON 中的卡包库存字段，即可无限开启黄金名人包。

| 核心 JSON 字段 | 示例值 | 作用与修改注意事项 |
| :--- | :--- | :--- |
| `packs` | `{"goldFamous:1": 99999}` | 当前拥有的卡包库存表。键为卡包代码，值为数量（须为正整数）。 |
| `currentPack` | `"goldFamous:1"` | 当前主界面悬浮展示、准备撕开的卡包类型。 |
| `pending` | `null` | **防重抽预抽字段：** 游戏会在开包前预先抽好下一包。若旧包未开完，必须将非黄金包的 `pending` 置为 `null`，否则下一包仍会开出旧普通包。 |
| `baseLimited` | `true` | 版本迁移标记。必须保持为 `true`，否则加载时会重置基础包为 10 包。 |

---

## 二、操作前必做：一键备份与恢复存档

代码文件见 [`scripts/backup-restore.js`](scripts/backup-restore.js)。

**备份存档：** 在网页按 `F12` 打开开发者工具，切到 **Console（控制台）**，输入以下命令并回车，即可把当前存档 JSON 复制到剪贴板（建议粘贴保存到记事本）：

```js
copy(localStorage.getItem('human-archive-pixel-2'))
```

**恢复存档：** 如果想还原修改前的进度，在控制台执行（引号内替换为你的备份文本）：

```js
localStorage.setItem('human-archive-pixel-2', '这里粘贴备份的JSON文本'); location.reload();
```

---

## 三、方案一：浏览器控制台一键修改（最推荐，10 秒搞定）

代码文件见 [`scripts/console-gold-famous.js`](scripts/console-gold-famous.js)。

1. **打开开发者工具：** 访问 `https://100bcards.com/`，按 `F12`（或右键页面选“检查”），切到 **Console（控制台）**。
2. **解除粘贴限制：** Chrome / Edge 首次粘贴会弹出英文安全警告。只需手动输入 `allow pasting` 并按回车即可解锁。
3. **粘贴并运行代码：** 复制下方代码块，粘贴到控制台并按回车执行。
4. **开始开包：** 页面会自动刷新，主界面即变为 `×99999` 的黄金名人包！

```js
(() => {
  const KEY = 'human-archive-pixel-2';
  const raw = localStorage.getItem(KEY);
  const save = raw ? JSON.parse(raw) : {};
  save.baseLimited = true;
  save.packs = { ...(save.packs || {}), 'goldFamous:1': 99999 };
  save.currentPack = 'goldFamous:1';
  if (save.pending && save.pending.pack !== 'goldFamous:1') save.pending = null;
  localStorage.setItem(KEY, JSON.stringify(save));
  location.reload();
})();
```

---

## 四、方案二：可视化直接编辑 LocalStorage（零代码，适合新手）

如果不想使用控制台，也可以用浏览器自带的可视化界面直接修改存档数据：

1. 按 `F12` 打开开发者工具，点击顶部菜单的 **Application（应用）**（若看不到可点 `>>` 展开）。
2. 在左侧栏依次展开 **Local Storage** → 点击 `https://100bcards.com`。
3. 在右侧列表中点击键 `human-archive-pixel-2`，在下方编辑框中修改对应字段，完成后按 `F5` 刷新：

```json
"baseLimited": true,
"currentPack": "goldFamous:1",
"pending": null,
"packs": { "goldFamous:1": 99999 }
```

---

## 五、方案三：油猴脚本永久自动补包（Tampermonkey / Violentmonkey）

代码文件见 [`scripts/100bcards-gold-famous.user.js`](scripts/100bcards-gold-famous.user.js)。

如果你希望**每次刷新或开完包后都自动保持满库存**，可安装浏览器扩展 **Tampermonkey（油猴）** 或 **Violentmonkey（暴力猴）**：
- **一键安装技巧：** 在 GitHub 中打开 [`scripts/100bcards-gold-famous.user.js`](scripts/100bcards-gold-famous.user.js)，点击页面右上角的 **Raw** 按钮，已安装油猴/暴力猴的浏览器会自动弹出脚本安装确认页。
- **原理：** 脚本会在页面加载最早期（`document-start`）以及每次写入保存时，自动把 `goldFamous:1` 补回 `999` 包（若想在底部托盘自由切换其他卡包，可将脚本中的 `LOCK_ACTIVE` 改为 `false`）。

---

## 六、举一反三：热门卡包代码速查表

只需把上面代码中的 `'goldFamous:1'` 替换成下表中的任意代码，即可体验游戏内所有稀有或主题卡包：

| 卡包代码 | 卡包名称 | 特点与说明 |
| :--- | :--- | :--- |
| `goldFamous:1` | 黄金名人包 | 100% 历史名人，95% SSR / 5% UR |
| `famous:1` | 名人包 | 100% 历史名人，涵盖 R / SR / SSR / UR |
| `gold:1` | 黄金包 | 必出 1 张随机 SSR |
| `superRare:1` | 超稀有包 | 保底 SR，不含普通 N / R 卡 |
| `mega:10` | 超大稀有十连包 | 每包 10 张，全部 R 及以上 |
| `past:1` | 前世回忆包 | 输入名字，测算固定对应的前世档案 |
| `namesake:1` | 同名之缘包 | 输入名字，抽取历史上同名同姓的人 |
| `cnRare:3` / `jpRare:3` | 稀有中国/日本包 | 每包 3 张，限定区域且保底 R 及以上 |
| `ancient:3` | 远古包 | 每包 3 张，限定公元前 1000 年前人类 |

---

## 七、常见问题（FAQ）

**Q1：粘贴代码时提示 “Warning: Don’t paste code... Type 'allow pasting'” 怎么办？**  
这是 Chrome / Edge 浏览器防止新手被骗执行恶意脚本的自我保护机制。直接在控制台输入 `allow pasting` 并按回车，再粘贴修改代码即可。

**Q2：为什么修改后撕开的第一包还是普通卡？**  
因为你在修改前已经点过或准备过旧卡包，游戏把上一包的结果缓存在 `save.pending` 中。确保按教程将非黄金包的 `pending` 设为 `null` 并刷新即可。

**Q3：玩腻了想恢复原版正常体验怎么办？**  
若用了油猴脚本，在扩展中关闭该脚本；然后在控制台删掉 `goldFamous:1` 或导入你事先备份的 JSON 存档即可。

---

## 附件资源

- PDF 版完整指南：[`docs/100bcards_黄金名人包修改指南.pdf`](docs/100bcards_黄金名人包修改指南.pdf)
- 朋友圈分享配图：[`docs/wechat_moments/`](docs/wechat_moments/)

> **免责与技术说明：** 本指南所有方法仅修改用户个人浏览器本地存储（`localStorage`）中的单机游戏状态，不涉及任何网络请求劫持或服务器交互，仅供前端技术原理科普与个人单机娱乐交流。
