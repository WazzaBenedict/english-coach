// 在畫面出現之前套用主題和字體大小，避免閃一下。
// 這個檔案不是模組：它要在樣式表之後、內容之前同步執行。之後的切換由 js/ui/shell.js 處理。
(function () {
  let d;
  try { d = JSON.parse(localStorage.getItem('english-coach-device') || '{}') || {}; } catch { d = {}; }
  const dark = d.theme === 'dark' || (d.theme !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  if (d.scale === 1 || d.scale === 2) root.dataset.scale = String(d.scale);
})();
