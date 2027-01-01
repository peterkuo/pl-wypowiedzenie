/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.plWypowiedzenieCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('pl-wypowiedzenie: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "pl-wypowiedzenie-2026",
    region: "PL",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Ministerstwo Rodziny, Pracy i Polityki Społecznej / Państwowa Inspekcja Pracy (Kodeks pracy)",
    officialUrl: "https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141",
    currency: "PLN",
    timeZone: "Europe/Warsaw"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'pl-wypowiedzenie-state-v2',
    mirrorV2: 'pl-wypowiedzenie-mirror-v2',
    optIn: 'pl-wypowiedzenie-optin-v2',
    optInGen: 'pl-wypowiedzenie-optingen-v2',
    lang: 'pl-wypowiedzenie-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "contractType": "indefinite_or_fixed",
  "tenureMonths": "18",
  "probationDuration": "eq_3m",
  "terminatedBy": "employer",
  "noticeDate": "2026-03-10",
  "monthlyGrossPln": "8500.00",
  "unusedLeaveDays": "6",
  "fteRatio": "1_1"
});

  const PRESETS = Object.freeze({
  "std1m": {
    "contractType": "indefinite_or_fixed",
    "tenureMonths": "18",
    "probationDuration": "eq_3m",
    "terminatedBy": "employer",
    "noticeDate": "2026-03-10",
    "monthlyGrossPln": "8500.00",
    "unusedLeaveDays": "6",
    "fteRatio": "1_1"
  },
  "std2w": {
    "contractType": "indefinite_or_fixed",
    "tenureMonths": "4",
    "probationDuration": "eq_3m",
    "terminatedBy": "employer",
    "noticeDate": "2026-03-04",
    "monthlyGrossPln": "6200.00",
    "unusedLeaveDays": "3",
    "fteRatio": "1_1"
  },
  "std3m": {
    "contractType": "indefinite_or_fixed",
    "tenureMonths": "36",
    "probationDuration": "eq_3m",
    "terminatedBy": "employer",
    "noticeDate": "2026-03-15",
    "monthlyGrossPln": "12000.00",
    "unusedLeaveDays": "10",
    "fteRatio": "1_1"
  },
  "resign3m": {
    "contractType": "indefinite_or_fixed",
    "tenureMonths": "36",
    "probationDuration": "eq_3m",
    "terminatedBy": "employee",
    "noticeDate": "2026-03-15",
    "monthlyGrossPln": "12000.00",
    "unusedLeaveDays": "10",
    "fteRatio": "1_1"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computePlWypowiedzenie: evaluate,
    evaluateRuntimeWithDrafts
  });
});
