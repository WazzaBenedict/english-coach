// 語音：朗讀（speechSynthesis）、辨識（SpeechRecognition）、錄下自己的聲音（MediaRecorder）。
// 這三個都是瀏覽器內建功能。辨識會由瀏覽器把聲音送到它自己的語音服務；錄音只留在記憶體，不會上傳。
import { emit, notify } from './util.js';
import { S, device } from './store.js';
import { accentLang, accentRe } from './words.js';

const W = typeof window === 'undefined' ? {} : window;
const synth = W.speechSynthesis || null;

// ---------- 朗讀 ----------
export const TTS = {
  voices: [],
  ok: !!synth,
  speaking: false,
  turn: 0,
  current: null,   // 正在唸的那一段的收尾函式

  init() {
    if (!synth) return;
    const load = () => { this.voices = synth.getVoices().filter((v) => /^en[-_]/i.test(v.lang)); emit('voices'); };
    load();
    synth.addEventListener('voiceschanged', load);
  },

  /** 符合目前口音的語音 */
  list() { return this.voices.filter((v) => accentRe().test(v.lang)); },

  /** 只用符合目前口音的語音；裝置沒有這個口音的語音時回傳 null，交給瀏覽器依語言挑選 */
  voice() {
    const list = this.list();
    return list.find((v) => v.name === device.voice) || list.find((v) => v.localService) || list[0] || null;
  },

  stop() {
    if (!synth) return;
    this.turn++;
    synth.cancel();
    this.finish();
    if (this.speaking) { this.speaking = false; emit('speaking', false); }
  },

  /** 馬上替上一段聲音收尾。被取消的聲音，有些瀏覽器不會通知「結束了」，所以不等它。 */
  finish() {
    const end = this.current;
    this.current = null;
    if (end) end();
  },

  /**
   * 唸一段英文。
   * opt: { rate 語速, voice 指定語音, onword(charIndex) 唸到第幾個字元, onend(done) 唸完或被中斷 }
   * done 為 true 表示整段唸完；false 表示中途被停掉或被另一段聲音插隊。
   */
  speak(text, opt = {}) {
    if (!synth) { notify('這個瀏覽器不支援語音朗讀，請改用 Chrome、Edge 或 Safari'); if (opt.onend) opt.onend(false); return; }
    synth.cancel();
    const my = ++this.turn;
    this.finish();
    const u = new SpeechSynthesisUtterance(text);
    const v = opt.voice || this.voice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = accentLang();
    u.rate = opt.rate || S.settings.rate;
    u.pitch = S.settings.pitch;
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      if (this.current === end) this.current = null;
      const done = my === this.turn;
      if (done) { this.speaking = false; emit('speaking', false); }
      if (opt.onend) opt.onend(done);
    };
    if (opt.onword) u.onboundary = (e) => { if (!e.name || e.name === 'word') opt.onword(e.charIndex); };
    u.onend = end;
    u.onerror = end;
    this.current = end;
    this.speaking = true;
    emit('speaking', true);
    synth.speak(u);
  },
};
TTS.init();

// ---------- 語音辨識 ----------
export const SR = W.SpeechRecognition || W.webkitSpeechRecognition || null;
let activeRec = null;

export function stopListening() {
  if (!activeRec) return;
  try { activeRec.stop(); } catch { /* 已停止 */ }
  activeRec = null;
}

/** opt: { continuous, onfinal(text), oninterim(text), onstate(是否正在聽) } */
export function startListening(opt) {
  if (!SR) { notify('這個瀏覽器不支援語音辨識，請改用電腦或 Android 的 Chrome、Edge'); return null; }
  stopListening();
  TTS.stop();
  const r = new SR();
  r.lang = accentLang();
  r.continuous = !!opt.continuous;
  r.interimResults = !!opt.oninterim;
  r.onresult = (e) => {
    let fin = '';
    let inter = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' '; else inter += e.results[i][0].transcript;
    }
    if (fin && opt.onfinal) opt.onfinal(fin.trim());
    if (inter && opt.oninterim) opt.oninterim(inter);
  };
  r.onerror = (e) => {
    const msg = { 'not-allowed': '請允許使用麥克風', 'no-speech': '沒有偵測到聲音，再試一次', 'audio-capture': '找不到麥克風', network: '語音辨識需要網路連線' }[e.error];
    if (e.error !== 'aborted') notify(msg || '辨識失敗：' + e.error);
  };
  r.onend = () => { if (activeRec === r) activeRec = null; if (opt.onstate) opt.onstate(false); };
  try { r.start(); } catch { notify('無法啟動麥克風'); return null; }
  activeRec = r;
  if (opt.onstate) opt.onstate(true);
  return r;
}

// ---------- 錄下自己的聲音 ----------
export const Rec = {
  ok: !!(W.navigator && W.navigator.mediaDevices && W.navigator.mediaDevices.getUserMedia && W.MediaRecorder),
  rec: null,
  url: '',

  /** 開始錄音。停止後呼叫 onstop(可播放的網址)。 */
  async start(onstop) {
    this.stop();
    const stream = await W.navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [];
    const rec = new W.MediaRecorder(stream);
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
      if (this.rec === rec) this.rec = null;
      onstop(this.url);
    };
    this.rec = rec;
    rec.start();
  },

  stop() { if (this.rec && this.rec.state !== 'inactive') this.rec.stop(); },
};

/** 停掉所有正在進行的聲音：朗讀、辨識、錄音 */
export function stopAllAudio() { TTS.stop(); stopListening(); Rec.stop(); }
