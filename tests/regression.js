/* Regression checks for behavior outside the ?test=1 manual examples:
 * physical keyboard, power off, clearing and error paths (ISSUES.md I14-I19). */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

const el = () => ({
  textContent: '', hidden: false,
  classList: { toggle() {} }, addEventListener() {},
});
const buttons = {};
for (const m of fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .matchAll(/data-key="([^"]+)"(?:\s+data-shift="([^"]+)")?/g)) {
  buttons[m[1]] = { dataset: { key: m[1], shift: m[2] } };
}
const ids = {};
const store = {};
global.document = {
  readyState: 'complete',
  getElementById: id => (ids[id] = ids[id] || el()),
  querySelector: sel => buttons[(sel.match(/data-key="([^"]+)"/) || [])[1]] || null,
  querySelectorAll: () => [],
  addEventListener() {},
};
global.window = {
  location: { search: '' },
  sessionStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; },
  },
  addEventListener() {},
};

/* app.js is one closure: inject an export just before it closes. */
const src = fs.readFileSync(path.join(root, 'app.js'), 'utf8').replace(/\}\)\(window\);\s*$/,
  'globalThis.app = { state: function () { return state; }, reset: function () { state = defaultState(); render(); },' +
  ' down: handleKeyboard, up: handleKeyup, click: handleClick, handleKey: handleKey, dispatch: dispatch,' +
  ' format: formatValue, load: loadState };\n})(window);');
eval(src);
const app = global.app;

const ev = (key, code, extra) => Object.assign({ key, code, preventDefault() {} }, extra);
const tap = () => { app.down(ev('Shift', 'ShiftLeft', { shiftKey: true })); app.up(ev('Shift', 'ShiftLeft')); };
const type = (key, code) => app.down(ev(key, code || (/\d/.test(key) ? 'Digit' + key : '')));
/* a character typed while physically holding Shift */
const held = (key, code) => {
  app.down(ev('Shift', 'ShiftLeft', { shiftKey: true }));
  app.down(ev(key, code, { shiftKey: true }));
  app.up(ev('Shift', 'ShiftLeft'));
};
const click = (name, extra) => app.click(Object.assign({ target: { closest: () => buttons[name] } }, extra));
const lcd = () => ids['lcd-text'].textContent;
const s = () => app.state();

let total = 0, failed = 0;
function check(name, run, expected) {
  app.reset();
  total++;
  let actual;
  try { actual = run(); } catch (e) { actual = 'threw ' + e.message; }
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failed++;
  console.log(ok ? 'PASS ' : 'FAIL ', name, ok ? '' : `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

check('Shift+"=" types plus', () => { type('2'); held('+', 'Equal'); type('3'); type('Enter'); return [lcd(), s().shiftArmed]; }, ['5.00', false]);
check('Shift+8 types times', () => { type('4'); held('*', 'Digit8'); type('3'); type('Enter'); return lcd(); }, '12.00');
check('Shift+5 types percent', () => { type('5'); held('%', 'Digit5'); return lcd(); }, '0.05');
check('tap Shift arms, second tap disarms', () => { tap(); const a = s().shiftArmed; tap(); return [a, s().shiftArmed]; }, [true, false]);
check('tap Shift then digit runs yellow function', () => { type('5'); tap(); type('3'); return [lcd(), s().shiftArmed]; }, ['120.00', false]);
check('held Shift+digit runs yellow function', () => { type('5'); held('#', 'Digit3'); return [lcd(), s().shiftArmed]; }, ['120.00', false]);
check('layouts that need Shift for digits', () => { held('5', 'Digit5'); return [lcd(), s().shiftArmed]; }, ['5', false]);
check('held Shift+x is sigma minus', () => { type('4'); type('x'); type('4'); held('X', 'KeyX'); return s().stats.n; }, 0);
check('held Shift+click runs yellow function', () => { type('9'); app.down(ev('Shift', 'ShiftLeft')); click('SUB', { shiftKey: true }); app.up(ev('Shift', 'ShiftLeft')); return [lcd(), s().shiftArmed]; }, ['3.00', false]);
check('Ctrl+Shift chord does not arm', () => { app.down(ev('Shift', 'ShiftLeft')); app.down(ev('Control', 'ControlLeft', { ctrlKey: true })); app.up(ev('Shift', 'ShiftLeft')); return s().shiftArmed; }, false);
check('letter shortcut without a key consumes Shift', () => { type('9'); tap(); type('s'); return [lcd(), s().shiftArmed]; }, ['3.00', false]);

check('failed CST solve keeps CST', () => { Object.assign(s(), { CST: 50, PRC: 10, MAR: -100, marginBasis: 'MU', displayVal: 7 }); app.dispatch.CST(); return [lcd(), s().CST]; }, ['OFLO', 50]);
check('failed PRC solve keeps PRC', () => { Object.assign(s(), { CST: 10, PRC: 50, MAR: 100, displayVal: 7 }); app.dispatch.PRC(); return [lcd(), s().PRC]; }, ['OFLO', 50]);
check('successful CST solve stores CST', () => { Object.assign(s(), { PRC: 20, MAR: 25 }); app.dispatch.CST(); return [lcd(), s().CST]; }, ['15.00', 15]);
check('overflowing EFF solve keeps EFF', () => { Object.assign(s(), { IYR: 1e7, EFF: 5, PYR: 999 }); app.dispatch.EFF(); return [lcd(), s().EFF]; }, ['OFLO', 5]);

const setModes = () => { Object.assign(s().modes, { annuity: 'BEGIN', disp: 4, sep: ',' }); s().PYR = 4; s().N = 360; s().M = 9; };
const kept = () => [s().modes.annuity, s().modes.disp, s().modes.sep, s().PYR, s().N, s().M];
check('power off/on keeps modes, clears memory', () => { setModes(); app.dispatch.OFF(); const off = lcd(); app.handleKey('CLEAR'); return [off, kept()]; }, ['', ['BEGIN', 4, ',', 4, 0, 0]]);
check('modes survive a reload while off', () => { setModes(); app.dispatch.OFF(); const saved = app.load(); return [saved.power, saved.modes.disp, saved.PYR, saved.N]; }, [false, 4, 4, 0]);
check('CLEAR ALL keeps modes and P/YR', () => { setModes(); app.dispatch.CLEARALL(); return kept(); }, ['BEGIN', 4, ',', 4, 0, 0]);

check('negative values rounding to zero drop the sign', () => [app.format(-0.001, 2, '.'), app.format(-0.4, 0, '.'), app.format(-0.005, 2, '.')], ['0.00', '0', '-0.01']);
check('+/- toggles an empty exponent sign', () => { type('1'); click('NEGATE', { shiftKey: true }); const seen = []; for (let i = 0; i < 3; i++) { click('NEGATE'); seen.push(s().entry); } return seen; }, ['1e-', '1e', '1e-']);

console.log('---', (total - failed) + '/' + total, 'pass');
process.exitCode = failed ? 1 : 0;
