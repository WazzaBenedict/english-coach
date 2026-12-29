// 「加到主畫面」：Chrome 和 Edge 會給一個可以直接安裝的事件，iPhone 的 Safari 只能教使用者自己加。
let deferred = null;

export const canInstall = () => !!deferred;

export const isStandalone = () => (!!window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** 跳出瀏覽器的安裝視窗。回傳使用者有沒有安裝。 */
export async function promptInstall() {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  e.prompt();
  const choice = await e.userChoice;
  return !!choice && choice.outcome === 'accepted';
}

export function initInstall(onchange) {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; onchange(); });
  window.addEventListener('appinstalled', () => { deferred = null; onchange(); });
}
