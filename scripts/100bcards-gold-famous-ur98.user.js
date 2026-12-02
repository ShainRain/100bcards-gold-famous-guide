// ==UserScript==
// @name         100bcards - 黄金名人包 98% UR 概率修改器（可选）
// @namespace    local.100bcards.goldfamous.ur98
// @version      1.0
// @description  将 100bcards.com 黄金名人包 (goldFamous:1) 的 UR 概率从 5% 提升至 98%（可单独使用，也可与无限补包脚本同时启用）
// @match        https://100bcards.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  const STORE_KEY = 'human-archive-pixel-2';
  const PACK_KEY = 'goldFamous:1';
  const UR_CHANCE = 0.98; // 98% UR / 2% SSR

  // 1. 页面加载初期清理未开完的旧黄金名人包缓存，确保第一包即按 98% UR 重新抽取
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const save = JSON.parse(raw);
      let changed = false;
      if (save && typeof save === 'object') {
        if (save.pending && save.pending.pack === PACK_KEY) {
          save.pending = null;
          changed = true;
        }
        if (save.parked && save.parked[PACK_KEY]) {
          delete save.parked[PACK_KEY];
          changed = true;
        }
        if (changed) {
          Storage.prototype.setItem.call(localStorage, STORE_KEY, JSON.stringify(save));
        }
      }
    }
  } catch {}

  // 2. 拦截 FAMOUS_PACK_POOLS.get(kind)，在抽卡判定前将黄金名人包的 urChance 改为 0.98
  const origGet = Map.prototype.get;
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
})();
