// 1000亿分之一 (https://100bcards.com/) 黄金名人包一键修改脚本
// 用法：打开 https://100bcards.com/ -> 按 F12 -> 切到 Console（控制台）
// 若提示安全警告，先手动输入 allow pasting 回车，再粘贴运行本脚本。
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
