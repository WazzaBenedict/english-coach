// 在模組載入之前就要做的事。
// 這個檔案不是模組：它在樣式表之後、內容之前同步執行。就算後面的模組載入失敗，它也還在，
// 所以「App 開不起來時顯示什麼」和「新版的離線程式來接手時怎麼配合」都寫在這裡。
(function () {
  // ---------- 主題和字體大小 ----------
  // 在畫面出現之前套用，避免閃一下。之後的切換由 js/ui/shell.js 處理。
  let d;
  try { d = JSON.parse(localStorage.getItem('english-coach-device') || '{}') || {}; } catch { d = {}; }
  const dark = d.theme === 'dark' || (d.theme !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  if (d.scale === 1 || d.scale === 2) root.dataset.scale = String(d.scale);
  root.classList.add('js');   // 有 JavaScript 才顯示「載入中」（沒有的話顯示的是 noscript 的說明）

  // ---------- App 沒有順利啟動時 ----------
  // 模組都執行完之後，路由會在 #app 裡放一個 .view。頁面讀完了還沒有，就是啟動失敗：
  // 檔案沒載到（網路斷了），或瀏覽器拿到新舊混在一起的檔案。這時給一段說明，不要讓人對著白畫面。
  let failed = false;
  let takenOver = false;   // 這次開啟之後，離線程式換過了
  const el = function (tag, text, cls) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  /**
   * 啟動失敗，而且新的離線程式剛接手：裝置上已經有一份完整的新版，重新載入就會好。
   * 30 秒內只自動試一次，免得一直重新載入。
   */
  const retry = function () {
    if (!failed || !takenOver) return;
    try {
      const last = Number(sessionStorage.getItem('english-coach-retry')) || 0;
      if (Date.now() - last < 30000) return;
      sessionStorage.setItem('english-coach-retry', String(Date.now()));
    } catch { return; }
    location.reload();
  };

  document.addEventListener('DOMContentLoaded', function () {
    const app = document.getElementById('app');
    if (!app || app.querySelector('.view')) return;
    failed = true;
    // 直接點兩下 index.html（網址是 file://）時，瀏覽器不讓模組載入
    const local = location.protocol === 'file:';
    const box = el('section', '', 'card stack');
    box.appendChild(el('h1', local ? '請改用網址開啟' : 'App 沒有順利開啟'));
    box.appendChild(el('p', local
      ? '這個 App 不能直接點兩下 index.html 開啟。請使用線上版；要在自己電腦上開，請在這個資料夾執行 npm run serve（或 python3 -m http.server 8000），再用瀏覽器開 http://localhost:8000。'
      : '可能是網路不穩，或 App 正在更新。你的學習進度都還在。請確認網路後再試一次。', 'muted'));
    if (!local) {
      const again = el('button', '重新載入', 'btn primary');
      again.type = 'button';
      again.addEventListener('click', function () { location.reload(); });
      const row = el('div', '', 'row');
      row.appendChild(again);
      box.appendChild(row);
    }
    app.replaceChildren(box);
    retry();
  });

  // ---------- 和離線程式的約定 ----------
  let sw;
  try { sw = navigator.serviceWorker || null; } catch { sw = null; }
  if (sw) {
    // 新的離線程式從第三版接手時，會問每個分頁「你是新版的畫面嗎」。有回答的分頁不會被它重新載入。
    sw.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'hello' && e.ports[0]) e.ports[0].postMessage('ok');
    });
    sw.startMessages();
    sw.addEventListener('controllerchange', function () { takenOver = true; retry(); });
  }
})();
