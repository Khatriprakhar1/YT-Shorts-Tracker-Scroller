// main.js — MAIN world
(function () {
  'use strict';

  let enabled = true;
  let delay = 0;
  let lastVideo = null;
  let hasScrolled = false;
  let lastUrl = location.href;

  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    if (e.data?.type === '__SHORTS_AS_SETTINGS__') {
      enabled = !!e.data.enabled;
      delay = e.data.delay || 0;
    }
  });

  function goNext() {
    if (!enabled || hasScrolled) return;
    hasScrolled = true;

    // Tell content.js to increment the counter
    window.postMessage({ type: '__SHORTS_AS_SCROLLED__' }, '*');

    setTimeout(() => {
      const btn =
        document.querySelector('#navigation-button-down button') ||
        document.querySelector('ytd-button-renderer#navigation-button-down button') ||
        document.querySelector('button[aria-label="Next video"]') ||
        document.querySelector('button[aria-label="next video" i]');

      if (btn) { btn.click(); return; }

      const inner = document.querySelector('#shorts-inner-container');
      if (inner) { inner.scrollBy({ top: inner.clientHeight || window.innerHeight, behavior: 'smooth' }); return; }

      ['keydown', 'keyup'].forEach(t =>
        document.dispatchEvent(new KeyboardEvent(t, {
          key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, bubbles: true, cancelable: true
        }))
      );
    }, delay);
  }

  function checkNearEnd() {
    if (!lastVideo) return;
    const { currentTime, duration } = lastVideo;
    if (duration > 0 && isFinite(duration) && currentTime >= duration - 0.5) goNext();
  }

  function hookVideo(v) {
    if (v === lastVideo) return;
    if (lastVideo) {
      lastVideo.removeEventListener('ended', goNext);
      lastVideo.removeEventListener('timeupdate', checkNearEnd);
      lastVideo.removeEventListener('seeked', checkNearEnd);
    }
    lastVideo = v;
    hasScrolled = false;
    v.addEventListener('ended', goNext);
    v.addEventListener('timeupdate', checkNearEnd);
    v.addEventListener('seeked', checkNearEnd);
  }

  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    const result = origPlay.apply(this, arguments);
    if (this.tagName === 'VIDEO' && location.pathname.startsWith('/shorts')) {
      setTimeout(() => hookVideo(this), 50);
    }
    return result;
  };

  function poll() {
    if (!location.pathname.startsWith('/shorts')) return;
    if (location.href !== lastUrl) { lastUrl = location.href; hasScrolled = false; }
    const videos = Array.from(document.querySelectorAll('video'));
    const active = videos.find(v => !v.paused && !v.ended && v.readyState >= 2)
      || videos.find(v => v.readyState >= 2) || videos[0];
    if (active) hookVideo(active);
  }

  setInterval(poll, 500);
  window.addEventListener('pagehide', () => {
    if (lastVideo) {
      lastVideo.removeEventListener('ended', goNext);
      lastVideo.removeEventListener('timeupdate', checkNearEnd);
      lastVideo.removeEventListener('seeked', checkNearEnd);
    }
  });
})();
