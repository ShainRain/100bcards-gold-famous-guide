// ==UserScript==
// @name         100bcards - 无限黄金名人包修改器
// @namespace    local.100bcards.goldfamous
// @version      1.0
// @description  自动补充并锁定 100bcards.com 的黄金名人包 (goldFamous:1)
// @match        https://100bcards.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  const STORE_KEY = 'human-archive-pixel-2';
  const PACK_KEY = 'goldFamous:1';
  const MIN_COUNT = 999;
  const LOCK_ACTIVE = true; // 若想在底部托盘自由切换其他卡包，可改为 false

  const origSetItem = Storage.prototype.setItem;
  function patchSaveJson(jsonStr) {
    try {
      const save = jsonStr ? JSON.parse(jsonStr) : {};
      if (!save || typeof save !== 'object') return jsonStr;
      save.baseLimited = true;
      save.packs = (save.packs && typeof save.packs === 'object') ? save.packs : {};
      if (!Number.isInteger(save.packs[PACK_KEY]) || save.packs[PACK_KEY] < MIN_COUNT) {
        save.packs[PACK_KEY] = MIN_COUNT;
      }
      if (LOCK_ACTIVE) {
        save.currentPack = PACK_KEY;
        if (save.pending && save.pending.pack !== PACK_KEY) save.pending = null;
      }
      return JSON.stringify(save);
    } catch {
      return jsonStr;
    }
  }

  origSetItem.call(localStorage, STORE_KEY, patchSaveJson(localStorage.getItem(STORE_KEY)));
  Storage.prototype.setItem = function (key, value) {
    if (this === window.localStorage && key === STORE_KEY) {
      return origSetItem.call(this, key, patchSaveJson(String(value)));
    }
    return origSetItem.call(this, key, value);
  };
})();
