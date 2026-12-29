// 從 Lucide（ISC 授權）取出用到的圖示，產生 js/ui/icons.js。
// 要加圖示：把名稱加進下面的清單，執行 npm run build:icons。名稱見 https://lucide.dev/icons
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const NAMES = `
house map layers dumbbell user settings cloud cloud-off refresh-cw triangle-alert x check chevron-right chevron-left chevron-down
arrow-left arrow-right play pause square volume-2 turtle mic circle eye eye-off languages lightbulb flame calendar clock target
book-open graduation-cap headphones ear hash life-buoy message-circle messages-square pencil plus trash-2 search download upload
rotate-ccw copy sparkles trophy star lock circle-check circle-x info sun moon monitor type bell keyboard wifi-off external-link
list bookmark-plus shuffle repeat smile hand briefcase utensils signpost shopping-bag cloud-sun plane bed-double stethoscope users
alarm-clock ticket clapperboard camera party-popper scale video globe coffee chart-column route audio-lines spell-check
notebook-pen list-checks timer award heart puzzle split history hourglass landmark newspaper wrench quote megaphone circle-help
footprints menu ellipsis undo-2 skip-forward gauge palette shirt apple calendar-days tree-pine bus smartphone captions
badge-check book-marked circle-play mic-off share-2 arrow-up-right circle-alert thumbs-up thumbs-down hand-helping contrast a-large-small
`.trim().split(/\s+/);

const require = createRequire(import.meta.url);
const dir = path.join(path.dirname(require.resolve('lucide-static/package.json')), 'icons');
const out = {};
const missing = [];
for (const name of [...new Set(NAMES)].sort()) {
  const file = path.join(dir, name + '.svg');
  if (!fs.existsSync(file)) { missing.push(name); continue; }
  const svg = fs.readFileSync(file, 'utf8');
  out[name] = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '').trim();
}
if (missing.length) { console.error('找不到這些圖示：' + missing.join(', ')); process.exit(1); }

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const body = Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n');
fs.writeFileSync(path.join(root, 'js/ui/icons.js'), `// 這個檔案由 tools/gen-icons.mjs 產生，請不要手動修改。
// 圖示來自 Lucide（https://lucide.dev），ISC 授權。每個值是 24x24 SVG 的內容。
export const ICONS = {
${body}
};
`);
console.log(`已產生 ${Object.keys(out).length} 個圖示`);
