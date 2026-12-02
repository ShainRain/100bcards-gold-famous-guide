// 1000亿分之一 (https://100bcards.com/) 可选修改器二：黄金名人包 UR 概率提升至 98%（控制台版）
// 用法：打开 https://100bcards.com/ -> 按 F12 -> 切到 Console（控制台）
// 若提示安全警告，先手动输入 allow pasting 回车，再粘贴运行本脚本。
// 注意：运行后请【不要刷新页面】，直接撕开下一个黄金名人包即以 98% UR 概率生效！
(() => {
  const UR_CHANCE = 0.98; // 98% UR / 2% SSR（可按需修改为 0.05 ~ 1.0）
  if (!window.__origMapGet100b) {
    window.__origMapGet100b = Map.prototype.get;
  }
  const origGet = window.__origMapGet100b;
  Map.prototype.get = function (key) {
    if (
      key &&
      typeof key === 'object' &&
      key.shelf === 'gold' &&
      key.famous &&
      typeof key.famous.urChance === 'number'
    ) {
      key.famous.urChance = UR_CHANCE;
    }
    return origGet.call(this, key);
  };
  console.log(
    `[100bcards] 黄金名人包 UR 概率已提升至 ${Math.round(UR_CHANCE * 100)}%（当前标签页有效，无需刷新；若需永久生效请使用油猴脚本）`
  );
})();
