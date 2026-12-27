'use strict';

(() => {
  const STORAGE_KEY = 'pl-wypowiedzenie.state.v1';
  const LANG_KEY = 'pl-wypowiedzenie.language';
  const SCHEMA_VERSION = 1;

  const SAMPLES = {
    standard: {
      contractType: 'standard',
      probationBand: '3m',
      hireDate: '2024-03-01',
      noticeDate: '2026-03-04',
      shorten3m: false,
      salaryGrosze: 850000,   // 8 500,00 PLN
      variableGrosze: 0,
      etatKey: '1/1',
      leaveMode: 'days',
      leaveAmount: 6,
      customCoeff: null
    },
    short: {
      contractType: 'standard',
      probationBand: '3m',
      hireDate: '2025-11-15',
      noticeDate: '2026-03-04',
      shorten3m: false,
      salaryGrosze: 620000,   // 6 200,00 PLN
      variableGrosze: 0,
      etatKey: '1/1',
      leaveMode: 'days',
      leaveAmount: 3,
      customCoeff: null
    },
    long: {
      contractType: 'standard',
      probationBand: '3m',
      hireDate: '2020-06-01',
      noticeDate: '2026-03-04',
      shorten3m: false,
      salaryGrosze: 1200000,  // 12 000,00 PLN
      variableGrosze: 80000,  // 800,00 PLN avg variable bonus
      etatKey: '1/1',
      leaveMode: 'days',
      leaveAmount: 10,
      customCoeff: null
    }
  };

  let sampleCycleIndex = 0;

  function defaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      ...SAMPLES.standard
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      return { ...defaultState(), ...parsed, schemaVersion: SCHEMA_VERSION };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let lastUndoSnapshot = null;
  let activeTab = 'inputs';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  const el = id => document.getElementById(id);

  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');
  let toastTimer = 0;

  function showToast(message, { undoState = null, durationMs = 2600 } = {}) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    if (toastUndo && undoState) {
      lastUndoSnapshot = undoState;
      toastUndo.hidden = false;
    } else if (toastUndo) {
      lastUndoSnapshot = null;
      toastUndo.hidden = true;
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
      lastUndoSnapshot = null;
      if (toastUndo) toastUndo.hidden = true;
    }, undoState ? 5000 : durationMs);
  }

  if (toastUndo) {
    toastUndo.onclick = () => {
      if (!lastUndoSnapshot) return;
      state = { ...lastUndoSnapshot };
      lastUndoSnapshot = null;
      saveState();
      syncFormFromState();
      render();
      showToast(currentMessages().restored);
    };
  }

  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function currentMessages() {
    return messages[currentLang()] || messages.en;
  }

  function formatPln(grosze, lang) {
    const val = Math.round(grosze) / 100;
    try {
      return new Intl.NumberFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(val) + ' zł';
    } catch {
      return val.toFixed(2).replace('.', ',') + ' zł';
    }
  }

  function formatPlnInput(grosze) {
    if (!grosze) return '';
    return (grosze / 100).toFixed(2).replace('.', ',');
  }

  function formatDateWithDow(iso, dow, t, lang) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    const dateLabel = lang === 'pl' ? `${d}.${m}.${y}` : iso;
    const dowLabel = Number.isInteger(dow) ? t[`dow${dow}`] : '';
    return dowLabel ? `${dateLabel} (${dowLabel})` : dateLabel;
  }

  function formatTenure(ymd, t, lang) {
    if (!ymd || !ymd.valid) return '—';
    const parts = [];
    if (ymd.years > 0) {
      let unit = t.unitYears;
      if (lang === 'pl') {
        const mod10 = ymd.years % 10;
        const mod100 = ymd.years % 100;
        if (ymd.years === 1) unit = t.unitYear;
        else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) unit = t.unitYears24;
      } else if (ymd.years === 1) {
        unit = t.unitYear;
      }
      parts.push(`${ymd.years} ${unit}`);
    }
    if (ymd.months > 0) parts.push(`${ymd.months} ${t.unitMonthShort}`);
    if (ymd.days > 0 || parts.length === 0) parts.push(`${ymd.days} ${t.unitDayShort}`);
    return parts.join(' ');
  }

  function formatPeriod(notice, t) {
    if (!notice || !notice.valid) return '—';
    if (notice.periodUnit === 'working_days') return `${notice.periodValue} ${t.unitWorkDays}`;
    if (notice.periodUnit === 'weeks') return `${notice.periodValue} ${t.unitWeeks}`;
    return `${notice.periodValue} ${t.unitMonths}`;
  }

  function switchTab(tab) {
    activeTab = tab === 'result' ? 'result' : 'inputs';
    const isInputs = activeTab === 'inputs';
    el('tabInputs').setAttribute('aria-selected', String(isInputs));
    el('tabResult').setAttribute('aria-selected', String(!isInputs));
    el('panelInputs').classList.toggle('is-active', isInputs);
    el('panelResult').classList.toggle('is-active', !isInputs);
    const strip = el('mobileStrip');
    if (strip) strip.hidden = !isInputs;
  }

  el('tabInputs').onclick = () => switchTab('inputs');
  el('tabResult').onclick = () => switchTab('result');
  el('stripOpenResult').onclick = () => switchTab('result');

  function syncFormFromState() {
    el('typeStandard').classList.toggle('is-selected', state.contractType === 'standard');
    el('typeProbation').classList.toggle('is-selected', state.contractType === 'probation');
    el('probationWrap').hidden = state.contractType !== 'probation';
    el('hireDateField').hidden = state.contractType === 'probation';
    el('probationBand').value = state.probationBand;
    el('hireDate').value = state.hireDate;
    el('noticeDate').value = state.noticeDate;
    el('salaryPln').value = formatPlnInput(state.salaryGrosze);
    el('etatSelect').value = state.etatKey;
    el('leaveAmount').value = state.leaveAmount > 0 ? String(state.leaveAmount) : '';
    el('unitDaysBtn').classList.toggle('is-selected', state.leaveMode === 'days');
    el('unitHoursBtn').classList.toggle('is-selected', state.leaveMode === 'hours');
    el('variablePln').value = formatPlnInput(state.variableGrosze);
    el('customCoeff').value = state.customCoeff ? String(state.customCoeff) : '';
    el('shorten3m').checked = Boolean(state.shorten3m);
  }

  function computeSnapshot() {
    const notice = window.PLCalc.evaluateNoticePeriod({
      contractType: state.contractType,
      probationBand: state.probationBand,
      hireDate: state.hireDate,
      noticeDate: state.noticeDate,
      shorten3m: state.shorten3m
    });
    const endDateIso = notice.valid ? notice.endDate : state.noticeDate;
    const ekw = window.PLCalc.calculateEkwiwalent({
      salaryGrosze: state.salaryGrosze,
      variableGrosze: state.variableGrosze,
      etatKey: state.etatKey,
      leaveMode: state.leaveMode,
      leaveAmount: state.leaveAmount,
      endDateIso,
      customCoeff: state.customCoeff
    });
    return { notice, ekw };
  }

  function render() {
    const lang = currentLang();
    const t = currentMessages();
    const { notice, ekw } = computeSnapshot();

    // Check R130 LAW_META.reviewDue against today's UTC date
    const todayIso = new Date().toISOString().slice(0, 10);
    const duePassed = window.PLCalc.isLawReviewDue(todayIso);
    const banner = el('lawReviewBanner');
    if (banner) {
      banner.hidden = !duePassed;
      if (duePassed) {
        el('lawReviewText').textContent = t.reviewBanner.replace('{due}', window.PLCalc.LAW_META.reviewDue);
      }
    }

    const errBox = el('dateError');
    if (!notice.valid) {
      errBox.hidden = false;
      errBox.textContent = notice.error === 'hire_after_notice' ? t.errorHireAfterNotice : t.errorInvalidDate;
    } else {
      errBox.hidden = true;
    }

    const periodText = notice.valid ? formatPeriod(notice, t) : '—';
    const endDateText = notice.valid ? formatDateWithDow(notice.endDate, notice.endDayOfWeek, t, lang) : '—';
    const noticeDt = window.PLCalc.parseIsoDateUTC(state.noticeDate);
    const noticeDateText = notice.valid && noticeDt ? formatDateWithDow(state.noticeDate, noticeDt.getUTCDay(), t, lang) : '—';
    const startDt = notice.valid ? window.PLCalc.parseIsoDateUTC(notice.startDate) : null;
    const startDateText = notice.valid && startDt ? formatDateWithDow(notice.startDate, startDt.getUTCDay(), t, lang) : '—';

    el('heroNoticeValue').textContent = periodText;
    el('heroEndDate').textContent = endDateText;
    el('heroStartDate').textContent = notice.valid ? (lang === 'pl' ? notice.startDate.split('-').reverse().join('.') : notice.startDate) : '—';
    el('heroCalDays').textContent = notice.valid ? String(notice.calendarDays) : '—';

    const totalEkwText = formatPln(ekw.totalGrosze, lang);
    el('heroEkwiwalentValue').textContent = totalEkwText;
    el('heroHourly').textContent = `${formatPln(ekw.hourlyGrosze, lang)} / ${t.unitHours}`;
    el('heroCoeff').textContent = ekw.coeff.toFixed(2).replace('.', lang === 'pl' ? ',' : '.');
    el('heroHoursMeta').textContent = `${ekw.totalHours} ${t.unitHours}`;

    // Mobile sticky summary strip
    el('stripNotice').textContent = periodText;
    el('stripEndDate').textContent = notice.valid ? (lang === 'pl' ? notice.endDate.split('-').reverse().join('.') : notice.endDate) : '—';
    el('stripEkwiwalent').textContent = totalEkwText;

    // Tenure strip
    const tenureRow = el('tenureRow');
    const docTenureRow = el('docTenureRow');
    if (notice.valid && notice.contractType === 'standard') {
      tenureRow.hidden = false;
      docTenureRow.hidden = false;
      el('tenureAtNoticeVal').textContent = formatTenure(notice.tenureAtNotice, t, lang);
      const endTenureStr = formatTenure(notice.tenureAtEnd, t, lang);
      el('tenureAtEndVal').textContent = endTenureStr;
      el('docTenureEnd').textContent = endTenureStr;
    } else {
      tenureRow.hidden = true;
      docTenureRow.hidden = true;
    }

    el('thresholdWarn').hidden = !(notice.valid && notice.thresholdCrossedWarning);
    el('shortenWarn').hidden = !(notice.valid && notice.shortenedCompensationMonths > 0);

    // Calculation sheet (A4 printable)
    el('docNoticeDate').textContent = noticeDateText;
    el('docStartDate').textContent = startDateText;
    el('docEndDate').textContent = endDateText;
    el('docArticle').textContent = notice.valid ? notice.article : '—';

    el('docBasePay').textContent = formatPln(ekw.totalBaseGrosze, lang);
    el('docCoeffLabel').textContent = t.docRowCoeff.replace('{year}', ekw.coeffYearKey).replace('{etat}', ekw.etat);
    el('docCoeff').textContent = ekw.coeff.toFixed(2).replace('.', lang === 'pl' ? ',' : '.');
    el('docDailyRate').textContent = formatPln(ekw.dailyGrosze, lang);
    el('docHourlyRate').textContent = formatPln(ekw.hourlyGrosze, lang);
    el('docHoursLabel').textContent = t.docRowHours.replace('{hours}', String(ekw.totalHours));
    el('docHoursCount').textContent = `${ekw.totalHours} ${t.unitHours}`;
    el('docTotalEkw').textContent = totalEkwText;
    el('docNetHint').textContent = `${formatPln(ekw.estNetLowGrosze, lang)} – ${formatPln(ekw.estNetHighGrosze, lang)}`;
  }

  // Event bindings
  el('typeStandard').onclick = () => {
    state.contractType = 'standard';
    saveState();
    syncFormFromState();
    render();
  };
  el('typeProbation').onclick = () => {
    state.contractType = 'probation';
    saveState();
    syncFormFromState();
    render();
  };
  el('probationBand').onchange = e => {
    state.probationBand = e.target.value;
    saveState();
    render();
  };
  el('hireDate').oninput = e => {
    state.hireDate = e.target.value;
    saveState();
    render();
  };
  el('noticeDate').oninput = e => {
    state.noticeDate = e.target.value;
    saveState();
    render();
  };
  el('salaryPln').oninput = e => {
    state.salaryGrosze = window.PLCalc.parsePlnGrosze(e.target.value);
    saveState();
    render();
  };
  el('etatSelect').onchange = e => {
    state.etatKey = e.target.value;
    saveState();
    render();
  };
  el('leaveAmount').oninput = e => {
    state.leaveAmount = window.PLCalc.parsePositiveNum(e.target.value, 2000);
    saveState();
    render();
  };
  el('unitDaysBtn').onclick = () => {
    if (state.leaveMode === 'days') return;
    state.leaveMode = 'days';
    state.leaveAmount = Math.round((state.leaveAmount / 8) * 100) / 100;
    saveState();
    syncFormFromState();
    render();
  };
  el('unitHoursBtn').onclick = () => {
    if (state.leaveMode === 'hours') return;
    state.leaveMode = 'hours';
    state.leaveAmount = Math.round((state.leaveAmount * 8) * 100) / 100;
    saveState();
    syncFormFromState();
    render();
  };
  el('variablePln').oninput = e => {
    state.variableGrosze = window.PLCalc.parsePlnGrosze(e.target.value);
    saveState();
    render();
  };
  el('customCoeff').oninput = e => {
    const val = window.PLCalc.parsePositiveNum(e.target.value, 100);
    state.customCoeff = val > 0 ? val : null;
    saveState();
    render();
  };
  el('shorten3m').onchange = e => {
    state.shorten3m = e.target.checked;
    saveState();
    render();
  };

  el('sampleBtn').onclick = () => {
    const keys = ['standard', 'short', 'long'];
    sampleCycleIndex = (sampleCycleIndex + 1) % keys.length;
    const prev = { ...state };
    state = { schemaVersion: SCHEMA_VERSION, ...SAMPLES[keys[sampleCycleIndex]] };
    saveState();
    syncFormFromState();
    render();
    showToast(currentMessages().sampleLoaded, { undoState: prev });
  };

  function performReset() {
    const prev = { ...state };
    state = {
      schemaVersion: SCHEMA_VERSION,
      contractType: 'standard',
      probationBand: '3m',
      hireDate: new Date().toISOString().slice(0, 10),
      noticeDate: new Date().toISOString().slice(0, 10),
      shorten3m: false,
      salaryGrosze: 0,
      variableGrosze: 0,
      etatKey: '1/1',
      leaveMode: 'days',
      leaveAmount: 0,
      customCoeff: null
    };
    saveState();
    syncFormFromState();
    render();
    showToast(currentMessages().resetDone, { undoState: prev });
  }

  el('resetBtn').onclick = performReset;
  el('resetAllBtn').onclick = () => {
    performReset();
    if (dialog.open) dialog.close();
  };

  el('printBtn').onclick = () => {
    showToast(currentMessages().printToast);
    window.print();
  };

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copyBtn').onclick = async () => {
    const lang = currentLang();
    const t = currentMessages();
    const { notice, ekw } = computeSnapshot();
    const lines = [
      t.docTitle,
      `${t.heroNoticeLabel}: ${notice.valid ? formatPeriod(notice, t) : '—'} (${notice.valid ? notice.article : ''})`,
      `${t.docRowNoticeDate}: ${state.noticeDate}`,
      `${t.docRowEndDate}: ${notice.valid ? notice.endDate : '—'}`,
      `${t.docRowBase}: ${formatPln(ekw.totalBaseGrosze, lang)}`,
      `${t.heroCoeffLabel}: ${ekw.coeff} (${ekw.etat})`,
      `${t.docRowHourly}: ${formatPln(ekw.hourlyGrosze, lang)}`,
      `${t.docRowTotal}: ${formatPln(ekw.totalGrosze, lang)} (${ekw.totalHours} ${t.unitHours})`
    ];
    const ok = await copyText(lines.join('\n'));
    showToast(ok ? t.copiedToast : t.copyFailed);
  };

  el('csvBtn').onclick = () => {
    const t = currentMessages();
    const { notice, ekw } = computeSnapshot();
    const esc = window.PLCalc.escapeCsvCell;
    const rows = [
      ['Field', 'Value'],
      ['Region', 'PL'],
      ['ContractType', state.contractType],
      ['HireDate', state.hireDate],
      ['NoticeDate', state.noticeDate],
      ['NoticeStart', notice.valid ? notice.startDate : ''],
      ['EmploymentEnd', notice.valid ? notice.endDate : ''],
      ['Article', notice.valid ? notice.article : ''],
      ['BaseSalaryPLN', (ekw.totalBaseGrosze / 100).toFixed(2)],
      ['FTE', ekw.etat],
      ['Coefficient', ekw.coeff.toFixed(2)],
      ['DailyRatePLN', (ekw.dailyGrosze / 100).toFixed(2)],
      ['HourlyRatePLN', (ekw.hourlyGrosze / 100).toFixed(2)],
      ['UnusedHours', String(ekw.totalHours)],
      ['EkwiwalentGrossPLN', (ekw.totalGrosze / 100).toFixed(2)]
    ];
    const csv = '\uFEFF' + rows.map(r => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `pl-wypowiedzenie-${state.noticeDate || 'calc'}.csv`);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t.csvToast);
  };

  // Language & Help dialog
  if (typeof RELEASE === 'string') el('version').textContent = RELEASE;
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  function translate() {
    const code = currentLang();
    const t = currentMessages();
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
    for (const node of document.querySelectorAll('[data-text]')) {
      const val = t[node.dataset.text];
      if (val !== undefined) {
        const span = node.querySelector(':scope > span');
        if (span && node.tagName === 'BUTTON') span.textContent = val;
        else node.textContent = val;
      }
    }
    for (const node of document.querySelectorAll('[data-text-html]')) {
      const val = t[node.dataset.textHtml];
      if (val !== undefined) node.innerHTML = val;
    }
    const moreApps = el('moreApps');
    if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
      const params = new URLSearchParams({ app: 'pl-wypowiedzenie', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render();
  }

  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(LANG_KEY, choice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };

  window.addEventListener('languagechange', () => {
    if (!choice) translate();
  });

  el('help').onclick = () => dialog.showModal();

  const shareBtn = el('shareBtn');
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const t = currentMessages();
      const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
      const title = document.title;
      const summary = url ? `${t.shareSummary} ${url}` : t.shareSummary;
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share(url ? { title, text: t.shareSummary, url } : { title, text: t.shareSummary });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const ok = await copyText(summary);
      showToast(ok ? t.shareCopied : t.shareFailed);
    };
  }

  window.addEventListener('error', () => {
    const fb = el('fatalBanner');
    if (fb) fb.hidden = false;
  });

  const recoverBtn = el('fatalRecoverBtn');
  if (recoverBtn) {
    recoverBtn.onclick = () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      performReset();
      const fb = el('fatalBanner');
      if (fb) fb.hidden = true;
    };
  }

  window.PLApp = {
    isIdle: () => true
  };

  syncFormFromState();
  translate();
})();
