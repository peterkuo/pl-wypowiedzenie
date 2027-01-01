import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  const rel = read('version.js').match(/RELEASE\s*=\s*'([^']+)'/)?.[1];
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, rel);
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="pl"[^>]*\bdata-region="PL"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msNoticeVal"/);
  assert.match(html, /id="msJobSearchVal"/);
  assert.match(html, /id="msEkwVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual pl + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const plKeys = Object.keys(messages.pl).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, plKeys);
  assert.deepStrictEqual(zhKeys, plKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.pl[field], `Missing pl.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel', 'fixedVersion']) {
    assert.ok(messages.pl[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('All 34 independent-hand-calculation Oracles match BOTH computePlWypowiedzenie AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computePlWypowiedzenie(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects invalid enums, out-of-range tenure/days/salary, bad noticeDate, and out-of-window dates', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, contractType: 'b2b' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, tenureMonths: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, tenureMonths: '601' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, tenureMonths: '12.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, probationDuration: '6m' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, terminatedBy: 'mutual' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, noticeDate: '2026-02-30' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, noticeDate: '2024-12-31' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, noticeDate: '2028-01-01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyGrossPln: '-10.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyGrossPln: '8,500.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyGrossPln: '8500.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, unusedLeaveDays: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, unusedLeaveDays: '101' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, fteRatio: '2_3' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computePlWypowiedzenie(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('pl-wypowiedzenie', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/pl-wypowiedzenie/');
  assert.equal(shell.getCleanShareUrl('pl-wypowiedzenie', { protocol: 'https:', origin: 'https://example.test', pathname: '/pl-wypowiedzenie/' }), 'https://example.test/pl-wypowiedzenie/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, terminatedBy: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computePlWypowiedzenie(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
