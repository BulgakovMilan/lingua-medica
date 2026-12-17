(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LatinState = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEY = 'latin_aphorisms_v2';
  const LEGACY_STORAGE_KEY = 'latin_aphorisms_100_v1';
  const SCHEMA_VERSION = 3;

  const VALID_TABS = new Set(['learn', 'practice', 'exam', 'gaudeamus', 'phonetics']);
  const VALID_SEMESTERS = new Set(['sem1', 'sem2', 'all']);
  const VALID_THEMES = new Set(['light', 'dark']);
  const VALID_ORDER_MODES = new Set(['ordered', 'shuffled']);
  const VALID_SESSION_SIZES = new Set([0, 10, 20, 40]);
  const VALID_TTS_RATES = new Set([0.72, 0.9, 1.0, 1.1]);
  const VALID_PROMPT_MODES = new Set(['both', 'ru', 'analogue']);
  const VALID_TIMERS = new Set([0, 7, 12, 20]);
  const VALID_PRACTICE_MODES = new Set(['cards', 'tiles', 'type']);
  const VALID_CARD_DIRS = new Set(['rula', 'laru']);
  const VALID_GAUD_MODES = new Set(['read', 'hide-ru', 'train-la']);
  const VALID_GAUD_TRACK_MODES = new Set(['loc1917', 'caltech2024', 'leonhardt1902']);
  const VALID_LANGS = new Set(['ru', 'en']);
  const VALID_COURSE_SECTIONS = new Set(['phonetics', 'nouns', 'adjectives', 'terms', 'clinical', 'chem_rx', 'practice']);
  const SEM1_BLOCKS = new Set(['1-20', '21-40', '41-60', '61-80', '81-100']);
  const SEM2_BLOCKS = new Set(['101-120', '121-140', '141-160', '161-180', '181-200', '201-216']);
  const VALID_RANGES = new Set([
    'all',
    ...SEM1_BLOCKS,
    ...SEM2_BLOCKS,
    'unmastered', 'review', 'due', 'starred'
  ]);

  const SRS_INTERVALS_DAYS = [1, 3, 7, 14, 30];

  function createDefaultState() {
    return {
      version: SCHEMA_VERSION,
      status: {},
      starred: {},
      reviewLog: {},
      streak: 0,
      audioRate: 1.0,
      autoSpeak: false,
      showStress: true,
      theme: 'light',
      tab: 'learn',
      semester: 'all',
      range: 'all',
      orderMode: 'ordered',
      shuffledOrder: [],
      sessionSize: 0,
      promptMode: 'both',
      timerSec: 0,
      practiceMode: 'cards',
      cardDir: 'rula',
      examDir: 'rula',
      learnHideLatin: false,
      learnHideRu: false,
      learnHideDict: false,
      learnSearch: '',
      learnRevealedIds: {},
      learnRevealedRuIds: {},
      learnRevealedDictIds: {},
      showAllDicts: false,
      showAllRules: false,
      showAllAnalogues: false,
      showCardActions: true,
      scrollY: 0,
      lastLearnId: null,
      examIdx: 0,
      examItemId: null,
      cardIdx: 0,
      cardItemId: null,
      builderIdx: 0,
      builderItemId: null,
      gaudMode: 'read',
      gaudShowStress: true,
      gaudShowDocxAccents: false,
      gaudActiveStanza: 0,
      gaudStanzaStatus: {},
      gaudRevealedLines: {},
      gaudLoopLine: false,
      gaudAutoScroll: true,
      gaudTrackMode: 'loc1917',
      gaudWordTipSeen: false,
      onboardingDismissed: false,
      hideBarTipDismissed: false,
      swipeHintDismissed: false,
      sectionTipsDismissed: {},
      sidebarCollapsed: false,
      enBannerDismissed: false,
      lang: 'ru',
      showRuTranscription: true,
      courseSection: 'phonetics',
      courseLessonId: '1.1',
      courseStepDone: {},
      courseLessonMastered: {},
      courseMastered: {},
      courseErrors: {},
      updatedAt: null
    };
  }

  function createMemoryStorage() {
    const store = Object.create(null);
    return {
      getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
      setItem(k, v) { store[k] = String(v); },
      removeItem(k) { delete store[k]; }
    };
  }

  const SHARED_MEMORY_STORAGE = createMemoryStorage();
  let cachedLocalPersistent = null;

  function getSafeStorage(explicitStorage) {
    if (explicitStorage) return { storage: explicitStorage, persistent: true };
    if (typeof localStorage === 'undefined' || localStorage === null) {
      return { storage: SHARED_MEMORY_STORAGE, persistent: false };
    }
    if (cachedLocalPersistent === null) {
      try {
        const probeKey = '__lingua_medica_probe__';
        localStorage.setItem(probeKey, '1');
        localStorage.removeItem(probeKey);
        cachedLocalPersistent = true;
      } catch (e) {
        cachedLocalPersistent = false;
      }
    }
    return cachedLocalPersistent
      ? { storage: localStorage, persistent: true }
      : { storage: SHARED_MEMORY_STORAGE, persistent: false };
  }

  function sanitizeStatusMap(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object') return out;
    for (const [k, v] of Object.entries(obj)) {
      if (/^\d+$/.test(k) && (v === 'mastered' || v === 'review')) {
        out[k] = v;
      }
    }
    return out;
  }

  function sanitizeBoolMap(obj, keyPattern) {
    const out = {};
    if (!obj || typeof obj !== 'object') return out;
    const rx = keyPattern || /^\d+$/;
    for (const [k, v] of Object.entries(obj)) {
      if (rx.test(k) && v === true) {
        out[k] = true;
      }
    }
    return out;
  }

  function sanitizeReviewLog(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object') return out;
    for (const [k, v] of Object.entries(obj)) {
      if (!/^\d+$/.test(k) || !v || typeof v !== 'object') continue;
      const lastAt = Number(v.lastAt);
      const nextAt = Number(v.nextAt);
      const level = Number(v.level);
      if (Number.isFinite(lastAt) && Number.isFinite(nextAt)) {
        out[k] = {
          lastAt: Math.max(0, Math.floor(lastAt)),
          nextAt: Math.max(0, Math.floor(nextAt)),
          level: Number.isInteger(level) && level >= 0 && level <= 10 ? level : 0
        };
      }
    }
    return out;
  }

  function sanitizeIdList(arr) {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    for (const v of arr) {
      const n = Number(v);
      if (Number.isInteger(n) && n >= 1 && n <= 9999 && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    return out;
  }

  function sanitizeNonNegInt(val, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n) || n < 0) return fallback;
    return Math.floor(n);
  }

  function sanitizeOptionalId(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    if (!Number.isInteger(n) || n < 1 || n > 9999) return null;
    return n;
  }

  function sanitizeState(raw, opts) {
    const def = createDefaultState();
    if (!raw || typeof raw !== 'object') return def;
    const isV1Migration = !!(opts && opts.fromV1);

    const rateCandidate = Number(raw.audioRate !== undefined ? raw.audioRate : raw.ttsRate);
    const normalizedRate = rateCandidate === 0.65 ? 0.72 : (rateCandidate === 1.05 ? 1.1 : rateCandidate);
    const timerCandidate = Number(raw.timerSec);
    const stanzaCandidate = Number(raw.gaudActiveStanza);
    const sessionCandidate = Number(raw.sessionSize);
    const semester = VALID_SEMESTERS.has(raw.semester) ? raw.semester : (isV1Migration ? 'sem1' : def.semester);
    const normalizedRawRange = raw.range === '201-215' ? '201-216' : (raw.range === 'extra-216' ? 'all' : raw.range);
    let range = VALID_RANGES.has(normalizedRawRange) ? normalizedRawRange : def.range;
    if (semester === 'sem1' && SEM2_BLOCKS.has(range)) range = 'all';
    if (semester === 'sem2' && SEM1_BLOCKS.has(range)) range = 'all';

    // Map legacy v2 boolean shuffle gently while keeping Learn ordered by default unless explicitly set
    let orderMode = VALID_ORDER_MODES.has(raw.orderMode) ? raw.orderMode : def.orderMode;
    if (!raw.orderMode && raw.version === 2 && raw.tab !== 'learn' && raw.shuffle === true) {
      orderMode = 'shuffled';
    }

    return {
      version: SCHEMA_VERSION,
      status: sanitizeStatusMap(raw.status),
      starred: sanitizeBoolMap(raw.starred),
      reviewLog: sanitizeReviewLog(raw.reviewLog),
      streak: sanitizeNonNegInt(raw.streak, def.streak),
      audioRate: VALID_TTS_RATES.has(normalizedRate) ? normalizedRate : def.audioRate,
      autoSpeak: typeof raw.autoSpeak === 'boolean' ? raw.autoSpeak : def.autoSpeak,
      showStress: typeof raw.showStress === 'boolean' ? raw.showStress : def.showStress,
      theme: VALID_THEMES.has(raw.theme) ? raw.theme : def.theme,
      tab: VALID_TABS.has(raw.tab) ? raw.tab : def.tab,
      semester,
      range,
      orderMode,
      shuffledOrder: sanitizeIdList(raw.shuffledOrder),
      sessionSize: VALID_SESSION_SIZES.has(sessionCandidate) ? sessionCandidate : def.sessionSize,
      promptMode: VALID_PROMPT_MODES.has(raw.promptMode) ? raw.promptMode : def.promptMode,
      timerSec: VALID_TIMERS.has(timerCandidate) ? timerCandidate : def.timerSec,
      practiceMode: VALID_PRACTICE_MODES.has(raw.practiceMode) ? raw.practiceMode : def.practiceMode,
      cardDir: VALID_CARD_DIRS.has(raw.cardDir) ? raw.cardDir : def.cardDir,
      examDir: VALID_CARD_DIRS.has(raw.examDir) ? raw.examDir : def.examDir,
      learnHideLatin: typeof raw.learnHideLatin === 'boolean' ? raw.learnHideLatin : def.learnHideLatin,
      learnHideRu: typeof raw.learnHideRu === 'boolean' ? raw.learnHideRu : def.learnHideRu,
      learnHideDict: false,
      learnSearch: typeof raw.learnSearch === 'string' ? raw.learnSearch.slice(0, 120) : def.learnSearch,
      learnRevealedIds: sanitizeBoolMap(raw.learnRevealedIds),
      learnRevealedRuIds: sanitizeBoolMap(raw.learnRevealedRuIds),
      learnRevealedDictIds: sanitizeBoolMap(raw.learnRevealedDictIds),
      showAllDicts: typeof raw.showAllDicts === 'boolean' ? raw.showAllDicts : def.showAllDicts,
      showAllRules: typeof raw.showAllRules === 'boolean' ? raw.showAllRules : def.showAllRules,
      showAllAnalogues: typeof raw.showAllAnalogues === 'boolean' ? raw.showAllAnalogues : def.showAllAnalogues,
      showCardActions: typeof raw.showCardActions === 'boolean' ? raw.showCardActions : def.showCardActions,
      scrollY: sanitizeNonNegInt(raw.scrollY, def.scrollY),
      lastLearnId: sanitizeOptionalId(raw.lastLearnId),
      examIdx: sanitizeNonNegInt(raw.examIdx, def.examIdx),
      examItemId: sanitizeOptionalId(raw.examItemId),
      cardIdx: sanitizeNonNegInt(raw.cardIdx, def.cardIdx),
      cardItemId: sanitizeOptionalId(raw.cardItemId),
      builderIdx: sanitizeNonNegInt(raw.builderIdx, def.builderIdx),
      builderItemId: sanitizeOptionalId(raw.builderItemId),
      gaudMode: VALID_GAUD_MODES.has(raw.gaudMode) ? raw.gaudMode : def.gaudMode,
      gaudShowStress: typeof raw.gaudShowStress === 'boolean' ? raw.gaudShowStress : def.gaudShowStress,
      gaudShowDocxAccents: typeof raw.gaudShowDocxAccents === 'boolean' ? raw.gaudShowDocxAccents : def.gaudShowDocxAccents,
      gaudActiveStanza: Number.isInteger(stanzaCandidate) && stanzaCandidate >= 0 && stanzaCandidate <= 7 ? stanzaCandidate : def.gaudActiveStanza,
      gaudStanzaStatus: sanitizeStatusMap(raw.gaudStanzaStatus),
      gaudRevealedLines: sanitizeBoolMap(raw.gaudRevealedLines, /^\d+-\d+$/),
      gaudLoopLine: typeof raw.gaudLoopLine === 'boolean' ? raw.gaudLoopLine : def.gaudLoopLine,
      gaudAutoScroll: typeof raw.gaudAutoScroll === 'boolean' ? raw.gaudAutoScroll : def.gaudAutoScroll,
      gaudTrackMode: VALID_GAUD_TRACK_MODES.has(raw.gaudTrackMode) ? raw.gaudTrackMode : def.gaudTrackMode,
      gaudWordTipSeen: typeof raw.gaudWordTipSeen === 'boolean' ? raw.gaudWordTipSeen : def.gaudWordTipSeen,
      onboardingDismissed: typeof raw.onboardingDismissed === 'boolean'
        ? raw.onboardingDismissed
        : ((raw.status && Object.keys(raw.status).length > 0) || (raw.starred && Object.keys(raw.starred).length > 0) ? true : def.onboardingDismissed),
      hideBarTipDismissed: typeof raw.hideBarTipDismissed === 'boolean' ? raw.hideBarTipDismissed : def.hideBarTipDismissed,
      swipeHintDismissed: typeof raw.swipeHintDismissed === 'boolean' ? raw.swipeHintDismissed : def.swipeHintDismissed,
      sectionTipsDismissed: (function () {
        const cleanTips = sanitizeBoolMap(raw.sectionTipsDismissed, /^(practice|exam|gaudeamus|phonetics)$/);
        if (raw.sectionTipsDismissed === undefined && raw.swipeHintDismissed === true) {
          cleanTips.practice = true;
          cleanTips.exam = true;
        }
        if (raw.sectionTipsDismissed === undefined && raw.gaudWordTipSeen === true) {
          cleanTips.gaudeamus = true;
        }
        return cleanTips;
      })(),
      sidebarCollapsed: typeof raw.sidebarCollapsed === 'boolean' ? raw.sidebarCollapsed : def.sidebarCollapsed,
      enBannerDismissed: typeof raw.enBannerDismissed === 'boolean' ? raw.enBannerDismissed : def.enBannerDismissed,
      lang: VALID_LANGS.has(raw.lang) ? raw.lang : def.lang,
      showRuTranscription: typeof raw.showRuTranscription === 'boolean' ? raw.showRuTranscription : def.showRuTranscription,
      courseSection: VALID_COURSE_SECTIONS.has(raw.courseSection) ? raw.courseSection : def.courseSection,
      courseLessonId: typeof raw.courseLessonId === 'string' && /^[1-6]\.[1-5]$/.test(raw.courseLessonId) ? raw.courseLessonId : def.courseLessonId,
      courseStepDone: sanitizeBoolMap(raw.courseStepDone, /^(c-[1-6]\.[1-5]-s\d+(-[a-z]+)?|m-[1-6]\.[1-5])$/),
      courseLessonMastered: sanitizeBoolMap(raw.courseLessonMastered, /^[1-6]\.[1-5]$/),
      courseMastered: sanitizeBoolMap(raw.courseMastered, /^(kr[1-4]|krc|prx)-\d{2}$/),
      courseErrors: sanitizeBoolMap(raw.courseErrors, /^(kr[1-4]|krc|prx)-\d{2}$/),
      updatedAt: typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : null
    };
  }

  function tryParseJson(rawStr) {
    if (!rawStr || typeof rawStr !== 'string') return null;
    try {
      const parsed = JSON.parse(rawStr);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      return null;
    } catch (e) {
      return null;
    }
  }

  function loadState(explicitStorage) {
    const env = getSafeStorage(explicitStorage);
    const storage = env.storage;
    let migratedFrom = null;
    let recoveredFromCorruption = false;
    let state = null;
    let persistent = env.persistent;

    try {
      const rawV2 = storage.getItem(STORAGE_KEY);
      if (rawV2 !== null) {
        const parsedV2 = tryParseJson(rawV2);
        if (parsedV2) {
          state = sanitizeState(parsedV2);
        } else {
          recoveredFromCorruption = true;
        }
      }
      if (!state) {
        const rawV1 = storage.getItem(LEGACY_STORAGE_KEY);
        if (rawV1 !== null) {
          const parsedV1 = tryParseJson(rawV1);
          if (parsedV1) {
            state = sanitizeState(parsedV1, { fromV1: true });
            migratedFrom = LEGACY_STORAGE_KEY;
            state.updatedAt = Date.now();
            try {
              storage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch (writeErr) {
              persistent = false;
            }
          } else {
            recoveredFromCorruption = true;
          }
        }
      }
    } catch (e) {
      recoveredFromCorruption = true;
      persistent = false;
    }

    if (!state) state = createDefaultState();
    return { state, persistent, migratedFrom, recoveredFromCorruption };
  }

  function saveState(stateObj, explicitStorage) {
    const env = getSafeStorage(explicitStorage);
    const clean = sanitizeState(stateObj);
    clean.updatedAt = Date.now();
    const payload = JSON.stringify(clean);
    try {
      env.storage.setItem(STORAGE_KEY, payload);
      return { ok: true, persistent: env.persistent, state: clean };
    } catch (e) {
      if (!explicitStorage) cachedLocalPersistent = false;
      // Mirror in session memory fallback so in-tab reloads/reads keep latest state
      try { SHARED_MEMORY_STORAGE.setItem(STORAGE_KEY, payload); } catch (_) {}
      return { ok: false, persistent: false, state: clean, error: e && e.name ? e.name : 'StorageError' };
    }
  }

  function exportBackup(stateObj) {
    const clean = sanitizeState(stateObj);
    return JSON.stringify({
      platform: 'Lingua Medica',
      schemaVersion: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      state: clean
    }, null, 2);
  }

  function importBackup(jsonStr, explicitStorage) {
    const parsed = tryParseJson(jsonStr);
    if (!parsed) return { ok: false, error: 'Некорректный JSON-файл резервной копии.' };
    const isWrapped = parsed.platform === 'Lingua Medica' && parsed.state && typeof parsed.state === 'object';
    const candidate = isWrapped ? parsed.state : parsed;
    const hasProgressKeys =
      (candidate.status && typeof candidate.status === 'object') ||
      (candidate.starred && typeof candidate.starred === 'object') ||
      (candidate.gaudStanzaStatus && typeof candidate.gaudStanzaStatus === 'object') ||
      (candidate.reviewLog && typeof candidate.reviewLog === 'object') ||
      (candidate.courseMastered && typeof candidate.courseMastered === 'object') ||
      (candidate.courseLessonMastered && typeof candidate.courseLessonMastered === 'object') ||
      (candidate.courseStepDone && typeof candidate.courseStepDone === 'object');
    if (!isWrapped && !hasProgressKeys) {
      return { ok: false, error: 'Файл не содержит данных прогресса Lingua Medica.' };
    }
    const clean = sanitizeState(candidate);
    const saved = saveState(clean, explicitStorage);
    if (!saved.ok) {
      return { ok: true, persistent: false, state: saved.state, warning: saved.error || 'StorageError' };
    }
    return { ok: true, persistent: saved.persistent, state: saved.state };
  }

  function firstLettersHint(text) {
    return String(text || '').replace(/\p{L}+/gu, seg => {
      if (seg.length <= 1) return seg;
      return seg[0] + '•'.repeat(Math.min(seg.length - 1, 4));
    });
  }

  function recordStudyReview(reviewLog, itemId, outcome, nowMs) {
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const log = Object.assign({}, reviewLog || {});
    const key = String(itemId);
    const prev = log[key] || { lastAt: 0, nextAt: 0, level: 0 };
    if (outcome === 'mastered') {
      const nextLevel = Math.min(SRS_INTERVALS_DAYS.length - 1, (prev.level || 0) + 1);
      const days = SRS_INTERVALS_DAYS[nextLevel];
      log[key] = { lastAt: now, nextAt: now + days * 86400000, level: nextLevel };
    } else if (outcome === 'review') {
      log[key] = { lastAt: now, nextAt: now, level: 0 };
    } else {
      delete log[key];
    }
    return log;
  }

  function isDueForReview(itemId, statusMap, reviewLog, nowMs) {
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const st = (statusMap || {})[itemId];
    if (st === 'review') return true;
    const entry = (reviewLog || {})[itemId];
    if (st === 'mastered' && entry && entry.nextAt && entry.nextAt <= now) return true;
    return false;
  }

  function createShuffledOrder(allIds, rng) {
    const arr = Array.from(new Set(allIds.map(Number).filter(n => Number.isInteger(n) && n > 0)));
    const rand = typeof rng === 'function' ? rng : Math.random;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function applyOrderToItems(items, orderMode, shuffledOrder) {
    if (!Array.isArray(items) || !items.length) return [];
    if (orderMode !== 'shuffled' || !Array.isArray(shuffledOrder) || !shuffledOrder.length) {
      return items.slice().sort((a, b) => a.id - b.id);
    }
    const rank = new Map();
    shuffledOrder.forEach((id, idx) => {
      if (!rank.has(id)) rank.set(id, idx);
    });
    const inOrder = [];
    const missing = [];
    for (const it of items) {
      if (rank.has(it.id)) inOrder.push(it);
      else missing.push(it);
    }
    inOrder.sort((a, b) => rank.get(a.id) - rank.get(b.id));
    missing.sort((a, b) => a.id - b.id);
    return inOrder.concat(missing);
  }

  function normalizeLatin(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function matchesSearch(item, query) {
    const qRaw = String(query || '').trim();
    if (!qRaw) return true;
    const idMatch = /^#?\s*(\d+)$/.exec(qRaw);
    if (idMatch) return item.id === Number(idMatch[1]);
    const qLower = qRaw.toLowerCase();
    const qNorm = normalizeLatin(qRaw);
    if (String(item.id) === qLower) return true;
    if (qNorm && normalizeLatin(item.plain).includes(qNorm)) return true;
    if (qNorm && normalizeLatin(item.latin).includes(qNorm)) return true;
    if (item.abbr && qNorm && normalizeLatin(item.abbr).includes(qNorm)) return true;
    if (item.ru && item.ru.toLowerCase().includes(qLower)) return true;
    if (item.analogue && item.analogue.toLowerCase().includes(qLower)) return true;
    if (item.tr && item.tr.replace(/\u0301/g, '').toLowerCase().includes(qLower)) return true;
    if (Array.isArray(item.dict)) {
      const joined = item.dict.join(' ');
      if (joined.toLowerCase().includes(qLower)) return true;
      if (qNorm && normalizeLatin(joined).includes(qNorm)) return true;
    }
    return false;
  }

  function filterAphorisms(list, opts) {
    const semester = (opts && opts.semester) || 'all';
    const rangeKey = (opts && opts.range) || 'all';
    const statusMap = (opts && opts.status) || {};
    const starredMap = (opts && opts.starred) || {};
    const reviewLog = (opts && opts.reviewLog) || {};
    const nowMs = opts && opts.nowMs;

    let base = list.filter(x => {
      if (semester === 'sem1') return x.semester === 1;
      if (semester === 'sem2') return x.semester === 2;
      return true;
    });

    const blockMatch = /^(\d+)-(\d+)$/.exec(rangeKey);
    if (blockMatch) {
      const a = Number(blockMatch[1]);
      const b = Number(blockMatch[2]);
      return base.filter(x => x.id >= a && x.id <= b);
    }
    if (rangeKey === 'unmastered') return base.filter(x => statusMap[x.id] !== 'mastered');
    if (rangeKey === 'review') return base.filter(x => statusMap[x.id] === 'review');
    if (rangeKey === 'due') return base.filter(x => isDueForReview(x.id, statusMap, reviewLog, nowMs));
    if (rangeKey === 'starred') return base.filter(x => !!starredMap[x.id]);
    return base;
  }

  function computeProgressStats(list, statusMap, reviewLog, nowMs) {
    const s = statusMap || {};
    let sem1Total = 0, sem1Mastered = 0, sem1Review = 0;
    let sem2Total = 0, sem2Mastered = 0, sem2Review = 0;
    let dueCount = 0;

    for (const it of list) {
      const st = s[it.id];
      if (isDueForReview(it.id, s, reviewLog, nowMs)) dueCount++;
      if (it.semester === 1) {
        sem1Total++;
        if (st === 'mastered') sem1Mastered++;
        else if (st === 'review') sem1Review++;
      } else if (it.semester === 2) {
        sem2Total++;
        if (st === 'mastered') sem2Mastered++;
        else if (st === 'review') sem2Review++;
      }
    }
    return {
      sem1: { total: sem1Total, mastered: sem1Mastered, review: sem1Review },
      sem2: { total: sem2Total, mastered: sem2Mastered, review: sem2Review },
      requiredTotal: sem1Total + sem2Total,
      requiredMastered: sem1Mastered + sem2Mastered,
      requiredReview: sem1Review + sem2Review,
      dueCount
    };
  }

  function resolveDeckIndex(deck, savedItemId, savedIdx) {
    if (!Array.isArray(deck) || !deck.length) return 0;
    if (savedItemId !== null && savedItemId !== undefined) {
      const found = deck.findIndex(item => item.id === savedItemId);
      if (found !== -1) return found;
    }
    if (typeof savedIdx === 'number' && savedIdx >= 0 && savedIdx < deck.length) {
      return savedIdx;
    }
    return 0;
  }

  return {
    STORAGE_KEY,
    LEGACY_STORAGE_KEY,
    SCHEMA_VERSION,
    createDefaultState,
    createMemoryStorage,
    sanitizeState,
    loadState,
    saveState,
    exportBackup,
    importBackup,
    firstLettersHint,
    recordStudyReview,
    isDueForReview,
    createShuffledOrder,
    applyOrderToItems,
    normalizeLatin,
    matchesSearch,
    filterAphorisms,
    computeProgressStats,
    resolveDeckIndex
  };
}));
