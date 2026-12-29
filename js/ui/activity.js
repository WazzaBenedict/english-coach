// 學習時間：只在「正在練習的頁面、畫面看得到、最近一分鐘有操作或正在朗讀」時累計。
import { addStudyTime } from '../core/store.js';
import { on } from '../core/util.js';

const IDLE_MS = 60000;
let counting = false;
let lastActive = 0;
let lastTick = 0;
let acc = 0;

function tick() {
  const now = Date.now();
  if (counting && document.visibilityState === 'visible' && now - lastActive < IDLE_MS) acc += Math.min(now - lastTick, 15000);
  lastTick = now;
}

/** 把累計的秒數記到今天的紀錄 */
export function flushStudyTime() {
  tick();
  const sec = Math.floor(acc / 1000);
  if (sec < 5) return;
  acc -= sec * 1000;
  addStudyTime(sec);
}

/** 目前的頁面算不算學習時間 */
export function setCounting(onOff) {
  flushStudyTime();
  counting = !!onOff;
  lastTick = lastActive = Date.now();
}

export function initActivity() {
  const touch = () => { lastActive = Date.now(); };
  lastTick = Date.now();
  setInterval(tick, 5000);
  window.addEventListener('pointerdown', touch, { passive: true });
  window.addEventListener('keydown', touch);
  on('speaking', (v) => { if (v) touch(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushStudyTime(); else lastTick = Date.now(); });
  window.addEventListener('pagehide', flushStudyTime);
}
