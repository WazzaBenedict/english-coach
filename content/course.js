// 全部單元的索引。新增單元時：在 units/ 加一個檔案，再到這裡匯入。
import u01 from './units/u01.js';
import u02 from './units/u02.js';
import u03 from './units/u03.js';
import u04 from './units/u04.js';
import u05 from './units/u05.js';
import u06 from './units/u06.js';
import u07 from './units/u07.js';
import u08 from './units/u08.js';
import u09 from './units/u09.js';
import u10 from './units/u10.js';
import u11 from './units/u11.js';
import u12 from './units/u12.js';
import u13 from './units/u13.js';
import u14 from './units/u14.js';
import u15 from './units/u15.js';
import u16 from './units/u16.js';
import u17 from './units/u17.js';
import u18 from './units/u18.js';
import u19 from './units/u19.js';
import u20 from './units/u20.js';
import u21 from './units/u21.js';
import u22 from './units/u22.js';
import u23 from './units/u23.js';
import u24 from './units/u24.js';
import u25 from './units/u25.js';
import u26 from './units/u26.js';
import u27 from './units/u27.js';
import u28 from './units/u28.js';
import u29 from './units/u29.js';
import u30 from './units/u30.js';
import u31 from './units/u31.js';
import u32 from './units/u32.js';
import u33 from './units/u33.js';
import u34 from './units/u34.js';
import u35 from './units/u35.js';
import u36 from './units/u36.js';

/** 依教學順序排列的單元 */
export const UNITS = [
  u01, u02, u03, u04, u05, u06, u07, u08, u09, u10, u11, u12, u13, u14, u15, u16, u17, u18, u19, u20, u21, u22, u23, u24,
  u25, u26, u27, u28, u29, u30, u31, u32, u33, u34, u35, u36,
];

/** 每個單元 4 堂：3 堂一般課加 1 堂整合課 */
export const PER_UNIT = 4;

export const BOOKS = [
  { n: 1, title: '第一冊', sub: '生存情境', level: 'pre-A1 → A1', from: 1, to: 12 },
  { n: 2, title: '第二冊', sub: '開口聊天', level: 'A1 → A2', from: 13, to: 24 },
  { n: 3, title: '第三冊', sub: '說得更完整', level: 'A2 → B1', from: 25, to: 36 },
];
