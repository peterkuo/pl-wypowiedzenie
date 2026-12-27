'use strict';

// (A) Region-locked Poland employment calculation core (Kodeks pracy).
// Pure functions only — safe in both browser and Node.js test environments.
const LAW_META = Object.freeze({
  region: 'PL',
  taxYear: '2025-2026',
  effectiveFrom: '2025-02-01',
  reviewDue: '2026-12-31',
  authority: 'Ministerstwo Rodziny, Pracy i Polityki Społecznej (Kodeks pracy)',
  officialUrl: 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19740240141'
});

const ETAT_OPTIONS = Object.freeze({
  '1/1': { ratio: 1, label: '1/1', hoursPerDay: 8 },
  '3/4': { ratio: 0.75, label: '3/4', hoursPerDay: 6 },
  '1/2': { ratio: 0.5, label: '1/2', hoursPerDay: 4 },
  '1/3': { ratio: 1 / 3, label: '1/3', hoursPerDay: 8 / 3 },
  '1/4': { ratio: 0.25, label: '1/4', hoursPerDay: 2 }
});

// Official Polish holiday / ekwiwalent coefficient tables (współczynnik ekwiwalentowy).
const COEFF_TABLE = Object.freeze({
  '2025-01': { '1/1': 20.83, '3/4': 15.62, '1/2': 10.42, '1/3': 6.94, '1/4': 5.21 },
  '2025':    { '1/1': 20.75, '3/4': 15.56, '1/2': 10.38, '1/3': 6.92, '1/4': 5.19 },
  '2026':    { '1/1': 20.92, '3/4': 15.69, '1/2': 10.46, '1/3': 6.97, '1/4': 5.23 }
});

function isLawReviewDue(todayIso) {
  const iso = String(todayIso || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return iso > LAW_META.reviewDue;
}

function parseIsoDateUTC(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) return null;
  return dt;
}

function formatIsoDateUTC(dt) {
  if (!(dt instanceof Date) || Number.isNaN(dt.getTime())) return '';
  const y = String(dt.getUTCFullYear()).padStart(4, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysUTC(dt, days) {
  return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate() + days));
}

function endOfMonthUTC(year, monthIndex0) {
  return new Date(Date.UTC(year, monthIndex0 + 1, 0));
}

// Compute complete calendar years, months, days between startDate and endDate (inclusive of end day if end >= start).
function diffCalendarYMD(startIso, endIso) {
  const s = parseIsoDateUTC(startIso);
  const e = parseIsoDateUTC(endIso);
  if (!s || !e || e < s) return { years: 0, months: 0, days: 0, totalMonthsApprox: 0, totalDays: 0, valid: Boolean(s && e && e >= s) };

  let years = e.getUTCFullYear() - s.getUTCFullYear();
  let months = e.getUTCMonth() - s.getUTCMonth();
  let days = e.getUTCDate() - s.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = endOfMonthUTC(e.getUTCFullYear(), e.getUTCMonth() - 1).getUTCDate();
    days += prevMonthEnd;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const totalDays = Math.round((e.getTime() - s.getTime()) / 86400000);
  const totalMonthsApprox = years * 12 + months;
  return { years, months, days, totalMonthsApprox, totalDays, valid: true };
}

// Check whether targetDate >= startDate + addMonths (clamped to month-end if needed).
function hasReachedTenureMonths(hireIso, checkIso, targetMonths) {
  const s = parseIsoDateUTC(hireIso);
  const c = parseIsoDateUTC(checkIso);
  if (!s || !c || c < s) return false;
  const targetYear = s.getUTCFullYear();
  const targetMonth = s.getUTCMonth() + targetMonths;
  const lastDay = endOfMonthUTC(targetYear, targetMonth).getUTCDate();
  const anniversary = new Date(Date.UTC(targetYear, targetMonth, Math.min(s.getUTCDate(), lastDay)));
  // In Polish labor law (Art. 112 KC / Kodeks pracy), e.g., hired 2026-01-01 reaches 6 months at end of 2026-06-30;
  // by 2026-07-01 they have definitely completed 6 months; on 2026-06-30 (day before anniversary) 6m is completed at 24:00.
  const threshold = addDaysUTC(anniversary, -1);
  return c >= threshold;
}

// Anonymous Gregorian algorithm for Easter Sunday (UTC).
function getEasterSundayUTC(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

// Official Polish public holidays (dni ustawowo wolne od pracy), including 2025+ Wigilia (12-24).
function getPolishHolidaysSet(year) {
  const fixed = [
    `${year}-01-01`, // Nowy Rok
    `${year}-01-06`, // Trzech Króli
    `${year}-05-01`, // Święto Pracy
    `${year}-05-03`, // Święto Konstytucji 3 Maja
    `${year}-08-15`, // Wniebowzięcie NMP
    `${year}-11-01`, // Wszystkich Świętych
    `${year}-11-11`, // Narodowe Święto Niepodległości
    `${year}-12-25`, // Pierwszy dzień Bożego Narodzenia
    `${year}-12-26`  // Drugi dzień Bożego Narodzenia
  ];
  if (year >= 2025) {
    fixed.push(`${year}-12-24`); // Wigilia Bożego Narodzenia (effective Feb 2025)
  }
  const easter = getEasterSundayUTC(year);
  const easterMon = addDaysUTC(easter, 1);
  const pentecost = addDaysUTC(easter, 49);
  const corpusChristi = addDaysUTC(easter, 60);
  fixed.push(
    formatIsoDateUTC(easter),
    formatIsoDateUTC(easterMon),
    formatIsoDateUTC(pentecost),
    formatIsoDateUTC(corpusChristi)
  );
  return new Set(fixed);
}

// Count 3 working days (dni robocze: Mon-Sat excluding statutory holidays, Art. 34 KP).
function addWorkingDaysPL(startDate, count) {
  let cursor = startDate;
  let remaining = count;
  const holidayCache = new Map();
  const isHoliday = dt => {
    const y = dt.getUTCFullYear();
    if (!holidayCache.has(y)) holidayCache.set(y, getPolishHolidaysSet(y));
    return holidayCache.get(y).has(formatIsoDateUTC(dt));
  };
  while (remaining > 0) {
    cursor = addDaysUTC(cursor, 1);
    const dow = cursor.getUTCDay(); // 0 = Sunday
    if (dow !== 0 && !isHoliday(cursor)) {
      remaining -= 1;
    }
  }
  return cursor;
}

function computeEndForWeeks(noticeDt, weeks) {
  const dow = noticeDt.getUTCDay(); // 0=Sun..6=Sat
  const daysToSaturday = (6 - dow + 7) % 7;
  // First full calendar week begins the Sunday after noticeDt (or if noticeDt is Sunday, still ends Saturday + 7*weeks? Wait:
  // If noticeDt is Sat -> daysToSaturday=0 -> + 7*weeks ends on Saturday of week N.
  // If noticeDt is Sun -> daysToSaturday=6 -> + 7*weeks ends on Saturday of week N+1, giving full N weeks starting next Sunday! Wait:
  // Wait: Art 30 § 2^1 KP: week-based notice ends on Saturday. If delivered on Sunday 2026-03-08, 1 full week is Mon/Sun 03-15..03-21,
  // 2 full weeks is 03-15..03-28. Notice daysToSaturday=6 -> 03-08 + 6 + 14 = 03-28!
  // If delivered on Wed 2026-03-04: daysToSaturday=3 (Sat 03-07) -> +14 = Sat 03-21! Exact!
  return addDaysUTC(noticeDt, daysToSaturday + weeks * 7);
}

function computeEndForMonths(noticeDt, months) {
  return endOfMonthUTC(noticeDt.getUTCFullYear(), noticeDt.getUTCMonth() + months);
}

function evaluateNoticePeriod({
  contractType = 'standard',     // 'standard' | 'probation'
  probationBand = '3m',          // '<=2w' | '<3m' | '3m'
  hireDate = '2024-03-01',
  noticeDate = '2026-03-04',
  shorten3m = false              // Art. 36^1 KP employer shortening (3m -> 1m)
} = {}) {
  const noticeDt = parseIsoDateUTC(noticeDate);
  const hireDt = parseIsoDateUTC(hireDate);
  if (!noticeDt) {
    return { valid: false, error: 'invalid_notice_date' };
  }
  if (contractType === 'standard' && (!hireDt || hireDt > noticeDt)) {
    return { valid: false, error: !hireDt ? 'invalid_hire_date' : 'hire_after_notice' };
  }

  const tenureAtNotice = hireDt && hireDt <= noticeDt ? diffCalendarYMD(hireDate, noticeDate) : null;

  let periodUnit = 'months'; // 'working_days' | 'weeks' | 'months'
  let periodValue = 1;
  let article = 'Art. 36 § 1 KP';
  let startDt = addDaysUTC(noticeDt, 1);
  let endDt = noticeDt;
  let thresholdCrossedWarning = false;
  let originalMonthsBeforeShorten = null;

  if (contractType === 'probation') {
    article = 'Art. 34 KP';
    if (probationBand === '<=2w') {
      periodUnit = 'working_days';
      periodValue = 3;
      startDt = addWorkingDaysPL(noticeDt, 1);
      endDt = addWorkingDaysPL(noticeDt, 3);
    } else if (probationBand === '<3m') {
      periodUnit = 'weeks';
      periodValue = 1;
      const dow = noticeDt.getUTCDay();
      startDt = addDaysUTC(noticeDt, dow === 0 ? 7 : ((7 - dow) % 7));
      endDt = computeEndForWeeks(noticeDt, 1);
    } else {
      periodUnit = 'weeks';
      periodValue = 2;
      const dow = noticeDt.getUTCDay();
      startDt = addDaysUTC(noticeDt, dow === 0 ? 7 : ((7 - dow) % 7));
      endDt = computeEndForWeeks(noticeDt, 2);
    }
  } else {
    // Standard (umowa na czas nieokreślony / określony)
    const has3yAtNotice = hasReachedTenureMonths(hireDate, noticeDate, 36);
    const has6mAtNotice = hasReachedTenureMonths(hireDate, noticeDate, 6);

    // Check provisional end date to test SN case-law (tenure includes notice period itself).
    let baseMonths = 0;
    let baseWeeks = 0;
    if (has3yAtNotice) {
      baseMonths = 3;
    } else if (has6mAtNotice) {
      baseMonths = 1;
      const endIf1m = formatIsoDateUTC(computeEndForMonths(noticeDt, 1));
      if (hasReachedTenureMonths(hireDate, endIf1m, 36)) {
        baseMonths = 3;
        thresholdCrossedWarning = true;
      }
    } else {
      baseWeeks = 2;
      const endIf2w = formatIsoDateUTC(computeEndForWeeks(noticeDt, 2));
      if (hasReachedTenureMonths(hireDate, endIf2w, 6)) {
        baseMonths = 1;
        baseWeeks = 0;
        thresholdCrossedWarning = true;
        // Double-check if even 1m wouldn't happen simultaneously with 3y (impossible unless huge jump, safe).
      }
    }

    if (baseWeeks > 0) {
      periodUnit = 'weeks';
      periodValue = baseWeeks;
      // Week-based notice starts on the Sunday following notice delivery (or next Sunday if delivered on Sunday).
      const dow = noticeDt.getUTCDay();
      startDt = addDaysUTC(noticeDt, dow === 0 ? 7 : (7 - dow));
      endDt = computeEndForWeeks(noticeDt, baseWeeks);
    } else {
      periodUnit = 'months';
      if (baseMonths === 3 && shorten3m) {
        originalMonthsBeforeShorten = 3;
        periodValue = 1;
        article = 'Art. 36¹ § 1 KP';
      } else {
        periodValue = baseMonths;
      }
      startDt = new Date(Date.UTC(noticeDt.getUTCFullYear(), noticeDt.getUTCMonth() + 1, 1));
      endDt = computeEndForMonths(noticeDt, periodValue);
    }
  }

  const endDateIso = formatIsoDateUTC(endDt);
  const startDateIso = formatIsoDateUTC(startDt);
  const calendarDays = Math.round((endDt.getTime() - noticeDt.getTime()) / 86400000);
  const tenureAtEnd = hireDt && hireDt <= endDt ? diffCalendarYMD(hireDate, endDateIso) : null;

  return {
    valid: true,
    contractType,
    probationBand,
    article,
    noticeDate,
    startDate: startDateIso,
    endDate: endDateIso,
    endDayOfWeek: endDt.getUTCDay(), // 0=Sun..6=Sat
    periodUnit,
    periodValue,
    calendarDays,
    tenureAtNotice,
    tenureAtEnd,
    thresholdCrossedWarning,
    shortenedCompensationMonths: originalMonthsBeforeShorten ? 2 : 0
  };
}

function getCoefficientForDate(endDateIso, etatKey = '1/1') {
  const etat = ETAT_OPTIONS[etatKey] ? etatKey : '1/1';
  const iso = String(endDateIso || '');
  const year = Number(iso.slice(0, 4)) || 2026;
  const month = Number(iso.slice(5, 7)) || 1;
  let tableKey = '2026';
  if (year === 2025 && month === 1) tableKey = '2025-01';
  else if (year <= 2025) tableKey = '2025';
  else tableKey = '2026';
  const coeff = COEFF_TABLE[tableKey][etat];
  return { coeff, tableKey, etat };
}

function parsePlnGrosze(raw) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0) return 0;
    return Math.min(9999999999, Math.round(raw * 100));
  }
  const cleaned = String(raw ?? '').replace(/[złPLN\s\u00A0]/gi, '').trim();
  if (!cleaned) return 0;
  const lastDot = cleaned.lastIndexOf('.');
  const lastComma = cleaned.lastIndexOf(',');
  let normalized = cleaned;
  if (lastComma > lastDot) {
    normalized = cleaned.replaceAll('.', '').replace(',', '.');
  } else if (lastDot > lastComma) {
    normalized = cleaned.replaceAll(',', '');
  } else {
    normalized = cleaned.replace(',', '.');
  }
  const val = Number.parseFloat(normalized);
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.min(9999999999, Math.round(val * 100));
}

function parsePositiveNum(raw, max = 10000) {
  const cleaned = String(raw ?? '').trim().replace(',', '.');
  const val = Number.parseFloat(cleaned);
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.min(max, Math.round(val * 100) / 100);
}

// Calculate unused annual leave cash equivalent (Ekwiwalent pieniężny za urlop, Art. 171 KP).
// Uses integer grosze (1 PLN = 100 groszy) throughout to guarantee deterministic rounding.
function calculateEkwiwalent({
  salaryGrosze = 0,
  variableGrosze = 0,
  etatKey = '1/1',
  leaveMode = 'days',       // 'days' (1 day = 8h per Art. 154^2 § 2 KP) | 'hours'
  leaveAmount = 0,
  endDateIso = '2026-04-30',
  customCoeff = null
} = {}) {
  const baseSalary = Math.max(0, Math.round(Number(salaryGrosze) || 0));
  const baseVariable = Math.max(0, Math.round(Number(variableGrosze) || 0));
  const totalBaseGrosze = baseSalary + baseVariable;

  const autoCoeffInfo = getCoefficientForDate(endDateIso, etatKey);
  const usedCustomCoeff = customCoeff !== null && customCoeff > 0 && Number.isFinite(customCoeff);
  const coeff = usedCustomCoeff ? Math.round(customCoeff * 100) / 100 : autoCoeffInfo.coeff;

  const cleanAmount = Math.max(0, Number(leaveAmount) || 0);
  const totalHours = leaveMode === 'hours' ? cleanAmount : Math.round(cleanAmount * 8 * 100) / 100;

  // Step 1: Daily rate (rounded to 1 grosz)
  const dailyGrosze = coeff > 0 ? Math.round(totalBaseGrosze / coeff) : 0;
  // Step 2: Hourly rate = daily rate / 8h daily norm (rounded to 1 grosz)
  const hourlyGrosze = Math.round(dailyGrosze / 8);
  // Step 3: Total gross ekwiwalent = hourly rate * unused leave hours
  const totalGrosze = Math.round(hourlyGrosze * totalHours);

  // Conservative approximate net guidance (~78% typical after ZUS 13.71% + health 9% + PIT 12%).
  const estNetLowGrosze = Math.round(totalGrosze * 0.72);
  const estNetHighGrosze = Math.round(totalGrosze * 0.80);

  return {
    totalBaseGrosze,
    coeff,
    coeffYearKey: usedCustomCoeff ? 'custom' : autoCoeffInfo.tableKey,
    etat: autoCoeffInfo.etat,
    totalHours,
    dailyGrosze,
    hourlyGrosze,
    totalGrosze,
    estNetLowGrosze,
    estNetHighGrosze
  };
}

// Formula-injection protection for CSV exports (R190).
function escapeCsvCell(value) {
  let str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  if (/[",;\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

const calcExports = {
  LAW_META,
  ETAT_OPTIONS,
  COEFF_TABLE,
  isLawReviewDue,
  parseIsoDateUTC,
  formatIsoDateUTC,
  addDaysUTC,
  endOfMonthUTC,
  diffCalendarYMD,
  hasReachedTenureMonths,
  getEasterSundayUTC,
  getPolishHolidaysSet,
  addWorkingDaysPL,
  evaluateNoticePeriod,
  getCoefficientForDate,
  parsePlnGrosze,
  parsePositiveNum,
  calculateEkwiwalent,
  escapeCsvCell
};

if (typeof window !== 'undefined') {
  window.PLCalc = calcExports;
}
if (typeof module !== 'undefined') {
  module.exports = calcExports;
}
