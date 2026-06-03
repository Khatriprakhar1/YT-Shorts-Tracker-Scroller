// content.js — ISOLATED world
(function () {
  'use strict';

  // ── Settings bridge ───────────────────────────────────────────────────────
  function sendSettings(settings) {
    window.postMessage({ type: '__SHORTS_AS_SETTINGS__', ...settings }, '*');
  }

  chrome.storage.sync.get({ enabled: true, delay: 0 }, sendSettings);

  chrome.storage.onChanged.addListener(() => {
    chrome.storage.sync.get({ enabled: true, delay: 0 }, sendSettings);
  });

  // ── Counter ───────────────────────────────────────────────────────────────
  function todayKey() {
    const d = new Date();
    return `count_${d.getFullYear()}_${d.getMonth()}_${d.getDate()}`;
  }

  function incrementCount() {
    const key = todayKey();
    chrome.storage.local.get({ [key]: 0, allTime: 0 }, (data) => {
      const newDay = (data[key] || 0) + 1;
      const newAll = (data.allTime || 0) + 1;
      chrome.storage.local.set({ [key]: newDay, allTime: newAll });
    });
  }

  // Listen for scroll events from main.js
  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    if (e.data?.type === '__SHORTS_AS_SCROLLED__') {
      incrementCount();
    }
  });
})();
