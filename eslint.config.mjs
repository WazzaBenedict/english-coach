// ESLint 設定：抓沒宣告的變數、沒用到的匯入，以及會讓資料外洩或難以維護的寫法。
import js from '@eslint/js';
import globals from 'globals';

const rules = {
  'no-unused-vars': ['error', { args: 'after-used', argsIgnorePattern: '^_', caughtErrors: 'none' }],
  'no-var': 'error',
  'prefer-const': 'error',
  eqeqeq: ['error', 'always'],
  'no-implicit-globals': 'error',
  'no-eval': 'error',
  'no-new-func': 'error',
  'no-shadow': 'error',
  'no-useless-assignment': 'error',
  // 畫面一律用 h() 建立節點。不用 innerHTML，課文或使用者輸入就不會被當成程式執行。
  'no-restricted-properties': ['error',
    { property: 'innerHTML', message: '用 js/ui/dom.js 的 h() 或 mount() 建立節點。' },
    { property: 'outerHTML', message: '用 js/ui/dom.js 的 h() 或 mount() 建立節點。' },
    { property: 'insertAdjacentHTML', message: '用 js/ui/dom.js 的 h() 或 mount() 建立節點。' }],
};

export default [
  { ignores: ['node_modules/', 'sw.js'] },
  js.configs.recommended,
  { files: ['js/**/*.js', 'data/**/*.js'], languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.browser }, rules },
  // 核心邏輯和教材不能碰畫面：這樣才能在 Node 裡直接測
  { files: ['js/core/**/*.js', 'data/**/*.js'], rules: { 'no-restricted-imports': ['error', { patterns: [{ group: ['**/ui/*', '**/views/*'], message: '核心邏輯和教材不能匯入畫面的程式。' }] }] } },
  // el.append(null) 會在畫面上印出「null」，所以畫面的程式一律用 dom.js 的 add()
  { files: ['js/ui/**/*.js', 'js/views/**/*.js', 'js/main.js'], ignores: ['js/ui/dom.js'], rules: { 'no-restricted-syntax': ['error', { selector: "CallExpression[callee.property.name=/^(append|prepend|replaceChildren)$/]", message: '用 js/ui/dom.js 的 add() 或 mount()，它們會略過 null。' }] } },
  { files: ['js/theme.js'], languageOptions: { sourceType: 'script' }, rules: { 'no-implicit-globals': 'off' } },
  { files: ['tests/**/*.{js,mjs}', 'tools/**/*.mjs', '*.mjs'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.node, ...globals.browser } }, rules },
];
