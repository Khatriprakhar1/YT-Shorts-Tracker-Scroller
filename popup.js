// popup.js
const enableToggle  = document.getElementById('enableToggle');
const toggleRow     = document.getElementById('toggleRow');
const delaySlider   = document.getElementById('delaySlider');
const delayDisplay  = document.getElementById('delayDisplay');
const statusDot     = document.getElementById('statusDot');
const statusText    = document.getElementById('statusText');
const countToday    = document.getElementById('countToday');
const countAllTime  = document.getElementById('countAllTime');
const barsContainer = document.getElementById('barsContainer');
const resetBtn      = document.getElementById('resetBtn');

// ── Helpers ────────────────────────────────────────────────────────────────
function dayKey(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `count_${d.getFullYear()}_${d.getMonth()}_${d.getDate()}`;
}

function shortDayLabel(daysAgo) {
  if (daysAgo === 0) return 'Today';
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return ['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()];
}

// ── Load & render stats ────────────────────────────────────────────────────
function loadStats() {
  const keys = Array.from({ length: 7 }, (_, i) => dayKey(i));
  chrome.storage.local.get(['allTime', ...keys], (data) => {
    const todayCount = data[keys[0]] || 0;
    const allTimeCount = data['allTime'] || 0;

    countToday.textContent   = todayCount;
    countAllTime.textContent = allTimeCount;

    // Build bar chart (oldest → newest, left to right)
    const counts = keys.map(k => data[k] || 0).reverse(); // index 0 = 6 days ago, index 6 = today
    const max = Math.max(...counts, 1);

    barsContainer.innerHTML = '';
    counts.forEach((val, i) => {
      const daysAgo = 6 - i;
      const heightPct = Math.max((val / max) * 100, daysAgo === 0 && val === 0 ? 8 : 0);
      const isToday = daysAgo === 0;

      const col = document.createElement('div');
      col.className = 'bar-col';

      const bar = document.createElement('div');
      bar.className = 'bar' + (isToday ? ' today' : '');
      bar.style.height = heightPct + '%';
      bar.title = `${val} short${val !== 1 ? 's' : ''}`;

      const label = document.createElement('div');
      label.className = 'bar-day' + (isToday ? ' today' : '');
      label.textContent = shortDayLabel(daysAgo);

      col.appendChild(bar);
      col.appendChild(label);
      barsContainer.appendChild(col);
    });
  });
}

// Flash the today counter when a new scroll is counted (storage changed)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local') {
    loadStats();
    countToday.classList.remove('flash');
    void countToday.offsetWidth; // reflow to restart animation
    countToday.classList.add('flash');
  }
});

// ── Settings ───────────────────────────────────────────────────────────────
chrome.storage.sync.get({ enabled: true, delay: 0 }, (s) => {
  enableToggle.checked = s.enabled;
  delaySlider.value    = s.delay;
  delayDisplay.textContent = fmtDelay(s.delay);
  updateToggleStyle(s.enabled);
  checkActiveTab();
});

enableToggle.addEventListener('change', () => {
  const enabled = enableToggle.checked;
  chrome.storage.sync.set({ enabled });
  updateToggleStyle(enabled);
});

toggleRow.addEventListener('click', () => {
  enableToggle.checked = !enableToggle.checked;
  enableToggle.dispatchEvent(new Event('change'));
});

delaySlider.addEventListener('input', () => {
  const val = parseInt(delaySlider.value);
  delayDisplay.textContent = fmtDelay(val);
  chrome.storage.sync.set({ delay: val });
});

function fmtDelay(ms) {
  if (ms === 0) return '0';
  const s = ms / 1000;
  return s % 1 === 0 ? s.toString() : s.toFixed(1).replace(/\.?0+$/, '');
}

function updateToggleStyle(enabled) {
  toggleRow.classList.toggle('active', enabled);
}

function checkActiveTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    const url = tabs[0].url || '';
    if (url.includes('youtube.com/shorts')) {
      statusDot.classList.add('active');
      statusText.textContent = 'Active on this tab';
    } else if (url.includes('youtube.com')) {
      statusText.textContent = 'Navigate to a Short to activate';
    } else {
      statusText.textContent = 'Open a YouTube Short to activate';
    }
  });
}

// ── Reset ──────────────────────────────────────────────────────────────────
resetBtn.addEventListener('click', () => {
  const keys = Array.from({ length: 7 }, (_, i) => dayKey(i));
  const clear = {};
  keys.forEach(k => clear[k] = 0);
  clear.allTime = 0;
  chrome.storage.local.set(clear, loadStats);
});

// Move inline onclick to JS (CSP fix)
document.getElementById('switchLabel').addEventListener('click', (e) => {
  e.stopPropagation();
});

// ── Init ───────────────────────────────────────────────────────────────────
loadStats();
