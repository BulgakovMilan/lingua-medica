(function () {
  'use strict';

  const APHORISMS = window.APHORISMS_DATA || [];
  const GAUDEAMUS = window.GAUDEAMUS_DATA || [];
  const GAUD_AUDIO = window.GAUDEAMUS_AUDIO || { TRACKS: {}, STANZAS: {}, getLineVocalRange: () => null, findActiveSegment: () => null };
  const ICO = window.LM_ICONS || { svg: () => '' };
  const ALL_IDS = APHORISMS.map(x => x.id);

  const stateLoad = LatinState.loadState();
  const saved = stateLoad.state;

  const app = {
    tab: saved.tab,
    semester: saved.semester,
    range: saved.range,
    orderMode: saved.orderMode,
    shuffledOrder: saved.shuffledOrder && saved.shuffledOrder.length ? saved.shuffledOrder : [],
    sessionSize: saved.sessionSize || 0,
    deck: [],

    examIdx: saved.examIdx,
    examItemId: saved.examItemId,
    examRevealed: false,
    examDir: saved.examDir || 'rula',
    promptMode: saved.promptMode,
    timerSec: saved.timerSec,
    timerHandle: null,
    sessionWrongIds: [],
    drillingErrors: false,

    practiceMode: saved.practiceMode,
    cardIdx: saved.cardIdx,
    cardItemId: saved.cardItemId,
    cardFlipped: false,
    cardDir: saved.cardDir || 'rula',

    builderIdx: saved.builderIdx,
    builderItemId: saved.builderItemId,
    builderSelected: [],
    builderBank: [],
    builderChecked: false,

    learnHideLatin: saved.learnHideLatin,
    learnHideRu: saved.learnHideRu,
    learnHideDict: saved.learnHideDict,
    learnSearch: saved.learnSearch,
    learnRevealedIds: saved.learnRevealedIds || {},
    learnRevealedRuIds: saved.learnRevealedRuIds || {},
    learnRevealedDictIds: saved.learnRevealedDictIds || {},
    openNoteIds: {},
    openPopoverId: null,
    showAllDicts: !!saved.showAllDicts,
    showAllRules: !!saved.showAllRules,
    showAllAnalogues: !!saved.showAllAnalogues,

    scrollY: saved.scrollY || 0,
    lastLearnId: saved.lastLearnId || null,
    theme: saved.theme || 'light',
    storagePersistent: stateLoad.persistent,
    isInitializing: true,

    gaudMode: saved.gaudMode || 'read',
    gaudShowStress: saved.gaudShowStress !== false,
    gaudShowDocxAccents: !!saved.gaudShowDocxAccents,
    gaudActiveStanza: saved.gaudActiveStanza || 0,
    gaudStanzaStatus: saved.gaudStanzaStatus || {},
    gaudRevealedLines: saved.gaudRevealedLines || {},
    gaudLoopLine: !!saved.gaudLoopLine,
    gaudAutoScroll: saved.gaudAutoScroll !== false,
    gaudIncludeBis: !!saved.gaudIncludeBis,
    gaudOpenNoteKeys: {},
    activeVocalTrackId: 'loc1917',
    activeSingingKey: null,
    lastManualScrollTs: 0,

    status: saved.status || {},
    starred: saved.starred || {},
    reviewLog: saved.reviewLog || {},
    streak: saved.streak || 0,
    audioRate: saved.audioRate || 1.0,
    autoSpeak: !!saved.autoSpeak,
    showStress: saved.showStress !== false
  };

  function saveState() {
    const res = LatinState.saveState(app);
    app.storagePersistent = res.persistent;
    const warnEl = document.getElementById('storage-warning');
    if (warnEl) warnEl.classList.toggle('hidden', app.storagePersistent);
    return res;
  }

  // --- Utilities ---
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTranscription(tr) {
    return escapeHtml(tr).replace(/([АЕЁИОУЫЭЮЯ])\u0301/g, '<span class="stressed-vowel">$1</span>');
  }

  function getLatinDisplay(item) {
    if (app.showStress) return item.latin;
    return item.abbr ? `${item.plain} (${item.abbr})` : item.plain;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function firstLettersHint(text) {
    return LatinState.firstLettersHint(text);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  }

  // --- Unified Audio Controller ---
  const speechCtrl = LatinSpeech.createController({
    getRate: () => app.audioRate,
    onShowBar: (label) => {
      const bar = document.getElementById('tts-player-bar');
      const lbl = document.getElementById('tts-now-playing');
      if (lbl) lbl.textContent = label || 'Воспроизведение…';
      if (bar) bar.classList.remove('hidden');
    },
    onHideBar: () => {
      const bar = document.getElementById('tts-player-bar');
      if (bar) bar.classList.add('hidden');
      setActiveSingingHighlight(null);
    },
    onPauseState: (paused) => {
      const btn = document.getElementById('tts-btn-pause');
      if (btn) btn.innerHTML = paused
        ? `${ICO.svg('play', 'lm-ico lm-ico-sm')}<span>Продолжить</span>`
        : `${ICO.svg('pause', 'lm-ico lm-ico-sm')}<span>Пауза</span>`;
      syncVocalPlayerButton();
    },
    onVocalUpdate: (info) => {
      updateVocalPlayerUI(info);
    },
    onLoopReset: () => {
      app.gaudLoopLine = false;
      syncControlsFromState();
      saveState();
    },
    onNotice: (msg) => showToast(msg)
  });

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    speechCtrl.refreshVoices();
    try { window.speechSynthesis.onvoiceschanged = () => speechCtrl.refreshVoices(); } catch (e) {}
  }

  function syncVocalPlayerButton() {
    const btn = document.getElementById('gaud-player-play');
    if (!btn) return;
    const st = speechCtrl.getState();
    const isVocalPlaying = st.activeKind === 'vocal' && !st.isPaused;
    btn.innerHTML = isVocalPlaying ? ICO.svg('pause', 'lm-ico lm-ico-lg') : ICO.svg('play', 'lm-ico lm-ico-lg');
    btn.setAttribute('aria-label', isVocalPlaying ? 'Пауза' : 'Воспроизвести вокальную запись');
  }

  function setActiveSingingHighlight(key) {
    if (app.activeSingingKey === key) return;
    if (app.activeSingingKey) {
      const prev = document.querySelector(`[data-gaud-line="${app.activeSingingKey}"]`);
      if (prev) prev.classList.remove('is-singing');
    }
    app.activeSingingKey = key;
    if (key) {
      const cur = document.querySelector(`[data-gaud-line="${key}"]`);
      if (cur) {
        cur.classList.add('is-singing');
        const manualRecent = (Date.now() - app.lastManualScrollTs) < 3500;
        if (app.gaudAutoScroll && !manualRecent && app.tab === 'gaudeamus') {
          try { cur.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        }
      }
    }
  }

  function updateVocalPlayerUI(info) {
    syncVocalPlayerButton();
    const scrub = document.getElementById('gaud-scrubber');
    const tCur = document.getElementById('gaud-time-cur');
    const tDur = document.getElementById('gaud-time-dur');
    const sub = document.getElementById('gaud-player-subtitle');

    if (info && info.trackId && GAUD_AUDIO.TRACKS[info.trackId]) {
      app.activeVocalTrackId = info.trackId;
      const tr = GAUD_AUDIO.TRACKS[info.trackId];
      const dur = info.duration || tr.duration || 0;
      if (scrub) {
        scrub.max = String(Math.ceil(dur));
        scrub.value = String(info.time || 0);
      }
      if (tCur) tCur.textContent = formatTime(info.time || 0);
      if (tDur) tDur.textContent = formatTime(dur);
      if (sub) {
        const seg = GAUD_AUDIO.findActiveSegment(info.trackId, info.time || 0);
        if (info.active && seg) {
          sub.textContent = `${tr.title} · Куплет ${seg.stanza}, строка ${seg.lineNo}${seg.bis ? ' (bis)' : ''}`;
          setActiveSingingHighlight(`${seg.stanza}:${seg.lineNo}`);
        } else if (info.active && info.stanza && info.lineNo) {
          sub.textContent = `${tr.title} · Куплет ${info.stanza}, строка ${info.lineNo}`;
          setActiveSingingHighlight(`${info.stanza}:${info.lineNo}`);
        } else {
          sub.textContent = tr.title;
          setActiveSingingHighlight(null);
        }
      }
    } else if (info && !info.active) {
      setActiveSingingHighlight(null);
    }
  }

  // --- Static SVG Icon Hydration (Zero Emoji) ---
  function initStaticIcons() {
    const setHtml = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    setHtml('ico-streak-slot', ICO.svg('flame', 'lm-ico lm-ico-sm'));
    setHtml('btn-open-settings', ICO.svg('sliders', 'lm-ico'));
    setHtml('ico-search-slot', ICO.svg('search', 'lm-ico lm-ico-sm'));
    setHtml('learn-search-clear', ICO.svg('x', 'lm-ico lm-ico-sm'));
    setHtml('btn-resume-dismiss', ICO.svg('x', 'lm-ico lm-ico-sm'));
    setHtml('btn-close-stats', ICO.svg('x', 'lm-ico'));
    setHtml('btn-close-settings', ICO.svg('x', 'lm-ico'));
    setHtml('btn-close-feedback', ICO.svg('x', 'lm-ico'));

    // 5 Primary Nav Tabs in exact order: Учить → Тренажёр → Зачёт → Gaudeamus → Чтение
    const navMeta = {
      learn: ['book-open', 'Учить'],
      practice: ['layers', 'Тренажёр'],
      exam: ['graduation-cap', 'Зачёт'],
      gaudeamus: ['music', 'Gaudeamus'],
      phonetics: ['speech', 'Чтение']
    };
    document.querySelectorAll('.lm-nav-tab').forEach(btn => {
      const m = navMeta[btn.dataset.tab];
      if (m) btn.innerHTML = `${ICO.svg(m[0], 'lm-ico')}<span>${m[1]}</span>`;
    });

    // Audio playback bar
    setHtml('tts-btn-pause', `${ICO.svg('pause', 'lm-ico lm-ico-sm')}<span>Пауза</span>`);
    setHtml('tts-btn-repeat', `${ICO.svg('repeat', 'lm-ico lm-ico-sm')}<span>Повтор</span>`);
    setHtml('tts-btn-stop', `${ICO.svg('square', 'lm-ico lm-ico-sm')}<span>Стоп</span>`);

    // Order controls
    setHtml('btn-order-ordered', `${ICO.svg('list-ordered', 'lm-ico lm-ico-sm')}<span>По порядку</span>`);
    setHtml('btn-order-shuffled', `${ICO.svg('shuffle', 'lm-ico lm-ico-sm')}<span>Вразнобой</span>`);
    setHtml('btn-order-reshuffle', `${ICO.svg('refresh-cw', 'lm-ico lm-ico-sm')}<span>Перемешать</span>`);
    setHtml('btn-toggle-mobile-filters', `${ICO.svg('filter', 'lm-ico lm-ico-sm')}<span>Фильтры</span>`);

    // Learn toolbar
    setHtml('btn-print-list', `${ICO.svg('printer', 'lm-ico lm-ico-sm')}<span>Печать</span>`);
    setHtml('btn-go-practice', `<span>К тренажёру</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);

    // Practice subtabs & controls
    setHtml('pmode-cards', `${ICO.svg('layers', 'lm-ico lm-ico-sm')}<span>Карточки</span>`);
    setHtml('pmode-tiles', `${ICO.svg('puzzle', 'lm-ico lm-ico-sm')}<span>Из слов</span>`);
    setHtml('pmode-type', `${ICO.svg('keyboard', 'lm-ico lm-ico-sm')}<span>Написать</span>`);
    setHtml('fc-mark-mastered', `${ICO.svg('check', 'lm-ico lm-ico-sm')}<span>Знаю</span>`);
    setHtml('fc-mark-review', `${ICO.svg('rotate-ccw', 'lm-ico lm-ico-sm')}<span>Повторить</span>`);
    setHtml('fc-speak-la', `${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span class="lm-act-label-sm">Латынь</span>`);
    setHtml('fc-speak-la-slow', `${ICO.svg('gauge', 'lm-ico lm-ico-sm')}`);
    setHtml('fc-speak-ru', `${ICO.svg('languages', 'lm-ico lm-ico-sm')}`);
    setHtml('fc-prev', `${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>Назад</span>`);
    setHtml('fc-next', `<span>Дальше</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);
    setHtml('b-type-hint', `${ICO.svg('lightbulb', 'lm-ico lm-ico-sm')}<span>Подсказка</span>`);
    setHtml('b-speak-correct', `${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span>Послушать</span>`);
    setHtml('b-prev', `${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>Назад</span>`);
    setHtml('b-skip', `<span>Пропустить</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);
    setHtml('btn-practice-to-exam', `<span>Перейти к зачёту</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);

    // Exam controls
    setHtml('exam-toggle-opts', `${ICO.svg('sliders', 'lm-ico lm-ico-sm')}<span>Опции</span>`);
    setHtml('exam-hint-letters', `${ICO.svg('lightbulb', 'lm-ico lm-ico-sm')}<span>Первые буквы</span>`);
    setHtml('exam-hint-dict', `${ICO.svg('book-open', 'lm-ico lm-ico-sm')}<span>Словарь</span>`);
    setHtml('exam-speak-prompt', `${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span>Озвучить задание</span>`);
    setHtml('exam-speak-la', `${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span>Послушать латынь</span>`);
    setHtml('exam-speak-la-slow', `${ICO.svg('gauge', 'lm-ico lm-ico-sm')}<span>Медленно 0.72×</span>`);
    setHtml('exam-prev', `${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>Предыдущая</span>`);
    setHtml('exam-next', `<span>Пропустить</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);

    // Gaudeamus vocal player
    setHtml('gaud-player-play', ICO.svg('play', 'lm-ico lm-ico-lg'));
    setHtml('gaud-player-stop', ICO.svg('square', 'lm-ico lm-ico-sm'));
    setHtml('gaud-loop-toggle', `${ICO.svg('repeat', 'lm-ico lm-ico-sm')}<span>Повтор</span>`);
    setHtml('gaud-autoscroll-toggle', `${ICO.svg('scroll', 'lm-ico lm-ico-sm')}<span>Автопрокрутка</span>`);

    // Bottom bar
    setHtml('bar-scroll-top', ICO.svg('arrow-up', 'lm-ico'));

    // Backup buttons
    setHtml('btn-export-progress', `${ICO.svg('download', 'lm-ico lm-ico-sm')}<span>Экспорт JSON</span>`);
    setHtml('btn-import-progress', `${ICO.svg('upload', 'lm-ico lm-ico-sm')}<span>Импорт JSON</span>`);

    // Populate Gaudeamus archival license disclosure
    const licBox = document.getElementById('gaud-license-info');
    if (licBox) {
      const t1 = GAUD_AUDIO.TRACKS.loc1917;
      const t2 = GAUD_AUDIO.TRACKS.leonhardt1902;
      licBox.innerHTML = `
        <div><strong>Куплеты 1, 2, 3, 7:</strong> ${escapeHtml(t1.performer)}, ${escapeHtml(t1.recorded)}. Архив: <a href="${t1.archiveUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(t1.archive)}</a>. Лицензия: <a href="${t1.licenseUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(t1.license)}</a>.</div>
        <div><strong>Куплеты 4 и 5:</strong> ${escapeHtml(t2.performer)}, ${escapeHtml(t2.recorded)}. Архив: <a href="${t2.archiveUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(t2.archive)}</a>. Лицензия: <a href="${t2.licenseUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(t2.license)}</a>.</div>
        <div><strong>Куплет 6 (Vivat et res publica):</strong> проверенная вокальная запись под свободной лицензией (PD/CC) отсутствует; для всех 5 строк куплета доступно нормативное чтение («Прочитать»).</div>
        <div><strong>Различия записей:</strong> две архивные записи 1917 и 1902 гг. указаны отдельно и не выдаются за единое исполнение; текстовые расхождения отмечены значком информации у соответствующих строк.</div>
      `;
    }
  }

  // --- Theme & Control Synchronization ---
  function applyTheme(theme) {
    app.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = app.theme;
    const btn = document.getElementById('btn-toggle-theme');
    if (btn) {
      btn.setAttribute('aria-pressed', String(app.theme === 'dark'));
      btn.innerHTML = app.theme === 'dark' ? ICO.svg('sun', 'lm-ico') : ICO.svg('moon', 'lm-ico');
    }
  }

  function syncBottomBarButtons() {
    const syncBtn = (id, hiddenFlag, label) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.toggle('is-active', !!hiddenFlag);
      btn.setAttribute('aria-pressed', String(!!hiddenFlag));
      btn.innerHTML = `${ICO.svg(hiddenFlag ? 'eye-off' : 'eye', 'lm-ico lm-ico-sm')}<span>${label}</span>`;
    };
    syncBtn('bar-toggle-latin', app.learnHideLatin, 'Латынь');
    syncBtn('bar-toggle-ru', app.learnHideRu, 'Перевод');
    syncBtn('bar-toggle-dict', app.learnHideDict, 'Разбор');

    const hasPeeks =
      Object.keys(app.learnRevealedIds).length > 0 ||
      Object.keys(app.learnRevealedRuIds).length > 0 ||
      Object.keys(app.learnRevealedDictIds).length > 0;
    const resetBtn = document.getElementById('bar-reset-peeks');
    if (resetBtn) resetBtn.classList.toggle('hidden', !hasPeeks);
  }

  function syncControlsFromState() {
    applyTheme(app.theme);
    document.getElementById('opt-show-stress').checked = app.showStress;
    document.getElementById('opt-prompt-mode').value = app.promptMode;
    document.getElementById('opt-timer').value = String(app.timerSec);
    document.getElementById('set-audio-rate').value = String(app.audioRate);
    document.getElementById('set-auto-speak').checked = app.autoSpeak;
    document.getElementById('set-show-dicts').checked = app.showAllDicts;
    document.getElementById('set-show-rules').checked = app.showAllRules;
    document.getElementById('set-show-analogues').checked = app.showAllAnalogues;
    document.getElementById('opt-show-rules').checked = app.showAllRules;
    document.getElementById('opt-show-analogues').checked = app.showAllAnalogues;

    document.getElementById('learn-hide-latin').checked = app.learnHideLatin;
    document.getElementById('learn-hide-ru').checked = app.learnHideRu;
    document.getElementById('learn-hide-dict').checked = app.learnHideDict;
    const searchEl = document.getElementById('learn-search');
    if (searchEl.value !== app.learnSearch) searchEl.value = app.learnSearch;
    document.getElementById('learn-search-clear').classList.toggle('hidden', !app.learnSearch);

    const expBtn = document.getElementById('btn-expand-all-dicts');
    if (expBtn) {
      expBtn.disabled = !!app.learnHideDict;
      expBtn.setAttribute('aria-pressed', String(app.showAllDicts));
      expBtn.classList.toggle('lm-btn-gold', app.showAllDicts && !app.learnHideDict);
      expBtn.innerHTML = `${ICO.svg('book-marked', 'lm-ico lm-ico-sm')}<span>${app.showAllDicts ? 'Свернуть разборы' : 'Раскрыть разборы'}</span>`;
    }

    document.querySelectorAll('#semester-pills [data-sem]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.sem === app.semester);
    });
    document.querySelectorAll('#range-pills [data-range]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.range === app.range);
    });
    document.getElementById('btn-order-ordered').classList.toggle('is-active', app.orderMode === 'ordered');
    document.getElementById('btn-order-shuffled').classList.toggle('is-active', app.orderMode === 'shuffled');

    const sizeWrap = document.getElementById('session-size-wrap');
    if (sizeWrap) sizeWrap.classList.toggle('hidden', app.tab === 'learn');
    document.getElementById('select-session-size').value = String(app.sessionSize);

    document.getElementById('card-dir-rula').classList.toggle('is-active', app.cardDir === 'rula');
    document.getElementById('card-dir-laru').classList.toggle('is-active', app.cardDir === 'laru');
    document.getElementById('exam-dir-rula').classList.toggle('is-active', app.examDir === 'rula');
    document.getElementById('exam-dir-laru').classList.toggle('is-active', app.examDir === 'laru');

    document.querySelectorAll('#gaud-mode-pills [data-gaud-mode]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.gaudMode === app.gaudMode);
    });
    document.querySelectorAll('#gaud-stanza-pills [data-gaud-stanza]').forEach(b => {
      b.classList.toggle('is-active', Number(b.dataset.gaudStanza) === app.gaudActiveStanza);
    });
    document.getElementById('gaud-show-stress').checked = app.gaudShowStress;
    document.getElementById('gaud-show-docx-accents').checked = app.gaudShowDocxAccents;

    const loopBtn = document.getElementById('gaud-loop-toggle');
    loopBtn.classList.toggle('lm-btn-primary', app.gaudLoopLine);
    loopBtn.classList.toggle('lm-btn-surface', !app.gaudLoopLine);
    loopBtn.setAttribute('aria-pressed', String(app.gaudLoopLine));

    const autoBtn = document.getElementById('gaud-autoscroll-toggle');
    autoBtn.classList.toggle('lm-btn-gold', app.gaudAutoScroll);
    autoBtn.classList.toggle('lm-btn-surface', !app.gaudAutoScroll);
    autoBtn.setAttribute('aria-pressed', String(app.gaudAutoScroll));

    syncBottomBarButtons();
    const warnEl = document.getElementById('storage-warning');
    if (warnEl) warnEl.classList.toggle('hidden', app.storagePersistent);
  }

  // --- Filtering & Deterministic Ordering (Learn, Practice, Exam) ---
  function ensureShuffledOrder() {
    if (!app.shuffledOrder || app.shuffledOrder.length < ALL_IDS.length) {
      app.shuffledOrder = LatinState.createShuffledOrder(ALL_IDS);
    }
  }

  function getOrderedAphorisms() {
    const filtered = LatinState.filterAphorisms(APHORISMS, {
      semester: app.semester,
      range: app.range,
      status: app.status,
      starred: app.starred,
      reviewLog: app.reviewLog
    });
    if (app.orderMode === 'shuffled') ensureShuffledOrder();
    return LatinState.applyOrderToItems(filtered, app.orderMode, app.shuffledOrder);
  }

  function rebuildDeck(options) {
    const opts = options || {};
    const preservePosition = opts.preservePosition !== false;
    app.drillingErrors = false;
    const ordered = getOrderedAphorisms();
    const limited = (app.tab !== 'learn' && app.sessionSize > 0 && ordered.length > app.sessionSize)
      ? ordered.slice(0, app.sessionSize)
      : ordered;

    app.deck = limited;
    if (preservePosition) {
      app.examIdx = LatinState.resolveDeckIndex(app.deck, app.examItemId, app.examIdx);
      app.cardIdx = LatinState.resolveDeckIndex(app.deck, app.cardItemId, app.cardIdx);
      app.builderIdx = LatinState.resolveDeckIndex(app.deck, app.builderItemId, app.builderIdx);
    } else {
      app.examIdx = 0;
      app.examItemId = app.deck[0] ? app.deck[0].id : null;
      app.cardIdx = 0;
      app.cardItemId = app.deck[0] ? app.deck[0].id : null;
      app.builderIdx = 0;
      app.builderItemId = app.deck[0] ? app.deck[0].id : null;
    }
    app.examRevealed = false;
    app.cardFlipped = false;
    document.getElementById('deck-count').textContent = `${ordered.length} фраз`;
    renderCurrentTab();
  }

  function setOrderMode(mode) {
    app.orderMode = mode === 'shuffled' ? 'shuffled' : 'ordered';
    if (app.orderMode === 'shuffled') ensureShuffledOrder();
    syncControlsFromState();
    rebuildDeck({ preservePosition: true });
    saveState();
    showToast(app.orderMode === 'shuffled' ? 'Режим: вразнобой' : 'Режим: по порядку');
  }

  function reshuffleOrder() {
    app.shuffledOrder = LatinState.createShuffledOrder(ALL_IDS);
    app.orderMode = 'shuffled';
    app.scrollY = 0;
    app.lastLearnId = null;
    syncControlsFromState();
    rebuildDeck({ preservePosition: false });
    saveState();
    if (app.tab === 'learn') window.scrollTo(0, 0);
    showToast('Сформирован новый случайный порядок');
  }

  function applySemester(newSem, notify) {
    hideResumeBar();
    app.semester = newSem;
    app.range = 'all';
    app.scrollY = 0;
    app.lastLearnId = null;
    syncControlsFromState();
    updateStats();
    rebuildDeck({ preservePosition: false });
    saveState();
    if (app.tab === 'learn') window.scrollTo(0, 0);
    if (notify !== false) {
      const lbl = newSem === 'sem1' ? '1 семестр (1–100)' : (newSem === 'sem2' ? '2 семестр (101–216)' : 'Все выражения (1–216)');
      showToast(`${lbl}: ${getOrderedAphorisms().length} шт.`);
    }
  }

  function applyRange(newRange, notify) {
    hideResumeBar();
    app.range = newRange;
    app.scrollY = 0;
    app.lastLearnId = null;
    syncControlsFromState();
    updateStats();
    rebuildDeck({ preservePosition: false });
    saveState();
    if (app.tab === 'learn') window.scrollTo(0, 0);
    if (notify !== false) {
      const names = {
        all: 'Весь выбор', unmastered: 'Невыученные', due: 'К повторению',
        review: 'Повторить', starred: 'Трудные'
      };
      showToast(`${names[newRange] || ('Блок ' + newRange)}: ${getOrderedAphorisms().length} шт.`);
    }
  }

  // --- Progress Stats & Block Bars ---
  function updateStats() {
    const p = LatinState.computeProgressStats(APHORISMS, app.status, app.reviewLog);
    document.getElementById('stat-mastered').textContent = p.requiredMastered;
    document.getElementById('stat-sem1').textContent = p.sem1.mastered;
    document.getElementById('stat-sem2').textContent = p.sem2.mastered;
    document.getElementById('sem1-pct').textContent = `${p.sem1.mastered}/${p.sem1.total}`;
    document.getElementById('sem2-pct').textContent = `${p.sem2.mastered}/${p.sem2.total}`;
    document.getElementById('stat-streak').textContent = app.streak;

    const reqTotal = Math.max(1, p.requiredTotal);
    document.getElementById('bar-mastered').style.width = ((p.requiredMastered / reqTotal) * 100).toFixed(1) + '%';
    document.getElementById('bar-review').style.width = ((p.requiredReview / reqTotal) * 100).toFixed(1) + '%';

    const duePill = document.querySelector('#range-pills [data-range="due"]');
    if (duePill) duePill.textContent = p.dueCount > 0 ? `К повторению (${p.dueCount})` : 'К повторению';

    const sem1Blocks = [
      { key: '1-20', label: '1–20', a: 1, b: 20 },
      { key: '21-40', label: '21–40', a: 21, b: 40 },
      { key: '41-60', label: '41–60', a: 41, b: 60 },
      { key: '61-80', label: '61–80', a: 61, b: 80 },
      { key: '81-100', label: '81–100', a: 81, b: 100 }
    ];
    const sem2Blocks = [
      { key: '101-120', label: '101–120', a: 101, b: 120 },
      { key: '121-140', label: '121–140', a: 121, b: 140 },
      { key: '141-160', label: '141–160', a: 141, b: 160 },
      { key: '161-180', label: '161–180', a: 161, b: 180 },
      { key: '181-200', label: '181–200', a: 181, b: 200 },
      { key: '201-216', label: '201–216', a: 201, b: 216 }
    ];
    const blocks = app.semester === 'sem1'
      ? sem1Blocks
      : (app.semester === 'sem2' ? sem2Blocks : sem1Blocks.concat(sem2Blocks));

    const container = document.getElementById('block-bars');
    container.innerHTML = blocks.map(bl => {
      const size = bl.b - bl.a + 1;
      let m = 0;
      for (let i = bl.a; i <= bl.b; i++) if (app.status[i] === 'mastered') m++;
      const pct = Math.round((m / size) * 100);
      const active = app.range === bl.key;
      return `
        <button type="button" data-block-click="${bl.key}" class="lm-block-btn ${active ? 'is-active' : ''}">
          <div class="lm-block-head">
            <span class="lm-block-label">${bl.label}</span>
            <span class="lm-block-count">${m}/${size}</span>
          </div>
          <div class="lm-block-bar"><div style="width:${pct}%"></div></div>
        </button>`;
    }).join('');

    const gaudMastered = GAUDEAMUS.filter(st => app.gaudStanzaStatus[st.stanza] === 'mastered').length;
    const gBadge = document.getElementById('gaud-progress-badge');
    if (gBadge) gBadge.textContent = `${gaudMastered}/7 куплетов`;
  }

  function setItemStatus(id, nextStatus) {
    if (nextStatus === 'mastered' || nextStatus === 'review') {
      app.status[id] = nextStatus;
      app.reviewLog = LatinState.recordStudyReview(app.reviewLog, id, nextStatus);
    } else {
      delete app.status[id];
      app.reviewLog = LatinState.recordStudyReview(app.reviewLog, id, null);
    }
    updateStats();
    saveState();
  }

  function setStatusTag(el, id) {
    const st = app.status[id];
    if (st === 'mastered') {
      el.textContent = 'Выучено';
      el.className = 'lm-status-tag ok';
    } else if (st === 'review') {
      el.textContent = 'Повторить';
      el.className = 'lm-status-tag warn';
    } else {
      el.className = 'hidden lm-status-tag';
    }
  }

  // --- TAB 1: УЧИТЬ (LEARN) ---
  function renderLearn() {
    const q = app.learnSearch || '';
    const hideLatin = !!app.learnHideLatin;
    const hideRu = !!app.learnHideRu;
    const hideDict = !!app.learnHideDict;

    const qTrim = q.trim().replace(/^#/, '').trim();
    let base = getOrderedAphorisms();
    const jumpNotice = document.getElementById('learn-jump-notice');
    let jumpedItem = null;
    if (/^\d+$/.test(qTrim)) {
      const targetId = Number(qTrim);
      if (!base.some(x => x.id === targetId)) {
        const found = APHORISMS.find(x => x.id === targetId);
        if (found) {
          base = [found];
          jumpedItem = found;
        }
      }
    }
    const filtered = base.filter(it => LatinState.matchesSearch(it, q));
    const deckCountEl = document.getElementById('deck-count');
    if (deckCountEl) deckCountEl.textContent = `${filtered.length} фраз`;
    if (jumpNotice) {
      if (jumpedItem) {
        jumpNotice.textContent = `Быстрый переход к #${jumpedItem.id} (${jumpedItem.semester}-й семестр, вне текущего фильтра).`;
        jumpNotice.classList.remove('hidden');
      } else {
        jumpNotice.classList.add('hidden');
      }
    }

    const container = document.getElementById('learn-container');
    const openDictIds = new Set(
      Array.from(container.querySelectorAll('article[data-item-id] details[data-kind="dict"][open]'))
        .map(d => Number(d.closest('article').dataset.itemId))
    );
    const openRuleIds = new Set(
      Array.from(container.querySelectorAll('article[data-item-id] details[data-kind="rules"][open]'))
        .map(d => Number(d.closest('article').dataset.itemId))
    );
    const openAnalogueIds = new Set(
      Array.from(container.querySelectorAll('article[data-item-id] details[data-kind="analogue"][open]'))
        .map(d => Number(d.closest('article').dataset.itemId))
    );

    if (!filtered.length) {
      container.innerHTML = '<div class="lm-panel" style="text-align:center;padding:32px;color:var(--muted);">В этом фильтре пока пусто. Выберите другой семестр, блок или очистите поиск.</div>';
      return;
    }

    container.innerHTML = filtered.map(it => {
      const st = app.status[it.id];
      const starred = !!app.starred[it.id];
      const latinMasked = hideLatin && !app.learnRevealedIds[it.id];
      const ruMasked = hideRu && !app.learnRevealedRuIds[it.id];
      const dictMasked = hideDict && !app.learnRevealedDictIds[it.id];
      const noteOpen = !!app.openNoteIds[it.id];
      const popOpen = app.openPopoverId === it.id;

      const cardStateCls = st === 'mastered' ? 'is-mastered' : (st === 'review' ? 'is-review' : '');
      const statusPill = st === 'mastered'
        ? '<span class="lm-status-tag ok">Выучено</span>'
        : (st === 'review' ? '<span class="lm-status-tag warn">Повторить</span>' : '');

      const dictOpenAttr = (app.showAllDicts || openDictIds.has(it.id) || (hideDict && app.learnRevealedDictIds[it.id])) ? 'open' : '';
      const rulesOpenAttr = (app.showAllRules || openRuleIds.has(it.id)) ? 'open' : '';
      const analogueOpenAttr = (app.showAllAnalogues || openAnalogueIds.has(it.id)) ? 'open' : '';

      return `
        <article data-item-id="${it.id}" class="lm-card ${cardStateCls}">
          <div class="lm-card-head">
            <div class="lm-card-meta">
              <span class="lm-id-tag">#${it.id}</span>
              <span class="lm-sem-tag">${it.semester} сем.</span>
              ${statusPill}
            </div>
            ${it.note ? `
              <button type="button" data-toggle-note="${it.id}" class="lm-info-btn ${noteOpen ? 'is-open' : ''}" aria-expanded="${noteOpen}" aria-label="Учебное примечание к #${it.id}" title="Учебное примечание">
                ${ICO.svg('info', 'lm-ico')}
              </button>` : ''}
          </div>

          ${ruMasked ? `
            <button type="button" data-peek-ru="${it.id}" aria-expanded="false" class="lm-hidden-trigger">
              <span style="display:inline-flex;align-items:center;gap:8px;">${ICO.svg('eye-off', 'lm-ico')}<span>Показать перевод</span></span>
              ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
            </button>
          ` : `
            <div class="lm-ru-block" ${hideRu ? `data-peek-ru="${it.id}" style="cursor:pointer;"` : ''}>
              <div class="lm-ru-title">${escapeHtml(it.ru)}</div>
            </div>
          `}

          ${latinMasked ? `
            <button type="button" data-peek-latin="${it.id}" aria-expanded="false" class="lm-hidden-trigger">
              <span style="display:inline-flex;align-items:center;gap:8px;">${ICO.svg('eye-off', 'lm-ico')}<span>Показать латынь</span></span>
              ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
            </button>
          ` : `
            <div class="lm-latin-box ${hideLatin ? 'is-peekable' : ''}" ${hideLatin ? `data-peek-latin="${it.id}"` : ''}>
              <div class="lm-latin-text">${escapeHtml(getLatinDisplay(it))}</div>
              <div class="tr-line">[${formatTranscription(it.tr)}]</div>
            </div>
          `}

          ${(it.note && noteOpen) ? `<div class="lm-inline-note">${escapeHtml(it.note)}</div>` : ''}

          <div class="lm-extras-row">
            ${(it.analogue && !ruMasked) ? `
              <details class="lm-details" data-kind="analogue" ${analogueOpenAttr}>
                <summary>${ICO.svg('chevron-right', 'lm-ico lm-ico-sm')}<span>Русский аналог</span></summary>
                <div class="lm-details-body" style="font-style:italic;color:var(--muted);">${escapeHtml(it.analogue)}</div>
              </details>` : ''}

            ${(it.rules.length && !latinMasked) ? `
              <details class="lm-details" data-kind="rules" ${rulesOpenAttr}>
                <summary>${ICO.svg('chevron-right', 'lm-ico lm-ico-sm')}<span>Правила чтения (${it.rules.length})</span></summary>
                <div class="lm-rule-chips">
                  ${it.rules.map(r => `<span class="lm-rule-chip">${escapeHtml(r)}</span>`).join('')}
                </div>
              </details>` : ''}

            ${it.dict.length ? (dictMasked ? `
              <button type="button" data-peek-dict="${it.id}" aria-expanded="false" class="lm-hidden-trigger" style="margin-top:4px;min-height:38px;padding:6px 12px;font-size:12px;">
                <span style="display:inline-flex;align-items:center;gap:6px;">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>Показать разбор</span></span>
                ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
              </button>
            ` : `
              <details class="lm-details" data-kind="dict" ${dictOpenAttr}>
                <summary>${ICO.svg('chevron-right', 'lm-ico lm-ico-sm')}<span>Словарный разбор</span>${hideDict ? `<button type="button" data-peek-dict="${it.id}" style="margin-left:8px;font-size:11px;color:var(--accent-text);text-decoration:underline;">Скрыть</button>` : ''}</summary>
                <ul class="lm-details-body lm-dict-list font-latin">
                  ${it.dict.map(line => `<li>• ${escapeHtml(line)}</li>`).join('')}
                </ul>
              </details>`) : ''}
          </div>

          <div class="lm-card-footer">
            <div class="lm-card-primary-actions">
              <button type="button" data-toggle-master="${it.id}" class="lm-act-btn ${st === 'mastered' ? 'is-mastered' : ''}" aria-pressed="${st === 'mastered'}">
                ${ICO.svg(st === 'mastered' ? 'check-circle' : 'check', 'lm-ico')}
                <span>Выучил</span>
              </button>
              <button type="button" data-toggle-review="${it.id}" class="lm-act-btn lm-act-btn-icon ${st === 'review' ? 'is-review' : ''}" aria-pressed="${st === 'review'}" title="Отметить для повторения">
                ${ICO.svg('rotate-ccw', 'lm-ico')}
                <span class="lm-act-label-sm">Повторить</span>
              </button>
              <button type="button" data-toggle-star="${it.id}" class="lm-act-btn lm-act-btn-icon ${starred ? 'is-starred' : ''}" aria-pressed="${starred}" aria-label="Трудное выражение" title="Трудное">
                ${ICO.svg(starred ? 'bookmark-filled' : 'bookmark', 'lm-ico')}
              </button>
            </div>

            <div class="lm-card-audio-actions">
              <button type="button" data-speak-la="${it.id}" class="lm-act-btn lm-act-btn-icon lm-act-btn-audio" aria-label="Прослушать произношение" title="Произношение">
                ${ICO.svg('volume-2', 'lm-ico')}
              </button>
              <button type="button" data-toggle-pop="${it.id}" class="lm-act-btn lm-act-btn-icon" aria-expanded="${popOpen}" aria-label="Дополнительные действия" title="Ещё">
                ${ICO.svg('more', 'lm-ico')}
              </button>
              ${popOpen ? `
                <div class="lm-popover" role="menu">
                  <button type="button" role="menuitem" data-speak-slow="${it.id}" class="lm-pop-item">
                    ${ICO.svg('gauge', 'lm-ico lm-ico-sm')}<span>Медленно (0.72×)</span>
                  </button>
                  <button type="button" role="menuitem" data-speak-ru="${it.id}" class="lm-pop-item">
                    ${ICO.svg('languages', 'lm-ico lm-ico-sm')}<span>Озвучить перевод (RU)</span>
                  </button>
                  <button type="button" role="menuitem" data-copy-item="${it.id}" class="lm-pop-item">
                    ${ICO.svg('copy', 'lm-ico lm-ico-sm')}<span>Скопировать фразу</span>
                  </button>
                </div>` : ''}
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // --- TAB 2: ТРЕНАЖЁР (PRACTICE) ---
  function renderPractice() {
    const cardsActive = app.practiceMode === 'cards';
    const tilesActive = app.practiceMode === 'tiles';
    const typeActive = app.practiceMode === 'type';
    const bCards = document.getElementById('pmode-cards');
    const bTiles = document.getElementById('pmode-tiles');
    const bType = document.getElementById('pmode-type');
    bCards.classList.toggle('is-active', cardsActive);
    bTiles.classList.toggle('is-active', tilesActive);
    bType.classList.toggle('is-active', typeActive);
    bCards.setAttribute('aria-selected', String(cardsActive));
    bTiles.setAttribute('aria-selected', String(tilesActive));
    bType.setAttribute('aria-selected', String(typeActive));
    document.getElementById('sub-cards').classList.toggle('hidden', !cardsActive);
    document.getElementById('sub-builder').classList.toggle('hidden', cardsActive);
    if (cardsActive) renderFlashcard();
    else renderBuilder();
  }

  function renderFlashcard() {
    const wrap = document.getElementById('flashcard-wrap');
    const empty = document.getElementById('fc-empty');
    if (!app.deck.length) {
      wrap.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    empty.classList.add('hidden');
    if (app.cardIdx >= app.deck.length) app.cardIdx = 0;
    const item = app.deck[app.cardIdx];
    app.cardItemId = item.id;

    document.getElementById('fc-num').textContent = '#' + item.id;
    document.getElementById('fc-sem-badge').textContent = `${item.semester} сем.`;
    document.getElementById('card-pos').textContent = `${app.cardIdx + 1} / ${app.deck.length}`;
    setStatusTag(document.getElementById('fc-status-badge'), item.id);

    const starBtn = document.getElementById('fc-star');
    const starred = !!app.starred[item.id];
    starBtn.innerHTML = ICO.svg(starred ? 'bookmark-filled' : 'bookmark', 'lm-ico');
    starBtn.classList.toggle('is-active', starred);

    document.getElementById('fc-mark-mastered').classList.toggle('is-mastered', app.status[item.id] === 'mastered');
    document.getElementById('fc-mark-review').classList.toggle('is-review', app.status[item.id] === 'review');

    const showingLatin = (app.cardDir === 'rula' && app.cardFlipped) || (app.cardDir === 'laru' && !app.cardFlipped);
    const sideLabel = document.getElementById('fc-side-label');
    const mainEl = document.getElementById('fc-main-text');
    const subEl = document.getElementById('fc-sub-text');
    const trEl = document.getElementById('fc-tr-box');
    const rulesEl = document.getElementById('fc-rules');

    if (showingLatin) {
      sideLabel.textContent = 'Латинское выражение';
      mainEl.className = 'lm-stage-latin';
      mainEl.textContent = getLatinDisplay(item);
      subEl.textContent = item.abbr ? `Сокращение: ${item.abbr}` : '';
      trEl.innerHTML = '[' + formatTranscription(item.tr) + ']';
      trEl.classList.remove('hidden');
      rulesEl.innerHTML = item.rules.map(r => `<span class="lm-rule-chip">${escapeHtml(r)}</span>`).join('');
      rulesEl.classList.toggle('hidden', !item.rules.length);
    } else {
      sideLabel.textContent = 'Перевод на русский';
      mainEl.className = 'lm-stage-prompt';
      mainEl.textContent = item.ru;
      subEl.textContent = item.analogue ? `Аналог: ${item.analogue}` : '';
      trEl.classList.add('hidden');
      rulesEl.classList.add('hidden');
    }

    document.getElementById('fc-dict').innerHTML = item.dict.length
      ? item.dict.map(line => `<li>• ${escapeHtml(line)}</li>`).join('')
      : '<li style="color:var(--muted);">Словарные формы не указаны</li>';
  }

  function renderBuilder() {
    const card = document.getElementById('builder-card');
    const empty = document.getElementById('b-empty');
    if (!app.deck.length) {
      card.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    card.classList.remove('hidden');
    empty.classList.add('hidden');
    if (app.builderIdx >= app.deck.length) app.builderIdx = 0;
    const item = app.deck[app.builderIdx];
    app.builderItemId = item.id;

    document.getElementById('b-num').textContent = '#' + item.id;
    document.getElementById('b-pos').textContent = `${app.builderIdx + 1} / ${app.deck.length}`;
    document.getElementById('b-ru').textContent = item.ru;
    const an = document.getElementById('b-analogue');
    if (item.analogue) {
      an.textContent = `Аналог: ${item.analogue}`;
      an.classList.remove('hidden');
    } else {
      an.classList.add('hidden');
    }

    document.getElementById('b-feedback').classList.add('hidden');
    app.builderChecked = false;
    document.getElementById('b-tiles-area').classList.toggle('hidden', app.practiceMode !== 'tiles');
    document.getElementById('b-type-area').classList.toggle('hidden', app.practiceMode !== 'type');

    if (app.practiceMode === 'tiles') {
      const words = item.plain.replace(/[—–]/g, ' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w));
      const shuffledIdx = LatinState.createShuffledOrder(words.map((_, i) => i + 1));
      app.builderBank = shuffledIdx.map(oneBased => ({
        id: oneBased - 1,
        text: words[oneBased - 1],
        used: false
      }));
      app.builderSelected = [];
      renderTileZones();
    } else {
      const inp = document.getElementById('b-type-input');
      inp.value = '';
      inp.focus();
    }
  }

  function renderTileZones() {
    const selZone = document.getElementById('b-selected-zone');
    const bankZone = document.getElementById('b-bank-zone');
    if (!app.builderSelected.length) {
      selZone.innerHTML = '<span style="font-size:12px;color:var(--muted);">Нажимайте на слова ниже по порядку</span>';
    } else {
      selZone.innerHTML = app.builderSelected.map((tok, pos) =>
        `<button type="button" data-unselect="${pos}" class="lm-tile is-picked">${escapeHtml(tok.text)}</button>`
      ).join('');
    }
    bankZone.innerHTML = app.builderBank.map(tok =>
      `<button type="button" data-select="${tok.id}" ${tok.used ? 'disabled' : ''} class="lm-tile ${tok.used ? 'is-used' : ''}">${escapeHtml(tok.text)}</button>`
    ).join('');
  }

  function showBuilderFeedback(isCorrect, userText, item) {
    app.builderChecked = true;
    const box = document.getElementById('b-feedback');
    const titleEl = document.getElementById('b-fb-title');
    const diffEl = document.getElementById('b-fb-diff');
    box.classList.remove('hidden');

    if (isCorrect) {
      app.streak++;
      setItemStatus(item.id, 'mastered');
      box.style.background = 'var(--ok-bg)';
      box.style.borderColor = 'var(--ok-border)';
      titleEl.style.color = 'var(--ok)';
      titleEl.textContent = 'Верно';
      diffEl.innerHTML = '';
      if (app.autoSpeak) speechCtrl.playAphorism(item, false);
    } else {
      app.streak = 0;
      setItemStatus(item.id, 'review');
      box.style.background = 'var(--warn-bg)';
      box.style.borderColor = 'var(--warn-border)';
      titleEl.style.color = 'var(--warn)';
      titleEl.textContent = 'Есть неточность';
      const uWords = LatinState.normalizeLatin(userText).split(' ').filter(Boolean);
      const tWords = LatinState.normalizeLatin(item.plain).split(' ').filter(Boolean);
      diffEl.innerHTML = uWords.length
        ? 'Ваш ответ: ' + uWords.map((w, i) =>
            w === tWords[i]
              ? `<span style="color:var(--ok);font-weight:700;">${escapeHtml(w)}</span>`
              : `<span style="color:var(--accent-text);text-decoration:line-through;">${escapeHtml(w)}</span>`
          ).join(' ')
        : '';
    }
    document.getElementById('b-fb-correct').textContent = getLatinDisplay(item);
    document.getElementById('b-fb-tr').innerHTML = '[' + formatTranscription(item.tr) + ']';
  }

  // --- TAB 3: ЗАЧЁТ (ORAL EXAM) ---
  function stopExamTimer() {
    if (app.timerHandle) {
      clearInterval(app.timerHandle);
      app.timerHandle = null;
    }
    document.getElementById('exam-timer-track').classList.add('hidden');
    document.getElementById('exam-timer-text').classList.add('hidden');
  }

  function startExamTimer() {
    stopExamTimer();
    if (!app.timerSec || app.examRevealed) return;
    const track = document.getElementById('exam-timer-track');
    const bar = document.getElementById('exam-timer-bar');
    const txt = document.getElementById('exam-timer-text');
    const totalMs = app.timerSec * 1000;
    const startAt = Date.now();
    track.classList.remove('hidden');
    txt.classList.remove('hidden');
    bar.style.width = '100%';
    txt.textContent = `${app.timerSec} с`;
    app.timerHandle = setInterval(() => {
      const rem = Math.max(0, totalMs - (Date.now() - startAt));
      bar.style.width = ((rem / totalMs) * 100).toFixed(1) + '%';
      txt.textContent = `${Math.ceil(rem / 1000)} с`;
      if (rem <= 0) {
        stopExamTimer();
        revealExamAnswer();
      }
    }, 100);
  }

  function updateExamErrorBtn() {
    const btn = document.getElementById('exam-drill-errors');
    if (!btn) return;
    if (app.sessionWrongIds.length > 0 && !app.drillingErrors) {
      btn.innerHTML = `${ICO.svg('rotate-ccw', 'lm-ico lm-ico-sm')}<span>Ошибки (${app.sessionWrongIds.length})</span>`;
      btn.classList.remove('hidden');
    } else {
      btn.classList.add('hidden');
    }
  }

  function updateExamStarBtn(id) {
    const btn = document.getElementById('exam-star');
    if (!btn) return;
    const st = !!app.starred[id];
    btn.innerHTML = ICO.svg(st ? 'bookmark-filled' : 'bookmark', 'lm-ico');
    btn.classList.toggle('is-active', st);
  }

  function updateExamPrompt(item) {
    const kicker = document.getElementById('exam-kicker-text');
    const mainEl = document.getElementById('exam-ru');
    const anEl = document.getElementById('exam-analogue');

    if (app.examDir === 'laru') {
      kicker.textContent = 'Назовите перевод на русском';
      mainEl.className = 'lm-stage-latin';
      mainEl.textContent = getLatinDisplay(item);
      anEl.classList.add('hidden');
      return;
    }

    kicker.textContent = 'Назовите на латыни вслух';
    mainEl.className = 'lm-stage-prompt';
    if (app.promptMode === 'analogue' && item.analogue) {
      mainEl.textContent = item.analogue;
      anEl.textContent = 'Назовите латинский оригинал';
      anEl.classList.remove('hidden');
    } else {
      mainEl.textContent = item.ru;
      if (app.promptMode === 'both' && item.analogue) {
        anEl.textContent = `Аналог: ${item.analogue}`;
        anEl.classList.remove('hidden');
      } else {
        anEl.classList.add('hidden');
      }
    }
  }

  function renderExam() {
    stopExamTimer();
    const card = document.getElementById('exam-card');
    const empty = document.getElementById('exam-empty');
    if (!app.deck.length) {
      card.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    card.classList.remove('hidden');
    empty.classList.add('hidden');
    if (app.examIdx >= app.deck.length) app.examIdx = 0;
    const item = app.deck[app.examIdx];
    app.examItemId = item.id;
    app.examRevealed = false;

    document.getElementById('exam-num').textContent = '#' + item.id;
    document.getElementById('exam-sem-badge').textContent = `${item.semester} сем.`;
    document.getElementById('exam-pos').textContent = `${app.examIdx + 1} из ${app.deck.length}`;
    setStatusTag(document.getElementById('exam-status-badge'), item.id);
    updateExamStarBtn(item.id);
    updateExamErrorBtn();
    updateExamPrompt(item);

    document.getElementById('exam-hints-box').classList.add('hidden');
    document.getElementById('exam-hint-letters-out').classList.add('hidden');
    document.getElementById('exam-hint-dict-out').classList.add('hidden');
    document.getElementById('exam-reveal-wrap').classList.remove('hidden');
    document.getElementById('exam-answer-wrap').classList.add('hidden');
    if (app.timerSec > 0) startExamTimer();
  }

  function revealExamAnswer() {
    if (!app.deck.length || app.examRevealed) return;
    stopExamTimer();
    app.examRevealed = true;
    const item = app.deck[app.examIdx];

    document.getElementById('exam-reveal-wrap').classList.add('hidden');
    document.getElementById('exam-answer-wrap').classList.remove('hidden');
    document.getElementById('exam-latin').textContent = getLatinDisplay(item);
    const abbrEl = document.getElementById('exam-abbr');
    if (item.abbr) {
      abbrEl.textContent = item.abbr;
      abbrEl.classList.remove('hidden');
    } else {
      abbrEl.classList.add('hidden');
    }
    document.getElementById('exam-tr').innerHTML = '[' + formatTranscription(item.tr) + ']';
    const ansRu = document.getElementById('exam-answer-ru');
    if (app.examDir === 'laru') {
      ansRu.textContent = item.ru + (item.analogue ? ` (${item.analogue})` : '');
      ansRu.classList.remove('hidden');
    } else {
      ansRu.classList.add('hidden');
    }

    const rulesEl = document.getElementById('exam-rules');
    rulesEl.innerHTML = item.rules.map(r => `<span class="lm-rule-chip">${escapeHtml(r)}</span>`).join('');
    rulesEl.classList.toggle('hidden', !item.rules.length);

    const noteEl = document.getElementById('exam-note');
    if (item.note) {
      noteEl.textContent = item.note;
      noteEl.classList.remove('hidden');
    } else {
      noteEl.classList.add('hidden');
    }

    document.getElementById('exam-dict').innerHTML = item.dict.length
      ? item.dict.map(line => `<li>• ${escapeHtml(line)}</li>`).join('')
      : '<li style="color:var(--muted);">Словарные формы не указаны</li>';

    if (app.autoSpeak) speechCtrl.playAphorism(item, false);
  }

  function rateExam(rating) {
    if (!app.deck.length) return;
    stopExamTimer();
    const item = app.deck[app.examIdx];
    if (rating === 'good') {
      app.streak++;
      setItemStatus(item.id, 'mastered');
      app.sessionWrongIds = app.sessionWrongIds.filter(id => id !== item.id);
      // Remove any queued duplicate retries of this mastered item later in the deck
      for (let i = app.deck.length - 1; i > app.examIdx; i--) {
        if (app.deck[i].id === item.id) app.deck.splice(i, 1);
      }
    } else if (rating === 'hard') {
      setItemStatus(item.id, 'review');
      if (!app.sessionWrongIds.includes(item.id)) app.sessionWrongIds.push(item.id);
    } else {
      app.streak = 0;
      setItemStatus(item.id, 'review');
      if (!app.sessionWrongIds.includes(item.id)) app.sessionWrongIds.push(item.id);
      if (app.deck.length > 1) {
        const insertAt = Math.min(app.deck.length, app.examIdx + 4);
        const alreadyAhead = app.deck.slice(app.examIdx + 1).some(x => x.id === item.id);
        if (!alreadyAhead) app.deck.splice(insertAt, 0, item);
      }
    }

    app.examIdx++;
    if (app.examIdx >= app.deck.length) {
      if (app.drillingErrors) {
        app.drillingErrors = false;
        showToast('Ошибки повторены');
        rebuildDeck({ preservePosition: false });
        saveState();
        return;
      }
      showToast('Круг зачёта завершён');
      rebuildDeck({ preservePosition: false });
      saveState();
      return;
    }
    app.examItemId = app.deck[app.examIdx] ? app.deck[app.examIdx].id : null;
    saveState();
    renderExam();
  }

  // --- TAB 4: GAUDEAMUS ---
  function renderGrammarTable(title, headers, rows) {
    if (!rows || !rows.length) return '';
    return `
      <div style="margin-top:10px;">
        <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--accent-text);">${escapeHtml(title)}</div>
        <div class="lm-table-wrap">
          <table class="lm-table">
            <thead><tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
            <tbody>
              ${rows.map(r => `<tr>${r.map((cell, ci) => `<td class="${ci < r.length - 1 ? 'font-latin' : ''}">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderGaudeamus() {
    const container = document.getElementById('gaud-container');
    const openGrammarStanzas = new Set(
      Array.from(container.querySelectorAll('article[data-stanza] details[data-kind="grammar"][open]'))
        .map(d => Number(d.closest('article').dataset.stanza))
    );
    const list = app.gaudActiveStanza === 0
      ? GAUDEAMUS
      : GAUDEAMUS.filter(st => st.stanza === app.gaudActiveStanza);

    container.innerHTML = list.map(st => {
      const mastered = app.gaudStanzaStatus[st.stanza] === 'mastered';
      const audioSt = GAUD_AUDIO.STANZAS[st.stanza] || { vocalAvailable: false };
      const trackMeta = audioSt.trackId ? GAUD_AUDIO.TRACKS[audioSt.trackId] : null;
      const trackBadge = audioSt.vocalAvailable && trackMeta
        ? `<span class="lm-sem-tag">${audioSt.trackId === 'loc1917' ? 'Вокал 1917 г.' : 'Вокал 1902 г.'}</span>`
        : `<span class="lm-sem-tag">Только чтение</span>`;

      return `
        <article data-stanza="${st.stanza}" class="lm-card ${mastered ? 'is-mastered' : ''}">
          <div class="lm-card-head" style="flex-wrap:wrap;">
            <div class="lm-card-meta">
              <span class="lm-id-tag">Куплет ${st.stanza}</span>
              ${trackBadge}
            </div>
            <div class="lm-seg-group">
              <button type="button" data-gaud-read-stanza="${st.stanza}" class="lm-btn lm-btn-surface" title="Прочитать весь куплет (нормативная латынь)">
                ${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span>Прочитать</span>
              </button>
              <button type="button" data-gaud-sing-stanza="${st.stanza}" ${audioSt.vocalAvailable ? '' : 'disabled'}
                class="lm-btn ${audioSt.vocalAvailable ? 'lm-btn-primary' : 'lm-btn-surface'}"
                title="${audioSt.vocalAvailable ? 'Вокальное исполнение куплета' : escapeHtml(audioSt.unavailableReason || 'Вокальная запись недоступна')}">
                ${ICO.svg('music', 'lm-ico lm-ico-sm')}<span>${audioSt.vocalAvailable ? 'Как поётся' : 'Вокал недоступен'}</span>
              </button>
              <button type="button" data-gaud-master="${st.stanza}" class="lm-act-btn ${mastered ? 'is-mastered' : ''}" style="min-height:36px;" aria-pressed="${mastered}">
                ${ICO.svg(mastered ? 'check-circle' : 'check', 'lm-ico lm-ico-sm')}<span>Выучил</span>
              </button>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            ${st.lines.map(line => {
              const key = `${st.stanza}-${line.lineNo}`;
              const singKey = `${st.stanza}:${line.lineNo}`;
              const peeked = !!app.gaudRevealedLines[key];
              const hideLa = app.gaudMode === 'train-la' && !peeked;
              const hideRu = app.gaudMode === 'hide-ru' && !peeked;
              const noteOpen = !!app.gaudOpenNoteKeys[key];

              let displayLa = line.latin;
              if (app.gaudShowStress) {
                displayLa = app.gaudShowDocxAccents
                  ? (line.stressedSlide || line.docxStressed || line.normativeLatin || line.latin)
                  : (line.normativeLatin || line.stressedSlide || line.latin);
              }
              const displayTr = app.gaudShowDocxAccents ? line.tr : (line.normativeTr || line.tr);
              const bisText = line.bisSlide ? ' (bis)' : '';
              const hasNote = !!(line.singingNote || (st.stanza === 3 && line.lineNo === 2) || (st.stanza === 4 && line.lineNo === 4));

              return `
                <div class="lm-gaud-line ${app.activeSingingKey === singKey ? 'is-singing' : ''}" data-gaud-line="${singKey}">
                  <div style="min-width:0;flex:1;">
                    ${hideLa ? `
                      <button type="button" data-gaud-peek="${key}" class="lm-hidden-trigger" style="min-height:40px;padding:6px 10px;">
                        <span style="display:inline-flex;align-items:center;gap:6px;">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>Показать строку ${line.lineNo}</span></span>
                        ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
                      </button>
                    ` : `
                      <div ${app.gaudMode === 'train-la' ? `data-gaud-peek="${key}" style="cursor:pointer;"` : ''}>
                        <div class="font-latin" style="font-size:1.12rem;font-weight:600;line-height:1.35;color:var(--ink);">
                          ${escapeHtml(displayLa)}${bisText ? `<span style="font-family:var(--font-ui);font-size:11.5px;font-weight:700;color:var(--accent-text);">${bisText}</span>` : ''}
                        </div>
                        <div class="tr-line" style="font-size:12.5px;">[${formatTranscription(displayTr)}]</div>
                      </div>
                    `}

                    ${hideRu ? `
                      <button type="button" data-gaud-peek="${key}" class="lm-hidden-trigger" style="margin-top:6px;min-height:38px;padding:6px 10px;font-size:12.5px;">
                        <span style="display:inline-flex;align-items:center;gap:6px;">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>Показать перевод</span></span>
                        ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
                      </button>
                    ` : `
                      <div ${app.gaudMode === 'hide-ru' ? `data-gaud-peek="${key}" style="cursor:pointer;margin-top:5px;font-size:13.5px;font-weight:500;color:var(--ink-soft);"` : 'style="margin-top:5px;font-size:13.5px;font-weight:500;color:var(--ink-soft);"'}>
                        ${escapeHtml(line.ru)}
                      </div>
                    `}

                    ${(hasNote && noteOpen) ? `
                      <div class="lm-inline-note">
                        ${line.singingNote ? `<div>${escapeHtml(line.singingNote)}</div>` : ''}
                        ${(st.stanza === 3 && line.lineNo === 2 && line.docxStressed) ? `<div style="margin-top:4px;">В разборе курса (DOCX): <span class="font-latin" style="font-weight:600;">${escapeHtml(line.docxStressed)}</span></div>` : ''}
                        ${(st.stanza === 4 && line.lineNo === 4 && line.docxStressed) ? `<div style="margin-top:4px;">В разборе курса (DOCX): <span class="font-latin" style="font-weight:600;">${escapeHtml(line.docxStressed)}</span></div>` : ''}
                      </div>` : ''}
                  </div>

                  <div class="lm-gaud-line-actions">
                    ${hasNote ? `
                      <button type="button" data-gaud-note="${key}" class="lm-info-btn ${noteOpen ? 'is-open' : ''}" aria-expanded="${noteOpen}" aria-label="Примечание к строке ${st.stanza}.${line.lineNo}" title="Различия нормативного ударения и пения">
                        ${ICO.svg('info', 'lm-ico')}
                      </button>` : ''}
                    <button type="button" data-gaud-read-line="${singKey}" class="lm-btn lm-btn-surface" style="min-height:36px;padding:5px 9px;" title="Прочитать (нормативная латынь)">
                      ${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span>Прочитать</span>
                    </button>
                    <button type="button" data-gaud-sing-line="${singKey}" ${audioSt.vocalAvailable ? '' : 'disabled'}
                      class="lm-btn ${audioSt.vocalAvailable ? 'lm-btn-gold' : 'lm-btn-surface'}" style="min-height:36px;padding:5px 9px;"
                      title="${audioSt.vocalAvailable ? 'Как поётся (вокальный фрагмент)' : 'Вокальный фрагмент недоступен для 6-го куплета'}">
                      ${ICO.svg('music', 'lm-ico lm-ico-sm')}<span>Как поётся</span>
                    </button>
                  </div>
                </div>`;
            }).join('')}
          </div>

          <details class="lm-details" data-kind="grammar" ${openGrammarStanzas.has(st.stanza) ? 'open' : ''} style="margin-top:12px;">
            <summary>${ICO.svg('chevron-right', 'lm-ico lm-ico-sm')}<span>Словарь и грамматический разбор куплета</span></summary>
            <div class="lm-details-body">
              ${renderGrammarTable('Существительные', ['Nom.', 'Gen.', 'Род', 'Перевод'], st.grammar.nouns)}
              ${renderGrammarTable('Прилагательные', ['M', 'F', 'N', 'Перевод'], st.grammar.adjectives)}
              ${renderGrammarTable('Глаголы', ['Praesens', 'Perfectum', 'Supinum', 'Infinitivus', 'Спр.', 'Перевод'], st.grammar.verbs)}
              ${renderGrammarTable('Прочее', ['Слово', 'Перевод'], st.grammar.other)}
            </div>
          </details>
        </article>`;
    }).join('');
  }

  // --- TAB 5: ЧТЕНИЕ (PHONETICS) ---
  const PHONETICS_RULES = [
    { title: 'Буква C — [ц] или [к]', desc: 'Перед e, i, y и дифтонгами ae, oe читается как [ц]. В остальных случаях — как [к].', exampleIds: [8, 31, 69] },
    { title: 'Сочетание ti + гласная → [ци]', desc: 'Слог ti перед гласной читается как [ци]. Исключение: после s, t, x и под ударением — [ти].', exampleIds: [1, 48, 179] },
    { title: 'Дифтонги ae, oe → [э] и au → [ау]', desc: 'Двугласные ae и oe сливаются в [э] (кроме раздельного oë — poë́tĭca). Дифтонг au произносится в один слог [ау].', exampleIds: [4, 16, 104] },
    { title: 'Буква S между гласными → [з]', desc: 'Между двумя гласными буква s озвончается в [з]. В начале слова, перед согласной и при ss — глухо [с].', exampleIds: [27, 131, 171] },
    { title: 'Диграфы ch, ph, th, rh и буква H', desc: 'ch → [х], ph → [ф], th → [т], rh → [р]. Отдельная h даёт придыхательный звук [г / х].', exampleIds: [10, 47, 58, 81] },
    { title: 'Сочетания qu → [кв], ngu → [нгв], su → [св]', desc: 'Перед гласной u после q, ng (а также в словах consuetūdo, suāvis) читается как [в].', exampleIds: [14, 103, 37] },
    { title: 'Мягкое L и энклитика -que', desc: 'Латинское l мягкое перед согласными и в конце слова ([ль]). Энклитика -que перетягивает ударение на предыдущий слог.', exampleIds: [7, 45, 197] },
    { title: 'Правило ударения в латыни', desc: 'В 2-сложных словах ударение на 1-м слоге. В словах от 3 слогов — на 2-м с конца, если он долгий, иначе на 3-м.', exampleIds: [18, 146, 180] }
  ];

  function renderPhonetics() {
    const grid = document.getElementById('phonetics-grid');
    if (grid.dataset.rendered === '1') return;
    grid.dataset.rendered = '1';
    grid.innerHTML = PHONETICS_RULES.map(rule => {
      const examples = rule.exampleIds.map(id => APHORISMS.find(x => x.id === id)).filter(Boolean);
      return `
        <div class="lm-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
          <div>
            <h3 style="font-size:15px;font-weight:700;color:var(--accent-text);">${escapeHtml(rule.title)}</h3>
            <p style="margin-top:5px;font-size:13px;color:var(--muted);">${escapeHtml(rule.desc)}</p>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${examples.map(ex => `
              <button type="button" data-phon-play="${ex.id}" class="lm-phon-ex">
                <div style="min-width:0;overflow:hidden;">
                  <div class="font-latin" style="font-size:14.5px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${ex.id} · ${escapeHtml(ex.latin)}</div>
                  <div class="tr-line" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">[${formatTranscription(ex.tr)}]</div>
                </div>
                <span class="lm-icon-btn" style="width:32px;height:32px;pointer-events:none;">${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}</span>
              </button>`).join('')}
          </div>
        </div>`;
    }).join('');
  }

  // --- Statistics Modal ---
  function openStatsModal() {
    const p = LatinState.computeProgressStats(APHORISMS, app.status, app.reviewLog);
    const totalPct = Math.round((p.requiredMastered / Math.max(1, p.requiredTotal)) * 100);
    const sem1Pct = Math.round((p.sem1.mastered / Math.max(1, p.sem1.total)) * 100);
    const sem2Pct = Math.round((p.sem2.mastered / Math.max(1, p.sem2.total)) * 100);
    const starCount = Object.keys(app.starred).length;
    const gaudCount = GAUDEAMUS.filter(st => app.gaudStanzaStatus[st.stanza] === 'mastered').length;

    document.getElementById('stats-modal-body').innerHTML = `
      <div class="lm-stats-grid">
        <div class="lm-stat-card">
          <div class="lm-stat-val">${p.requiredMastered} / ${p.requiredTotal}</div>
          <div class="lm-stat-lbl">Выучено всего (${totalPct}%)</div>
        </div>
        <div class="lm-stat-card">
          <div class="lm-stat-val">${p.dueCount}</div>
          <div class="lm-stat-lbl">К повторению сейчас</div>
        </div>
        <div class="lm-stat-card">
          <div class="lm-stat-val">${p.sem1.mastered} / ${p.sem1.total}</div>
          <div class="lm-stat-lbl">1 семестр (${sem1Pct}%)</div>
        </div>
        <div class="lm-stat-card">
          <div class="lm-stat-val">${p.sem2.mastered} / ${p.sem2.total}</div>
          <div class="lm-stat-lbl">2 семестр (${sem2Pct}%)</div>
        </div>
        <div class="lm-stat-card">
          <div class="lm-stat-val">${starCount}</div>
          <div class="lm-stat-lbl">Отмечено как трудные</div>
        </div>
        <div class="lm-stat-card">
          <div class="lm-stat-val">${gaudCount} / 7</div>
          <div class="lm-stat-lbl">Куплетов Gaudeamus</div>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px;font-size:13px;color:var(--muted);">
        <span>Текущая серия верных ответов: <strong style="color:var(--ink);">${app.streak}</strong></span>
        ${p.dueCount > 0 ? '<button type="button" id="stats-go-due" class="lm-btn lm-btn-primary">Повторить сейчас</button>' : ''}
      </div>
    `;
    const dueBtn = document.getElementById('stats-go-due');
    if (dueBtn) {
      dueBtn.addEventListener('click', () => {
        document.getElementById('stats-modal').classList.add('hidden');
        setTab('practice', true);
        applyRange('due', true);
      });
    }
    document.getElementById('stats-modal').classList.remove('hidden');
    const closeBtn = document.getElementById('btn-close-stats');
    if (closeBtn) closeBtn.focus();
  }

  // --- Navigation & Scroll Persistence ---
  function captureLearnPosition() {
    if (app.tab !== 'learn') return;
    const y = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
    app.scrollY = y;
    if (y <= 40) {
      app.lastLearnId = null;
      return;
    }
    const articles = document.querySelectorAll('#learn-container article[data-item-id]');
    for (const art of articles) {
      const rect = art.getBoundingClientRect();
      if (rect.bottom > 110) {
        app.lastLearnId = Number(art.dataset.itemId);
        break;
      }
    }
  }

  function restoreLearnPosition(onDone) {
    if (app.tab !== 'learn') {
      if (onDone) onDone();
      return;
    }
    const targetY = app.scrollY;
    const targetId = app.lastLearnId;
    if (targetY <= 0 && !targetId) {
      if (onDone) onDone();
      return;
    }
    requestAnimationFrame(() => {
      const el = targetId ? document.querySelector(`#learn-container article[data-item-id="${targetId}"]`) : null;
      if (el && targetY > 40) {
        const hdr = document.querySelector('.lm-header');
        const offset = hdr ? Math.ceil(hdr.getBoundingClientRect().height) + 12 : 136;
        const absTop = Math.max(0, Math.round(window.scrollY + el.getBoundingClientRect().top - offset));
        window.scrollTo(0, absTop);
      } else if (targetY > 0) {
        window.scrollTo(0, targetY);
      } else if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      if (onDone) requestAnimationFrame(onDone);
    });
  }

  function hideResumeBar() {
    const bar = document.getElementById('resume-bar');
    if (bar) bar.classList.add('hidden');
  }

  function renderCurrentTab() {
    if (app.tab === 'learn') renderLearn();
    else if (app.tab === 'practice') renderPractice();
    else if (app.tab === 'exam') renderExam();
    else if (app.tab === 'gaudeamus') renderGaudeamus();
    else if (app.tab === 'phonetics') renderPhonetics();
  }

  function setTab(tabName, shouldPersist) {
    if (app.tab === 'learn' && tabName !== 'learn') captureLearnPosition();
    app.tab = tabName;
    app.openPopoverId = null;
    if (tabName !== 'learn') hideResumeBar();
    stopExamTimer();
    speechCtrl.stop();

    document.querySelectorAll('.lm-nav-tab').forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });

    ['learn', 'practice', 'exam', 'gaudeamus', 'phonetics'].forEach(t => {
      document.getElementById('view-' + t).classList.toggle('hidden', t !== tabName);
    });

    const showFilters = (tabName === 'learn' || tabName === 'practice' || tabName === 'exam');
    document.getElementById('shared-filters').classList.toggle('hidden', !showFilters);
    document.getElementById('floating-learn-bar').classList.toggle('hidden', tabName !== 'learn');

    syncControlsFromState();
    if (showFilters) rebuildDeck({ preservePosition: true });
    else renderCurrentTab();

    if (tabName === 'learn') {
      if (app.scrollY > 0 || app.lastLearnId) restoreLearnPosition();
      else window.scrollTo(0, 0);
    } else {
      window.scrollTo(0, 0);
    }
    if (shouldPersist !== false) saveState();
  }

  function setLearnHide(field, val) {
    app[field] = !!val;
    if (field === 'learnHideLatin') app.learnRevealedIds = {};
    if (field === 'learnHideRu') app.learnRevealedRuIds = {};
    if (field === 'learnHideDict') app.learnRevealedDictIds = {};
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  }

  // --- Event Listeners ---
  document.getElementById('brand-home').addEventListener('click', (e) => {
    e.preventDefault();
    app.scrollY = 0;
    app.lastLearnId = null;
    setTab('learn', true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.querySelectorAll('.lm-nav-tab').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab, true));
  });

  document.getElementById('btn-toggle-theme').addEventListener('click', () => {
    applyTheme(app.theme === 'dark' ? 'light' : 'dark');
    saveState();
  });

  document.getElementById('btn-open-stats').addEventListener('click', openStatsModal);
  document.getElementById('btn-close-stats').addEventListener('click', () => document.getElementById('stats-modal').classList.add('hidden'));
  document.getElementById('stats-modal').addEventListener('click', e => { if (e.target.id === 'stats-modal') e.target.classList.add('hidden'); });

  // Mobile filter drawer toggle
  document.getElementById('btn-toggle-mobile-filters').addEventListener('click', () => {
    const body = document.getElementById('filter-details-body');
    const btn = document.getElementById('btn-toggle-mobile-filters');
    const collapsed = body.classList.toggle('is-collapsed-mobile');
    btn.setAttribute('aria-expanded', String(!collapsed));
  });

  // Semester, range, block, order, session size
  document.getElementById('semester-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-sem]');
    if (btn) applySemester(btn.dataset.sem, true);
  });
  document.getElementById('range-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-range]');
    if (btn) applyRange(btn.dataset.range, true);
  });
  document.getElementById('block-bars').addEventListener('click', e => {
    const btn = e.target.closest('[data-block-click]');
    if (!btn) return;
    const key = btn.dataset.blockClick;
    applyRange(app.range === key ? 'all' : key, true);
  });
  document.getElementById('btn-order-ordered').addEventListener('click', () => setOrderMode('ordered'));
  document.getElementById('btn-order-shuffled').addEventListener('click', () => setOrderMode('shuffled'));
  document.getElementById('btn-order-reshuffle').addEventListener('click', reshuffleOrder);
  document.getElementById('select-session-size').addEventListener('change', e => {
    app.sessionSize = Number(e.target.value) || 0;
    saveState();
    rebuildDeck({ preservePosition: false });
  });

  // Audio playback bar
  document.getElementById('tts-btn-pause').addEventListener('click', () => speechCtrl.togglePause());
  document.getElementById('tts-btn-repeat').addEventListener('click', () => speechCtrl.repeat());
  document.getElementById('tts-btn-stop').addEventListener('click', () => speechCtrl.stop());

  // Learn toolbar & floating bar
  document.getElementById('learn-search').addEventListener('input', e => {
    app.learnSearch = e.target.value;
    document.getElementById('learn-search-clear').classList.toggle('hidden', !app.learnSearch);
    saveState();
    renderLearn();
  });
  document.getElementById('learn-search-clear').addEventListener('click', () => {
    app.learnSearch = '';
    document.getElementById('learn-search').value = '';
    document.getElementById('learn-search-clear').classList.add('hidden');
    saveState();
    renderLearn();
  });
  document.getElementById('learn-hide-latin').addEventListener('change', e => setLearnHide('learnHideLatin', e.target.checked));
  document.getElementById('learn-hide-ru').addEventListener('change', e => setLearnHide('learnHideRu', e.target.checked));
  document.getElementById('learn-hide-dict').addEventListener('change', e => setLearnHide('learnHideDict', e.target.checked));
  document.getElementById('bar-toggle-latin').addEventListener('click', () => setLearnHide('learnHideLatin', !app.learnHideLatin));
  document.getElementById('bar-toggle-ru').addEventListener('click', () => setLearnHide('learnHideRu', !app.learnHideRu));
  document.getElementById('bar-toggle-dict').addEventListener('click', () => setLearnHide('learnHideDict', !app.learnHideDict));
  document.getElementById('bar-reset-peeks').addEventListener('click', () => {
    app.learnRevealedIds = {};
    app.learnRevealedRuIds = {};
    app.learnRevealedDictIds = {};
    syncBottomBarButtons();
    saveState();
    renderLearn();
  });
  document.getElementById('bar-scroll-top').addEventListener('click', () => {
    app.scrollY = 0;
    app.lastLearnId = null;
    saveState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('btn-expand-all-dicts').addEventListener('click', () => {
    app.showAllDicts = !app.showAllDicts;
    syncControlsFromState();
    saveState();
    renderLearn();
  });
  document.getElementById('opt-show-rules').addEventListener('change', e => {
    app.showAllRules = e.target.checked;
    syncControlsFromState();
    saveState();
    renderLearn();
  });
  document.getElementById('opt-show-analogues').addEventListener('change', e => {
    app.showAllAnalogues = e.target.checked;
    syncControlsFromState();
    saveState();
    renderLearn();
  });
  document.getElementById('btn-print-list').addEventListener('click', () => window.print());
  document.getElementById('btn-go-practice').addEventListener('click', () => setTab('practice', true));

  // Learn container delegation
  document.getElementById('learn-container').addEventListener('click', e => {
    const speakLa = e.target.closest('[data-speak-la]');
    if (speakLa) {
      const it = APHORISMS.find(x => x.id === Number(speakLa.dataset.speakLa));
      if (it) {
        const masked = app.learnHideLatin && !app.learnRevealedIds[it.id];
        speechCtrl.playAphorism(it, false, { maskLabel: masked });
      }
      return;
    }
    const speakSlow = e.target.closest('[data-speak-slow]');
    if (speakSlow) {
      const it = APHORISMS.find(x => x.id === Number(speakSlow.dataset.speakSlow));
      app.openPopoverId = null;
      renderLearn();
      if (it) {
        const masked = app.learnHideLatin && !app.learnRevealedIds[it.id];
        speechCtrl.playAphorism(it, true, { maskLabel: masked });
      }
      return;
    }
    const speakRu = e.target.closest('[data-speak-ru]');
    if (speakRu) {
      const it = APHORISMS.find(x => x.id === Number(speakRu.dataset.speakRu));
      app.openPopoverId = null;
      renderLearn();
      if (it) speechCtrl.speakRu(it.ru, `#${it.id} · Перевод`);
      return;
    }
    const copyBtn = e.target.closest('[data-copy-item]');
    if (copyBtn) {
      const it = APHORISMS.find(x => x.id === Number(copyBtn.dataset.copyItem));
      app.openPopoverId = null;
      renderLearn();
      if (it) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(`${it.latin} — ${it.ru}`)
            .then(() => showToast('Фраза скопирована'))
            .catch(() => showToast('Не удалось скопировать в буфер'));
        } else {
          showToast('Копирование недоступно в этом браузере');
        }
      }
      return;
    }
    const popBtn = e.target.closest('[data-toggle-pop]');
    if (popBtn) {
      const id = Number(popBtn.dataset.togglePop);
      app.openPopoverId = app.openPopoverId === id ? null : id;
      renderLearn();
      return;
    }
    const noteBtn = e.target.closest('[data-toggle-note]');
    if (noteBtn) {
      const id = Number(noteBtn.dataset.toggleNote);
      if (app.openNoteIds[id]) delete app.openNoteIds[id];
      else app.openNoteIds[id] = true;
      renderLearn();
      return;
    }
    const masterBtn = e.target.closest('[data-toggle-master]');
    if (masterBtn) {
      const id = Number(masterBtn.dataset.toggleMaster);
      setItemStatus(id, app.status[id] === 'mastered' ? null : 'mastered');
      renderLearn();
      return;
    }
    const revBtn = e.target.closest('[data-toggle-review]');
    if (revBtn) {
      const id = Number(revBtn.dataset.toggleReview);
      setItemStatus(id, app.status[id] === 'review' ? null : 'review');
      renderLearn();
      return;
    }
    const starBtn = e.target.closest('[data-toggle-star]');
    if (starBtn) {
      const id = Number(starBtn.dataset.toggleStar);
      if (app.starred[id]) delete app.starred[id];
      else app.starred[id] = true;
      saveState();
      renderLearn();
      return;
    }
    const peekLa = e.target.closest('[data-peek-latin]');
    if (peekLa) {
      const id = Number(peekLa.dataset.peekLatin);
      if (app.learnRevealedIds[id]) delete app.learnRevealedIds[id];
      else app.learnRevealedIds[id] = true;
      syncBottomBarButtons();
      saveState();
      renderLearn();
      return;
    }
    const peekRu = e.target.closest('[data-peek-ru]');
    if (peekRu) {
      const id = Number(peekRu.dataset.peekRu);
      if (app.learnRevealedRuIds[id]) delete app.learnRevealedRuIds[id];
      else app.learnRevealedRuIds[id] = true;
      syncBottomBarButtons();
      saveState();
      renderLearn();
      return;
    }
    const peekDict = e.target.closest('[data-peek-dict]');
    if (peekDict) {
      e.preventDefault();
      e.stopPropagation();
      const id = Number(peekDict.dataset.peekDict);
      if (app.learnRevealedDictIds[id]) delete app.learnRevealedDictIds[id];
      else app.learnRevealedDictIds[id] = true;
      syncBottomBarButtons();
      saveState();
      renderLearn();
    }
  });

  // Close open card popover on outside click
  document.addEventListener('click', e => {
    if (app.openPopoverId && !e.target.closest('.lm-card-audio-actions')) {
      app.openPopoverId = null;
      if (app.tab === 'learn') renderLearn();
    }
  });

  // Practice listeners
  document.getElementById('pmode-cards').addEventListener('click', () => { app.practiceMode = 'cards'; saveState(); renderPractice(); });
  document.getElementById('pmode-tiles').addEventListener('click', () => { app.practiceMode = 'tiles'; saveState(); renderPractice(); });
  document.getElementById('pmode-type').addEventListener('click', () => { app.practiceMode = 'type'; saveState(); renderPractice(); });
  document.getElementById('card-dir-rula').addEventListener('click', () => { app.cardDir = 'rula'; app.cardFlipped = false; syncControlsFromState(); saveState(); renderFlashcard(); });
  document.getElementById('card-dir-laru').addEventListener('click', () => { app.cardDir = 'laru'; app.cardFlipped = false; syncControlsFromState(); saveState(); renderFlashcard(); });
  const flipCard = () => {
    if (!app.deck.length) return;
    app.cardFlipped = !app.cardFlipped;
    renderFlashcard();
    const showingLatin = (app.cardDir === 'rula' && app.cardFlipped) || (app.cardDir === 'laru' && !app.cardFlipped);
    if (showingLatin && app.autoSpeak) speechCtrl.playAphorism(app.deck[app.cardIdx], false);
  };
  document.getElementById('fc-surface').addEventListener('click', flipCard);
  document.getElementById('fc-surface').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      flipCard();
    }
  });
  document.getElementById('fc-flip-btn').addEventListener('click', flipCard);
  document.getElementById('fc-prev').addEventListener('click', () => {
    if (!app.deck.length) return;
    app.cardIdx = (app.cardIdx - 1 + app.deck.length) % app.deck.length;
    app.cardItemId = app.deck[app.cardIdx].id;
    app.cardFlipped = false;
    saveState();
    renderFlashcard();
  });
  document.getElementById('fc-next').addEventListener('click', () => {
    if (!app.deck.length) return;
    app.cardIdx = (app.cardIdx + 1) % app.deck.length;
    app.cardItemId = app.deck[app.cardIdx].id;
    app.cardFlipped = false;
    saveState();
    renderFlashcard();
  });
  document.getElementById('fc-speak-la').addEventListener('click', () => {
    if (app.deck[app.cardIdx]) {
      speechCtrl.playAphorism(app.deck[app.cardIdx], false, { maskLabel: app.cardDirection === 'ru-la' && !app.cardFlipped });
    }
  });
  document.getElementById('fc-speak-la-slow').addEventListener('click', () => {
    if (app.deck[app.cardIdx]) {
      speechCtrl.playAphorism(app.deck[app.cardIdx], true, { maskLabel: app.cardDirection === 'ru-la' && !app.cardFlipped });
    }
  });
  document.getElementById('fc-speak-ru').addEventListener('click', () => { if (app.deck[app.cardIdx]) speechCtrl.speakRu(app.deck[app.cardIdx].ru, `#${app.deck[app.cardIdx].id} · Перевод`); });
  document.getElementById('fc-mark-mastered').addEventListener('click', () => {
    const it = app.deck[app.cardIdx];
    if (!it) return;
    setItemStatus(it.id, app.status[it.id] === 'mastered' ? null : 'mastered');
    renderFlashcard();
  });
  document.getElementById('fc-mark-review').addEventListener('click', () => {
    const it = app.deck[app.cardIdx];
    if (!it) return;
    setItemStatus(it.id, app.status[it.id] === 'review' ? null : 'review');
    renderFlashcard();
  });
  document.getElementById('fc-star').addEventListener('click', () => {
    const it = app.deck[app.cardIdx];
    if (!it) return;
    if (app.starred[it.id]) delete app.starred[it.id];
    else app.starred[it.id] = true;
    saveState();
    renderFlashcard();
  });
  document.getElementById('btn-practice-to-exam').addEventListener('click', () => setTab('exam', true));

  // Builder listeners
  document.getElementById('b-bank-zone').addEventListener('click', e => {
    const btn = e.target.closest('[data-select]');
    if (!btn || app.builderChecked) return;
    const tok = app.builderBank.find(t => t.id === Number(btn.dataset.select));
    if (!tok || tok.used) return;
    tok.used = true;
    app.builderSelected.push(tok);
    renderTileZones();
  });
  document.getElementById('b-selected-zone').addEventListener('click', e => {
    const btn = e.target.closest('[data-unselect]');
    if (!btn || app.builderChecked) return;
    const pos = Number(btn.dataset.unselect);
    const removed = app.builderSelected.splice(pos, 1)[0];
    if (removed) {
      const orig = app.builderBank.find(t => t.id === removed.id);
      if (orig) orig.used = false;
    }
    renderTileZones();
  });
  document.getElementById('b-clear').addEventListener('click', () => {
    if (app.builderChecked) return;
    app.builderSelected = [];
    app.builderBank.forEach(t => t.used = false);
    renderTileZones();
  });
  document.getElementById('b-check-tiles').addEventListener('click', () => {
    if (!app.deck.length || app.builderChecked) return;
    if (!app.builderSelected.length) { showToast('Сначала выберите слова по порядку'); return; }
    const item = app.deck[app.builderIdx];
    const userStr = app.builderSelected.map(t => t.text).join(' ');
    showBuilderFeedback(LatinState.normalizeLatin(userStr) === LatinState.normalizeLatin(item.plain), userStr, item);
  });
  document.getElementById('b-type-hint').addEventListener('click', () => {
    if (!app.deck.length) return;
    showToast(firstLettersHint(app.deck[app.builderIdx].plain));
  });
  const checkTyped = () => {
    if (!app.deck.length || app.builderChecked) return;
    const item = app.deck[app.builderIdx];
    const val = document.getElementById('b-type-input').value.trim();
    if (!val) { showToast('Введите латинскую фразу для проверки'); return; }
    showBuilderFeedback(LatinState.normalizeLatin(val) === LatinState.normalizeLatin(item.plain), val, item);
  };
  document.getElementById('b-check-type').addEventListener('click', checkTyped);
  document.getElementById('b-type-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (app.builderChecked) document.getElementById('b-next-after').click();
      else checkTyped();
    }
  });
  document.getElementById('b-speak-correct').addEventListener('click', () => { if (app.deck[app.builderIdx]) speechCtrl.playAphorism(app.deck[app.builderIdx], false); });
  const advanceBuilder = (delta) => {
    if (!app.deck.length) return;
    app.builderIdx = (app.builderIdx + delta + app.deck.length) % app.deck.length;
    app.builderItemId = app.deck[app.builderIdx].id;
    saveState();
    renderBuilder();
  };
  document.getElementById('b-next-after').addEventListener('click', () => advanceBuilder(1));
  document.getElementById('b-skip').addEventListener('click', () => advanceBuilder(1));
  document.getElementById('b-prev').addEventListener('click', () => advanceBuilder(-1));

  // Exam listeners
  document.getElementById('exam-toggle-opts').addEventListener('click', () => {
    document.getElementById('exam-opts-drawer').classList.toggle('hidden');
  });
  document.getElementById('exam-dir-rula').addEventListener('click', () => { app.examDir = 'rula'; syncControlsFromState(); saveState(); renderExam(); });
  document.getElementById('exam-dir-laru').addEventListener('click', () => { app.examDir = 'laru'; syncControlsFromState(); saveState(); renderExam(); });
  document.getElementById('opt-show-stress').addEventListener('change', e => {
    app.showStress = e.target.checked;
    saveState();
    if (app.deck[app.examIdx]) {
      if (app.examDir === 'laru') updateExamPrompt(app.deck[app.examIdx]);
      if (app.examRevealed) document.getElementById('exam-latin').textContent = getLatinDisplay(app.deck[app.examIdx]);
    }
  });
  document.getElementById('opt-prompt-mode').addEventListener('change', e => {
    app.promptMode = e.target.value;
    saveState();
    if (app.deck[app.examIdx]) updateExamPrompt(app.deck[app.examIdx]);
  });
  document.getElementById('opt-timer').addEventListener('change', e => {
    app.timerSec = Number(e.target.value) || 0;
    saveState();
    if (!app.examRevealed && app.deck.length) {
      if (app.timerSec > 0) startExamTimer();
      else stopExamTimer();
    }
  });
  document.getElementById('exam-drill-errors').addEventListener('click', () => {
    const items = app.sessionWrongIds.map(id => APHORISMS.find(x => x.id === id)).filter(Boolean);
    if (!items.length) return;
    app.drillingErrors = true;
    app.deck = items;
    app.examIdx = 0;
    app.examItemId = items[0].id;
    renderExam();
    showToast(`Повторение ошибок: ${items.length} шт.`);
  });
  document.getElementById('exam-speak-prompt').addEventListener('click', () => {
    const it = app.deck[app.examIdx];
    if (!it) return;
    if (app.examDir === 'laru') speechCtrl.playAphorism(it, false);
    else speechCtrl.speakRu(it.ru, `#${it.id} · Перевод`);
  });
  document.getElementById('exam-hint-letters').addEventListener('click', () => {
    const it = app.deck[app.examIdx];
    if (!it) return;
    document.getElementById('exam-hints-box').classList.remove('hidden');
    const el = document.getElementById('exam-hint-letters-out');
    el.textContent = app.examDir === 'laru' ? firstLettersHint(it.ru) : firstLettersHint(it.plain);
    el.classList.remove('hidden');
  });
  document.getElementById('exam-hint-dict').addEventListener('click', () => {
    const it = app.deck[app.examIdx];
    if (!it) return;
    document.getElementById('exam-hints-box').classList.remove('hidden');
    const el = document.getElementById('exam-hint-dict-out');
    el.innerHTML = it.dict.length
      ? it.dict.map(line => `<div>• ${escapeHtml(line)}</div>`).join('')
      : '<div>Словарных подсказок нет</div>';
    el.classList.remove('hidden');
  });
  document.getElementById('exam-reveal-btn').addEventListener('click', revealExamAnswer);
  document.getElementById('exam-speak-la').addEventListener('click', () => { if (app.deck[app.examIdx]) speechCtrl.playAphorism(app.deck[app.examIdx], false); });
  document.getElementById('exam-speak-la-slow').addEventListener('click', () => { if (app.deck[app.examIdx]) speechCtrl.playAphorism(app.deck[app.examIdx], true); });
  document.getElementById('exam-rate-again').addEventListener('click', () => rateExam('again'));
  document.getElementById('exam-rate-hard').addEventListener('click', () => rateExam('hard'));
  document.getElementById('exam-rate-good').addEventListener('click', () => rateExam('good'));
  document.getElementById('exam-star').addEventListener('click', () => {
    const it = app.deck[app.examIdx];
    if (!it) return;
    if (app.starred[it.id]) delete app.starred[it.id];
    else app.starred[it.id] = true;
    saveState();
    updateExamStarBtn(it.id);
  });
  document.getElementById('exam-prev').addEventListener('click', () => {
    if (!app.deck.length) return;
    app.examIdx = (app.examIdx - 1 + app.deck.length) % app.deck.length;
    app.examItemId = app.deck[app.examIdx].id;
    saveState();
    renderExam();
  });
  document.getElementById('exam-next').addEventListener('click', () => {
    if (!app.deck.length) return;
    app.examIdx = (app.examIdx + 1) % app.deck.length;
    app.examItemId = app.deck[app.examIdx].id;
    saveState();
    renderExam();
  });
  document.getElementById('exam-reset-filter').addEventListener('click', () => applyRange('all', true));

  // Gaudeamus listeners
  document.getElementById('gaud-player-play').addEventListener('click', () => {
    const st = speechCtrl.getState();
    if (st.activeKind === 'vocal') {
      speechCtrl.togglePause();
      return;
    }
    const targetStanza = app.gaudActiveStanza > 0 ? app.gaudActiveStanza : 1;
    const ast = GAUD_AUDIO.STANZAS[targetStanza];
    if (ast && ast.vocalAvailable) {
      const tr = GAUD_AUDIO.TRACKS[ast.trackId];
      speechCtrl.playGaudeamusVocal(tr, {
        start: app.gaudActiveStanza > 0 ? ast.start : 0,
        end: app.gaudActiveStanza > 0 ? ast.end : null,
        loop: app.gaudLoopLine,
        stanza: targetStanza,
        label: app.gaudActiveStanza > 0 ? `Вокал: Куплет ${targetStanza}` : tr.title
      });
    } else {
      showToast('Для 6-го куплета вокальная запись (PD/CC) недоступна — выберите другой куплет или «Прочитать».');
    }
  });
  document.getElementById('gaud-player-stop').addEventListener('click', () => speechCtrl.stop());
  document.getElementById('gaud-scrubber').addEventListener('input', e => {
    const v = Number(e.target.value) || 0;
    document.getElementById('gaud-time-cur').textContent = formatTime(v);
    speechCtrl.seekVocal(v);
  });
  document.getElementById('gaud-loop-toggle').addEventListener('click', () => {
    app.gaudLoopLine = !app.gaudLoopLine;
    speechCtrl.setVocalLoop(app.gaudLoopLine);
    syncControlsFromState();
    saveState();
    showToast(app.gaudLoopLine ? 'Циклический повтор включён' : 'Повтор выключен');
  });
  document.getElementById('gaud-autoscroll-toggle').addEventListener('click', () => {
    app.gaudAutoScroll = !app.gaudAutoScroll;
    syncControlsFromState();
    saveState();
  });

  document.getElementById('gaud-mode-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-gaud-mode]');
    if (!btn) return;
    app.gaudMode = btn.dataset.gaudMode;
    app.gaudRevealedLines = {};
    syncControlsFromState();
    saveState();
    renderGaudeamus();
  });
  document.getElementById('gaud-stanza-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-gaud-stanza]');
    if (!btn) return;
    app.gaudActiveStanza = Number(btn.dataset.gaudStanza);
    syncControlsFromState();
    saveState();
    renderGaudeamus();
  });
  document.getElementById('gaud-show-stress').addEventListener('change', e => {
    app.gaudShowStress = e.target.checked;
    saveState();
    renderGaudeamus();
  });
  document.getElementById('gaud-show-docx-accents').addEventListener('change', e => {
    app.gaudShowDocxAccents = e.target.checked;
    saveState();
    renderGaudeamus();
  });

  document.getElementById('gaud-container').addEventListener('click', e => {
    const readSt = e.target.closest('[data-gaud-read-stanza]');
    if (readSt) {
      const sn = Number(readSt.dataset.gaudReadStanza);
      const st = GAUDEAMUS.find(x => x.stanza === sn);
      if (st) {
        const steps = st.lines.map(ln => ({
          src: LatinSpeech.getGaudeamusReadPath(sn, ln.lineNo),
          label: `Чтение: Куплет ${sn}, строка ${ln.lineNo}`,
          singKey: `${sn}:${ln.lineNo}`
        }));
        speechCtrl.playMp3Sequence(steps, {
          label: `Чтение: Куплет ${sn}`,
          onStep: (step) => setActiveSingingHighlight(step ? step.singKey : null)
        });
      }
      return;
    }
    const singSt = e.target.closest('[data-gaud-sing-stanza]');
    if (singSt) {
      const sn = Number(singSt.dataset.gaudSingStanza);
      const ast = GAUD_AUDIO.STANZAS[sn];
      if (!ast || !ast.vocalAvailable) {
        showToast('Для 6-го куплета вокальная запись недоступна.');
        return;
      }
      const tr = GAUD_AUDIO.TRACKS[ast.trackId];
      speechCtrl.playGaudeamusVocal(tr, {
        start: ast.start,
        end: ast.end,
        loop: app.gaudLoopLine,
        stanza: sn,
        label: `Вокал: Куплет ${sn} (${ast.trackId === 'loc1917' ? '1917 г.' : '1902 г.'})`
      });
      return;
    }
    const readLn = e.target.closest('[data-gaud-read-line]');
    if (readLn) {
      const [sn, lno] = readLn.dataset.gaudReadLine.split(':').map(Number);
      const st = GAUDEAMUS.find(x => x.stanza === sn);
      const ln = st && st.lines.find(x => x.lineNo === lno);
      const masked = app.gaudMode === 'train-la' && !app.gaudRevealedLines[`${sn}-${lno}`];
      if (ln) speechCtrl.playGaudeamusLineRead(sn, ln, false, { maskLabel: masked });
      return;
    }
    const singLn = e.target.closest('[data-gaud-sing-line]');
    if (singLn) {
      const [sn, lno] = singLn.dataset.gaudSingLine.split(':').map(Number);
      const rng = GAUD_AUDIO.getLineVocalRange(sn, lno, app.gaudIncludeBis);
      if (!rng) {
        showToast('Вокальный фрагмент для этой строки недоступен.');
        return;
      }
      const tr = GAUD_AUDIO.TRACKS[rng.trackId];
      speechCtrl.playGaudeamusVocal(tr, {
        start: rng.start,
        end: rng.end,
        loop: app.gaudLoopLine,
        stanza: sn,
        lineNo: lno,
        label: `Вокал: Куплет ${sn}, строка ${lno}`
      });
      return;
    }
    const masterBtn = e.target.closest('[data-gaud-master]');
    if (masterBtn) {
      const sn = Number(masterBtn.dataset.gaudMaster);
      if (app.gaudStanzaStatus[sn] === 'mastered') delete app.gaudStanzaStatus[sn];
      else app.gaudStanzaStatus[sn] = 'mastered';
      updateStats();
      saveState();
      renderGaudeamus();
      return;
    }
    const noteBtn = e.target.closest('[data-gaud-note]');
    if (noteBtn) {
      const key = noteBtn.dataset.gaudNote;
      if (app.gaudOpenNoteKeys[key]) delete app.gaudOpenNoteKeys[key];
      else app.gaudOpenNoteKeys[key] = true;
      renderGaudeamus();
      return;
    }
    const peekBtn = e.target.closest('[data-gaud-peek]');
    if (peekBtn) {
      const key = peekBtn.dataset.gaudPeek;
      if (app.gaudRevealedLines[key]) delete app.gaudRevealedLines[key];
      else app.gaudRevealedLines[key] = true;
      saveState();
      renderGaudeamus();
    }
  });

  // Phonetics click-to-play
  document.getElementById('phonetics-grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-phon-play]');
    if (!btn) return;
    const it = APHORISMS.find(x => x.id === Number(btn.dataset.phonPlay));
    if (it) speechCtrl.playAphorism(it, false);
  });

  // Settings & Backup Modal
  const settingsModal = document.getElementById('settings-modal');
  const closeSettings = () => {
    settingsModal.classList.add('hidden');
    document.getElementById('reset-double-check').classList.add('hidden');
    document.getElementById('reset-confirm-row').classList.remove('hidden');
  };
  document.getElementById('btn-open-settings').addEventListener('click', () => {
    syncControlsFromState();
    settingsModal.classList.remove('hidden');
  });
  document.getElementById('btn-close-settings').addEventListener('click', closeSettings);
  document.getElementById('btn-save-settings').addEventListener('click', closeSettings);
  settingsModal.addEventListener('click', e => { if (e.target === settingsModal) closeSettings(); });

  document.getElementById('set-audio-rate').addEventListener('change', e => {
    app.audioRate = Number(e.target.value) || 1.0;
    saveState();
  });
  document.getElementById('set-auto-speak').addEventListener('change', e => {
    app.autoSpeak = e.target.checked;
    saveState();
  });
  document.getElementById('set-show-dicts').addEventListener('change', e => {
    app.showAllDicts = e.target.checked;
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });
  document.getElementById('set-show-rules').addEventListener('change', e => {
    app.showAllRules = e.target.checked;
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });
  document.getElementById('set-show-analogues').addEventListener('change', e => {
    app.showAllAnalogues = e.target.checked;
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });

  // Export & Import JSON backup
  document.getElementById('btn-export-progress').addEventListener('click', () => {
    const json = LatinState.exportBackup(app);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lingua-medica-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Резервная копия сохранена');
  });
  document.getElementById('btn-import-progress').addEventListener('click', () => {
    document.getElementById('input-import-file').click();
  });
  document.getElementById('input-import-file').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = LatinState.importBackup(String(reader.result || ''));
      if (!res.ok) {
        showToast(res.error || 'Не удалось импортировать файл');
        return;
      }
      Object.assign(app, res.state);
      app.storagePersistent = res.persistent;
      syncControlsFromState();
      updateStats();
      setTab(app.tab, false);
      showToast(res.persistent ? 'Прогресс восстановлен из резервной копии' : 'Прогресс загружен только на текущую сессию (ограничение хранилища)');
      closeSettings();
    };
    reader.readAsText(file, 'utf-8');
  });

  // Double-confirmed Reset
  document.getElementById('btn-ask-reset').addEventListener('click', () => {
    document.getElementById('reset-confirm-row').classList.add('hidden');
    document.getElementById('reset-double-check').classList.remove('hidden');
  });
  document.getElementById('btn-cancel-reset').addEventListener('click', () => {
    document.getElementById('reset-double-check').classList.add('hidden');
    document.getElementById('reset-confirm-row').classList.remove('hidden');
  });
  document.getElementById('btn-do-reset').addEventListener('click', () => {
    app.status = {};
    app.starred = {};
    app.reviewLog = {};
    app.streak = 0;
    app.gaudStanzaStatus = {};
    app.sessionWrongIds = [];
    saveState();
    updateStats();
    rebuildDeck({ preservePosition: false });
    closeSettings();
    showToast('Прогресс сброшен');
  });

  // Feedback Modal
  const fbModal = document.getElementById('feedback-modal');
  document.getElementById('btn-open-feedback').addEventListener('click', () => fbModal.classList.remove('hidden'));
  document.getElementById('btn-close-feedback').addEventListener('click', () => fbModal.classList.add('hidden'));
  fbModal.addEventListener('click', e => { if (e.target === fbModal) fbModal.classList.add('hidden'); });
  document.getElementById('btn-copy-feedback').addEventListener('click', () => {
    const text = document.getElementById('feedback-text').value.trim();
    if (!text) { showToast('Напишите краткое описание неточности'); return; }
    const payload = `[Lingua Medica · замечание]\n${text}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(() => {
        showToast('Заметка скопирована');
        document.getElementById('feedback-text').value = '';
        fbModal.classList.add('hidden');
      }).catch(() => showToast('Скопируйте текст вручную'));
    } else {
      showToast('Копирование недоступно — скопируйте текст вручную');
    }
  });

  // Keyboard shortcuts
  const statsModal = document.getElementById('stats-modal');
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      statsModal.classList.add('hidden');
      closeSettings();
      fbModal.classList.add('hidden');
      if (app.openPopoverId) { app.openPopoverId = null; if (app.tab === 'learn') renderLearn(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const activeTag = document.activeElement && document.activeElement.tagName;
    if (activeTag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;
    if (!statsModal.classList.contains('hidden') || !settingsModal.classList.contains('hidden') || !fbModal.classList.contains('hidden')) return;

    if (app.tab === 'exam' && app.deck.length) {
      if (e.code === 'Space') { e.preventDefault(); if (!app.examRevealed) revealExamAnswer(); }
      else if (e.key.toLowerCase() === 'l' && app.examRevealed) { speechCtrl.playAphorism(app.deck[app.examIdx], false); }
      else if (e.key.toLowerCase() === 'h' && !app.examRevealed) { document.getElementById('exam-hint-letters').click(); }
      else if (e.key === '1' && app.examRevealed) rateExam('again');
      else if (e.key === '2' && app.examRevealed) rateExam('hard');
      else if (e.key === '3' && app.examRevealed) rateExam('good');
    } else if (app.tab === 'practice' && app.practiceMode === 'cards' && app.deck.length) {
      if (e.code === 'Space') { e.preventDefault(); flipCard(); }
      else if (e.key === 'ArrowRight') document.getElementById('fc-next').click();
      else if (e.key === 'ArrowLeft') document.getElementById('fc-prev').click();
    }
  });

  // Track real manual user scroll gestures separately from programmatic auto-scroll
  const markManualGesture = () => { app.lastManualScrollTs = Date.now(); };
  window.addEventListener('wheel', markManualGesture, { passive: true });
  window.addEventListener('touchstart', markManualGesture, { passive: true });
  window.addEventListener('pointerdown', markManualGesture, { passive: true });
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) markManualGesture();
  });

  // Scroll, visibility & BFCache persistence
  let scrollSaveTimer = null;
  window.addEventListener('scroll', () => {
    if (app.tab !== 'learn' || app.isInitializing) return;
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(() => {
      captureLearnPosition();
      saveState();
    }, 250);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      stopExamTimer();
      speechCtrl.stop();
      captureLearnPosition();
      saveState();
    }
  });
  window.addEventListener('pagehide', () => {
    stopExamTimer();
    speechCtrl.stop();
    captureLearnPosition();
    saveState();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      const fresh = LatinState.loadState().state;
      const keepExamRevealed = app.examRevealed;
      Object.assign(app, fresh);
      app.examRevealed = keepExamRevealed;
      syncControlsFromState();
      updateStats();
    }
  });

  // Resume strip helper (never leaks hidden Latin or hidden RU)
  function maybeShowResumeBar() {
    if (!app.lastLearnId || app.tab !== 'learn') return;
    const it = APHORISMS.find(x => x.id === app.lastLearnId);
    if (!it) return;
    const bar = document.getElementById('resume-bar');
    const txt = document.getElementById('resume-text');
    if (!bar || !txt) return;
    const labelHtml = app.learnHideLatin
      ? (app.learnHideRu ? `#${it.id}` : `#${it.id} · ${escapeHtml(it.ru)}`)
      : `#${it.id} <span class="font-latin">${escapeHtml(it.plain)}</span>`;
    txt.innerHTML = `Последняя карточка: <strong style="color:var(--ink);">${labelHtml}</strong>`;
    bar.classList.remove('hidden');
    document.getElementById('btn-resume-go').addEventListener('click', () => {
      bar.classList.add('hidden');
      const el = document.querySelector(`#learn-container article[data-item-id="${it.id}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    document.getElementById('btn-resume-dismiss').addEventListener('click', () => bar.classList.add('hidden'));
  }

  // Register Service Worker cleanly on http(s) origins
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // --- Boot ---
  initStaticIcons();
  syncControlsFromState();
  updateStats();
  maybeShowResumeBar();
  setTab(app.tab, false);
  restoreLearnPosition(() => { app.isInitializing = false; });
})();
