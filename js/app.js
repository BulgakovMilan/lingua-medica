(function () {
  'use strict';

  const APHORISMS = window.APHORISMS_DATA || window.APHORISMS || [];
  const GAUDEAMUS = window.GAUDEAMUS_DATA || window.GAUDEAMUS || [];
  const GAUD_GLOSSARY = window.GAUDEAMUS_GLOSSARY || {};
  const GAUD_AUDIO = window.GAUDEAMUS_AUDIO || { TRACKS: {}, STANZAS: {}, SEGMENTS: [] };
  const ICO = window.LM_ICONS;
  const ALL_IDS = APHORISMS.map(x => x.id);
  const LEARN_CHUNK_SIZE = 18;

  // --- Load Persisted State ---
  const loaded = LatinState.loadState();
  const s0 = loaded.state;

  const app = {
    version: s0.version,
    status: s0.status,
    starred: s0.starred,
    reviewLog: s0.reviewLog,
    streak: s0.streak,
    audioRate: s0.audioRate,
    autoSpeak: s0.autoSpeak,
    showStress: s0.showStress,
    theme: s0.theme,
    tab: s0.tab,
    semester: s0.semester,
    range: s0.range,
    orderMode: s0.orderMode,
    shuffledOrder: s0.shuffledOrder,
    sessionSize: s0.sessionSize,
    promptMode: s0.promptMode,
    timerSec: s0.timerSec,
    practiceMode: s0.practiceMode,
    cardDir: s0.cardDir,
    examDir: s0.examDir,
    learnHideLatin: s0.learnHideLatin,
    learnHideRu: s0.learnHideRu,
    learnHideDict: false,
    learnSearch: s0.learnSearch,
    learnRevealedIds: s0.learnRevealedIds,
    learnRevealedRuIds: s0.learnRevealedRuIds,
    learnRevealedDictIds: {},
    showAllDicts: s0.showAllDicts,
    showAllRules: s0.showAllRules,
    showAllAnalogues: s0.showAllAnalogues,
    showCardActions: s0.showCardActions !== false,
    scrollY: s0.scrollY,
    lastLearnId: s0.lastLearnId,
    examIdx: s0.examIdx,
    examItemId: s0.examItemId,
    cardIdx: s0.cardIdx,
    cardItemId: s0.cardItemId,
    builderIdx: s0.builderIdx,
    builderItemId: s0.builderItemId,
    gaudMode: s0.gaudMode,
    gaudShowStress: s0.gaudShowStress,
    gaudShowDocxAccents: s0.gaudShowDocxAccents,
    gaudActiveStanza: s0.gaudActiveStanza,
    gaudStanzaStatus: s0.gaudStanzaStatus,
    gaudRevealedLines: s0.gaudRevealedLines,
    gaudLoopLine: s0.gaudLoopLine,
    gaudAutoScroll: s0.gaudAutoScroll,
    gaudTrackMode: s0.gaudTrackMode || GAUD_AUDIO.DEFAULT_TRACK_ID || 'loc1917',
    gaudWordTipSeen: !!s0.gaudWordTipSeen,
    onboardingDismissed: !!s0.onboardingDismissed,
    hideBarTipDismissed: !!s0.hideBarTipDismissed,
    swipeHintDismissed: !!s0.swipeHintDismissed,
    sectionTipsDismissed: Object.assign({}, s0.sectionTipsDismissed || {}),
    sidebarCollapsed: !!s0.sidebarCollapsed,
    lang: s0.lang === 'en' ? 'en' : 'ru',
    showRuTranscription: s0.showRuTranscription !== false,
    courseSection: s0.courseSection || 'phonetics',
    courseLessonId: s0.courseLessonId || '1.1',
    courseStepDone: s0.courseStepDone || {},
    courseLessonMastered: s0.courseLessonMastered || {},
    courseMastered: s0.courseMastered || {},
    courseErrors: s0.courseErrors || {},
    enBannerDismissed: !!s0.enBannerDismissed,
    storagePersistent: loaded.persistent,

    // Ephemeral runtime state
    deck: [],
    learnItems: [],
    learnRenderedCount: 0,
    examRevealed: false,
    examSessionDone: false,
    examSessionGood: 0,
    examSessionTotal: 0,
    practiceSessionDone: false,
    practiceSessionTotal: 0,
    builderSessionDone: false,
    builderSessionGood: 0,
    builderSessionTotal: 0,
    cardFlipped: false,
    builderBank: [],
    builderSelected: [],
    builderChecked: false,
    sessionWrongIds: [],
    drillingErrors: false,
    timerHandle: null,
    openPopoverId: null,
    openCardDrawers: {},
    openNoteIds: {},
    gaudOpenNoteKeys: {},
    gaudLineGlossary: {},
    gaudPlayerOptsOpen: false,
    gaudTextOptsOpen: false,
    fcOptsOpen: false,
    fcAudioPopOpen: false,
    fcDrawer: { dict: false, rules: false },
    lastPracticeUndo: null,
    examOptsOpen: false,
    examAudioPopOpen: false,
    examDrawer: { dict: false, rules: false, note: false },
    lastExamUndo: null,
    suppressSwipeClickUntil: 0,
    activeWordKey: null,
    activeSingingKey: null,
    activeSingingMode: 'vocal',
    isAudioPaused: false,
    activeVocalTrackId: 'loc1917',
    gaudAutoPausedByUser: false,
    isScrubbing: false,
    scrubDirty: false,
    programmaticScrollUntil: 0,
    mobileFiltersOpen: false,
    mobileMoreOpen: false,
    isInitializing: true
  };

  let saveDebounceTimer = null;
  function saveStateNow() {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
    const res = LatinState.saveState(app);
    app.storagePersistent = res.persistent;
    const warnEl = document.getElementById('storage-warning');
    if (warnEl) warnEl.classList.toggle('hidden', app.storagePersistent);
  }
  function saveState(deferMs) {
    if (deferMs && deferMs > 0) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = setTimeout(saveStateNow, deferMs);
    } else {
      saveStateNow();
    }
  }

  // --- Utilities ---
  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTranscription(tr) {
    const safe = escapeHtml(String(tr || '').normalize('NFC'));
    return safe.replace(/([АЕЁИОУЫЭЮЯ])\u0301/g, '<span class="stressed-vowel">$1</span>');
  }

  function formatLatinText(str) {
    const safe = escapeHtml(String(str || '').normalize('NFC'));
    const preMap = { '\u1E17': 'ē', '\u1E53': 'ō', '\u1E16': 'Ē', '\u1E52': 'Ō' };
    const tokenRx = /([\p{L}\u0300-\u036F]*?(?:[\u1E17\u1E53\u1E16\u1E52]|[āēīōūȳĀĒĪŌŪȲëË]\u0301)[\p{L}\u0300-\u036F]*)/gu;
    return safe.replace(tokenRx, (word) => {
      const inner = word
        .replace(/([\u1E17\u1E53\u1E16\u1E52])/g, (_, ch) => {
          const base = preMap[ch];
          const isCap = base === 'Ē' || base === 'Ō';
          return `<span class="latin-macron-acute${isCap ? ' is-cap' : ''}">${base}</span>`;
        })
        .replace(/([āēīōūȳĀĒĪŌŪȲ])\u0301/g, (_, ch) => {
          const isCap = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
          return `<span class="latin-macron-acute${isCap ? ' is-cap' : ''}">${ch}</span>`;
        })
        .replace(/([ëË])\u0301/g, (_, ch) => {
          const isCap = ch === 'Ë';
          return `<span class="latin-macron-acute is-diaer${isCap ? ' is-cap' : ''}">${ch}</span>`;
        });
      return `<span class="lm-diac-word">${inner}</span>`;
    });
  }

  function getLatinDisplay(item) {
    return app.showStress ? item.latin : item.plain;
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

  function syncHeaderHeightVar() {
    const hdr = document.getElementById('app-header');
    if (hdr) {
      const h = Math.round(hdr.getBoundingClientRect().height);
      if (h > 40) document.documentElement.style.setProperty('--header-h', `${h}px`);
    }
    const bottomBar = document.getElementById('floating-learn-bar');
    if (bottomBar) {
      const bh = Math.ceil(bottomBar.getBoundingClientRect().height);
      if (bh > 0) document.documentElement.style.setProperty('--bottom-bar-h', `${bh}px`);
    }
  }

  let toastTimer = null;
  let toastExitTimer = null;
  let toastExitEndListener = null;
  let toastSeq = 0;
  let toastActionHandler = null;

  function clearToastExitPending() {
    clearTimeout(toastExitTimer);
    toastExitTimer = null;
    const el = document.getElementById('toast');
    if (el && toastExitEndListener) {
      el.removeEventListener('transitionend', toastExitEndListener);
      toastExitEndListener = null;
    }
  }

  function finalizeToastDom(instant) {
    clearToastExitPending();
    const el = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    const actBtn = document.getElementById('toast-action');
    const actPill = actBtn && actBtn.querySelector('.lm-toast-action-pill');
    if (el) {
      if (instant) el.classList.add('is-instant');
      el.classList.remove('is-visible', 'is-exiting', 'has-action', 'is-top');
      try { el.inert = true; } catch (e) {}
    }
    if (actBtn) {
      actBtn.classList.add('hidden');
      actBtn.removeAttribute('tabindex');
    }
    if (actPill) actPill.textContent = '';
    else if (actBtn) actBtn.textContent = '';
    if (msgEl) msgEl.textContent = '';
    if (el && instant) {
      void el.offsetWidth;
      el.classList.remove('is-instant');
    }
    syncHideBarTip();
  }

  function hideToast(opts) {
    clearTimeout(toastTimer);
    toastTimer = null;
    clearToastExitPending();
    toastActionHandler = null;
    const el = document.getElementById('toast');
    if (!el) return;
    const actBtn = document.getElementById('toast-action');
    const seq = ++toastSeq;
    const wasVisible = el.classList.contains('is-visible');
    const immediate = !!(opts && opts.immediate) || isReducedMotion() || !wasVisible;
    if (immediate) {
      finalizeToastDom(true);
      return;
    }
    // Keep text & action button mounted with identical geometry until opacity exit completes, but remove from focus/hit-testing!
    el.classList.remove('is-visible');
    el.classList.add('is-exiting');
    try { el.inert = true; } catch (e) {}
    if (actBtn) {
      actBtn.tabIndex = -1;
      if (document.activeElement === actBtn) try { actBtn.blur(); } catch (e) {}
    }
    const finish = () => {
      if (seq !== toastSeq) return;
      finalizeToastDom();
    };
    toastExitEndListener = (ev) => {
      if (ev.target === el && ev.propertyName === 'opacity') finish();
    };
    el.addEventListener('transitionend', toastExitEndListener);
    toastExitTimer = setTimeout(finish, 240);
  }

  function showToast(msg, opts) {
    const el = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    const actBtn = document.getElementById('toast-action');
    const actPill = actBtn && actBtn.querySelector('.lm-toast-action-pill');
    if (!el) return;
    const seq = ++toastSeq;
    clearTimeout(toastTimer);
    toastTimer = null;
    clearToastExitPending();
    el.classList.remove('is-exiting');
    try { el.inert = false; } catch (e) {}

    if (msgEl) msgEl.textContent = msg;
    else el.textContent = msg;

    toastActionHandler = null;
    const hasAction = !!(actBtn && opts && opts.actionLabel && typeof opts.onAction === 'function');
    if (actBtn) {
      actBtn.removeAttribute('tabindex');
      if (hasAction) {
        if (actPill) actPill.textContent = opts.actionLabel;
        else actBtn.textContent = opts.actionLabel;
        actBtn.classList.remove('hidden');
        toastActionHandler = opts.onAction;
      } else {
        actBtn.classList.add('hidden');
        if (actPill) actPill.textContent = '';
        else actBtn.textContent = '';
      }
    }
    el.classList.toggle('is-top', !!activeModalEl);
    el.classList.toggle('has-action', hasAction);
    el.classList.add('is-visible');
    syncHideBarTip();

    const dur = (opts && opts.durationMs) ? opts.durationMs : (toastActionHandler ? 4200 : 2200);
    toastTimer = setTimeout(() => {
      if (seq !== toastSeq) return;
      hideToast();
    }, dur);
  }

  function setBackgroundInert(isInert) {
    const ids = ['app-header', 'top', 'floating-learn-bar', 'hide-bar-tip', 'tts-player-bar', 'resume-bar', 'gaud-follow-pill'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      try { el.inert = isInert; } catch (e) {}
    });
  }

  // --- Accessible Adaptive Sheet / Modal Manager (animated enter/exit, scroll lock, inert, focus trap, mobile drag-to-dismiss — @adit-firdaus/sheet #43698) ---
  let activeModalEl = null;
  let modalReturnFocusEl = null;
  const modalCloseTimers = new WeakMap();

  function lockBodyScroll(lock) {
    if (lock) {
      if (document.documentElement.dataset.scrollLocked === '1') return;
      const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
      document.documentElement.dataset.scrollLocked = '1';
      document.documentElement.style.overflow = 'hidden';
      if (sbw > 0) document.body.style.paddingRight = `${sbw}px`;
    } else {
      delete document.documentElement.dataset.scrollLocked;
      document.documentElement.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  }

  function getFocusableIn(container) {
    return Array.from(container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(el => el.offsetParent !== null && !el.classList.contains('sr-only'));
  }

  function openModal(modalEl, triggerEl) {
    if (!modalEl) return;
    hideToast({ immediate: true });
    if (activeModalEl && activeModalEl !== modalEl) {
      closeModal(activeModalEl, { instant: true });
    }
    const prevTimer = modalCloseTimers.get(modalEl);
    if (prevTimer) {
      clearTimeout(prevTimer);
      modalCloseTimers.delete(modalEl);
    }
    modalReturnFocusEl = triggerEl || document.activeElement;
    activeModalEl = modalEl;
    lockBodyScroll(true);

    const sheet = modalEl.querySelector('.lm-sheet');
    if (sheet) {
      sheet.classList.remove('is-dragging');
      sheet.style.transform = '';
    }
    if (modalEl.id === 'settings-modal') {
      const dc = document.getElementById('reset-double-check');
      const rr = document.getElementById('reset-confirm-row');
      if (dc) dc.classList.add('hidden');
      if (rr) rr.classList.remove('hidden');
    }
    modalEl.style.opacity = '';
    modalEl.classList.remove('hidden', 'is-closing');
    // Synchronous flush so CSS transition animates smoothly from closed -> open
    void modalEl.offsetWidth;
    modalEl.classList.add('is-open');
    setBackgroundInert(true);

    // Position sliding segmented controls inside the newly visible sheet instantaneously
    modalEl.querySelectorAll('.lm-seg-sliding').forEach(el => syncSegmentedThumb(el, false));
    requestAnimationFrame(() => {
      modalEl.querySelectorAll('.lm-seg-sliding').forEach(el => syncSegmentedThumb(el, false));
    });

    const focusables = getFocusableIn(modalEl);
    if (focusables.length) {
      try { focusables[0].focus({ preventScroll: true }); } catch (e) { focusables[0].focus(); }
    }
  }

  function closeModal(modalEl, opts) {
    const target = modalEl || activeModalEl;
    if (!target || target.classList.contains('hidden')) return;
    const prevTimer = modalCloseTimers.get(target);
    if (prevTimer) {
      clearTimeout(prevTimer);
      modalCloseTimers.delete(target);
    }
    const sheet = target.querySelector('.lm-sheet');
    if (sheet) {
      sheet.classList.remove('is-dragging');
      sheet.style.transform = '';
    }
    target.style.opacity = '';

    const wasActive = activeModalEl === target;
    const returnEl = wasActive ? modalReturnFocusEl : null;
    if (wasActive) {
      activeModalEl = null;
      modalReturnFocusEl = null;
      setBackgroundInert(false);
    }

    const finalize = () => {
      modalCloseTimers.delete(target);
      target.classList.add('hidden');
      target.classList.remove('is-open', 'is-closing');
      if (target.id === 'settings-modal') {
        const dc = document.getElementById('reset-double-check');
        const rr = document.getElementById('reset-confirm-row');
        if (dc) dc.classList.add('hidden');
        if (rr) rr.classList.remove('hidden');
      }
      if (!activeModalEl) lockBodyScroll(false);
    };

    const instant = !!(opts && opts.instant) || isReducedMotion();
    if (instant) {
      finalize();
    } else {
      target.classList.remove('is-open');
      target.classList.add('is-closing');
      const timer = setTimeout(finalize, 200);
      modalCloseTimers.set(target, timer);
    }

    if (!(opts && opts.skipReturnFocus) && returnEl && typeof returnEl.focus === 'function' && document.contains(returnEl)) {
      setTimeout(() => {
        if (!activeModalEl && document.contains(returnEl)) {
          try { returnEl.focus({ preventScroll: true }); } catch (e) {}
        }
      }, 0);
    }
  }

  // Mobile bottom-sheet drag-to-dismiss with rubber-band upward clamp & flick projection (@adit-firdaus/sheet #43698)
  function bindSheetDragDismiss(modalEl) {
    if (!modalEl) return;
    const sheet = modalEl.querySelector('.lm-sheet');
    const handles = modalEl.querySelectorAll('[data-sheet-grabber], .lm-modal-head');
    if (!sheet || !handles.length) return;
    let dragging = false;
    let pointerId = null;
    let startY = 0;
    let lastY = 0;
    let lastT = 0;
    let vy = 0;
    let sheetH = 400;

    const onStart = (clientY, pid) => {
      if (window.innerWidth >= 640 || isReducedMotion() || activeModalEl !== modalEl) return false;
      dragging = true;
      pointerId = pid;
      startY = lastY = clientY;
      lastT = performance.now();
      vy = 0;
      sheetH = Math.max(220, sheet.offsetHeight || 400);
      sheet.classList.add('is-dragging');
      return true;
    };
    const onMove = (clientY) => {
      if (!dragging) return;
      const now = performance.now();
      const dt = Math.max(4, now - lastT);
      vy = (clientY - lastY) / dt;
      lastY = clientY;
      lastT = now;
      const dy = clientY - startY;
      const clamped = dy < 0 ? dy * 0.16 : dy;
      sheet.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
      if (clamped > 0) {
        modalEl.style.opacity = String(Math.max(0.25, 1 - clamped / (sheetH * 1.4)));
      } else {
        modalEl.style.opacity = '';
      }
    };
    const onEnd = (cancelled) => {
      if (!dragging) return;
      dragging = false;
      pointerId = null;
      const dy = lastY - startY;
      sheet.classList.remove('is-dragging');
      modalEl.style.opacity = '';
      const projected = dy + Math.max(0, vy) * 140;
      if (!cancelled && (projected > sheetH * 0.30 || vy > 0.45)) {
        closeModal(modalEl);
      } else {
        sheet.style.transform = '';
      }
    };

    handles.forEach(handle => {
      handle.addEventListener('pointerdown', e => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (e.target && e.target.closest('button, a, input, select')) return;
        if (onStart(e.clientY, e.pointerId)) {
          try { handle.setPointerCapture(e.pointerId); } catch (err) {}
        }
      });
      handle.addEventListener('pointermove', e => {
        if (dragging && e.pointerId === pointerId) onMove(e.clientY);
      });
      handle.addEventListener('pointerup', e => {
        if (dragging && e.pointerId === pointerId) onEnd(false);
      });
      handle.addEventListener('pointercancel', e => {
        if (dragging && e.pointerId === pointerId) onEnd(true);
      });
      handle.addEventListener('lostpointercapture', () => {
        if (dragging) onEnd(true);
      });
    });
    window.addEventListener('blur', () => { if (dragging) onEnd(true); });
    window.addEventListener('resize', () => { if (dragging && window.innerWidth >= 640) onEnd(true); }, { passive: true });
  }
  ['stats-modal', 'settings-modal', 'feedback-modal', 'quick-jump-modal', 'shortcuts-modal'].forEach(id => {
    bindSheetDragDismiss(document.getElementById(id));
  });

  function setSpeakingAphorism(id) {
    const prevId = app.speakingAphorismId || null;
    if (prevId === id) return;
    if (prevId !== null) {
      const prevArt = document.querySelector(`#learn-container article[data-item-id="${prevId}"]`);
      if (prevArt) {
        prevArt.classList.remove('is-speaking');
        const prevBtn = prevArt.querySelector(`[data-speak-la="${prevId}"]`);
        if (prevBtn) prevBtn.classList.remove('is-speaking');
      }
    }
    app.speakingAphorismId = id || null;
    if (id) {
      const curArt = document.querySelector(`#learn-container article[data-item-id="${id}"]`);
      if (curArt) {
        curArt.classList.add('is-speaking');
        const curBtn = curArt.querySelector(`[data-speak-la="${id}"]`);
        if (curBtn) curBtn.classList.add('is-speaking');
      }
    }
  }

  let pendingSpeakingId = null;

  // --- Unified Audio Controller ---
  const speechCtrl = LatinSpeech.createController({
    getRate: () => app.audioRate,
    onShowBar: (label) => {
      hideResumeBar();
      app.isAudioPaused = false;
      const bar = document.getElementById('tts-player-bar');
      const lbl = document.getElementById('tts-now-playing');
      const eq = document.getElementById('tts-eq-bars');
      setSpeakingAphorism(pendingSpeakingId);
      pendingSpeakingId = null;
      if (lbl) lbl.textContent = label || (app.lang === 'en' ? 'Playing…' : 'Воспроизведение…');
      if (eq) eq.classList.remove('is-paused');
      if (bar) bar.classList.remove('hidden');
      document.body.classList.add('has-audio-dock');
      syncHideBarTip();
    },
    onHideBar: () => {
      app.isAudioPaused = false;
      const bar = document.getElementById('tts-player-bar');
      if (bar) bar.classList.add('hidden');
      document.body.classList.remove('has-audio-dock');
      const eq = document.getElementById('tts-eq-bars');
      if (eq) eq.classList.remove('is-paused');
      setSpeakingAphorism(null);
      if (speechCtrl.getState().activeKind !== 'vocal') {
        setActiveSingingHighlight(null);
      }
      syncHideBarTip();
    },
    onPauseState: (paused) => {
      app.isAudioPaused = !!paused;
      const btn = document.getElementById('tts-btn-pause');
      const eq = document.getElementById('tts-eq-bars');
      if (eq) eq.classList.toggle('is-paused', app.isAudioPaused);
      document.querySelectorAll('.lm-gaud-line.is-singing').forEach(el => {
        el.classList.toggle('is-paused', app.isAudioPaused);
      });
      const isEn = app.lang === 'en';
      const want = (paused ? 'play' : 'pause') + ':' + (isEn ? 'en' : 'ru');
      if (btn && btn.dataset.iconState !== want) {
        btn.dataset.iconState = want;
        btn.innerHTML = paused
          ? `${ICO.svg('play', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Resume' : 'Продолжить'}</span>`
          : `${ICO.svg('pause', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Pause' : 'Пауза'}</span>`;
        btn.setAttribute('aria-label', paused ? (isEn ? 'Resume' : 'Продолжить') : (isEn ? 'Pause' : 'Пауза'));
      }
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

  // Idempotent vocal Play/Pause icon + contextual Stop button (hidden when idle! — AC-5)
  function syncVocalPlayerButton() {
    const btn = document.getElementById('gaud-player-play');
    const stopBtn = document.getElementById('gaud-player-stop');
    const st = speechCtrl.getState();
    const isVocalActive = st.activeKind === 'vocal';
    if (stopBtn) stopBtn.classList.toggle('hidden', !isVocalActive);
    if (!btn) return;
    const want = (isVocalActive && !st.isPaused) ? 'pause' : 'play';
    const isEn = app.lang === 'en';
    const wantKey = want + ':' + (isEn ? 'en' : 'ru');
    if (btn.dataset.iconState === wantKey && btn.querySelector('svg')) return;
    btn.dataset.iconState = wantKey;
    btn.innerHTML = want === 'pause' ? ICO.svg('pause', 'lm-ico lm-ico-lg') : ICO.svg('play', 'lm-ico lm-ico-lg');
    btn.setAttribute('aria-label', want === 'pause' ? (isEn ? 'Pause' : 'Пауза') : (isEn ? 'Play vocal recording' : 'Воспроизвести вокальную запись'));
  }

  function getPreferredVocalTrackId() {
    if (app.gaudTrackMode && GAUD_AUDIO.TRACKS[app.gaudTrackMode]) {
      return app.gaudTrackMode;
    }
    return GAUD_AUDIO.DEFAULT_TRACK_ID || 'loc1917';
  }

  function updateGaudeamusTrackButtons() {
    const activeTid = getPreferredVocalTrackId();
    document.querySelectorAll('#gaud-track-pills [data-gaud-track]').forEach(btn => {
      const active = btn.dataset.gaudTrack === activeTid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const dot = document.getElementById('gaud-opts-dot');
    if (dot) {
      const defTid = GAUD_AUDIO.DEFAULT_TRACK_ID || 'loc1917';
      const hasCustom = app.gaudLoopLine || !app.gaudAutoScroll || activeTid !== defTid;
      dot.classList.toggle('hidden', !hasCustom);
    }
  }

  function updateFollowPill() {
    const pill = document.getElementById('gaud-follow-pill');
    if (!pill) return;
    const st = speechCtrl.getState();
    const show = app.tab === 'gaudeamus' && st.activeKind === 'vocal' && !st.isPaused && app.gaudAutoPausedByUser;
    pill.classList.toggle('hidden', !show);
    document.body.classList.toggle('has-follow-pill', !!show);
  }

  function scrollLineIntoSafeZone(el) {
    if (!el) return;
    const hdr = document.getElementById('app-header');
    const player = document.getElementById('gaud-vocal-player');
    const hdrH = hdr ? hdr.getBoundingClientRect().height : 100;
    const playerH = player ? player.getBoundingClientRect().height : 120;
    const safeTop = hdrH + playerH + 18;
    const safeBottom = window.innerHeight - 64;
    const rect = el.getBoundingClientRect();
    if (rect.top >= safeTop && rect.bottom <= safeBottom) return; // Already comfortably visible — ZERO jank!
    const targetY = Math.max(0, window.scrollY + rect.top - safeTop - 16);
    app.programmaticScrollUntil = Date.now() + 700;
    try {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    } catch (e) {
      window.scrollTo(0, targetY);
    }
  }

  function setScrubberFill(scrubEl, val, maxVal) {
    if (!scrubEl) return;
    const m = Number(maxVal) || Number(scrubEl.max) || 0;
    const v = Math.max(0, Math.min(m, Number(val) || 0));
    const pct = m > 0 ? Math.max(0, Math.min(100, (v / m) * 100)) : 0;
    scrubEl.style.setProperty('--seek-pct', `${pct.toFixed(2)}%`);
  }

  function setActiveSingingHighlight(key, mode) {
    const nextMode = mode === 'read' ? 'read' : 'vocal';
    const pausedNow = !!app.isAudioPaused;
    if (app.activeSingingKey === key && (!key || app.activeSingingMode === nextMode)) {
      if (key) {
        const curExisting = document.querySelector(`[data-gaud-line="${key}"]`);
        if (curExisting) curExisting.classList.toggle('is-paused', pausedNow);
      }
      return;
    }
    if (app.activeSingingKey) {
      const prev = document.querySelector(`[data-gaud-line="${app.activeSingingKey}"]`);
      if (prev) {
        prev.classList.remove('is-singing', 'is-paused');
        prev.removeAttribute('aria-current');
        delete prev.dataset.playMode;
      }
    }
    app.activeSingingKey = key;
    app.activeSingingMode = key ? nextMode : 'vocal';
    if (key) {
      const cur = document.querySelector(`[data-gaud-line="${key}"]`);
      if (cur) {
        cur.classList.add('is-singing');
        cur.classList.toggle('is-paused', pausedNow);
        cur.setAttribute('aria-current', 'true');
        cur.dataset.playMode = nextMode;
        if (app.gaudAutoScroll && !app.gaudAutoPausedByUser && app.tab === 'gaudeamus') {
          scrollLineIntoSafeZone(cur);
        }
      }
    }
    updateFollowPill();
  }

  function getGaudTrackDisplay(tid, isEn) {
    const tr = GAUD_AUDIO.TRACKS[tid];
    if (!tr) return { shortLabel: isEn ? 'Baritone & Orchestra (1917)' : 'Баритон и оркестр (1917)', coverage: isEn ? 'st. 1–3, 7' : 'купл. 1–3, 7', year: isEn ? '1917' : '1917 г.' };
    if (!isEn) return { shortLabel: tr.shortLabel, coverage: tr.coverageLabel || '', year: tr.year || '' };
    const enMap = {
      loc1917: { shortLabel: 'Baritone & Orchestra (1917)', coverage: 'st. 1–3, 7', year: '1917' },
      caltech2024: { shortLabel: 'Choir, Brass & Organ (2024)', coverage: 'st. 1, 2, 4', year: '2024' },
      leonhardt1902: { shortLabel: 'Baritone & Piano (1902)', coverage: 'st. 1, 4, 5', year: '1902' }
    };
    return enMap[tid] || { shortLabel: tr.shortLabel, coverage: tr.coverageLabel || '', year: tr.year || '' };
  }

  let lastSubText = '';
  let lastCurTimeStr = '';
  let lastDurTimeStr = '';
  function updateVocalPlayerUI(info) {
    syncVocalPlayerButton();
    const scrub = document.getElementById('gaud-scrubber');
    const tCur = document.getElementById('gaud-time-cur');
    const tDur = document.getElementById('gaud-time-dur');
    const sub = document.getElementById('gaud-player-subtitle');
    const isEn = app.lang === 'en';

    if (info && info.trackId && GAUD_AUDIO.TRACKS[info.trackId]) {
      if (app.activeVocalTrackId !== info.trackId) {
        app.activeVocalTrackId = info.trackId;
        updateGaudeamusTrackButtons();
      }
      const tr = GAUD_AUDIO.TRACKS[info.trackId];
      const disp = getGaudTrackDisplay(info.trackId, isEn);
      const dur = info.duration || tr.duration || 0;
      const curSec = info.time || 0;
      if (scrub && !app.isScrubbing) {
        const maxStr = String(Math.ceil(dur));
        if (scrub.max !== maxStr) scrub.max = maxStr;
        scrub.value = String(curSec);
        setScrubberFill(scrub, curSec, Number(maxStr));
      }
      if (!app.isScrubbing) {
        const curStr = formatTime(curSec);
        if (tCur && curStr !== lastCurTimeStr) { tCur.textContent = curStr; lastCurTimeStr = curStr; }
      }
      const durStr = formatTime(dur);
      if (tDur && durStr !== lastDurTimeStr) { tDur.textContent = durStr; lastDurTimeStr = durStr; }

      if (sub) {
        const yearTag = disp.year;
        const covTag = disp.coverage;
        const loopTag = app.gaudLoopLine ? (isEn ? ' · Loop' : ' · Повтор') : '';
        const seg = GAUD_AUDIO.findActiveSegment(info.trackId, curSec);
        let nextSub = `${disp.shortLabel} · ${covTag}${loopTag}`;
        if (info.active && seg) {
          nextSub = isEn
            ? `Stanza ${seg.stanza}, line ${seg.lineNo}${seg.bis ? ' (bis)' : ''} · ${yearTag}${loopTag}`
            : `Куплет ${seg.stanza}, стр. ${seg.lineNo}${seg.bis ? ' (bis)' : ''} · ${yearTag}${loopTag}`;
          setActiveSingingHighlight(`${seg.stanza}:${seg.lineNo}`);
        } else if (info.active && info.trackId === 'caltech2024' && curSec >= 251 && curSec <= 320) {
          nextSub = isEn
            ? `Finale: Alma Mater floreat · ${yearTag}${loopTag}`
            : `Финал записи: Alma Mater floreat · ${yearTag}${loopTag}`;
          setActiveSingingHighlight(null);
        } else if (info.active && info.stanza && info.lineNo) {
          nextSub = isEn
            ? `Stanza ${info.stanza}, line ${info.lineNo} · ${yearTag}${loopTag}`
            : `Куплет ${info.stanza}, стр. ${info.lineNo} · ${yearTag}${loopTag}`;
          setActiveSingingHighlight(`${info.stanza}:${info.lineNo}`);
        } else {
          setActiveSingingHighlight(null);
        }
        if (nextSub !== lastSubText) {
          sub.textContent = nextSub;
          lastSubText = nextSub;
        }
      }
      if (!info.active) {
        app.gaudAutoPausedByUser = false;
      }
      updateFollowPill();
    } else if (info && !info.active) {
      app.gaudAutoPausedByUser = false;
      const stNow = speechCtrl.getState();
      if (!(stNow.activeKind === 'speech-mp3' && app.activeSingingMode === 'read')) {
        setActiveSingingHighlight(null);
      }
      const tid = getPreferredVocalTrackId();
      const tr = GAUD_AUDIO.TRACKS[tid];
      const disp = getGaudTrackDisplay(tid, isEn);
      const dur = (tr && tr.duration) || 186;
      if (scrub && !app.isScrubbing) {
        const maxStr = String(Math.ceil(dur));
        if (scrub.max !== maxStr) scrub.max = maxStr;
        scrub.value = '0';
        setScrubberFill(scrub, 0, Number(maxStr));
      }
      if (tCur && !app.isScrubbing) { tCur.textContent = '0:00'; lastCurTimeStr = '0:00'; }
      const durStr = formatTime(dur);
      if (tDur && durStr !== lastDurTimeStr) { tDur.textContent = durStr; lastDurTimeStr = durStr; }
      if (sub) {
        const loopTag = app.gaudLoopLine ? (isEn ? ' · Loop' : ' · Повтор') : '';
        const idleSub = `${disp.shortLabel} · ${disp.coverage}${loopTag}`;
        if (idleSub !== lastSubText) { sub.textContent = idleSub; lastSubText = idleSub; }
      }
      updateFollowPill();
    }
  }

  // --- Static SVG Icon Hydration (Zero Emoji, preserving pre-populated text for CLS <= 0.05) ---
  function initStaticIcons() {
    const setHtml = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    setHtml('ico-settings-slot', ICO.svg('settings', 'lm-ico'));
    setHtml('ico-search-slot', ICO.svg('search', 'lm-ico lm-ico-sm'));
    setHtml('ico-filter-slot', ICO.svg('filter', 'lm-ico lm-ico-sm'));
    setHtml('ico-resume-slot', ICO.svg('book-open', 'lm-ico lm-ico-sm'));
    setHtml('ico-follow-slot', ICO.svg('target', 'lm-ico lm-ico-sm'));
    setHtml('ico-gaud-opts-slot', ICO.svg('sliders', 'lm-ico lm-ico-sm'));
    setHtml('btn-mobile-more', ICO.svg('more', 'lm-ico'));
    setHtml('learn-search-clear', ICO.svg('x', 'lm-ico lm-ico-sm'));
    setHtml('btn-resume-dismiss', ICO.svg('x', 'lm-ico lm-ico-sm'));
    setHtml('ico-ob-check', ICO.svg('mark-learned-on', 'lm-ico'));
    setHtml('ico-ob-review', ICO.svg('mark-review', 'lm-ico'));
    setHtml('ico-ob-star', ICO.svg('mark-flag-on', 'lm-ico'));
    setHtml('ico-desk-restore-slot', ICO.svg('eye', 'lm-ico'));
    setHtml('ico-hide-tip-slot', ICO.svg('eye-off', 'lm-ico'));
    setHtml('ico-sidebar-collapse', ICO.svg('panel-left-close', 'lm-ico lm-ico-sm'));
    setHtml('ico-sidebar-expand', ICO.svg('panel-left-open', 'lm-ico lm-ico-lg'));
    setHtml('btn-close-stats', ICO.svg('x', 'lm-ico'));
    setHtml('btn-close-settings', ICO.svg('x', 'lm-ico'));
    setHtml('btn-close-feedback', ICO.svg('x', 'lm-ico'));
    setHtml('btn-close-jump', ICO.svg('x', 'lm-ico'));
    setHtml('btn-close-shortcuts', ICO.svg('x', 'lm-ico'));
    setHtml('ico-hdr-jump-slot', ICO.svg('search', 'lm-ico lm-ico-sm'));
    setHtml('ico-jump-search', ICO.svg('search', 'lm-ico lm-ico-sm'));
    setHtml('quick-jump-clear', ICO.svg('x', 'lm-ico lm-ico-sm'));
    setHtml('ico-fc-empty', ICO.svg('filter', 'lm-ico'));
    setHtml('ico-b-empty', ICO.svg('filter', 'lm-ico'));
    setHtml('ico-exam-empty', ICO.svg('filter', 'lm-ico'));
    setHtml('btn-en-banner-close', ICO.svg('x', 'lm-ico lm-ico-sm'));

    const navMeta = {
      learn: ['book-open', 'Учить'],
      practice: ['layers', 'Тренажёр'],
      exam: ['graduation-cap', 'Зачёт'],
      gaudeamus: ['music', 'Gaudeamus'],
      phonetics: ['speech', 'Курс']
    };
    document.querySelectorAll('.lm-nav-tab').forEach(btn => {
      const m = navMeta[btn.dataset.tab];
      if (m) btn.innerHTML = `${ICO.svg(m[0], 'lm-ico')}<span>${m[1]}</span>`;
    });

    setHtml('tts-btn-pause', `${ICO.svg('pause', 'lm-ico lm-ico-sm')}<span>Пауза</span>`);
    setHtml('tts-btn-repeat', `${ICO.svg('repeat', 'lm-ico lm-ico-sm')}<span>Повтор</span>`);
    setHtml('tts-btn-stop', `${ICO.svg('square', 'lm-ico lm-ico-sm')}<span>Стоп</span>`);

    setHtml('btn-order-ordered', `${ICO.svg('list-ordered', 'lm-ico lm-ico-sm')}<span>По порядку</span>`);
    setHtml('btn-order-shuffled', `${ICO.svg('shuffle', 'lm-ico lm-ico-sm')}<span>Вразнобой</span>`);
    setHtml('btn-order-reshuffle', `${ICO.svg('refresh-cw', 'lm-ico lm-ico-sm')}<span>Перемешать заново</span>`);
    setHtml('exam-jump-go', ICO.svg('arrow-right', 'lm-ico lm-ico-sm'));
    setHtml('exam-jump-go-mob', ICO.svg('arrow-right', 'lm-ico lm-ico-sm'));

    setHtml('btn-print-list', `${ICO.svg('printer', 'lm-ico lm-ico-sm')}<span>Печать списка</span>`);
    setHtml('mob-print-list', `${ICO.svg('printer', 'lm-ico lm-ico-sm')}<span>Печать списка</span>`);

    // Practice subtabs & focused swipeable flashcard controls
    setHtml('ico-fc-opts-slot', ICO.svg('sliders', 'lm-ico lm-ico-sm'));
    setHtml('ico-exam-opts-slot', ICO.svg('sliders', 'lm-ico lm-ico-sm'));
    setHtml('ico-ex-hint-l', ICO.svg('lightbulb', 'lm-ico'));
    setHtml('ico-ex-hint-d', ICO.svg('book-open', 'lm-ico'));

    setHtml('pmode-cards', `${ICO.svg('layers', 'lm-ico lm-ico-sm')}<span>Карточки</span>`);
    setHtml('pmode-tiles', `${ICO.svg('puzzle', 'lm-ico lm-ico-sm')}<span>Собрать</span>`);
    setHtml('pmode-type', `${ICO.svg('keyboard', 'lm-ico lm-ico-sm')}<span>Написать</span>`);
    setHtml('fc-mark-review', `<span class="lm-grade-cue" aria-hidden="true">←</span><span class="lm-grade-dot is-review" aria-hidden="true"></span><span class="lm-grade-main">На повтор</span>`);
    setHtml('fc-mark-mastered', `<span class="lm-grade-dot is-mastered" aria-hidden="true"></span><span class="lm-grade-main">Выучил</span><span class="lm-grade-cue" aria-hidden="true">→</span>`);
    setHtml('fc-speak-la', ICO.svg('volume-2', 'lm-ico'));
    setHtml('fc-audio-more-btn', ICO.svg('more-vertical', 'lm-ico'));
    setHtml('fc-speak-la-slow', `${ICO.svg('gauge', 'lm-ico lm-ico-sm')}<span>Медленно (0.8×)</span>`);
    setHtml('fc-speak-ru', `${ICO.svg('languages', 'lm-ico lm-ico-sm')}<span>Озвучить перевод (RU)</span>`);
    setHtml('fc-prev', `${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>Назад</span>`);
    setHtml('fc-next', `<span>Дальше</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);
    setHtml('fc-undo-btn', `${ICO.svg('rotate-ccw', 'lm-ico lm-ico-sm')}<span>Отменить</span>`);
    setHtml('b-type-hint', `${ICO.svg('lightbulb', 'lm-ico lm-ico-sm')}<span>Первые буквы</span>`);
    setHtml('b-speak-correct', `${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span>Произношение</span>`);
    setHtml('b-prev', `${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>Назад</span>`);
    setHtml('b-skip', `<span>Пропустить</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);
    setHtml('btn-practice-to-exam', `<span>Перейти к зачёту</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);

    // Exam controls (inline Learn-style audio + compact Undo & nav)
    setHtml('exam-speak-prompt', ICO.svg('volume-2', 'lm-ico'));
    setHtml('exam-speak-la', ICO.svg('volume-2', 'lm-ico'));
    setHtml('exam-audio-more-btn', ICO.svg('more-vertical', 'lm-ico'));
    setHtml('exam-speak-la-slow', `${ICO.svg('gauge', 'lm-ico lm-ico-sm')}<span>Медленно (0.8×)</span>`);
    setHtml('exam-undo-btn', `${ICO.svg('rotate-ccw', 'lm-ico lm-ico-sm')}<span>Отменить</span>`);
    setHtml('exam-prev', `${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>Назад</span>`);
    setHtml('exam-next', `<span>Пропустить</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`);

    // Gaudeamus vocal player
    setHtml('gaud-player-play', ICO.svg('play', 'lm-ico lm-ico-lg'));
    setHtml('gaud-player-stop', ICO.svg('square', 'lm-ico lm-ico-sm'));

    // Bottom bar scroll-top
    setHtml('bar-scroll-top', ICO.svg('arrow-up', 'lm-ico'));

    // Backup buttons
    setHtml('btn-export-progress', `${ICO.svg('download', 'lm-ico lm-ico-sm')}<span>Экспорт JSON</span>`);
    setHtml('btn-import-progress', `${ICO.svg('upload', 'lm-ico lm-ico-sm')}<span>Импорт JSON</span>`);

    renderGaudeamusLicenseInfo(app.lang === 'en');
  }

  function renderGaudeamusLicenseInfo(isEn) {
    const licBox = document.getElementById('gaud-license-info');
    if (!licBox) return;
    const t1 = GAUD_AUDIO.TRACKS.loc1917;
    const t2024 = GAUD_AUDIO.TRACKS.caltech2024;
    const t2 = GAUD_AUDIO.TRACKS.leonhardt1902;
    if (isEn) {
      licBox.innerHTML = `
        <div><strong>Default — Baritone &amp; Orchestra (1917, stanzas 1, 2, 3, 7):</strong> Arthur Herschmann (baritone) &amp; King’s Orchestra (cond. Edward T. King), recorded Feb 15, 1917 (Columbia A2226 / matrix 47360). Archive: <a href="${t1.archiveUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">Library of Congress National Jukebox / Internet Archive</a>. License: <a href="${t1.licenseUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t1.license)}</a>.</div>
        <div><strong>Modern concert recording — Choir, Brass &amp; Organ (2024, stanzas 1, 2, 4 + Alma Mater finale):</strong> Caltech Convocation Brass, Percussion, Organ &amp; Caltech Glee Club (arr. Leslie Joseph Deutsch), 2024. Source: <a href="${t2024.archiveUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">IMSLP #1007037</a>. License: <a href="${t2024.licenseUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t2024.license)}</a>.</div>
        <div><strong>Historical recording — Baritone &amp; Piano (1902, stanzas 1, 4, 5):</strong> Robert Leonhardt (baritone) with piano accompaniment, recorded 1902 (Gramophone 42037, matrix 2759 B). Archive: <a href="${t2.archiveUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">Irving S. Gilmore Collection / Internet Archive (irvinggilmore06)</a>. License: <a href="${t2.licenseUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t2.license)}</a>.</div>
        <div><strong>Stanza 6 (Vivat et res publica):</strong> no open-licensed (PD/CC) vocal recording is currently available; partial tracks are never presented as a complete 7-stanza recording — standard spoken Medical Latin narration is provided for all 5 lines.</div>
      `;
    } else {
      licBox.innerHTML = `
        <div><strong>По умолчанию — ${escapeHtml(t1.shortLabel)} (куплеты 1, 2, 3, 7):</strong> ${escapeHtml(t1.performer)}, ${escapeHtml(t1.recorded)}. Архив: <a href="${t1.archiveUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t1.archive)}</a>. Лицензия: <a href="${t1.licenseUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t1.license)}</a>.</div>
        <div><strong>Современное исполнение — ${escapeHtml(t2024.shortLabel)} (куплеты 1, 2, 4 + финал Alma Mater):</strong> ${escapeHtml(t2024.performer)}, ${escapeHtml(t2024.recorded)}. Источник: <a href="${t2024.archiveUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t2024.archive)}</a>. Лицензия: <a href="${t2024.licenseUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t2024.license)}</a>.</div>
        <div><strong>Историческая запись — ${escapeHtml(t2.shortLabel)} (куплеты 1, 4, 5):</strong> ${escapeHtml(t2.performer)}, ${escapeHtml(t2.recorded)}. Архив: <a href="${t2.archiveUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t2.archive)}</a>. Лицензия: <a href="${t2.licenseUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(t2.license)}</a>.</div>
        <div><strong>Куплет 6 (Vivat et res publica):</strong> свободная вокальная запись под открытой лицензией (PD/CC) пока отсутствует; неполные записи не выдаются за полный 7-куплетный гимн — для всех 5 строк куплета доступно нормативное учебное чтение.</div>
      `;
    }
  }

  // --- Theme & Control Synchronization ---
  function syncSettingsThemeUI(animate) {
    const lightBtn = document.getElementById('set-theme-light');
    const darkBtn = document.getElementById('set-theme-dark');
    const isDark = app.theme === 'dark';
    if (lightBtn) {
      lightBtn.classList.toggle('is-active', !isDark);
      lightBtn.setAttribute('aria-pressed', String(!isDark));
    }
    if (darkBtn) {
      darkBtn.classList.toggle('is-active', isDark);
      darkBtn.setAttribute('aria-pressed', String(isDark));
    }
    const seg = document.getElementById('set-theme-seg');
    if (seg) syncSegmentedThumb(seg, !!animate);
  }

  function syncSettingsAudioRateUI(animate) {
    const rateStr = String(app.audioRate);
    const sel = document.getElementById('set-audio-rate');
    if (sel) sel.value = rateStr;
    const seg = document.getElementById('set-audio-rate-seg');
    if (seg) {
      seg.querySelectorAll('[data-rate]').forEach(btn => {
        const active = btn.dataset.rate === rateStr || Number(btn.dataset.rate) === Number(app.audioRate);
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });
      syncSegmentedThumb(seg, !!animate);
    }
    const descEl = document.getElementById('set-rate-desc');
    if (descEl && window.LatinI18n) {
      const lang = window.LatinI18n.normalizeLang(app.lang);
      const map = { '0.72': 'settingRate072', '0.9': 'settingRate090', '1': 'settingRate100', '1.1': 'settingRate110' };
      const key = map[rateStr] || 'settingRate100';
      descEl.textContent = window.LatinI18n.t(key, lang);
    }
  }

  function applyTheme(theme, opts) {
    app.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = app.theme;
    const btn = document.getElementById('btn-toggle-theme');
    if (btn) {
      btn.setAttribute('aria-pressed', String(app.theme === 'dark'));
      if (!btn.querySelector('.lm-theme-glyph')) {
        btn.innerHTML = `<span class="lm-theme-glyph" aria-hidden="true"><span class="lm-theme-ico is-sun">${ICO.svg('sun', 'lm-ico')}</span><span class="lm-theme-ico is-moon">${ICO.svg('moon', 'lm-ico')}</span></span>`;
      }
    }
    syncSettingsThemeUI(!!(opts && opts.animate));
  }

  function syncVisibilityControls() {
    const peekCount =
      Object.keys(app.learnRevealedIds).length +
      Object.keys(app.learnRevealedRuIds).length;

    // 1. Mobile bottom bar (< 1024px) — spacious 2-button thumb bar (Латынь | Перевод)
    const isEn = app.lang === 'en';
    const syncMobBtn = (id, hiddenFlag, labelBase, stateShown, stateHidden) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.toggle('is-active', !!hiddenFlag);
      btn.setAttribute('aria-pressed', String(!!hiddenFlag));
      const actionHint = isEn
        ? (hiddenFlag ? 'tap to show' : 'tap to hide')
        : (hiddenFlag ? 'нажмите, чтобы показать' : 'нажмите, чтобы скрыть');
      btn.setAttribute('aria-label', `${labelBase}: ${hiddenFlag ? stateHidden : stateShown} — ${actionHint}`);
      btn.innerHTML = `<span class="lm-bb-top">${ICO.svg(hiddenFlag ? 'eye-off' : 'eye', 'lm-ico lm-ico-sm')}<span>${labelBase}</span></span><span class="lm-bb-state">${hiddenFlag ? stateHidden : stateShown}</span>`;
    };
    syncMobBtn('bar-toggle-latin', app.learnHideLatin, isEn ? 'Latin' : 'Латынь', isEn ? 'shown' : 'видна', isEn ? 'hidden' : 'скрыта');
    syncMobBtn('bar-toggle-ru', app.learnHideRu, isEn ? 'Translation' : 'Перевод', isEn ? 'shown' : 'виден', isEn ? 'hidden' : 'скрыт');

    const resetMob = document.getElementById('bar-reset-peeks');
    if (resetMob) {
      resetMob.classList.toggle('hidden', peekCount === 0);
      resetMob.textContent = peekCount > 0 ? (isEn ? `Hide (${peekCount})` : `Скрыть (${peekCount})`) : (isEn ? 'Hide' : 'Скрыть');
    }

    // 2. Desktop sidebar switches (>= 1024px — WAI-ARIA role="switch" + action-aligned polarity!)
    const syncDeskBtn = (id, hiddenFlag, actionLabel, hiddenBadge) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.toggle('is-hidden-on', !!hiddenFlag);
      btn.setAttribute('aria-checked', String(!!hiddenFlag));
      const icoSlot = btn.querySelector('.lm-ht-ico');
      const lblSpan = btn.querySelector('.lm-ht-lbl') || btn.querySelector('.lm-ht-ico + span');
      const pill = btn.querySelector('.lm-state-pill');
      if (icoSlot) icoSlot.innerHTML = ICO.svg(hiddenFlag ? 'eye-off' : 'eye', 'lm-ico lm-ico-sm');
      if (lblSpan) lblSpan.textContent = actionLabel;
      if (pill) {
        pill.textContent = hiddenFlag ? hiddenBadge : '';
        pill.classList.toggle('hidden', !hiddenFlag);
      }
    };
    syncDeskBtn('desk-hide-latin', app.learnHideLatin, isEn ? 'Hide Latin' : 'Скрыть латынь', isEn ? 'On' : 'Скрыта');
    syncDeskBtn('desk-hide-ru', app.learnHideRu, isEn ? 'Hide translation' : 'Скрыть перевод', isEn ? 'On' : 'Скрыт');

    const resetDesk = document.getElementById('desk-reset-peeks');
    if (resetDesk) {
      resetDesk.classList.toggle('hidden', peekCount === 0);
      resetDesk.textContent = isEn ? `Hide revealed (${peekCount})` : `Скрыть открытые (${peekCount})`;
    }
    syncHideBarTip();
  }

  function syncHideBarTip() {
    const hasHideOn = !!(app.learnHideLatin || app.learnHideRu);
    const eligible = app.tab === 'learn' && !app.hideBarTipDismissed && !hasHideOn;
    document.documentElement.dataset.hideBarTip = eligible ? '0' : '1';

    const onbEl = document.getElementById('onboarding-strip');
    const onbOpen = !!(onbEl && !onbEl.classList.contains('hidden'));
    const deskTip = document.getElementById('desk-hide-tip');
    if (deskTip) deskTip.classList.toggle('hidden', !eligible || onbOpen);

    const mobTip = document.getElementById('hide-bar-tip');
    if (mobTip) {
      const ttsBar = document.getElementById('tts-player-bar');
      const resBar = document.getElementById('resume-bar');
      const toastEl = document.getElementById('toast');
      const blockedByDock =
        (ttsBar && !ttsBar.classList.contains('hidden')) ||
        (resBar && !resBar.classList.contains('hidden')) ||
        (toastEl && (toastEl.classList.contains('is-visible') || toastEl.classList.contains('is-exiting'))) ||
        onbOpen;
      const wasHidden = mobTip.classList.contains('hidden');
      const showMobTip = eligible && !blockedByDock;
      mobTip.classList.toggle('hidden', !showMobTip);

      // Anchor bottom clearance & caret precisely to the Latin/Translation button group (safe-area & font-scale proof!)
      if (showMobTip) {
        const bottomBar = document.getElementById('floating-learn-bar');
        if (bottomBar) {
          const barRect = bottomBar.getBoundingClientRect();
          if (barRect.height > 0) {
            document.documentElement.style.setProperty('--bottom-bar-h', `${Math.ceil(barRect.height)}px`);
          }
          const togglesEl = bottomBar.querySelector('.lm-bottom-toggles');
          const tipRect = mobTip.getBoundingClientRect();
          if (togglesEl && tipRect.width > 0) {
            const togRect = togglesEl.getBoundingClientRect();
            const targetX = (togRect.left + togRect.width / 2) - tipRect.left;
            const clampedX = Math.max(24, Math.min(tipRect.width - 24, Math.round(targetX)));
            mobTip.style.setProperty('--cue-caret-x', `${clampedX}px`);
          }
        }
      }

      // Brief tasteful one-shot highlight on BOTH Latin & Translation bottom buttons when cue appears
      ['bar-toggle-latin', 'bar-toggle-ru'].forEach(btnId => {
        const b = document.getElementById(btnId);
        if (!b) return;
        b.classList.toggle('is-cue-target', showMobTip);
        if (showMobTip && wasHidden) {
          replayAnimClass(b, 'is-cue-highlight', 1600);
        } else if (!showMobTip) {
          b.classList.remove('is-cue-highlight');
        }
      });
    }
  }

  function dismissHideBarTip(focusTarget) {
    if (!app.hideBarTipDismissed) {
      app.hideBarTipDismissed = true;
      saveState();
    }
    syncHideBarTip();
    if (focusTarget === 'mobile') {
      const el = document.getElementById('bar-toggle-latin');
      if (el) try { el.focus({ preventScroll: true }); } catch (e) {}
    } else if (focusTarget === 'desktop') {
      const el = document.getElementById('desk-hide-latin');
      if (el) try { el.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function syncSidebarCollapsedState() {
    const collapsed = !!app.sidebarCollapsed;
    document.documentElement.dataset.sidebarCollapsed = collapsed ? '1' : '0';
    const cBtn = document.getElementById('btn-sidebar-collapse');
    const eBtn = document.getElementById('btn-sidebar-expand');
    if (cBtn) cBtn.setAttribute('aria-expanded', String(!collapsed));
    if (eBtn) eBtn.setAttribute('aria-expanded', String(!collapsed));
  }

  function setSidebarCollapsed(nextCollapsed, opts) {
    const next = !!nextCollapsed;
    if (app.sidebarCollapsed === next) return;
    app.sidebarCollapsed = next;
    syncSidebarCollapsedState();
    const sidebarEl = document.getElementById('shared-filters');
    if (sidebarEl) {
      sidebarEl.classList.remove('is-sliding-in');
      if (!next) {
        void sidebarEl.offsetWidth;
        syncAllSegmentedThumbs(false);
        sidebarEl.classList.add('is-sliding-in');
      }
    }
    renderActiveFilterChips();
    saveState();
    if (opts && opts.moveFocus) {
      const target = document.getElementById(next ? 'btn-sidebar-expand' : 'btn-sidebar-collapse');
      if (target) try { target.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function renderActiveFilterChips() {
    const chipsWrap = document.getElementById('active-filter-chips');
    const badge = document.getElementById('mobile-filter-badge');
    const toggleBtn = document.getElementById('btn-toggle-mobile-filters');
    const railBadge = document.getElementById('sidebar-rail-badge');
    const expandBtn = document.getElementById('btn-sidebar-expand');
    const collapsedChipsWrap = document.getElementById('desktop-collapsed-chips');
    if (!chipsWrap) return;

    const isEn = app.lang === 'en';
    const chips = [];
    const rangeNames = isEn ? {
      unmastered: 'Unmastered',
      due: 'Due for review',
      review: 'Marked review',
      starred: 'Difficult'
    } : {
      unmastered: 'Невыученные',
      due: 'Пора повторить',
      review: 'Отложенные',
      starred: 'Трудные'
    };
    if (app.range !== 'all') {
      chips.push({ kind: 'range', label: rangeNames[app.range] || `${isEn ? 'Block' : 'Блок'} ${app.range}` });
    }
    if (app.orderMode === 'shuffled') {
      chips.push({ kind: 'order', label: isEn ? 'Shuffled' : 'Вразнобой' });
    }
    if (app.tab !== 'learn' && app.sessionSize > 0) {
      chips.push({ kind: 'size', label: isEn ? `${app.sessionSize} cards` : `${app.sessionSize} карточек` });
    }

    if (badge) {
      badge.textContent = String(chips.length);
      badge.classList.toggle('hidden', chips.length === 0);
    }
    if (toggleBtn) toggleBtn.classList.toggle('has-active', chips.length > 0);

    // Desktop collapsed-sidebar summary chips (includes semester, search & self-test hide flags!)
    const deskChips = [];
    const showSidebarTab = (app.tab === 'learn' || app.tab === 'practice' || app.tab === 'exam');
    if (showSidebarTab) {
      if (app.semester === 'sem1') deskChips.push({ kind: 'sem', label: isEn ? 'Semester I' : 'I семестр' });
      else if (app.semester === 'sem2') deskChips.push({ kind: 'sem', label: isEn ? 'Semester II' : 'II семестр' });
      if (app.tab === 'learn' && app.learnSearch && app.learnSearch.trim()) {
        const q = app.learnSearch.trim();
        deskChips.push({ kind: 'search', label: isEn ? `Search: “${q.length > 18 ? q.slice(0, 18) + '…' : q}”` : `Поиск: «${q.length > 18 ? q.slice(0, 18) + '…' : q}»` });
      }
      for (const ch of chips) deskChips.push(ch);
      if (app.tab === 'learn') {
        if (app.learnHideLatin) deskChips.push({ kind: 'hide-la', label: isEn ? 'Latin hidden' : 'Латынь скрыта' });
        if (app.learnHideRu) deskChips.push({ kind: 'hide-ru', label: isEn ? 'Translation hidden' : 'Перевод скрыт' });
      }
    }
    if (railBadge) {
      railBadge.textContent = String(deskChips.length);
      railBadge.classList.toggle('hidden', deskChips.length === 0);
    }
    if (expandBtn) expandBtn.classList.toggle('has-active', deskChips.length > 0);
    const deskPeekCount = app.tab === 'learn'
      ? (Object.keys(app.learnRevealedIds).length + Object.keys(app.learnRevealedRuIds).length)
      : 0;
    if (collapsedChipsWrap) {
      delete document.documentElement.dataset.preCollapsedChips;
      if (!showSidebarTab || (!deskChips.length && deskPeekCount === 0)) {
        collapsedChipsWrap.classList.add('hidden');
        collapsedChipsWrap.innerHTML = '';
      } else {
        collapsedChipsWrap.classList.remove('hidden');
        const filterChipsHtml = deskChips.map(ch => `
          <button type="button" data-clear-chip="${ch.kind}" class="lm-chip-active" aria-label="${isEn ? 'Clear' : 'Сбросить'}: ${escapeHtml(ch.label)}">
            <span>${escapeHtml(ch.label)}</span>
            ${ICO.svg('x', 'lm-ico lm-ico-sm')}
          </button>
        `).join('');
        const resetPeeksHtml = deskPeekCount > 0 ? `
          <button type="button" data-reset-peeks="1" class="lm-chip-restore" aria-label="${isEn ? 'Hide all revealed answers' : 'Скрыть все открытые ответы'}">
            ${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}
            <span>${isEn ? `Hide revealed (${deskPeekCount})` : `Скрыть открытые (${deskPeekCount})`}</span>
          </button>
        ` : '';
        collapsedChipsWrap.innerHTML = filterChipsHtml + resetPeeksHtml;
      }
    }

    const showRestoreChip = app.tab === 'learn' && !app.showCardActions;
    const deskRestoreBar = document.getElementById('desk-actions-hidden-bar');
    if (deskRestoreBar) deskRestoreBar.classList.toggle('hidden', !showRestoreChip);

    if (!chips.length && !showRestoreChip) {
      chipsWrap.classList.add('hidden');
      chipsWrap.innerHTML = '';
      return;
    }
    chipsWrap.classList.remove('hidden');
    const filterHtml = chips.map(ch => `
      <button type="button" data-clear-chip="${ch.kind}" class="lm-chip-active" aria-label="${isEn ? 'Clear filter' : 'Сбросить фильтр'}: ${escapeHtml(ch.label)}">
        <span>${escapeHtml(ch.label)}</span>
        ${ICO.svg('x', 'lm-ico lm-ico-sm')}
      </button>
    `).join('');
    const restoreHtml = showRestoreChip ? `
      <button type="button" data-restore-actions="1" class="lm-chip-restore" aria-label="${isEn ? 'Show card mark buttons' : 'Вернуть кнопки отметок на карточки'}">
        ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
        <span>${isEn ? 'Marks hidden · Show' : 'Отметки скрыты · Показать'}</span>
      </button>
    ` : '';
    chipsWrap.innerHTML = filterHtml + restoreHtml;
  }

  function syncControlsFromState(opts) {
    applyTheme(app.theme);
    const setChecked = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };

    setChecked('opt-show-stress', app.showStress);
    setChecked('set-show-stress', app.showStress);
    setVal('opt-prompt-mode', app.promptMode);
    setVal('opt-timer', app.timerSec);
    syncSettingsAudioRateUI(!app.isInitializing && !(opts && opts.animateThumbs === false));
    setChecked('set-auto-speak', app.autoSpeak);
    setChecked('set-show-card-actions', app.showCardActions);
    setChecked('set-show-dicts', app.showAllDicts);
    setChecked('set-show-rules', app.showAllRules);
    setChecked('set-show-analogues', app.showAllAnalogues);
    setChecked('opt-show-card-actions', app.showCardActions);
    setChecked('opt-show-dicts', app.showAllDicts);
    setChecked('opt-show-rules', app.showAllRules);
    setChecked('opt-show-analogues', app.showAllAnalogues);

    const optShowDictsEl = document.getElementById('opt-show-dicts');
    if (optShowDictsEl) optShowDictsEl.disabled = false;

    // Mobile "Ещё" menu items sync
    const syncMobCheck = (id, checked, label, disabled, offIcon) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.disabled = !!disabled;
      el.setAttribute('aria-checked', String(!!checked));
      el.innerHTML = `${ICO.svg(checked ? 'check-circle' : (offIcon || 'book-marked'), 'lm-ico lm-ico-sm')}<span>${label}</span>`;
    };
    const isEn = app.lang === 'en';
    syncMobCheck('mob-toggle-card-actions', app.showCardActions, isEn ? 'Mark buttons on cards' : 'Кнопки отметок на карточках', false, 'eye-off');
    syncMobCheck('mob-expand-dicts', app.showAllDicts, isEn ? (app.showAllDicts ? 'Collapse glossaries' : 'Expand glossaries') : (app.showAllDicts ? 'Свернуть словари' : 'Раскрыть словари'), false);
    syncMobCheck('mob-toggle-rules', app.showAllRules, isEn ? 'Reading rules' : 'Правила чтения', false);
    syncMobCheck('mob-toggle-analogues', app.showAllAnalogues, isEn ? 'Russian analogues' : 'Русские аналоги', false);

    const searchEl = document.getElementById('learn-search');
    if (searchEl) {
      if (searchEl.value !== app.learnSearch) searchEl.value = app.learnSearch;
      searchEl.classList.toggle('has-value', !!app.learnSearch);
    }
    const clrEl = document.getElementById('learn-search-clear');
    if (clrEl) clrEl.classList.toggle('hidden', !app.learnSearch);

    document.querySelectorAll('#semester-pills [data-sem]').forEach(b => {
      const active = b.dataset.sem === app.semester;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('#range-pills [data-range]').forEach(b => {
      const active = b.dataset.range === app.range;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    const bOrd = document.getElementById('btn-order-ordered');
    const bShf = document.getElementById('btn-order-shuffled');
    if (bOrd) { bOrd.classList.toggle('is-active', app.orderMode === 'ordered'); bOrd.setAttribute('aria-pressed', String(app.orderMode === 'ordered')); }
    if (bShf) { bShf.classList.toggle('is-active', app.orderMode === 'shuffled'); bShf.setAttribute('aria-pressed', String(app.orderMode === 'shuffled')); }

    const sizeWrap = document.getElementById('session-size-wrap');
    if (sizeWrap) sizeWrap.classList.toggle('hidden', app.tab === 'learn');
    setVal('select-session-size', app.sessionSize);

    // Search box only shown in Learn tab; compact order+count strip shown in Practice/Exam on <1024px!
    const searchWrap = document.getElementById('search-box-wrap');
    if (searchWrap) searchWrap.classList.toggle('hidden', app.tab !== 'learn');
    const mobStudyStrip = document.getElementById('mobile-study-strip');
    if (mobStudyStrip) mobStudyStrip.classList.toggle('hidden', app.tab === 'learn');
    const mobOrderBtn = document.getElementById('btn-mobile-order-quick');
    const mobOrderIco = document.getElementById('ico-mob-order-slot');
    const mobOrderLbl = document.getElementById('mob-order-label');
    if (mobOrderBtn) {
      const isShuf = app.orderMode === 'shuffled';
      mobOrderBtn.classList.toggle('has-active', isShuf);
      mobOrderBtn.setAttribute('aria-pressed', String(isShuf));
      if (mobOrderIco) mobOrderIco.innerHTML = ICO.svg(isShuf ? 'shuffle' : 'list-ordered', 'lm-ico lm-ico-sm');
      if (mobOrderLbl) mobOrderLbl.textContent = isShuf ? (isEn ? 'Shuffled' : 'Вразнобой') : (isEn ? 'In order' : 'По порядку');
    }
    const mobMoreWrap = document.getElementById('mobile-more-wrap');
    if (mobMoreWrap) mobMoreWrap.classList.toggle('hidden', app.tab !== 'learn');
    const deskHide = document.getElementById('desktop-hide-controls');
    if (deskHide) deskHide.classList.toggle('hidden', app.tab !== 'learn');
    const deskView = document.getElementById('desktop-view-details');
    if (deskView) deskView.classList.toggle('hidden', app.tab !== 'learn');

    const syncPair = (idA, idB, isA) => {
      const a = document.getElementById(idA);
      const b = document.getElementById(idB);
      if (a) { a.classList.toggle('is-active', isA); a.setAttribute('aria-pressed', String(isA)); }
      if (b) { b.classList.toggle('is-active', !isA); b.setAttribute('aria-pressed', String(!isA)); }
    };
    syncPair('card-dir-rula', 'card-dir-laru', app.cardDir === 'rula');
    syncPair('exam-dir-rula', 'exam-dir-laru', app.examDir === 'rula');

    const fcDot = document.getElementById('fc-opts-dot');
    if (fcDot) fcDot.classList.toggle('hidden', app.cardDir === 'rula');
    const examDot = document.getElementById('exam-opts-dot');
    if (examDot) {
      const hasCustomExam = app.examDir !== 'rula' || !app.showStress || app.promptMode !== 'both' || app.timerSec > 0;
      examDot.classList.toggle('hidden', !hasCustomExam);
    }

    document.querySelectorAll('#gaud-mode-pills [data-gaud-mode]').forEach(b => {
      const active = b.dataset.gaudMode === app.gaudMode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('#gaud-stanza-pills [data-gaud-stanza]').forEach(b => {
      const sn = Number(b.dataset.gaudStanza);
      const active = sn === app.gaudActiveStanza;
      b.classList.toggle('is-active', active);
      b.classList.toggle('is-mastered', sn > 0 && app.gaudStanzaStatus[sn] === 'mastered');
      b.setAttribute('aria-pressed', String(active));
    });
    setChecked('gaud-show-stress', app.gaudShowStress);
    setChecked('gaud-show-docx-accents', app.gaudShowDocxAccents);

    const loopBtn = document.getElementById('gaud-loop-toggle');
    const loopLbl = document.getElementById('gaud-loop-label');
    if (loopBtn) {
      loopBtn.classList.toggle('is-on', app.gaudLoopLine);
      loopBtn.setAttribute('aria-checked', String(app.gaudLoopLine));
      if (loopLbl) loopLbl.textContent = app.lang === 'en' ? 'Loop segment' : 'Повтор фрагмента';
    }
    const autoBtn = document.getElementById('gaud-autoscroll-toggle');
    const autoLbl = document.getElementById('gaud-autoscroll-label');
    if (autoBtn) {
      autoBtn.classList.toggle('is-on', app.gaudAutoScroll);
      autoBtn.setAttribute('aria-checked', String(app.gaudAutoScroll));
      if (autoLbl) autoLbl.textContent = app.lang === 'en' ? 'Auto-scroll while singing' : 'Автопрокрутка при пении';
    }

    updateGaudeamusTrackButtons();
    syncSidebarCollapsedState();
    syncVisibilityControls();
    renderActiveFilterChips();
    syncAllSegmentedThumbs(!app.isInitializing && !(opts && opts.animateThumbs === false), opts && opts.skipEl);

    const warnEl = document.getElementById('storage-warning');
    if (warnEl) warnEl.classList.toggle('hidden', app.storagePersistent);
  }

  // --- Filtering & Deterministic Ordering ---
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

  function clearAllStageUndo() {
    app.lastPracticeUndo = null;
    app.lastExamUndo = null;
  }

  function rebuildDeck(options) {
    const opts = options || {};
    const preservePosition = opts.preservePosition !== false;
    clearAllStageUndo();
    app.drillingErrors = false;
    app.examSessionDone = false;
    app.practiceSessionDone = false;
    app.builderSessionDone = false;
    if (!preservePosition) {
      app.examSessionGood = 0;
      app.examSessionTotal = 0;
      app.practiceSessionTotal = 0;
      app.builderSessionGood = 0;
      app.builderSessionTotal = 0;
    }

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
    updateDeckCountLabel(ordered.length);
    renderCurrentTab();
  }

  function updateDeckCountLabel(count) {
    const n = typeof count === 'number' ? count : getOrderedAphorisms().length;
    const text = app.lang === 'en' ? `${n} items` : `${n} фраз`;
    const deckCountEl = document.getElementById('deck-count');
    if (deckCountEl) deckCountEl.textContent = text;
    const mobCountEl = document.getElementById('mob-deck-count');
    if (mobCountEl) mobCountEl.textContent = text;
  }

  function setOrderMode(mode) {
    app.orderMode = mode === 'shuffled' ? 'shuffled' : 'ordered';
    if (app.orderMode === 'shuffled') ensureShuffledOrder();
    syncControlsFromState();
    rebuildDeck({ preservePosition: true });
    saveState();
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
    showToast(app.lang === 'en' ? 'New random order created' : 'Сформирован новый случайный порядок');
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
  }

  function resetAllFilters(keepSearch) {
    app.semester = 'all';
    app.range = 'all';
    if (!keepSearch) app.learnSearch = '';
    syncControlsFromState();
    updateStats();
    rebuildDeck({ preservePosition: false });
    saveState();
  }

  // --- Progress Stats & Block Bars ---
  function updateStats() {
    const p = LatinState.computeProgressStats(APHORISMS, app.status, app.reviewLog);
    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setText('stat-mastered', p.requiredMastered);
    setText('stat-sem1', p.sem1.mastered);
    setText('stat-sem2', p.sem2.mastered);

    const reqTotal = Math.max(1, p.requiredTotal);
    const ratio = p.requiredMastered / reqTotal;
    document.getElementById('bar-mastered').style.width = (ratio * 100).toFixed(1) + '%';
    document.getElementById('bar-review').style.width = ((p.requiredReview / reqTotal) * 100).toFixed(1) + '%';
    const ringArc = document.getElementById('ring-mastered-arc');
    if (ringArc) {
      const circ = 50.27;
      ringArc.setAttribute('stroke-dashoffset', (circ * (1 - Math.min(1, Math.max(0, ratio)))).toFixed(2));
    }

    const duePill = document.querySelector('#range-pills [data-range="due"]');
    if (duePill) {
      const dueLbl = app.lang === 'en' ? 'Due for review' : 'Пора повторить';
      duePill.textContent = p.dueCount > 0 ? `${dueLbl} (${p.dueCount})` : dueLbl;
    }

    // Show calm onboarding if not dismissed and card actions are visible (respects explicit Replay Tips even after marks!)
    const onboardEl = document.getElementById('onboarding-strip');
    if (onboardEl) {
      const showOnboard = !app.onboardingDismissed && app.showCardActions;
      onboardEl.classList.toggle('hidden', !showOnboard);
      document.documentElement.dataset.hideOnboard = showOnboard ? '0' : '1';
      syncHideBarTip();
    }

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
    if (container) {
      container.innerHTML = blocks.map(bl => {
        const size = bl.b - bl.a + 1;
        let m = 0;
        for (let i = bl.a; i <= bl.b; i++) if (app.status[i] === 'mastered') m++;
        const pct = Math.round((m / size) * 100);
        const active = app.range === bl.key;
        return `
          <button type="button" data-block-click="${bl.key}" class="lm-block-btn ${active ? 'is-active' : ''}" aria-pressed="${active}">
            <div class="lm-block-top">
              <span>${bl.label}</span>
              <span class="lm-block-cnt">${m}/${size}</span>
            </div>
            <div class="lm-block-bar"><div class="lm-block-fill" style="width:${pct}%"></div></div>
          </button>`;
      }).join('');
    }

    const gaudMastered = GAUDEAMUS.filter(st => app.gaudStanzaStatus[st.stanza] === 'mastered').length;
    setText('gaud-progress-badge', `${gaudMastered}/7`);
    if (app.tab === 'learn') {
      updateDeckCountLabel(app.learnItems ? app.learnItems.length : getOrderedAphorisms().length);
    } else {
      updateDeckCountLabel(getOrderedAphorisms().length);
    }
  }

  function setItemStatus(id, nextStatus) {
    if (nextStatus === 'mastered' || nextStatus === 'review') {
      app.status[id] = nextStatus;
      app.reviewLog = LatinState.recordStudyReview(app.reviewLog, id, nextStatus);
      if (app.tab === 'learn' && !app.onboardingDismissed) app.onboardingDismissed = true;
    } else {
      delete app.status[id];
      app.reviewLog = LatinState.recordStudyReview(app.reviewLog, id, null);
    }
    updateStats();
    saveState();
  }

  function setStatusTag(el, id) {
    const st = app.status[id];
    const isEn = app.lang === 'en';
    if (st === 'mastered') {
      el.textContent = isEn ? 'Mastered' : 'Выучил';
      el.className = 'lm-status-tag is-mastered';
    } else if (st === 'review') {
      el.textContent = isEn ? 'Review' : 'На повтор';
      el.className = 'lm-status-tag is-review';
    } else {
      el.className = 'hidden lm-status-tag';
    }
  }

  // ==========================================================================
  // TAB 1: УЧИТЬ (LEARN) — Compact Balanced Card (~265px), Inline Audio, 1-Row Chips
  // ==========================================================================
  function isCardDrawerOpen(id, kind) {
    const ov = app.openCardDrawers[id];
    if (kind === 'dict') {
      if (ov && typeof ov.dict === 'boolean') return ov.dict;
      return !!app.showAllDicts;
    }
    if (kind === 'rules') {
      if (ov && typeof ov.rules === 'boolean') return ov.rules;
      return !!app.showAllRules;
    }
    if (kind === 'analogue') {
      if (ov && typeof ov.analogue === 'boolean') return ov.analogue;
      return !!app.showAllAnalogues;
    }
    return false;
  }

  function buildLearnCardAudioHtml(it, popOpen, st, starred) {
    const en = app.lang === 'en';
    const isSpeaking = app.speakingAphorismId === it.id;
    const markItemsHtml = (!app.showCardActions) ? `
      <div class="lm-pop-sep" role="separator"></div>
      <button type="button" role="menuitemcheckbox" aria-checked="${st === 'mastered'}" data-pop-master="${it.id}" class="lm-pop-item ${st === 'mastered' ? 'is-mastered' : ''}">
        ${ICO.svg(st === 'mastered' ? 'mark-learned-on' : 'mark-learned', 'lm-ico lm-ico-sm')}<span>${st === 'mastered' ? (en ? 'Unmark Mastered' : 'Снять «Выучил»') : (en ? 'Mark Mastered' : 'Отметить: Выучил')}</span>
      </button>
      <button type="button" role="menuitemcheckbox" aria-checked="${st === 'review'}" data-pop-review="${it.id}" class="lm-pop-item ${st === 'review' ? 'is-review' : ''}">
        ${ICO.svg('mark-review', 'lm-ico lm-ico-sm')}<span>${st === 'review' ? (en ? 'Remove from review' : 'Снять с повтора') : (en ? 'Mark for review' : 'На повтор')}</span>
      </button>
      <button type="button" role="menuitemcheckbox" aria-checked="${starred}" data-pop-star="${it.id}" class="lm-pop-item ${starred ? 'is-starred' : ''}">
        ${ICO.svg(starred ? 'mark-flag-on' : 'mark-flag', 'lm-ico lm-ico-sm')}<span>${starred ? (en ? 'Remove from difficult' : 'Убрать из трудных') : (en ? 'Mark difficult' : 'Трудное')}</span>
      </button>
    ` : '';

    return `
      <div class="lm-card-audio-actions">
        <button type="button" data-speak-la="${it.id}" class="lm-card-speak-btn${isSpeaking ? ' is-speaking' : ''}" aria-label="${en ? `Listen to Latin pronunciation #${it.id}` : `Прослушать латинское произношение #${it.id}`}" title="${en ? 'Listen in Latin' : 'Прослушать латынь'}">
          ${ICO.svg('volume-2', 'lm-ico')}
        </button>
        <button type="button" data-toggle-pop="${it.id}" class="lm-card-more-btn" aria-haspopup="menu" aria-expanded="${popOpen}" aria-label="${en ? `More actions for #${it.id}` : `Дополнительные действия для афоризма #${it.id}`}" title="${en ? 'Slow, translation, copy' : (app.showCardActions ? 'Медленно, перевод, копировать' : 'Медленно, перевод, копировать, отметки')}">
          ${ICO.svg('more-vertical', 'lm-ico')}
        </button>
        ${popOpen ? `
          <div class="lm-popover" role="menu">
            <button type="button" role="menuitem" data-speak-slow="${it.id}" class="lm-pop-item">
              ${ICO.svg('gauge', 'lm-ico lm-ico-sm')}<span>${en ? 'Slow (0.8×)' : 'Медленно (0.8×)'}</span>
            </button>
            <button type="button" role="menuitem" data-speak-ru="${it.id}" class="lm-pop-item">
              ${ICO.svg('languages', 'lm-ico lm-ico-sm')}<span>${en ? 'Read translation (RU)' : 'Озвучить перевод (RU)'}</span>
            </button>
            <button type="button" role="menuitem" data-copy-item="${it.id}" class="lm-pop-item">
              ${ICO.svg('copy', 'lm-ico lm-ico-sm')}<span>${en ? 'Copy phrase' : 'Скопировать фразу'}</span>
            </button>
            ${markItemsHtml}
          </div>` : ''}
      </div>`;
  }

  // Unified Restrained Motion Engine (v21: reversible collapsible, anti-spoiler mask slot, smooth <details>, popover exit)
  const collapsibleAnims = new WeakMap();
  const maskSlotAnims = new WeakMap();
  const popoverCloseTimers = new WeakMap();
  const detailsAnims = new WeakMap();

  function animateCollapsible(wrapEl, updateContentFn, shouldBeOpen, opts) {
    if (!wrapEl) {
      if (typeof updateContentFn === 'function') updateContentFn();
      return;
    }
    const o = opts || {};
    const prev = collapsibleAnims.get(wrapEl);
    let startH = 0;
    let startOp = 0;
    if (prev) {
      startH = wrapEl.getBoundingClientRect().height;
      startOp = parseFloat(getComputedStyle(wrapEl).opacity);
      if (Number.isNaN(startOp)) startOp = 0;
      prev.cancelled = true;
      try { prev.anim.cancel(); } catch (e) {}
      collapsibleAnims.delete(wrapEl);
    } else if (wrapEl.classList.contains('is-open')) {
      startH = wrapEl.getBoundingClientRect().height;
      startOp = 1;
    }

    const reduced = isReducedMotion();
    if (o.instant || reduced || typeof wrapEl.animate !== 'function') {
      if (typeof updateContentFn === 'function') updateContentFn();
      if (!shouldBeOpen && typeof o.clearOnClose === 'function') o.clearOnClose();
      wrapEl.style.height = '';
      wrapEl.style.opacity = '';
      wrapEl.classList.remove('is-animating');
      wrapEl.classList.toggle('is-open', !!shouldBeOpen);
      wrapEl.setAttribute('aria-hidden', String(!shouldBeOpen));
      try { wrapEl.inert = !shouldBeOpen; } catch (e) {}
      return;
    }

    if (shouldBeOpen) {
      if (typeof updateContentFn === 'function') updateContentFn();
      wrapEl.classList.add('is-open', 'is-animating');
      wrapEl.style.height = 'auto';
      wrapEl.style.opacity = '1';
      const targetH = Math.ceil(wrapEl.scrollHeight);
      wrapEl.setAttribute('aria-hidden', 'false');
      try { wrapEl.inert = false; } catch (e) {}

      if (Math.abs(targetH - startH) < 1 && startOp >= 0.99) {
        wrapEl.style.height = '';
        wrapEl.style.opacity = '';
        wrapEl.classList.remove('is-animating');
        return;
      }
      const fromOp = startH <= 1 ? 0 : Math.max(0.85, startOp);
      const dur = Math.min(235, Math.max(195, 190 + Math.round(Math.abs(targetH - startH) * 0.14)));
      const anim = wrapEl.animate(
        [
          { height: `${startH.toFixed(1)}px`, opacity: fromOp },
          { height: `${targetH}px`, opacity: 1 }
        ],
        { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
      const rec = { anim, cancelled: false };
      collapsibleAnims.set(wrapEl, rec);
      const done = () => {
        if (rec.cancelled) return;
        rec.cancelled = true;
        if (collapsibleAnims.get(wrapEl) === rec) collapsibleAnims.delete(wrapEl);
        try { anim.cancel(); } catch (e) {}
        wrapEl.style.height = '';
        wrapEl.style.opacity = '';
        wrapEl.classList.remove('is-animating');
      };
      anim.onfinish = done;
      anim.oncancel = done;
    } else {
      wrapEl.setAttribute('aria-hidden', 'true');
      try { wrapEl.inert = true; } catch (e) {}
      if (startH <= 1) {
        if (typeof o.clearOnClose === 'function') o.clearOnClose();
        wrapEl.classList.remove('is-open', 'is-animating');
        wrapEl.style.height = '';
        wrapEl.style.opacity = '';
        return;
      }
      wrapEl.classList.add('is-open', 'is-animating');
      const dur = Math.min(235, Math.max(195, 190 + Math.round(startH * 0.14)));
      const anim = wrapEl.animate(
        [
          { height: `${startH.toFixed(1)}px`, opacity: Math.max(0.1, startOp), offset: 0 },
          { opacity: Math.max(0.08, startOp * 0.72), offset: 0.45 },
          { height: '0px', opacity: 0, offset: 1 }
        ],
        { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
      const rec = { anim, cancelled: false };
      collapsibleAnims.set(wrapEl, rec);
      const done = () => {
        if (rec.cancelled) return;
        rec.cancelled = true;
        if (collapsibleAnims.get(wrapEl) === rec) collapsibleAnims.delete(wrapEl);
        try { anim.cancel(); } catch (e) {}
        wrapEl.classList.remove('is-open', 'is-animating');
        wrapEl.style.height = '';
        wrapEl.style.opacity = '';
        if (typeof o.clearOnClose === 'function') o.clearOnClose();
      };
      anim.onfinish = done;
      anim.oncancel = done;
    }
  }

  function animateMaskSlot(slotEl, swapDomFn, mode, opts) {
    if (!slotEl) {
      if (typeof swapDomFn === 'function') swapDomFn();
      return;
    }
    const o = opts || {};
    const prev = maskSlotAnims.get(slotEl);
    let startH = Math.round(slotEl.getBoundingClientRect().height);
    if (prev) {
      prev.cancelled = true;
      try { prev.anim.cancel(); } catch (e) {}
      maskSlotAnims.delete(slotEl);
    }
    // Frame 0 synchronous DOM swap: on hide, answer text is immediately unreadable visually and to AT!
    if (typeof swapDomFn === 'function') swapDomFn();

    if (o.instant || isReducedMotion()) {
      slotEl.style.height = '';
      slotEl.classList.remove('is-mask-anim');
      return;
    }

    slotEl.style.height = 'auto';
    const targetH = Math.round(slotEl.scrollHeight);
    const child = slotEl.firstElementChild;
    if (child) {
      replayAnimClass(child, mode === 'hide' ? 'lm-mask-veil-in' : 'lm-mask-reveal-in', 240);
    }

    if (Math.abs(targetH - startH) >= 2 && typeof slotEl.animate === 'function') {
      slotEl.classList.add('is-mask-anim');
      const dur = mode === 'hide' ? 185 : 200;
      const anim = slotEl.animate(
        [{ height: `${startH}px` }, { height: `${targetH}px` }],
        { duration: dur, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
      const rec = { anim, cancelled: false };
      maskSlotAnims.set(slotEl, rec);
      const done = () => {
        if (rec.cancelled) return;
        rec.cancelled = true;
        if (maskSlotAnims.get(slotEl) === rec) maskSlotAnims.delete(slotEl);
        try { anim.cancel(); } catch (e) {}
        slotEl.style.height = '';
        slotEl.classList.remove('is-mask-anim');
      };
      anim.onfinish = done;
      anim.oncancel = done;
    } else {
      slotEl.style.height = '';
      slotEl.classList.remove('is-mask-anim');
    }
  }

  function closePopoverAnimated(popEl) {
    if (!popEl || popEl.classList.contains('hidden')) return;
    const prevT = popoverCloseTimers.get(popEl);
    if (prevT) { clearTimeout(prevT); popoverCloseTimers.delete(popEl); }
    if (isReducedMotion()) {
      popEl.classList.remove('is-closing');
      popEl.classList.add('hidden');
      return;
    }
    popEl.classList.add('is-closing');
    const t = setTimeout(() => {
      popoverCloseTimers.delete(popEl);
      popEl.classList.remove('is-closing');
      popEl.classList.add('hidden');
    }, 125);
    popoverCloseTimers.set(popEl, t);
  }

  function openPopoverClean(popEl) {
    if (!popEl) return;
    const prevT = popoverCloseTimers.get(popEl);
    if (prevT) { clearTimeout(prevT); popoverCloseTimers.delete(popEl); }
    popEl.classList.remove('is-closing', 'hidden');
  }

  function bindSmoothDetails(rootEl) {
    if (!rootEl || rootEl.dataset && rootEl.dataset.smoothDetailsBound === '1') return;
    if (rootEl.dataset) rootEl.dataset.smoothDetailsBound = '1';
    rootEl.addEventListener('click', e => {
      const summary = e.target && e.target.closest ? e.target.closest('details.lm-details > summary') : null;
      if (!summary || isReducedMotion()) return;
      if (e.target.closest('a, button, input')) return;
      const details = summary.parentElement;
      if (!details || details.tagName !== 'DETAILS' || typeof details.animate !== 'function') return;
      e.preventDefault();

      const prev = detailsAnims.get(details);
      const startH = details.getBoundingClientRect().height;
      const shouldOpen = prev ? !prev.targetOpen : !details.open;
      if (prev) {
        prev.cancelled = true;
        try { prev.anim.cancel(); } catch (err) {}
        detailsAnims.delete(details);
        details.classList.remove('is-closing');
      }

      if (!shouldOpen) {
        const cs = getComputedStyle(details);
        const endH = summary.getBoundingClientRect().height +
          parseFloat(cs.paddingTop || '0') +
          parseFloat(cs.paddingBottom || '0') +
          parseFloat(cs.borderTopWidth || '0') +
          parseFloat(cs.borderBottomWidth || '0');
        details.classList.add('is-closing');
        details.style.overflow = 'hidden';
        const anim = details.animate(
          [{ height: `${startH.toFixed(1)}px` }, { height: `${Math.ceil(endH)}px` }],
          { duration: 210, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        const rec = { anim, cancelled: false, targetOpen: false };
        detailsAnims.set(details, rec);
        const finishClose = () => {
          if (rec.cancelled) return;
          rec.cancelled = true;
          if (detailsAnims.get(details) === rec) detailsAnims.delete(details);
          details.classList.remove('is-closing');
          details.open = false;
          details.style.height = '';
          details.style.overflow = '';
        };
        anim.onfinish = finishClose;
        anim.oncancel = finishClose;
      } else {
        details.classList.remove('is-closing');
        details.open = true;
        details.style.height = '';
        const endH = details.getBoundingClientRect().height;
        details.style.overflow = 'hidden';
        const anim = details.animate(
          [{ height: `${startH.toFixed(1)}px` }, { height: `${endH.toFixed(1)}px` }],
          { duration: 210, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        const rec = { anim, cancelled: false, targetOpen: true };
        detailsAnims.set(details, rec);
        const finishOpen = () => {
          if (rec.cancelled) return;
          rec.cancelled = true;
          if (detailsAnims.get(details) === rec) detailsAnims.delete(details);
          details.style.height = '';
          details.style.overflow = '';
        };
        anim.onfinish = finishOpen;
        anim.oncancel = finishOpen;
      }
    });
  }

  function buildLearnCardRuHtml(it, hideRu, ruMasked, en) {
    const lblShowRu = en ? 'Show translation' : 'Показать перевод';
    const lblHideRu = en ? 'Hide translation' : 'Скрыть перевод';
    if (ruMasked) {
      return `
        <button type="button" data-peek-ru="${it.id}" aria-expanded="false" class="lm-hidden-trigger">
          <span style="display:inline-flex;align-items:center;gap:8px;">${ICO.svg('eye-off', 'lm-ico')}<span>${lblShowRu}</span></span>
          ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
        </button>`;
    }
    return `
      <div class="lm-ru-block">
        <div class="lm-ru-title">${escapeHtml(it.ru)}</div>
        ${hideRu ? `<button type="button" data-peek-ru="${it.id}" aria-expanded="true" class="lm-rehide-btn">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>${lblHideRu}</span></button>` : ''}
      </div>`;
  }

  function buildLearnCardLaHtml(it, hideLatin, latinMasked, popOpen, st, starred, en) {
    const lblShowLa = en ? 'Show Latin' : 'Показать латынь';
    const lblHideLa = en ? 'Hide Latin' : 'Скрыть латынь';
    if (latinMasked) {
      return `
        <button type="button" data-peek-latin="${it.id}" aria-expanded="false" class="lm-hidden-trigger lm-hidden-la-trigger">
          <span style="display:inline-flex;align-items:center;gap:8px;">${ICO.svg('eye-off', 'lm-ico')}<span>${lblShowLa}</span></span>
          ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
        </button>`;
    }
    return `
      <div class="lm-latin-box ${hideLatin ? 'has-rehide' : ''}">
        <div class="lm-latin-row">
          <div class="lm-latin-main">
            <div class="lm-latin-text">${formatLatinText(getLatinDisplay(it))}</div>
            <div class="tr-line">[${formatTranscription(it.tr)}]</div>
          </div>
          ${buildLearnCardAudioHtml(it, popOpen, st, starred)}
        </div>
        ${hideLatin ? `<button type="button" data-peek-latin="${it.id}" aria-expanded="true" class="lm-rehide-btn lm-rehide-bar">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>${lblHideLa}</span></button>` : ''}
      </div>`;
  }

  function buildLearnCardFooterRowHtml(it, dictOpen, rulesOpen, analogueOpen, noteOpen, latinMasked, ruMasked, popOpen, st, starred, en) {
    const lblDict = en ? 'Glossary' : 'Разбор';
    const lblRules = en ? 'Rules' : 'Правила';
    const lblAnalogue = en ? 'Analogue' : 'Аналог';
    const lblNote = en ? 'Note' : 'Примечание';
    const chev = ICO.svg('chevron-down', 'lm-chip-chev-svg');
    const hasChips = it.dict.length > 0 || (it.rules.length > 0 && !latinMasked) || (!!it.analogue && !ruMasked) || !!it.note;
    if (!hasChips && !latinMasked) return '';
    return `
      <div class="lm-card-chips${latinMasked ? ' has-masked-audio' : ''}" data-card-chips="${it.id}">
        ${it.dict.length ? `
          <button type="button" data-toggle-drawer="dict:${it.id}" aria-expanded="${dictOpen}" aria-controls="card-acc-${it.id}" class="lm-chip-toggle ${dictOpen ? 'is-open' : ''}">
            <span class="lm-chip-pill">
              ${ICO.svg('book-open', 'lm-ico lm-chip-ico')}
              <span>${lblDict}</span>
              ${chev}
            </span>
          </button>` : ''}
        ${(it.rules.length && !latinMasked) ? `
          <button type="button" data-toggle-drawer="rules:${it.id}" aria-expanded="${rulesOpen}" aria-controls="card-acc-${it.id}" class="lm-chip-toggle ${rulesOpen ? 'is-open' : ''}">
            <span class="lm-chip-pill">
              ${ICO.svg('list-ordered', 'lm-ico lm-chip-ico')}
              <span>${lblRules}</span>
              <span class="lm-chip-count">${it.rules.length}</span>
              ${chev}
            </span>
          </button>` : ''}
        ${(it.analogue && !ruMasked) ? `
          <button type="button" data-toggle-drawer="analogue:${it.id}" aria-expanded="${analogueOpen}" aria-controls="card-acc-${it.id}" class="lm-chip-toggle ${analogueOpen ? 'is-open' : ''}">
            <span class="lm-chip-pill">
              ${ICO.svg('languages', 'lm-ico lm-chip-ico')}
              <span>${lblAnalogue}</span>
              ${chev}
            </span>
          </button>` : ''}
        ${it.note ? `
          <button type="button" data-toggle-note="${it.id}" aria-expanded="${noteOpen}" aria-controls="card-note-acc-${it.id}" class="lm-chip-toggle lm-chip-note ${noteOpen ? 'is-open' : ''}" aria-label="${en ? `Study note for #${it.id}` : `Учебное примечание к #${it.id}`}">
            <span class="lm-chip-pill">
              ${ICO.svg('info', 'lm-ico lm-chip-ico')}
              <span>${lblNote}</span>
              ${chev}
            </span>
          </button>` : ''}
        ${latinMasked ? `<div class="lm-card-chips-audio">${buildLearnCardAudioHtml(it, popOpen, st, starred)}</div>` : ''}
      </div>`;
  }

  function buildLearnCardDrawersInnerHtml(it, dictOpen, rulesOpen, analogueOpen, en, enterKind) {
    const openSectionsCount = (dictOpen ? 1 : 0) + (rulesOpen ? 1 : 0) + (analogueOpen ? 1 : 0);
    if (!openSectionsCount) return '';
    return `
      <div class="lm-card-drawers">
        ${dictOpen ? `
          <div class="lm-drawer-sec${enterKind === 'dict' ? ' is-entering' : ''}" data-drawer-sec="dict">
            ${openSectionsCount > 1 ? `<div class="lm-drawer-sec-title">${en ? 'Glossary' : 'Словарный разбор'}</div>` : ''}
            <ul class="lm-dict-list font-latin">
              ${it.dict.map(line => `<li>• ${escapeHtml(line)}</li>`).join('')}
            </ul>
          </div>` : ''}
        ${rulesOpen ? `
          <div class="lm-drawer-sec${enterKind === 'rules' ? ' is-entering' : ''}" data-drawer-sec="rules">
            ${openSectionsCount > 1 ? `<div class="lm-drawer-sec-title">${en ? 'Reading rules' : 'Правила чтения'}</div>` : ''}
            <div class="lm-rule-chips">
              ${it.rules.map(r => `<span class="lm-rule-chip">${escapeHtml(r)}</span>`).join('')}
            </div>
          </div>` : ''}
        ${analogueOpen ? `
          <div class="lm-drawer-sec${enterKind === 'analogue' ? ' is-entering' : ''}" data-drawer-sec="analogue">
            ${openSectionsCount > 1 ? `<div class="lm-drawer-sec-title">${en ? 'Russian analogue' : 'Русский аналог'}</div>` : ''}
            <div style="font-style:italic;font-size:13.5px;color:var(--muted);">${escapeHtml(it.analogue)}</div>
          </div>` : ''}
      </div>`;
  }

  function buildLearnCardHtml(it) {
    const hideLatin = !!app.learnHideLatin;
    const hideRu = !!app.learnHideRu;
    const showActions = !!app.showCardActions;

    const st = app.status[it.id];
    const starred = !!app.starred[it.id];
    const latinMasked = hideLatin && !app.learnRevealedIds[it.id];
    const ruMasked = hideRu && !app.learnRevealedRuIds[it.id];
    const noteOpen = !!app.openNoteIds[it.id];
    const popOpen = app.openPopoverId === it.id;

    const dictOpen = it.dict.length > 0 && isCardDrawerOpen(it.id, 'dict');
    const rulesOpen = it.rules.length > 0 && !latinMasked && isCardDrawerOpen(it.id, 'rules');
    const analogueOpen = !!it.analogue && !ruMasked && isCardDrawerOpen(it.id, 'analogue');

    const cardStateCls = [
      st === 'mastered' ? 'is-mastered' : (st === 'review' ? 'is-review' : ''),
      app.speakingAphorismId === it.id ? 'is-speaking' : ''
    ].filter(Boolean).join(' ');
    const en = app.lang === 'en';
    const lblSem = en ? `Sem ${it.semester}` : `${it.semester} сем.`;
    const lblMastered = en ? 'Mastered' : 'Выучил';
    const lblReview = en ? 'Review' : 'Повтор';
    const lblHard = en ? 'Hard' : 'Трудное';

    const statusPill = !showActions
      ? (st === 'mastered'
          ? `<span class="lm-status-tag is-mastered">${lblMastered}</span>`
          : (st === 'review' ? `<span class="lm-status-tag is-review">${lblReview}</span>` : ''))
      : '';
    const starPill = (!showActions && starred)
      ? `<span class="lm-status-tag is-starred">${lblHard}</span>`
      : '';

    const openSectionsCount = (dictOpen ? 1 : 0) + (rulesOpen ? 1 : 0) + (analogueOpen ? 1 : 0);
    const drawersInner = buildLearnCardDrawersInnerHtml(it, dictOpen, rulesOpen, analogueOpen, en, null);

    return `
      <article data-item-id="${it.id}" class="lm-card ${cardStateCls}">
        <div class="lm-card-head">
          <div class="lm-card-meta ${!showActions ? 'can-wrap' : ''}">
            <span class="lm-id-tag">#${it.id}</span>
            <span class="lm-sem-tag">${lblSem}</span>
            ${statusPill}
            ${starPill}
          </div>
          ${showActions ? `
            <div class="lm-card-head-actions" role="group" aria-label="${en ? `Progress marks for aphorism #${it.id}` : `Отметки для афоризма #${it.id}`}">
              <button type="button" data-toggle-master="${it.id}" class="lm-head-act ${st === 'mastered' ? 'is-mastered' : ''}" aria-pressed="${st === 'mastered'}" aria-label="${en ? `Mark #${it.id} as mastered` : `Отметить #${it.id} как выученный`}" title="${lblMastered}">
                <span class="lm-head-act-pill">
                  ${ICO.svg(st === 'mastered' ? 'mark-learned-on' : 'mark-learned', 'lm-ico')}
                  <span class="lm-head-act-lbl">${lblMastered}</span>
                </span>
              </button>
              <button type="button" data-toggle-review="${it.id}" class="lm-head-act ${st === 'review' ? 'is-review' : ''}" aria-pressed="${st === 'review'}" aria-label="${en ? `Mark #${it.id} for review` : `Отложить #${it.id} на повторение`}" title="${lblReview}">
                <span class="lm-head-act-pill">
                  ${ICO.svg('mark-review', 'lm-ico')}
                  <span class="lm-head-act-lbl">${lblReview}</span>
                </span>
              </button>
              <button type="button" data-toggle-star="${it.id}" class="lm-head-act ${starred ? 'is-starred' : ''}" aria-pressed="${starred}" aria-label="${en ? `Mark #${it.id} as difficult` : `Отметить #${it.id} как трудный`}" title="${lblHard}">
                <span class="lm-head-act-pill">
                  ${ICO.svg(starred ? 'mark-flag-on' : 'mark-flag', 'lm-ico')}
                  <span class="lm-head-act-lbl">${lblHard}</span>
                </span>
              </button>
            </div>
          ` : ''}
        </div>

        <div class="lm-mask-slot lm-mask-slot-ru" data-ru-slot="${it.id}">
          ${buildLearnCardRuHtml(it, hideRu, ruMasked, en)}
        </div>

        <div class="lm-mask-slot lm-mask-slot-la" data-la-slot="${it.id}">
          ${buildLearnCardLaHtml(it, hideLatin, latinMasked, popOpen, st, starred, en)}
        </div>

        <div data-card-footer-slot="${it.id}">
          ${buildLearnCardFooterRowHtml(it, dictOpen, rulesOpen, analogueOpen, noteOpen, latinMasked, ruMasked, popOpen, st, starred, en)}
        </div>

        ${it.note ? `
          <div id="card-note-acc-${it.id}" class="lm-accordion-wrap lm-note-acc${noteOpen ? ' is-open' : ''}" data-card-note-acc="${it.id}" aria-hidden="${!noteOpen}"${noteOpen ? '' : ' inert'}>
            <div class="lm-accordion-inner" data-card-note-inner="${it.id}">
              ${noteOpen ? `<div class="lm-inline-note">${escapeHtml(it.note)}</div>` : ''}
            </div>
          </div>` : ''}

        <div id="card-acc-${it.id}" class="lm-accordion-wrap${openSectionsCount > 0 ? ' is-open' : ''}" data-card-acc="${it.id}" aria-hidden="${openSectionsCount === 0}"${openSectionsCount > 0 ? '' : ' inert'}>
          <div class="lm-accordion-inner" data-card-acc-inner="${it.id}">${drawersInner}</div>
        </div>
      </article>`;
  }

  function syncLearnCardFooterAndDrawers(card, it, opts) {
    if (!card || !it) return;
    const en = app.lang === 'en';
    const hideLatin = !!app.learnHideLatin;
    const hideRu = !!app.learnHideRu;
    const latinMasked = hideLatin && !app.learnRevealedIds[it.id];
    const ruMasked = hideRu && !app.learnRevealedRuIds[it.id];
    const noteOpen = !!app.openNoteIds[it.id];
    const popOpen = app.openPopoverId === it.id;
    const st = app.status[it.id];
    const starred = !!app.starred[it.id];
    const dictOpen = it.dict.length > 0 && isCardDrawerOpen(it.id, 'dict');
    const rulesOpen = it.rules.length > 0 && !latinMasked && isCardDrawerOpen(it.id, 'rules');
    const analogueOpen = !!it.analogue && !ruMasked && isCardDrawerOpen(it.id, 'analogue');

    const footSlot = card.querySelector(`[data-card-footer-slot="${it.id}"]`);
    if (footSlot) {
      footSlot.innerHTML = buildLearnCardFooterRowHtml(it, dictOpen, rulesOpen, analogueOpen, noteOpen, latinMasked, ruMasked, popOpen, st, starred, en);
    }
    const acc = card.querySelector(`[data-card-acc="${it.id}"]`);
    const accInner = card.querySelector(`[data-card-acc-inner="${it.id}"]`);
    const anyOpen = dictOpen || rulesOpen || analogueOpen;
    if (acc && accInner) {
      const wasOpen = acc.classList.contains('is-open');
      if (anyOpen || wasOpen) {
        animateCollapsible(
          acc,
          () => {
            if (anyOpen) accInner.innerHTML = buildLearnCardDrawersInnerHtml(it, dictOpen, rulesOpen, analogueOpen, en, null);
          },
          anyOpen,
          { instant: !!(opts && opts.instant), clearOnClose: () => { accInner.innerHTML = ''; } }
        );
      }
    }
  }

  // Surgical single-card DOM patch: ZERO rebuild of other cards, preserves keyboard focus & scroll! (LM-R1-02)
  function patchLearnCard(id, focusSelector) {
    const existing = document.querySelector(`#learn-container article[data-item-id="${id}"]`);
    const it = APHORISMS.find(x => x.id === id);
    if (!existing || !it) return;

    // Update inside the existing <article> node so document.contains(card) remains true!
    const tpl = document.createElement('template');
    tpl.innerHTML = buildLearnCardHtml(it).trim();
    const fresh = tpl.content.firstElementChild;
    existing.className = fresh.className;
    existing.innerHTML = fresh.innerHTML;

    if (focusSelector) {
      const target = existing.querySelector(focusSelector);
      if (target && typeof target.focus === 'function') {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
      }
    }
  }

  function appendNextLearnChunk() {
    const container = document.getElementById('learn-container');
    const loadWrap = document.getElementById('learn-load-more');
    if (!container || app.learnRenderedCount >= app.learnItems.length) {
      if (loadWrap) loadWrap.classList.add('hidden');
      return;
    }
    const nextEnd = Math.min(app.learnItems.length, app.learnRenderedCount + LEARN_CHUNK_SIZE);
    const slice = app.learnItems.slice(app.learnRenderedCount, nextEnd);
    const html = slice.map(it => buildLearnCardHtml(it)).join('');
    container.insertAdjacentHTML('beforeend', html);
    app.learnRenderedCount = nextEnd;

    const remaining = app.learnItems.length - app.learnRenderedCount;
    if (loadWrap) {
      loadWrap.classList.toggle('hidden', remaining <= 0);
      const btn = document.getElementById('btn-load-more');
      if (btn && remaining > 0) {
        const nextN = Math.min(LEARN_CHUNK_SIZE, remaining);
        btn.textContent = app.lang === 'en'
          ? `Show more (${nextN} of ${remaining})`
          : `Показать ещё (${nextN} из ${remaining})`;
      }
    }
  }

  function ensureLearnRenderedToId(targetId) {
    const idx = app.learnItems.findIndex(x => x.id === targetId);
    if (idx === -1) return false;
    while (app.learnRenderedCount <= idx && app.learnRenderedCount < app.learnItems.length) {
      appendNextLearnChunk();
    }
    return true;
  }

  let learnObserver = null;
  function initLearnInfiniteObserver() {
    if (typeof IntersectionObserver === 'undefined') return;
    const sentinel = document.getElementById('learn-load-more');
    if (!sentinel) return;
    learnObserver = new IntersectionObserver(entries => {
      if (app.tab === 'learn' && entries.some(e => e.isIntersecting)) {
        appendNextLearnChunk();
      }
    }, { rootMargin: '420px 0px' });
    learnObserver.observe(sentinel);
  }

  function renderLearn() {
    const q = app.learnSearch || '';
    const qTrim = q.trim().replace(/^#/, '').trim();
    let base = getOrderedAphorisms();
    const jumpNotice = document.getElementById('learn-jump-notice');
    let jumpedItem = null;
    let crossMatchesCount = 0;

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

    // Cross-scope text search check (LM-R1-11)
    if (q.trim() && !jumpedItem && (app.semester !== 'all' || app.range !== 'all')) {
      const allMatches = APHORISMS.filter(it => LatinState.matchesSearch(it, q));
      if (allMatches.length > filtered.length) {
        crossMatchesCount = allMatches.length - filtered.length;
      }
    }

    updateDeckCountLabel(filtered.length);

    const isEn = app.lang === 'en';
    if (jumpNotice) {
      if (jumpedItem) {
        jumpNotice.innerHTML = isEn
          ? `<span>Quick jump to <strong>#${jumpedItem.id}</strong> (Semester ${jumpedItem.semester}, outside current filter).</span>`
          : `<span>Быстрый переход к <strong>#${jumpedItem.id}</strong> (${jumpedItem.semester}-й семестр, вне текущего фильтра).</span>`;
        jumpNotice.classList.remove('hidden');
      } else if (crossMatchesCount > 0) {
        jumpNotice.innerHTML = isEn
          ? `<span>Found <strong>${crossMatchesCount}</strong> more matches in other blocks or semester.</span><button type="button" id="btn-widen-search" class="lm-btn lm-btn-primary">Show all matches</button>`
          : `<span>В других блоках или семестре найдено ещё <strong>${crossMatchesCount}</strong> совп.</span><button type="button" id="btn-widen-search" class="lm-btn lm-btn-primary">Показать все совпадения</button>`;
        jumpNotice.classList.remove('hidden');
      } else {
        jumpNotice.classList.add('hidden');
      }
    }

    const container = document.getElementById('learn-container');
    const loadWrap = document.getElementById('learn-load-more');
    app.learnItems = filtered;
    app.learnRenderedCount = 0;

    if (!filtered.length) {
      const hasQuery = q.trim().length > 0;
      const hasFilter = app.semester !== 'all' || app.range !== 'all';
      let icoName = 'search';
      let icoCls = '';
      let title = '';
      let desc = '';
      if (hasQuery) {
        icoName = 'search';
        title = isEn
          ? `No matches for “${escapeHtml(q.trim())}”`
          : `По запросу «${escapeHtml(q.trim())}» ничего не найдено`;
        desc = isEn
          ? 'Search by card number (#147), Latin phrase (no stress needed), or Russian translation.'
          : 'Ищите по номеру (#147), латыни (можно без ударений) или русскому переводу.';
      } else if (app.range === 'due') {
        const hasProgress = Object.keys(app.status || {}).length > 0 || Object.keys(app.reviewLog || {}).length > 0;
        if (hasProgress) {
          icoName = 'check-circle';
          icoCls = ' is-ok';
          title = isEn ? 'All due reviews completed' : 'Все повторения на сегодня выполнены';
          desc = isEn
            ? 'Come back later for spaced review or switch to all 216 aphorisms.'
            : 'Возвращайтесь позже для интервального повторения или откройте все афоризмы.';
        } else {
          icoName = 'clock';
          title = isEn ? 'No reviews scheduled yet' : 'Повторений пока нет';
          desc = isEn
            ? 'Start marking cards in Learn or Trainer — spaced review will schedule them here.'
            : 'Начните отмечать карточки в «Учить» или «Тренажёре» — система сама подскажет, когда повторить.';
        }
      } else if (app.range === 'unmastered') {
        icoName = 'check-circle';
        icoCls = ' is-ok';
        title = isEn ? 'All phrases in this set are mastered' : 'Все афоризмы в этой выборке выучены';
        desc = isEn
          ? 'Switch semester or review the full list to reinforce memory.'
          : 'Откройте другой семестр или проверьте себя в разделе «Зачёт».';
      } else if (app.range === 'starred') {
        icoName = 'star';
        title = isEn ? 'No difficult phrases marked yet' : 'Трудных афоризмов пока нет';
        desc = isEn
          ? 'Mark tricky expressions with the star button to collect them here.'
          : 'Отмечайте сложные выражения звёздочкой, чтобы быстро возвращаться к ним.';
      } else if (app.range === 'review') {
        icoName = 'rotate-cw';
        title = isEn ? 'No phrases marked for review' : 'Отложенных карточек пока нет';
        desc = isEn
          ? 'Use the Review button on any card to add it to this list.'
          : 'Отмечайте нужные афоризмы кнопкой «Повтор», чтобы собрать их здесь.';
      } else {
        icoName = 'filter';
        title = isEn ? 'No cards match this filter' : 'По текущему фильтру ничего не найдено';
        desc = isEn
          ? 'Change semester or block, or reset active filters to view all 216 aphorisms.'
          : 'Измените семестр, блок или сбросьте фильтры, чтобы увидеть все афоризмы.';
      }
      const actionsHtml = hasQuery
        ? `
          <button type="button" data-empty-clear-search="1" class="lm-btn lm-btn-primary">${isEn ? 'Clear search' : 'Очистить поиск'}</button>
          ${hasFilter ? `<button type="button" data-empty-reset="1" class="lm-btn lm-btn-surface">${isEn ? 'Show all 216' : 'Показать все 216'}</button>` : ''}
        `
        : `<button type="button" data-empty-reset="1" class="lm-btn lm-btn-primary">${isEn ? 'Show all 216' : 'Показать все 216'}</button>`;

      container.innerHTML = `
        <div class="lm-panel lm-empty-card">
          <div class="lm-empty-ico${icoCls}" aria-hidden="true">${ICO.svg(icoName, 'lm-ico')}</div>
          <p class="lm-empty-title">${title}</p>
          <p class="lm-empty-desc">${desc}</p>
          <div class="lm-empty-acts">${actionsHtml}</div>
        </div>`;
      if (loadWrap) loadWrap.classList.add('hidden');
      return;
    }

    container.innerHTML = '';
    appendNextLearnChunk();
  }

  // ==========================================================================
  // TAB 2: ТРЕНАЖЁР (PRACTICE) + Session Summary (LM-R1-12)
  // ==========================================================================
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
    const subBuilder = document.getElementById('sub-builder');
    subBuilder.classList.toggle('hidden', cardsActive);
    if (!cardsActive) subBuilder.setAttribute('aria-labelledby', tilesActive ? 'pmode-tiles' : 'pmode-type');
    syncSegmentedThumb(document.getElementById('practice-subtabs'), !app.isInitializing);
    if (cardsActive) renderFlashcard();
    else renderBuilder();
  }

  function syncStageEmptyCard(prefix) {
    const isEn = app.lang === 'en';
    const icoEl = document.getElementById(`ico-${prefix}-empty`);
    const titleEl = document.getElementById(`${prefix}-empty-title`);
    const descEl = document.getElementById(`${prefix}-empty-desc`);
    const btnEl = document.getElementById(`${prefix}-reset-filter`);
    let icoName = 'filter';
    let isOk = false;
    let title = isEn ? 'No cards in this selection' : 'В этой выборке карточек нет';
    let desc = isEn ? 'Change semester or block, or reset the active filter.' : 'Измените семестр, блок или сбросьте активный фильтр.';
    if (app.range === 'due') {
      const hasProgress = Object.keys(app.status || {}).length > 0 || Object.keys(app.reviewLog || {}).length > 0;
      if (hasProgress) {
        icoName = 'check-circle'; isOk = true;
        title = isEn ? 'All due reviews completed' : 'Все повторения на сегодня выполнены';
        desc = isEn ? 'Switch to all cards to continue studying.' : 'Откройте всю выборку, чтобы продолжить занятие.';
      } else {
        icoName = 'clock';
        title = isEn ? 'No reviews scheduled yet' : 'Повторений пока нет';
        desc = isEn ? 'Start marking cards in Learn or Trainer first, or open all cards.' : 'Начните отмечать карточки в «Учить» или откройте всю выборку.';
      }
    } else if (app.range === 'unmastered') {
      icoName = 'check-circle'; isOk = true;
      title = isEn ? 'All cards in this set mastered' : 'Все карточки этой выборки выучены';
      desc = isEn ? 'Try another semester or switch to all cards.' : 'Перейдите к другому семестру или откройте все карточки.';
    } else if (app.range === 'starred') {
      icoName = 'star';
      title = isEn ? 'No difficult cards marked yet' : 'Трудных карточек пока нет';
      desc = isEn ? 'Star tricky phrases to drill them here.' : 'Отмечайте сложные фразы звёздочкой, чтобы тренировать их здесь.';
    } else if (app.range === 'review') {
      icoName = 'rotate-cw';
      title = isEn ? 'No cards marked for review' : 'Отложенных карточек пока нет';
      desc = isEn ? 'Mark cards for review or open the full deck.' : 'Откладывайте фразы на повтор или откройте всю колоду.';
    }
    if (icoEl) {
      icoEl.innerHTML = ICO.svg(icoName, 'lm-ico');
      icoEl.classList.toggle('is-ok', isOk);
    }
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;
    if (btnEl) btnEl.textContent = isEn ? 'Reset filters' : 'Сбросить фильтры';
  }

  function renderPracticeSummary() {
    const sum = document.getElementById('practice-summary');
    const wrap = document.getElementById('flashcard-wrap');
    if (!sum || !wrap) return;
    wrap.classList.add('hidden');
    sum.classList.remove('hidden');
    const isEn = app.lang === 'en';
    const masteredInDeck = app.deck.filter(it => app.status[it.id] === 'mastered').length;
    const reviewInDeck = app.deck.filter(it => app.status[it.id] === 'review').length;
    sum.innerHTML = `
      <h3 style="font-size:1.15rem;font-weight:700;">${isEn ? 'Flashcard round complete' : 'Круг карточек завершён'}</h3>
      <p style="font-size:13px;color:var(--muted);margin-top:4px;">${isEn ? 'You reviewed the entire selected deck.' : 'Вы просмотрели всю выбранную колоду.'}</p>
      <div class="lm-summary-metrics">
        <div class="lm-stat-card"><div class="lm-stat-val">${app.deck.length}</div><div class="lm-stat-lbl">${isEn ? 'Cards' : 'Карточек'}</div></div>
        <div class="lm-stat-card"><div class="lm-stat-val" style="color:var(--ok);">${masteredInDeck}</div><div class="lm-stat-lbl">${isEn ? 'Mastered' : 'Выучил'}</div></div>
        <div class="lm-stat-card"><div class="lm-stat-val" style="color:var(--warn);">${reviewInDeck}</div><div class="lm-stat-lbl">${isEn ? 'Review' : 'На повтор'}</div></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px;">
        ${app.lastPracticeUndo ? `<button type="button" id="btn-fc-sum-undo" class="lm-btn lm-btn-surface">${isEn ? 'Undo last grade' : 'Отменить последнюю оценку'}</button>` : ''}
        <button type="button" id="btn-fc-restart" class="lm-btn lm-btn-primary">${isEn ? 'New round' : 'Новый круг'}</button>
        <button type="button" id="btn-fc-shuffle-restart" class="lm-btn lm-btn-surface">${isEn ? 'Shuffle & repeat' : 'Перемешать и повторить'}</button>
        <button type="button" id="btn-fc-to-exam" class="lm-btn lm-btn-ink">${isEn ? 'Open Oral Exam' : 'Перейти к зачёту'}</button>
      </div>
    `;
    const sumUndoBtn = document.getElementById('btn-fc-sum-undo');
    if (sumUndoBtn) sumUndoBtn.addEventListener('click', undoLastPracticeGrade);
    document.getElementById('btn-fc-restart').addEventListener('click', () => {
      clearAllStageUndo();
      app.practiceSessionDone = false;
      app.cardIdx = 0;
      app.cardFlipped = false;
      renderFlashcard();
    });
    document.getElementById('btn-fc-shuffle-restart').addEventListener('click', () => {
      reshuffleOrder();
    });
    document.getElementById('btn-fc-to-exam').addEventListener('click', () => setTab('exam', true));
  }

  function closeStageAudioPopovers() {
    app.fcAudioPopOpen = false;
    app.examAudioPopOpen = false;
    const fPop = document.getElementById('fc-audio-popover');
    const fBtn = document.getElementById('fc-audio-more-btn');
    if (fPop) closePopoverAnimated(fPop);
    if (fBtn) fBtn.setAttribute('aria-expanded', 'false');
    const ePop = document.getElementById('exam-audio-popover');
    const eBtn = document.getElementById('exam-audio-more-btn');
    if (ePop) closePopoverAnimated(ePop);
    if (eBtn) eBtn.setAttribute('aria-expanded', 'false');
  }

  function syncFlashcardDrawers(item, opts) {
    const showingLatin = (app.cardDir === 'rula' && app.cardFlipped) || (app.cardDir === 'laru' && !app.cardFlipped);
    const hasRules = !!(item && item.rules && item.rules.length && showingLatin);
    const dictChip = document.getElementById('fc-chip-dict');
    const rulesChip = document.getElementById('fc-chip-rules');
    const panel = document.getElementById('fc-drawer-panel');
    const dictSec = document.getElementById('fc-dict-sec');
    const rulesSec = document.getElementById('fc-rules-sec');
    const dictOpen = !!app.fcDrawer.dict;
    const rulesOpen = hasRules && !!app.fcDrawer.rules;

    if (dictChip) {
      dictChip.classList.toggle('is-open', dictOpen);
      dictChip.setAttribute('aria-expanded', String(dictOpen));
    }
    if (rulesChip) {
      rulesChip.classList.toggle('hidden', !hasRules);
      rulesChip.classList.toggle('is-open', rulesOpen);
      rulesChip.setAttribute('aria-expanded', String(rulesOpen));
    }
    const anyOpen = dictOpen || rulesOpen;
    const instant = !!(opts && opts.instant);
    animateCollapsible(
      panel,
      () => {
        if (dictSec) dictSec.classList.toggle('hidden', !dictOpen);
        if (rulesSec) rulesSec.classList.toggle('hidden', !rulesOpen);
      },
      anyOpen,
      {
        instant,
        clearOnClose: () => {
          if (dictSec) dictSec.classList.add('hidden');
          if (rulesSec) rulesSec.classList.add('hidden');
        }
      }
    );
  }

  let cancelFcSwipe = () => {};
  let cancelExamSwipe = () => {};
  const isReducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const animCleanups = new WeakMap();
  function replayAnimClass(el, cls, maxMs) {
    if (!el || isReducedMotion()) return;
    let map = animCleanups.get(el);
    if (!map) {
      map = new Map();
      animCleanups.set(el, map);
    }
    const prev = map.get(cls);
    if (prev) prev();

    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.removeEventListener('animationend', onEnd);
      el.removeEventListener('animationcancel', onEnd);
      clearTimeout(fallbackTimer);
      el.classList.remove(cls);
      if (map.get(cls) === finish) map.delete(cls);
    };
    const onEnd = (e) => {
      if (e && e.target !== el) return;
      finish();
    };
    const fallbackTimer = setTimeout(finish, typeof maxMs === 'number' ? maxMs : 420);
    el.addEventListener('animationend', onEnd);
    el.addEventListener('animationcancel', onEnd);
    map.set(cls, finish);
  }

  function renderFlashcard(renderOpts) {
    cancelFcSwipe();
    closeStageAudioPopovers();
    const wrap = document.getElementById('flashcard-wrap');
    const empty = document.getElementById('fc-empty');
    const sum = document.getElementById('practice-summary');
    if (sum) sum.classList.add('hidden');
    if (!app.deck.length) {
      wrap.classList.add('hidden');
      syncStageEmptyCard('fc');
      empty.classList.remove('hidden');
      return;
    }
    if (app.practiceSessionDone) {
      empty.classList.add('hidden');
      renderPracticeSummary();
      return;
    }
    wrap.classList.remove('hidden');
    empty.classList.add('hidden');
    if (app.cardIdx >= app.deck.length) app.cardIdx = 0;
    const item = app.deck[app.cardIdx];
    app.cardItemId = item.id;

    const fcViewport = document.getElementById('fc-swipe-viewport');
    if (fcViewport) {
      const rem = app.deck.length - app.cardIdx;
      fcViewport.classList.toggle('is-single-card', rem <= 1);
      fcViewport.classList.toggle('is-two-cards', rem === 2);
    }

    // Reset any lingering swipe transform
    const surf = document.getElementById('fc-surface');
    if (surf) {
      surf.style.transform = '';
      surf.style.opacity = '';
      surf.classList.remove('is-dragging', 'is-flying', 'is-swiping-left', 'is-swiping-right', 'is-entering');
      const lb = document.getElementById('fc-swipe-left-badge');
      const rb = document.getElementById('fc-swipe-right-badge');
      if (lb) { lb.style.opacity = '0'; lb.style.transform = 'scale(0.88)'; }
      if (rb) { rb.style.opacity = '0'; rb.style.transform = 'scale(0.88)'; }
      if (renderOpts && renderOpts.animateEnter) replayAnimClass(surf, 'is-entering');
    }

    const isEn = app.lang === 'en';
    document.getElementById('fc-num').textContent = '#' + item.id;
    document.getElementById('fc-sem-badge').textContent = isEn ? `Sem ${item.semester}` : `${item.semester} сем.`;
    document.getElementById('card-pos').textContent = `${app.cardIdx + 1} / ${app.deck.length}`;
    setStatusTag(document.getElementById('fc-status-badge'), item.id);

    const starBtn = document.getElementById('fc-star');
    const starred = !!app.starred[item.id];
    starBtn.innerHTML = ICO.svg(starred ? 'mark-flag-on' : 'mark-flag', 'lm-ico lm-ico-sm');
    starBtn.classList.toggle('is-active', starred);
    starBtn.setAttribute('aria-pressed', String(starred));

    const mBtn = document.getElementById('fc-mark-mastered');
    const rBtn = document.getElementById('fc-mark-review');
    mBtn.classList.toggle('is-current', app.status[item.id] === 'mastered');
    mBtn.setAttribute('aria-pressed', String(app.status[item.id] === 'mastered'));
    rBtn.classList.toggle('is-current', app.status[item.id] === 'review');
    rBtn.setAttribute('aria-pressed', String(app.status[item.id] === 'review'));

    const undoBtn = document.getElementById('fc-undo-btn');
    if (undoBtn) undoBtn.classList.toggle('hidden', !app.lastPracticeUndo);

    const flipBtn = document.getElementById('fc-flip-btn');
    if (flipBtn) flipBtn.textContent = app.cardFlipped ? (app.lang === 'en' ? 'Prompt' : 'Вопрос') : (app.lang === 'en' ? 'Answer' : 'Ответ');
    const tapHint = document.getElementById('fc-tap-hint');
    if (tapHint) {
      tapHint.textContent = app.cardFlipped
        ? (app.lang === 'en' ? 'Tap for prompt' : 'Нажмите — к вопросу')
        : (app.lang === 'en' ? 'Tap for answer' : 'Нажмите — ответ');
    }

    const showingLatin = (app.cardDir === 'rula' && app.cardFlipped) || (app.cardDir === 'laru' && !app.cardFlipped);
    // Do not spoil the Latin answer via audio on the Russian front face of RU->LA flashcards
    const fcAudioWrap = document.getElementById('fc-audio-wrap');
    if (fcAudioWrap) fcAudioWrap.classList.toggle('hidden', !showingLatin && app.cardDir === 'rula');
    const sideLabel = document.getElementById('fc-side-label');
    const mainEl = document.getElementById('fc-main-text');
    const subEl = document.getElementById('fc-sub-text');
    const trEl = document.getElementById('fc-tr-box');
    const rulesEl = document.getElementById('fc-rules');

    if (showingLatin) {
      sideLabel.textContent = isEn ? 'Latin phrase' : 'Латинское выражение';
      mainEl.className = 'lm-stage-latin';
      mainEl.innerHTML = formatLatinText(getLatinDisplay(item));
      subEl.textContent = item.abbr ? `${isEn ? 'Abbreviation' : 'Сокращение'}: ${item.abbr}` : '';
      subEl.classList.toggle('hidden', !item.abbr);
      trEl.innerHTML = '[' + formatTranscription(item.tr) + ']';
      trEl.classList.remove('hidden');
      rulesEl.innerHTML = item.rules.map(r => `<span class="lm-rule-chip">${escapeHtml(r)}</span>`).join('');
    } else {
      sideLabel.textContent = isEn ? 'Russian translation' : 'Перевод на русский';
      mainEl.className = 'lm-stage-prompt';
      mainEl.textContent = item.ru;
      subEl.textContent = item.analogue ? `${isEn ? 'Analogue' : 'Аналог'}: ${item.analogue}` : '';
      subEl.classList.toggle('hidden', !item.analogue);
      trEl.classList.add('hidden');
      rulesEl.innerHTML = '';
    }

    // Close drawers instantaneously BEFORE populating new card glossary (zero 220ms answer spoiler on card change!)
    syncFlashcardDrawers(item, { instant: true });
    document.getElementById('fc-dict').innerHTML = item.dict.length
      ? item.dict.map(line => `<li>• ${escapeHtml(line)}</li>`).join('')
      : `<li style="color:var(--muted);">${isEn ? 'No dictionary entries listed' : 'Словарные формы не указаны'}</li>`;
    if (renderOpts && renderOpts.animateFlip) {
      replayAnimClass(document.getElementById('fc-flip-zone'), 'is-flip-pulse');
    }
  }

  function gradePracticeFlashcard(targetStatus) {
    if (!app.deck.length || app.practiceSessionDone) return;
    const item = app.deck[app.cardIdx];
    if (!item) return;
    app.lastPracticeUndo = {
      itemId: item.id,
      prevStatus: app.status[item.id] || null,
      prevReviewEntry: app.reviewLog[item.id] ? Object.assign({}, app.reviewLog[item.id]) : null,
      prevIdx: app.cardIdx,
      prevSessionDone: app.practiceSessionDone
    };
    setItemStatus(item.id, targetStatus);
    app.fcDrawer = { dict: false, rules: false };
    if (app.cardIdx + 1 >= app.deck.length) {
      app.practiceSessionDone = true;
      saveState();
      renderFlashcard();
    } else {
      app.cardIdx++;
      app.cardItemId = app.deck[app.cardIdx].id;
      app.cardFlipped = false;
      saveState();
      renderFlashcard({ animateEnter: true });
    }
    const isEn = app.lang === 'en';
    showToast(targetStatus === 'mastered' ? (isEn ? 'Marked: Mastered' : 'Отмечено: Выучил') : (isEn ? 'Marked: Review' : 'Отложено: На повтор'), {
      actionLabel: isEn ? 'Undo' : 'Отменить',
      durationMs: 4200,
      onAction: undoLastPracticeGrade
    });
  }

  function undoLastPracticeGrade() {
    const u = app.lastPracticeUndo;
    if (!u) return;
    app.lastPracticeUndo = null;
    if (u.prevStatus) app.status[u.itemId] = u.prevStatus;
    else delete app.status[u.itemId];
    if (u.prevReviewEntry) app.reviewLog[u.itemId] = u.prevReviewEntry;
    else delete app.reviewLog[u.itemId];
    app.practiceSessionDone = false;
    const resolvedIdx = app.deck.findIndex(x => x.id === u.itemId);
    app.cardIdx = resolvedIdx >= 0 ? resolvedIdx : Math.min(u.prevIdx, Math.max(0, app.deck.length - 1));
    app.cardItemId = app.deck[app.cardIdx] ? app.deck[app.cardIdx].id : null;
    app.cardFlipped = true;
    app.fcDrawer = { dict: false, rules: false };
    updateStats();
    saveState();
    renderFlashcard();
    showToast(app.lang === 'en' ? 'Grade undone' : 'Оценка отменена');
    const retFocus = document.getElementById('fc-flip-btn') || document.getElementById('fc-mark-review');
    if (retFocus) try { retFocus.focus({ preventScroll: true }); } catch (e) {}
  }

  function renderBuilderSummary() {
    const sum = document.getElementById('builder-summary');
    const card = document.getElementById('builder-card');
    if (!sum || !card) return;
    card.classList.add('hidden');
    sum.classList.remove('hidden');
    const total = Math.max(1, app.builderSessionTotal || app.deck.length);
    const pct = Math.round((app.builderSessionGood / total) * 100);
    const isEn = app.lang === 'en';
    const modeTitle = app.practiceMode === 'tiles' ? (isEn ? 'Build' : 'Собрать') : (isEn ? 'Type' : 'Написать');
    sum.innerHTML = `
      <h3 style="font-size:1.15rem;font-weight:700;">${isEn ? 'Practice round complete' : 'Круг практики завершён'}</h3>
      <p style="font-size:13px;color:var(--muted);margin-top:4px;">${isEn ? `You completed the selected deck in “${modeTitle}” mode.` : `Вы прошли всю выбранную колоду в режиме «${modeTitle}».`}</p>
      <div class="lm-summary-metrics">
        <div class="lm-stat-card"><div class="lm-stat-val">${app.deck.length}</div><div class="lm-stat-lbl">${isEn ? 'Cards' : 'Карточек'}</div></div>
        <div class="lm-stat-card"><div class="lm-stat-val" style="color:var(--ok);">${app.builderSessionGood}</div><div class="lm-stat-lbl">${isEn ? 'Correct' : 'Верно'}</div></div>
        <div class="lm-stat-card"><div class="lm-stat-val" style="color:var(--accent-text);">${pct}%</div><div class="lm-stat-lbl">${isEn ? 'Accuracy' : 'Точность'}</div></div>
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px;">
        <button type="button" id="btn-b-restart" class="lm-btn lm-btn-primary">${isEn ? 'New round' : 'Новый круг'}</button>
        <button type="button" id="btn-b-shuffle-restart" class="lm-btn lm-btn-surface">${isEn ? 'Shuffle & repeat' : 'Перемешать и повторить'}</button>
        <button type="button" id="btn-b-to-exam" class="lm-btn lm-btn-ink">${isEn ? 'Open Oral Exam' : 'Перейти к зачёту'}</button>
      </div>
    `;
    document.getElementById('btn-b-restart').addEventListener('click', () => {
      app.builderSessionDone = false;
      app.builderSessionGood = 0;
      app.builderSessionTotal = 0;
      app.builderIdx = 0;
      app.builderItemId = app.deck[0] ? app.deck[0].id : null;
      renderBuilder();
    });
    document.getElementById('btn-b-shuffle-restart').addEventListener('click', () => reshuffleOrder());
    document.getElementById('btn-b-to-exam').addEventListener('click', () => setTab('exam', true));
  }

  function renderBuilder() {
    const card = document.getElementById('builder-card');
    const empty = document.getElementById('b-empty');
    const sum = document.getElementById('builder-summary');
    if (sum) sum.classList.add('hidden');
    if (!app.deck.length) {
      card.classList.add('hidden');
      syncStageEmptyCard('b');
      empty.classList.remove('hidden');
      return;
    }
    if (app.builderSessionDone) {
      empty.classList.add('hidden');
      renderBuilderSummary();
      return;
    }
    card.classList.remove('hidden');
    empty.classList.add('hidden');
    if (app.builderIdx >= app.deck.length) app.builderIdx = 0;
    const item = app.deck[app.builderIdx];
    app.builderItemId = item.id;

    const isEn = app.lang === 'en';
    document.getElementById('b-num').textContent = '#' + item.id;
    const bSem = document.getElementById('b-sem-badge');
    if (bSem) bSem.textContent = isEn ? `Sem ${item.semester}` : `${item.semester} сем.`;
    document.getElementById('b-pos').textContent = `${app.builderIdx + 1} / ${app.deck.length}`;
    const bModeLbl = document.getElementById('b-mode-label');
    if (bModeLbl) {
      bModeLbl.textContent = app.practiceMode === 'type'
        ? (isEn ? 'Type in Latin' : 'Напишите по-латыни')
        : (isEn ? 'Build the phrase' : 'Соберите фразу');
    }
    const bStar = document.getElementById('b-star');
    if (bStar) {
      const starred = !!app.starred[item.id];
      bStar.innerHTML = ICO.svg(starred ? 'mark-flag-on' : 'mark-flag', 'lm-ico lm-ico-sm');
      bStar.classList.toggle('is-active', starred);
      bStar.setAttribute('aria-pressed', String(starred));
    }
    document.getElementById('b-ru').textContent = item.ru;
    const an = document.getElementById('b-analogue');
    if (item.analogue) {
      an.textContent = `${isEn ? 'Analogue' : 'Аналог'}: ${item.analogue}`;
      an.classList.remove('hidden');
    } else {
      an.classList.add('hidden');
    }

    document.getElementById('b-feedback').classList.add('hidden');
    const hintOut = document.getElementById('b-type-hint-out');
    if (hintOut) { hintOut.classList.add('hidden'); hintOut.textContent = ''; }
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
      // Auto-focus ONLY on desktop pointer devices so mobile keyboard doesn't jump open! (LM-R1-12)
      if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
        inp.focus();
      }
    }
  }

  function renderTileZones() {
    const selZone = document.getElementById('b-selected-zone');
    const bankZone = document.getElementById('b-bank-zone');
    if (!app.builderSelected.length) {
      selZone.innerHTML = `<span style="font-size:12.5px;color:var(--muted);">${app.lang === 'en' ? 'Tap the words below in order' : 'Нажимайте на слова ниже по порядку'}</span>`;
    } else {
      selZone.innerHTML = app.builderSelected.map((tok, pos) =>
        `<button type="button" data-unselect="${pos}" class="lm-tile lm-tile-picked">${escapeHtml(tok.text)}</button>`
      ).join('');
    }
    bankZone.innerHTML = app.builderBank.map(tok =>
      `<button type="button" data-select="${tok.id}" ${tok.used ? 'disabled' : ''} class="lm-tile">${escapeHtml(tok.text)}</button>`
    ).join('');
  }

  function showBuilderFeedback(isCorrect, userText, item) {
    app.builderChecked = true;
    app.builderSessionTotal++;
    const box = document.getElementById('b-feedback');
    const titleEl = document.getElementById('b-fb-title');
    const diffEl = document.getElementById('b-fb-diff');
    box.classList.remove('hidden');

    const isEn = app.lang === 'en';
    if (isCorrect) {
      app.builderSessionGood++;
      app.streak++;
      setItemStatus(item.id, 'mastered');
      box.style.background = 'var(--ok-soft)';
      box.style.borderColor = 'var(--ok-border)';
      titleEl.style.color = 'var(--ok)';
      titleEl.textContent = isEn ? 'Correct' : 'Верно';
      diffEl.innerHTML = '';
      if (app.autoSpeak) speechCtrl.playAphorism(item, false);
    } else {
      app.streak = 0;
      setItemStatus(item.id, 'review');
      box.style.background = 'var(--warn-soft)';
      box.style.borderColor = 'var(--warn-border)';
      titleEl.style.color = 'var(--warn)';
      titleEl.textContent = isEn ? 'Check spelling' : 'Есть неточность';
      const uWords = LatinState.normalizeLatin(userText).split(' ').filter(Boolean);
      const tWords = LatinState.normalizeLatin(item.plain).split(' ').filter(Boolean);
      diffEl.innerHTML = uWords.length
        ? (isEn ? 'Your answer: ' : 'Ваш ответ: ') + uWords.map((w, i) =>
            w === tWords[i]
              ? `<span style="color:var(--ok);font-weight:700;">${escapeHtml(w)}</span>`
              : `<span style="color:var(--accent-text);text-decoration:line-through;">${escapeHtml(w)}</span>`
          ).join(' ')
        : '';
    }
    document.getElementById('b-fb-correct').innerHTML = formatLatinText(getLatinDisplay(item));
    document.getElementById('b-fb-tr').innerHTML = '[' + formatTranscription(item.tr) + ']';
  }

  // ==========================================================================
  // TAB 3: ЗАЧЁТ (ORAL EXAM) + Teacher Quick-Jump + Session Summary
  // ==========================================================================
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
    const secUnit = app.lang === 'en' ? 's' : 'с';
    bar.style.width = '100%';
    txt.textContent = `${app.timerSec} ${secUnit}`;
    app.timerHandle = setInterval(() => {
      const rem = Math.max(0, totalMs - (Date.now() - startAt));
      bar.style.width = ((rem / totalMs) * 100).toFixed(1) + '%';
      txt.textContent = `${Math.ceil(rem / 1000)} ${app.lang === 'en' ? 's' : 'с'}`;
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
      const lbl = app.lang === 'en' ? `Mistakes (${app.sessionWrongIds.length})` : `Ошибки (${app.sessionWrongIds.length})`;
      btn.innerHTML = `${ICO.svg('rotate-cw', 'lm-ico lm-ico-sm')}<span>${lbl}</span>`;
      btn.classList.remove('hidden');
    } else {
      btn.classList.add('hidden');
    }
  }

  function updateExamStarBtn(id) {
    const btn = document.getElementById('exam-star');
    if (!btn) return;
    const st = !!app.starred[id];
    btn.innerHTML = ICO.svg(st ? 'mark-flag-on' : 'mark-flag', 'lm-ico lm-ico-sm');
    btn.classList.toggle('is-active', st);
    btn.setAttribute('aria-pressed', String(st));
  }

  function syncExamDrawers(item, opts) {
    const hasRules = !!(item && item.rules && item.rules.length);
    const hasNote = !!(item && item.note);
    const dChip = document.getElementById('exam-chip-dict');
    const rChip = document.getElementById('exam-chip-rules');
    const nChip = document.getElementById('exam-chip-note');
    const panel = document.getElementById('exam-drawer-panel');
    const dSec = document.getElementById('exam-dict-sec');
    const rSec = document.getElementById('exam-rules-sec');
    const nSec = document.getElementById('exam-note');

    const dOpen = !!app.examDrawer.dict;
    const rOpen = hasRules && !!app.examDrawer.rules;
    const nOpen = hasNote && !!app.examDrawer.note;

    if (dChip) { dChip.classList.toggle('is-open', dOpen); dChip.setAttribute('aria-expanded', String(dOpen)); }
    if (rChip) { rChip.classList.toggle('hidden', !hasRules); rChip.classList.toggle('is-open', rOpen); rChip.setAttribute('aria-expanded', String(rOpen)); }
    if (nChip) { nChip.classList.toggle('hidden', !hasNote); nChip.classList.toggle('is-open', nOpen); nChip.setAttribute('aria-expanded', String(nOpen)); }
    const anyOpen = dOpen || rOpen || nOpen;
    const instant = !!(opts && opts.instant);
    animateCollapsible(
      panel,
      () => {
        if (dSec) dSec.classList.toggle('hidden', !dOpen);
        if (rSec) rSec.classList.toggle('hidden', !rOpen);
        if (nSec) nSec.classList.toggle('hidden', !nOpen);
      },
      anyOpen,
      {
        instant,
        clearOnClose: () => {
          if (dSec) dSec.classList.add('hidden');
          if (rSec) rSec.classList.add('hidden');
          if (nSec) nSec.classList.add('hidden');
        }
      }
    );
  }

  function updateExamPrompt(item) {
    const kicker = document.getElementById('exam-kicker-text');
    const mainEl = document.getElementById('exam-ru');
    const anEl = document.getElementById('exam-analogue');
    const speakPromptBtn = document.getElementById('exam-speak-prompt');
    // Oral RU->LA assessment reads Russian prompt silently (no unnecessary Russian question audio!)
    if (speakPromptBtn) speakPromptBtn.classList.toggle('hidden', app.examDir !== 'laru');

    const isEn = app.lang === 'en';
    if (app.examDir === 'laru') {
      kicker.textContent = isEn ? 'Say translation aloud' : 'Назовите перевод на русском';
      mainEl.className = 'lm-stage-latin';
      mainEl.innerHTML = formatLatinText(getLatinDisplay(item));
      anEl.classList.add('hidden');
      return;
    }

    kicker.textContent = isEn ? 'Say in Latin aloud' : 'Назовите на латыни вслух';
    mainEl.className = 'lm-stage-prompt';
    if (app.promptMode === 'analogue' && item.analogue) {
      mainEl.textContent = item.analogue;
      anEl.textContent = isEn ? 'Say the Latin original' : 'Назовите латинский оригинал';
      anEl.classList.remove('hidden');
    } else {
      mainEl.textContent = item.ru;
      if (app.promptMode === 'both' && item.analogue) {
        anEl.textContent = `${isEn ? 'Analogue' : 'Аналог'}: ${item.analogue}`;
        anEl.classList.remove('hidden');
      } else {
        anEl.classList.add('hidden');
      }
    }
  }

  function renderExamSummary() {
    const sum = document.getElementById('exam-summary');
    const card = document.getElementById('exam-card');
    if (!sum || !card) return;
    card.classList.add('hidden');
    sum.classList.remove('hidden');

    const total = Math.max(1, app.examSessionTotal);
    const pct = Math.round((app.examSessionGood / total) * 100);
    const wrongItems = app.sessionWrongIds.map(id => APHORISMS.find(x => x.id === id)).filter(Boolean);

    const isEn = app.lang === 'en';
    sum.innerHTML = `
      <h3 style="font-size:1.2rem;font-weight:700;">${app.drillingErrors ? (isEn ? 'Mistake drill complete' : 'Работа над ошибками завершена') : (isEn ? 'Exam round complete' : 'Круг зачёта завершён')}</h3>
      <p style="font-size:13px;color:var(--muted);margin-top:4px;">${isEn ? 'Session results:' : 'Итоги текущего занятия:'}</p>
      <div class="lm-summary-metrics">
        <div class="lm-stat-card"><div class="lm-stat-val">${app.examSessionTotal}</div><div class="lm-stat-lbl">${isEn ? 'Answers' : 'Ответов'}</div></div>
        <div class="lm-stat-card"><div class="lm-stat-val" style="color:var(--ok);">${pct}%</div><div class="lm-stat-lbl">${isEn ? 'Confident' : 'Уверенно'}</div></div>
        <div class="lm-stat-card"><div class="lm-stat-val" style="color:var(--warn);">${wrongItems.length}</div><div class="lm-stat-lbl">${isEn ? 'Review' : 'На повтор'}</div></div>
      </div>
      ${wrongItems.length ? `
        <div class="lm-summary-errors">
          <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;">${isEn ? 'Needs review:' : 'Выражения с затруднениями:'}</div>
          ${wrongItems.map(it => `<div style="padding:4px 0;border-bottom:1px solid var(--border-soft);font-size:13px;"><strong>#${it.id}</strong> <span class="font-latin" style="font-weight:600;">${formatLatinText(it.latin)}</span> — ${escapeHtml(it.ru)}</div>`).join('')}
        </div>` : ''}
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px;">
        ${app.lastExamUndo ? `<button type="button" id="btn-sum-undo" class="lm-btn lm-btn-surface">${isEn ? 'Undo last grade' : 'Отменить последнюю оценку'}</button>` : ''}
        ${wrongItems.length ? `<button type="button" id="btn-sum-drill" class="lm-btn lm-btn-warn">${isEn ? `Drill mistakes (${wrongItems.length})` : `Повторить ошибки (${wrongItems.length})`}</button>` : ''}
        <button type="button" id="btn-sum-new-round" class="lm-btn lm-btn-primary">${isEn ? 'New round' : 'Новый круг'}</button>
        <button type="button" id="btn-sum-reshuffle" class="lm-btn lm-btn-surface">${isEn ? 'Shuffle deck' : 'Перемешать колоду'}</button>
      </div>
    `;
    const sumUndo = document.getElementById('btn-sum-undo');
    if (sumUndo) sumUndo.addEventListener('click', undoLastExamGrade);
    const drillBtn = document.getElementById('btn-sum-drill');
    if (drillBtn) {
      drillBtn.addEventListener('click', () => {
        clearAllStageUndo();
        app.drillingErrors = true;
        app.examSessionDone = false;
        app.examSessionGood = 0;
        app.examSessionTotal = 0;
        app.deck = wrongItems;
        app.examIdx = 0;
        app.examItemId = wrongItems[0].id;
        renderExam();
      });
    }
    document.getElementById('btn-sum-new-round').addEventListener('click', () => {
      clearAllStageUndo();
      app.drillingErrors = false;
      app.examSessionDone = false;
      app.examSessionGood = 0;
      app.examSessionTotal = 0;
      rebuildDeck({ preservePosition: false });
    });
    document.getElementById('btn-sum-reshuffle').addEventListener('click', () => {
      reshuffleOrder();
    });
  }

  function renderExam(renderOpts) {
    cancelExamSwipe();
    stopExamTimer();
    closeStageAudioPopovers();
    const card = document.getElementById('exam-card');
    const empty = document.getElementById('exam-empty');
    const sum = document.getElementById('exam-summary');
    if (sum) sum.classList.add('hidden');
    if (!app.deck.length) {
      card.classList.add('hidden');
      syncStageEmptyCard('exam');
      empty.classList.remove('hidden');
      return;
    }
    if (app.examSessionDone) {
      empty.classList.add('hidden');
      renderExamSummary();
      return;
    }
    card.classList.remove('hidden');
    empty.classList.add('hidden');
    if (app.examIdx >= app.deck.length) app.examIdx = 0;
    const item = app.deck[app.examIdx];
    app.examItemId = item.id;
    app.examRevealed = false;
    app.examDrawer = { dict: false, rules: false, note: false };

    const examViewport = document.getElementById('exam-swipe-viewport');
    if (examViewport) {
      const rem = app.deck.length - app.examIdx;
      examViewport.classList.toggle('is-single-card', rem <= 1);
      examViewport.classList.toggle('is-two-cards', rem === 2);
    }

    const surf = document.getElementById('exam-surface');
    if (surf) {
      surf.style.transform = '';
      surf.style.opacity = '';
      surf.classList.remove('is-revealed', 'is-dragging', 'is-flying', 'is-swiping-left', 'is-swiping-right', 'is-entering');
      const lb = document.getElementById('exam-swipe-left-badge');
      const rb = document.getElementById('exam-swipe-right-badge');
      if (lb) { lb.style.opacity = '0'; lb.style.transform = 'scale(0.88)'; }
      if (rb) { rb.style.opacity = '0'; rb.style.transform = 'scale(0.88)'; }
      if (renderOpts && renderOpts.animateEnter) replayAnimClass(surf, 'is-entering');
    }

    document.getElementById('exam-num').textContent = '#' + item.id;
    document.getElementById('exam-sem-badge').textContent = app.lang === 'en' ? `Sem ${item.semester}` : `${item.semester} сем.`;
    document.getElementById('exam-pos').textContent = `${app.examIdx + 1} / ${app.deck.length}`;
    setStatusTag(document.getElementById('exam-status-badge'), item.id);
    updateExamStarBtn(item.id);
    updateExamErrorBtn();
    updateExamPrompt(item);

    const undoBtn = document.getElementById('exam-undo-btn');
    if (undoBtn) undoBtn.classList.toggle('hidden', !app.lastExamUndo);

    const nextBtn = document.getElementById('exam-next');
    if (nextBtn) nextBtn.innerHTML = `<span>${app.lang === 'en' ? 'Skip' : 'Пропустить'}</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`;

    const preHints = document.getElementById('exam-pre-hints');
    if (preHints) preHints.classList.remove('hidden');
    const promptBlk = document.getElementById('exam-prompt-block');
    if (promptBlk) {
      promptBlk.setAttribute('role', 'button');
      promptBlk.setAttribute('tabindex', '0');
    }
    const ansPanel = document.getElementById('exam-answer-panel');
    if (ansPanel) ansPanel.classList.add('hidden');
    document.getElementById('exam-hints-box').classList.add('hidden');
    document.getElementById('exam-hint-letters-out').classList.add('hidden');
    document.getElementById('exam-hint-dict-out').classList.add('hidden');
    document.getElementById('exam-reveal-wrap').classList.remove('hidden');
    document.getElementById('exam-answer-wrap').classList.add('hidden');
    syncExamDrawers(item, { instant: true });
    if (app.timerSec > 0) startExamTimer();
  }

  function revealExamAnswer(opts) {
    if (!app.deck.length || app.examRevealed) return;
    stopExamTimer();
    if (!toastActionHandler) hideToast();
    app.examRevealed = true;
    const item = app.deck[app.examIdx];

    const examViewport = document.getElementById('exam-swipe-viewport');
    if (examViewport) {
      const rem = app.deck.length - app.examIdx;
      examViewport.classList.toggle('is-single-card', rem <= 1);
      examViewport.classList.toggle('is-two-cards', rem === 2);
    }

    const surf = document.getElementById('exam-surface');
    if (surf) surf.classList.add('is-revealed');
    const preHints = document.getElementById('exam-pre-hints');
    if (preHints) preHints.classList.add('hidden');
    const promptBlk = document.getElementById('exam-prompt-block');
    if (promptBlk) {
      promptBlk.removeAttribute('role');
      promptBlk.removeAttribute('tabindex');
    }
    document.getElementById('exam-hints-box').classList.add('hidden');
    const ansPanel = document.getElementById('exam-answer-panel');
    if (ansPanel) {
      ansPanel.classList.remove('hidden');
      replayAnimClass(ansPanel, 'is-reveal-in');
    }

    document.getElementById('exam-reveal-wrap').classList.add('hidden');
    document.getElementById('exam-answer-wrap').classList.remove('hidden');
    const nextBtn = document.getElementById('exam-next');
    if (nextBtn) nextBtn.innerHTML = `<span>${app.lang === 'en' ? 'Next' : 'Дальше'}</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}`;

    document.getElementById('exam-latin').innerHTML = formatLatinText(getLatinDisplay(item));
    const abbrEl = document.getElementById('exam-abbr');
    if (item.abbr) {
      abbrEl.textContent = item.abbr;
      abbrEl.classList.remove('hidden');
    } else {
      abbrEl.classList.add('hidden');
    }
    document.getElementById('exam-tr').innerHTML = formatTranscription(item.tr);
    const ansRu = document.getElementById('exam-answer-ru');
    if (app.examDir === 'laru') {
      ansRu.textContent = item.ru + (item.analogue ? ` (${item.analogue})` : '');
      ansRu.classList.remove('hidden');
    } else {
      ansRu.classList.add('hidden');
    }

    const rulesEl = document.getElementById('exam-rules');
    rulesEl.innerHTML = item.rules.map(r => `<span class="lm-rule-chip">${escapeHtml(r)}</span>`).join('');
    document.getElementById('exam-note').textContent = item.note || '';
    document.getElementById('exam-dict').innerHTML = item.dict.length
      ? item.dict.map(line => `<li>• ${escapeHtml(line)}</li>`).join('')
      : `<li style="color:var(--muted);">${app.lang === 'en' ? 'No dictionary entries listed' : 'Словарные формы не указаны'}</li>`;
    syncExamDrawers(item);

    if (app.autoSpeak && !(opts && opts.silent)) speechCtrl.playAphorism(item, false);
  }

  function rateExam(rating) {
    if (!app.deck.length) return;
    stopExamTimer();
    const item = app.deck[app.examIdx];
    app.lastExamUndo = {
      itemId: item.id,
      prevStatus: app.status[item.id] || null,
      prevReviewEntry: app.reviewLog[item.id] ? Object.assign({}, app.reviewLog[item.id]) : null,
      prevStreak: app.streak,
      prevExamIdx: app.examIdx,
      prevExamSessionTotal: app.examSessionTotal,
      prevExamSessionGood: app.examSessionGood,
      prevSessionWrongIds: app.sessionWrongIds.slice(),
      prevDeckIds: app.deck.map(x => x.id)
    };
    app.examSessionTotal++;
    if (rating === 'good') {
      app.examSessionGood++;
      app.streak++;
      setItemStatus(item.id, 'mastered');
      app.sessionWrongIds = app.sessionWrongIds.filter(id => id !== item.id);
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
      app.examSessionDone = true;
      saveState();
      renderExamSummary();
    } else {
      app.examItemId = app.deck[app.examIdx] ? app.deck[app.examIdx].id : null;
      saveState();
      renderExam({ animateEnter: true });
    }
    const isEn = app.lang === 'en';
    const toastLabels = isEn
      ? { good: 'Graded: Mastered', hard: 'Graded: Hesitated', again: 'Graded: Forgot (repeats in round)' }
      : { good: 'Оценка: Выучил', hard: 'Оценка: С паузой', again: 'Оценка: Не помню (повтор в круге)' };
    showToast(toastLabels[rating] || (isEn ? 'Grade saved' : 'Оценка сохранена'), {
      actionLabel: isEn ? 'Undo' : 'Отменить',
      durationMs: 4200,
      onAction: undoLastExamGrade
    });
  }

  function undoLastExamGrade() {
    const u = app.lastExamUndo;
    if (!u) return;
    app.lastExamUndo = null;
    if (u.prevStatus) app.status[u.itemId] = u.prevStatus;
    else delete app.status[u.itemId];
    if (u.prevReviewEntry) app.reviewLog[u.itemId] = u.prevReviewEntry;
    else delete app.reviewLog[u.itemId];
    app.streak = u.prevStreak;
    app.examSessionTotal = u.prevExamSessionTotal;
    app.examSessionGood = u.prevExamSessionGood;
    app.sessionWrongIds = u.prevSessionWrongIds.slice();
    const restoredDeck = u.prevDeckIds.map(id => APHORISMS.find(x => x.id === id)).filter(Boolean);
    if (restoredDeck.length) app.deck = restoredDeck;
    app.examSessionDone = false;
    app.examIdx = Math.min(u.prevExamIdx, Math.max(0, app.deck.length - 1));
    app.examItemId = app.deck[app.examIdx] ? app.deck[app.examIdx].id : null;
    updateStats();
    saveState();
    renderExam();
    revealExamAnswer({ silent: true });
    showToast(app.lang === 'en' ? 'Grade undone' : 'Оценка отменена');
    const retFocus = document.getElementById('exam-rate-again');
    if (retFocus) try { retFocus.focus({ preventScroll: true }); } catch (e) {}
  }

  // ==========================================================================
  // TAB 4: GAUDEAMUS — Per-Line Word-by-Word Translation & Clean Note Chips
  // ==========================================================================
  // Tokenize Latin line into clickable words while keeping ALL punctuation & (bis) outside buttons (+0px height!)
  // Uses Unicode property escapes \p{L}[\p{L}\p{M}]* so precomposed NFC macron+acute (ḗ U+1E17, ṓ U+1E53) NEVER split words!
  function buildInteractiveLatinHtml(displayLa, stanzaNo, lineNo) {
    const key = `${stanzaNo}-${lineNo}`;
    const entries = GAUD_GLOSSARY[key] || [];
    const glState = app.gaudLineGlossary[key] || null;
    const normStr = String(displayLa || '').normalize('NFC');
    const rx = /\p{L}[\p{L}\p{M}]*/gu;
    let out = '';
    let lastIdx = 0;
    let wordIdx = 0;
    let m;
    while ((m = rx.exec(normStr)) !== null) {
      if (m.index > lastIdx) out += escapeHtml(normStr.slice(lastIdx, m.index));
      const tok = m[0];
      const entry = entries[wordIdx];
      const isSelected = !!(glState && (
        (glState.mode === 'word' && glState.wordIdx === wordIdx) ||
        (glState.mode === 'all' && glState.highlightIdx === wordIdx)
      ));
      const wordTitle = (entry && !(app.gaudMode === 'hide-ru' && !app.gaudRevealedLines[key]))
        ? ` title="${escapeHtml(entry.ctx)}"`
        : '';
      // Keep immediately attached trailing punctuation (, ; : . ! ?) non-breaking with its word (prevents orphan comma on 320px!)
      let endIdx = rx.lastIndex;
      let trail = '';
      while (endIdx < normStr.length && /[,;:.!?]/.test(normStr[endIdx])) {
        trail += normStr[endIdx++];
      }
      const btnHtml = `<button type="button" class="lm-word-btn${isSelected ? ' is-selected' : ''}" data-gaud-word="${key}:${wordIdx}" aria-expanded="${isSelected}"${wordTitle}>${formatLatinText(tok)}</button>`;
      out += trail ? `<span class="lm-word-unit">${btnHtml}${escapeHtml(trail)}</span>` : btnHtml;
      wordIdx++;
      lastIdx = endIdx;
      rx.lastIndex = endIdx;
    }
    if (lastIdx < normStr.length) out += escapeHtml(normStr.slice(lastIdx));
    return out;
  }

  function markGaudWordTipSeen() {
    dismissSectionTip('gaudeamus');
  }

  function buildWordGrammarBodyHtml(entry) {
    const isEn = app.lang === 'en';
    return `
      <div><strong>${isEn ? 'Dictionary form:' : 'Словарная форма:'}</strong> <span class="font-latin">${formatLatinText(entry.dict)}</span></div>
      <div><strong>${isEn ? 'Part of speech:' : 'Часть речи:'}</strong> ${escapeHtml(entry.pos)}</div>
      <div><strong>${isEn ? 'Form in line:' : 'Форма в строке:'}</strong> ${escapeHtml(entry.form)}</div>
      ${entry.usage ? `<div>${formatLatinText(entry.usage)}</div>` : ''}
    `;
  }

  function buildLineGlossaryHtml(st, line, key, hideRu) {
    const glState = app.gaudLineGlossary[key];
    const entries = GAUD_GLOSSARY[key] || [];
    if (!glState || !entries.length) return '';

    const isEn = app.lang === 'en';
    const masked = hideRu && !glState.revealedInHideRu;

    if (glState.mode === 'word') {
      const wi = Math.max(0, Math.min(entries.length - 1, glState.wordIdx || 0));
      const entry = entries[wi];
      return `
        <div class="lm-line-glossary" role="region" aria-label="${isEn ? `Word translation for line ${st.stanza}.${line.lineNo}` : `Перевод слова строки ${st.stanza}.${line.lineNo}`}">
          <div class="lm-gloss-head">
            <div class="lm-gloss-row-head">
              <span class="lm-word-card-word font-latin">${formatLatinText(entry.w)}</span>
              ${entry.tr ? `<span class="lm-word-card-tr tr-line">[${formatTranscription(entry.tr)}]</span>` : ''}
            </div>
            <button type="button" data-gaud-gloss-close="${key}" class="lm-icon-btn" style="margin:-6px -6px -6px 0;" aria-label="${isEn ? 'Hide word translation' : 'Скрыть перевод слова'}">
              ${ICO.svg('x', 'lm-ico lm-ico-sm')}
            </button>
          </div>
          ${masked ? `
            <div class="lm-word-hint-badge">${isEn ? 'Hint · line translation hidden' : 'Подсказка · перевод строки скрыт'}</div>
            <div class="lm-word-card-meta">${escapeHtml(entry.pos)} · ${escapeHtml(entry.form)}</div>
            <button type="button" data-gaud-gloss-reveal="${key}" class="lm-btn lm-btn-surface" style="align-self:flex-start;">${isEn ? 'Show word meaning' : 'Показать перевод слова'}</button>
          ` : `
            ${hideRu ? `<div class="lm-word-hint-badge">${isEn ? 'Hint · line translation hidden' : 'Подсказка · перевод строки скрыт'}</div>` : ''}
            <div class="lm-word-card-ctx">${escapeHtml(entry.ctx)}</div>
            ${entry.idiom ? `<div class="lm-word-card-idiom">${escapeHtml(entry.idiom)}</div>` : ''}
            <details class="lm-details lm-word-details">
              <summary>${isEn ? 'Grammar & dictionary form' : 'Грамматика и словарная форма'}</summary>
              <div class="lm-word-grammar-body">${buildWordGrammarBodyHtml(entry)}</div>
            </details>
          `}
          <div class="lm-word-card-nav">
            <div class="lm-word-nav-group">
              <button type="button" data-gaud-gloss-step="${key}:-1" class="lm-word-nav-btn" ${wi <= 0 ? 'disabled' : ''} aria-label="${isEn ? 'Previous word in line' : 'Предыдущее слово в строке'}">
                ${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Prev' : 'Пред.'}</span>
              </button>
              <span class="lm-word-nav-pos">${wi + 1} / ${entries.length}</span>
              <button type="button" data-gaud-gloss-step="${key}:1" class="lm-word-nav-btn" ${wi >= entries.length - 1 ? 'disabled' : ''} aria-label="${isEn ? 'Next word in line' : 'Следующее слово в строке'}">
                <span>${isEn ? 'Next' : 'След.'}</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
              </button>
            </div>
            <button type="button" data-gaud-gloss-all="${key}" class="lm-word-nav-btn">${isEn ? `All (${entries.length})` : `Все (${entries.length})`}</button>
          </div>
        </div>`;
    }

    // Mode 'all': full per-line word-by-word translation directly under THIS line!
    return `
      <div class="lm-line-glossary" role="region" aria-label="${isEn ? `Word-by-word translation for line ${st.stanza}.${line.lineNo}` : `Пословный перевод строки ${st.stanza}.${line.lineNo}`}">
        <div class="lm-gloss-head">
          <span class="lm-gloss-title-label">${isEn ? 'Word-by-word breakdown' : 'Пословный перевод строки'}</span>
          <button type="button" data-gaud-gloss-close="${key}" class="lm-icon-btn" style="margin:-6px -6px -6px 0;" aria-label="${isEn ? `Collapse breakdown for line ${st.stanza}.${line.lineNo}` : `Свернуть пословный перевод строки ${st.stanza}.${line.lineNo}`}">
            ${ICO.svg('x', 'lm-ico lm-ico-sm')}
          </button>
        </div>
        ${masked ? `
          <div class="lm-word-hint-badge">${isEn ? 'Hint · literary line translation hidden' : 'Подсказка · литературный перевод строки скрыт'}</div>
          <div class="lm-gloss-list">
            ${entries.map((entry, idx) => `
              <div class="lm-gloss-row ${glState.highlightIdx === idx ? 'is-highlighted' : ''}">
                <div class="lm-gloss-row-head">
                  <span class="lm-word-card-word font-latin">${formatLatinText(entry.w)}</span>
                  <span class="lm-word-card-meta">${escapeHtml(entry.pos)} · ${escapeHtml(entry.form)}</span>
                </div>
              </div>`).join('')}
          </div>
          <button type="button" data-gaud-gloss-reveal="${key}" class="lm-btn lm-btn-surface" style="align-self:flex-start;">${isEn ? 'Show word meanings' : 'Показать переводы слов строки'}</button>
        ` : `
          ${hideRu ? `<div class="lm-word-hint-badge">${isEn ? 'Hint · literary line translation hidden' : 'Подсказка · литературный перевод строки скрыт'}</div>` : ''}
          <div class="lm-gloss-list">
            ${entries.map((entry, idx) => `
              <div class="lm-gloss-row ${glState.highlightIdx === idx ? 'is-highlighted' : ''}">
                <div class="lm-gloss-row-head">
                  <span class="lm-word-card-word font-latin">${formatLatinText(entry.w)}</span>
                  ${entry.tr ? `<span class="lm-word-card-tr tr-line">[${formatTranscription(entry.tr)}]</span>` : ''}
                  <span style="color:var(--muted);">—</span>
                  <span class="lm-word-card-ctx">${escapeHtml(entry.ctx)}</span>
                </div>
                ${entry.idiom ? `<div class="lm-word-card-idiom">${escapeHtml(entry.idiom)}</div>` : ''}
                <details class="lm-details lm-word-details" ${glState.highlightIdx === idx ? 'open' : ''}>
                  <summary>${isEn ? 'Grammar & dictionary form' : 'Грамматика и словарная форма'}</summary>
                  <div class="lm-word-grammar-body">${buildWordGrammarBodyHtml(entry)}</div>
                </details>
              </div>`).join('')}
          </div>
        `}
      </div>`;
  }

  function buildGaudeamusLineNoteHtml(st, line, isEn) {
    return `
      <div class="lm-inline-note" style="margin-top:0;">
        ${line.singingNote ? `<div>${formatLatinText(line.singingNote)}</div>` : ''}
        ${(st.stanza === 3 && line.lineNo === 2 && line.docxStressed) ? `<div style="margin-top:4px;">${isEn ? 'In MSU course handout:' : 'В учебном конспекте курса:'} <span class="font-latin" style="font-weight:600;">${formatLatinText(line.docxStressed)}</span></div>` : ''}
        ${(st.stanza === 4 && line.lineNo === 4 && line.docxStressed) ? `<div style="margin-top:4px;">${isEn ? 'In MSU course handout:' : 'В учебном конспекте курса:'} <span class="font-latin" style="font-weight:600;">${formatLatinText(line.docxStressed)}</span></div>` : ''}
      </div>`;
  }

  function buildGaudeamusLineHtml(st, line, audioSt) {
    const isEn = app.lang === 'en';
    const key = `${st.stanza}-${line.lineNo}`;
    const singKey = `${st.stanza}:${line.lineNo}`;
    const peeked = !!app.gaudRevealedLines[key];
    const hideLa = app.gaudMode === 'train-la' && !peeked;
    const hideRu = app.gaudMode === 'hide-ru' && !peeked;
    const noteOpen = !!app.gaudOpenNoteKeys[key];
    const entries = GAUD_GLOSSARY[key] || [];
    const glState = app.gaudLineGlossary[key] || null;
    const glossAllOpen = !!(glState && glState.mode === 'all');
    const glossAnyOpen = !!glState;

    let displayLa = line.latin;
    if (app.gaudShowStress) {
      displayLa = app.gaudShowDocxAccents
        ? (line.stressedSlide || line.docxStressed || line.normativeLatin || line.latin)
        : (line.normativeLatin || line.stressedSlide || line.latin);
    }
    const displayTr = app.gaudShowDocxAccents ? line.tr : (line.normativeTr || line.tr);
    const bisText = line.bisSlide ? ' (bis)' : '';
    const hasNote = !!(line.singingNote || (st.stanza === 3 && line.lineNo === 2) || (st.stanza === 4 && line.lineNo === 4));
    const showLineBar = (!hideLa && entries.length > 0) || hasNote;
    const chev = ICO.svg('chevron-down', 'lm-chip-chev-svg');

    const isActiveLine = app.activeSingingKey === singKey;
    return `
      <div class="lm-gaud-line ${isActiveLine ? `is-singing${app.isAudioPaused ? ' is-paused' : ''}` : ''}" data-gaud-line="${singKey}"${isActiveLine ? ` aria-current="true" data-play-mode="${app.activeSingingMode || 'vocal'}"` : ''}>
        <div class="lm-gaud-line-top">
          <div class="lm-gaud-line-main">
            <div class="lm-mask-slot" data-gaud-la-slot="${key}">
              ${hideLa ? `
                <button type="button" data-gaud-peek="${key}" aria-expanded="false" class="lm-hidden-trigger" style="margin-bottom:4px;">
                  <span style="display:inline-flex;align-items:center;gap:6px;">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>${isEn ? `Show line ${line.lineNo}` : `Показать строку ${line.lineNo}`}</span></span>
                  ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
                </button>
              ` : `
                <div>
                  <div class="lm-gaud-line-la">${buildInteractiveLatinHtml(displayLa, st.stanza, line.lineNo)}${bisText ? `<span style="font-family:var(--font-ui);font-size:11.5px;font-weight:700;color:var(--accent-text);">${bisText}</span>` : ''}</div>
                  <div class="tr-line">[${formatTranscription(displayTr)}]</div>
                  ${app.gaudMode === 'train-la' ? `<button type="button" data-gaud-peek="${key}" class="lm-rehide-btn">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Hide line' : 'Скрыть строку'}</span></button>` : ''}
                </div>
              `}
            </div>

            <div class="lm-mask-slot" data-gaud-ru-slot="${key}">
              ${hideRu ? `
                <button type="button" data-gaud-peek="${key}" aria-expanded="false" class="lm-hidden-trigger" style="margin:6px 0 0;">
                  <span style="display:inline-flex;align-items:center;gap:6px;">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Show translation' : 'Показать перевод'}</span></span>
                  ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
                </button>
              ` : `
                <div class="lm-gaud-line-ru">
                  ${escapeHtml(line.ru)}
                  ${app.gaudMode === 'hide-ru' ? `<div><button type="button" data-gaud-peek="${key}" class="lm-rehide-btn">${ICO.svg('eye-off', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Hide translation' : 'Скрыть перевод'}</span></button></div>` : ''}
                </div>
              `}
            </div>
          </div>

          <div class="lm-gaud-line-actions">
            <button type="button" data-gaud-read-line="${singKey}" class="lm-line-ghost-btn" aria-label="${isEn ? `Read line ${st.stanza}.${line.lineNo} (standard Latin)` : `Прочитать строку ${st.stanza}.${line.lineNo} (нормативная латынь)`}" title="${isEn ? 'Read line' : 'Прочитать строку'}">
              ${ICO.svg('volume-2', 'lm-ico')}
            </button>
            ${audioSt.vocalAvailable ? `
              <button type="button" data-gaud-sing-line="${singKey}" class="lm-line-ghost-btn is-vocal" aria-label="${isEn ? `Sing line ${st.stanza}.${line.lineNo}` : `Как поётся строка ${st.stanza}.${line.lineNo}`}" title="${isEn ? 'Hear sung line' : 'Как поётся строка'}">
                ${ICO.svg('music', 'lm-ico')}
              </button>` : ''}
          </div>
        </div>

        ${showLineBar ? `
          <div class="lm-gaud-line-bar">
            ${(!hideLa && entries.length > 0) ? `
              <button type="button" data-gaud-gloss-toggle="${key}" aria-expanded="${glossAllOpen}" class="lm-line-chip ${glossAllOpen ? 'is-open' : ''} ${hideRu && !glossAllOpen ? 'is-masked' : ''}">
                <span class="lm-chip-pill">
                  ${hideRu && !glossAllOpen ? ICO.svg('eye-off', 'lm-ico lm-chip-ico') : ICO.svg('book-open', 'lm-ico lm-chip-ico')}
                  <span>${isEn ? 'Words' : 'Пословно'}</span>
                  <span class="lm-chip-count">${entries.length}</span>
                  ${chev}
                </span>
              </button>` : ''}
            ${hasNote ? `
              <button type="button" data-gaud-note="${key}" aria-expanded="${noteOpen}" class="lm-line-chip ${noteOpen ? 'is-open' : ''}" title="${isEn ? 'Normative stress vs sung rhythm notes' : 'Различия нормативного ударения и пения'}">
                <span class="lm-chip-pill">
                  ${ICO.svg('info', 'lm-ico lm-chip-ico')}
                  <span>${isEn ? 'Note' : 'Примечание'}</span>
                  ${chev}
                </span>
              </button>` : ''}
          </div>` : ''}

        <div class="lm-accordion-wrap${!hideLa && glossAnyOpen ? ' is-open' : ''}" data-gaud-gloss-acc="${key}" aria-hidden="${hideLa || !glossAnyOpen}"${!hideLa && glossAnyOpen ? '' : ' inert'}>
          <div class="lm-accordion-inner" data-gaud-gloss-inner="${key}" style="padding-top:4px;">
            ${!hideLa && glossAnyOpen ? buildLineGlossaryHtml(st, line, key, hideRu) : ''}
          </div>
        </div>

        ${hasNote ? `
          <div class="lm-accordion-wrap lm-note-acc${noteOpen ? ' is-open' : ''}" data-gaud-note-acc="${key}" aria-hidden="${!noteOpen}"${noteOpen ? '' : ' inert'}>
            <div class="lm-accordion-inner" data-gaud-note-inner="${key}" style="padding-top:4px;">
              ${noteOpen ? buildGaudeamusLineNoteHtml(st, line, isEn) : ''}
            </div>
          </div>` : ''}
      </div>`;
  }

  function patchGaudeamusLine(stanzaNo, lineNo, focusSelector) {
    const st = GAUDEAMUS.find(x => x.stanza === stanzaNo);
    const line = st && st.lines.find(l => l.lineNo === lineNo);
    const existing = document.querySelector(`[data-gaud-line="${stanzaNo}:${lineNo}"]`);
    if (!st || !line || !existing) return;
    const activeTid = getPreferredVocalTrackId();
    const audioSt = GAUD_AUDIO.getStanzaInfo(st.stanza, activeTid);
    const tpl = document.createElement('template');
    tpl.innerHTML = buildGaudeamusLineHtml(st, line, audioSt).trim();
    const fresh = tpl.content.firstElementChild;
    existing.className = fresh.className;
    if (fresh.hasAttribute('aria-current')) existing.setAttribute('aria-current', fresh.getAttribute('aria-current'));
    else existing.removeAttribute('aria-current');
    if (fresh.dataset.playMode) existing.dataset.playMode = fresh.dataset.playMode;
    else delete existing.dataset.playMode;
    existing.innerHTML = fresh.innerHTML;
    if (focusSelector) {
      const target = existing.querySelector(focusSelector);
      if (target) try { target.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function renderGaudeamus() {
    const isEn = app.lang === 'en';
    const container = document.getElementById('gaud-container');
    const activeTid = getPreferredVocalTrackId();
    const activeTrack = GAUD_AUDIO.TRACKS[activeTid];
    const activeDisp = getGaudTrackDisplay(activeTid, isEn);
    const list = app.gaudActiveStanza === 0
      ? GAUDEAMUS
      : GAUDEAMUS.filter(st => st.stanza === app.gaudActiveStanza);

    container.innerHTML = list.map((st) => {
      const mastered = app.gaudStanzaStatus[st.stanza] === 'mastered';
      const audioSt = GAUD_AUDIO.getStanzaInfo(st.stanza, activeTid);
      const altList = (!audioSt.vocalAvailable && audioSt.alternatives && audioSt.alternatives.length)
        ? audioSt.alternatives.map(tid => GAUD_AUDIO.TRACKS[tid]).filter(Boolean)
        : [];
      const altTrack = altList[0] || null;
      const trackBadge = audioSt.vocalAvailable && activeTrack
        ? `<span class="lm-sem-tag">${isEn ? `Vocals ${escapeHtml(activeDisp.year)}` : `Вокал ${escapeHtml(activeTrack.year)}`}</span>`
        : (altList.length
          ? `<span class="lm-sem-tag">${isEn ? `In ${escapeHtml(altList.map(t => getGaudTrackDisplay(t.id, true).year).join(' / '))}` : `Есть в ${escapeHtml(altList.map(t => t.year).join(' / '))}`}</span>`
          : `<span class="lm-sem-tag">${isEn ? 'Reading only' : 'Только чтение'}</span>`);

      const unavailText = isEn
        ? (altList.length
          ? `Stanza ${st.stanza} is not sung in the ${activeDisp.year} recording.`
          : `No open-licensed vocal recording for Stanza ${st.stanza} yet — use Read.`)
        : (audioSt.unavailableReason || '');

      return `
        <article data-stanza="${st.stanza}" class="lm-card ${mastered ? 'is-mastered' : ''}">
          <div class="lm-gaud-stanza-head">
            <div class="lm-card-meta">
              <span class="lm-id-tag">${isEn ? `Stanza ${st.stanza}` : `Куплет ${st.stanza}`}</span>
              ${trackBadge}
            </div>
            <div class="lm-gaud-stanza-actions">
              <button type="button" data-gaud-read-stanza="${st.stanza}" class="lm-btn lm-btn-surface" title="${isEn ? 'Read full stanza (standard Latin)' : 'Прочитать весь куплет (нормативная латынь)'}">
                ${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Read' : 'Прочитать'}</span>
              </button>
              <button type="button" data-gaud-sing-stanza="${st.stanza}" ${audioSt.vocalAvailable ? '' : 'disabled'}
                class="lm-btn ${audioSt.vocalAvailable ? 'lm-btn-primary' : 'lm-btn-surface'}"
                title="${audioSt.vocalAvailable ? escapeHtml((isEn ? 'Sung recording (' + activeDisp.year + ')' : 'Вокальное исполнение куплета (' + activeTrack.year + ')')) : escapeHtml(unavailText || (isEn ? 'Vocal recording unavailable' : 'Вокальная запись недоступна'))}">
                ${ICO.svg('music', 'lm-ico lm-ico-sm')}<span>${audioSt.vocalAvailable ? (isEn ? 'Sing' : 'Как поётся') : (isEn ? 'No vocal' : 'Нет в записи')}</span>
              </button>
              <button type="button" data-gaud-master="${st.stanza}" class="lm-act-btn ${mastered ? 'is-mastered' : ''}" aria-pressed="${mastered}">
                ${ICO.svg(mastered ? 'mark-learned-on' : 'mark-learned', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Mastered' : 'Выучил'}</span>
              </button>
            </div>
          </div>

          ${(!audioSt.vocalAvailable && altList.length) ? `
            <div class="lm-gaud-alt-bar">
              <span>${escapeHtml(unavailText)}</span>
              <div style="display:inline-flex;flex-wrap:wrap;gap:6px;">
                ${altList.map(at => `
                  <button type="button" data-gaud-switch-track="${at.id}:${st.stanza}" class="lm-gaud-alt-btn">
                    ${ICO.svg('music', 'lm-ico lm-ico-sm')}<span>${isEn ? `Switch to ${escapeHtml(getGaudTrackDisplay(at.id, true).year)}` : `Переключить на ${escapeHtml(at.year)}`}</span>
                  </button>`).join('')}
              </div>
            </div>` : ''}
          ${(!audioSt.vocalAvailable && !altTrack) ? `<div style="margin-bottom:8px;font-size:12.5px;color:var(--muted);">${isEn ? 'No open-licensed (PD/CC) vocal recording of Stanza 6 is available yet — standard spoken Latin reading is provided.' : 'Свободной вокальной записи 6-го куплета (PD/CC) пока нет — доступно нормативное учебное чтение.'}</div>` : ''}

          <div class="lm-gaud-lines">
            ${st.lines.map(line => buildGaudeamusLineHtml(st, line, audioSt)).join('')}
          </div>
        </article>`;
    }).join('');
  }

  // ==========================================================================
  // TAB 5: ЧТЕНИЕ (PHONETICS)
  // ==========================================================================
  const PHONETICS_RULES = [
    {
      title: { ru: 'Буква C — [ц] или [к]', en: 'Letter C — [ts] or [k]' },
      desc: { ru: 'Перед e, i, y и дифтонгами ae, oe читается как [ц]. В остальных случаях — как [к].', en: 'Before e, i, y, ae, oe pronounced [ts]. Elsewhere pronounced [k].' },
      exampleIds: [8, 31, 69]
    },
    {
      title: { ru: 'Сочетание ti + гласная → [ци]', en: 'ti + vowel → [tsi]' },
      desc: { ru: 'Слог ti перед гласной читается как [ци]. Исключение: после s, t, x и под ударением — [ти].', en: 'Before a vowel, ti reads [tsi]. Exceptions: after s, t, x or when stressed — [ti].' },
      exampleIds: [1, 48, 179]
    },
    {
      title: { ru: 'Дифтонги ae, oe → [э] и au → [ау]', en: 'Diphthongs ae, oe → [e] and au → [au]' },
      desc: { ru: 'Двугласные ae и oe сливаются в [э] (кроме раздельного oë — poë́tĭca). Дифтонг au произносится в один слог [ау].', en: 'Diphthongs ae and oe merge into [e] (unless split by trema: oë). Diphthong au is one syllable [au].' },
      exampleIds: [4, 16, 104]
    },
    {
      title: { ru: 'Буква S между гласными → [з]', en: 'Intervocalic S → [z]' },
      desc: { ru: 'Между двумя гласными буква s озвончается в [з]. В начале слова, перед согласной и при ss — глухо [с].', en: 'Between two vowels, s voices to [z]. Initially, before a consonant, and in ss — voiceless [s].' },
      exampleIds: [27, 131, 171]
    },
    {
      title: { ru: 'Диграфы ch, ph, th, rh и буква H', en: 'Digraphs ch, ph, th, rh & letter H' },
      desc: { ru: 'ch → [х], ph → [ф], th → [т], rh → [р]. Отдельная h даёт придыхательный звук [г / х].', en: 'ch → [kh], ph → [f], th → [t], rh → [r]. Standalone h is aspirated [h].' },
      exampleIds: [10, 47, 58, 81]
    },
    {
      title: { ru: 'Сочетания qu → [кв], ngu → [нгв], su → [св]', en: 'Clusters qu → [kv], ngu → [ngv], su → [sv]' },
      desc: { ru: 'Перед гласной u после q, ng (а также в словах consuetūdo, suāvis) читается как [в].', en: 'Before a vowel, u after q, ng (and in consuetūdo, suāvis) is pronounced [v].' },
      exampleIds: [14, 103, 37]
    },
    {
      title: { ru: 'Мягкое L и энклитика -que', en: 'Soft L & enclitic -que' },
      desc: { ru: 'Латинское l мягкое перед согласными и в конце слова ([ль]). Энклитика -que перетягивает ударение на предыдущий слог.', en: 'Latin l is palatalized before consonants and word-finally. Enclitic -que pulls stress to the preceding syllable.' },
      exampleIds: [7, 45, 197]
    },
    {
      title: { ru: 'Правило ударения в латыни', en: 'Latin Stress Rule' },
      desc: { ru: 'В 2-сложных словах ударение на 1-м слоге. В словах от 3 слогов — на 2-м с конца, если он долгий, иначе на 3-м.', en: 'Two-syllable words stress the 1st syllable. Longer words stress the 2nd from the end if long, else the 3rd.' },
      exampleIds: [18, 146, 180]
    }
  ];

  function renderPhonetics() {
    if (courseCtrl) courseCtrl.render();
    const grid = document.getElementById('phonetics-grid');
    const langKey = app.lang === 'en' ? 'en' : 'ru';
    if (grid.dataset.renderedLang === langKey) return;
    grid.dataset.renderedLang = langKey;
    grid.innerHTML = PHONETICS_RULES.map(rule => {
      const examples = rule.exampleIds.map(id => APHORISMS.find(x => x.id === id)).filter(Boolean);
      const rTitle = rule.title[langKey] || rule.title.ru;
      const rDesc = rule.desc[langKey] || rule.desc.ru;
      return `
        <div class="lm-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
          <div>
            <h3 style="font-size:15px;font-weight:700;color:var(--accent-text);">${escapeHtml(rTitle)}</h3>
            <p style="margin-top:5px;font-size:13px;color:var(--muted);">${escapeHtml(rDesc)}</p>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${examples.map(ex => `
              <button type="button" data-phon-play="${ex.id}" class="lm-phon-ex" aria-label="${langKey === 'en' ? 'Play' : 'Прослушать'} #${ex.id} ${escapeHtml(ex.plain)}">
                <div style="flex:1 1 auto;min-width:0;overflow:hidden;">
                  <div class="font-latin" style="font-size:14.5px;font-weight:600;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${ex.id} · ${formatLatinText(ex.latin)}</div>
                  <div class="tr-line" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">[${formatTranscription(ex.tr)}]</div>
                </div>
                <span class="lm-icon-btn" style="min-width:36px;min-height:36px;flex-shrink:0;pointer-events:none;">${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}</span>
              </button>`).join('')}
          </div>
        </div>`;
    }).join('');
  }

  // --- Actionable Interactive Study Statistics Hub (@ephraimduncan/stats-cards-with-links #4402) ---
  function openStatsModal(triggerEl) {
    const p = LatinState.computeProgressStats(APHORISMS, app.status, app.reviewLog);
    const totalPct = Math.round((p.requiredMastered / Math.max(1, p.requiredTotal)) * 100);
    const reviewCount = APHORISMS.filter(it => app.status[it.id] === 'review').length;
    const reviewPct = Math.round((reviewCount / Math.max(1, p.requiredTotal)) * 100);
    const sem1Pct = Math.round((p.sem1.mastered / Math.max(1, p.sem1.total)) * 100);
    const sem2Pct = Math.round((p.sem2.mastered / Math.max(1, p.sem2.total)) * 100);
    const starCount = Object.keys(app.starred).length;
    const gaudCount = GAUDEAMUS.filter(st => app.gaudStanzaStatus[st.stanza] === 'mastered').length;
    const gaudPct = Math.round((gaudCount / 7) * 100);
    const lessonsTotal = (window.LatinCourseLessons && window.LatinCourseLessons.LESSONS) ? window.LatinCourseLessons.LESSONS.length : 25;
    const lessonsDone = Object.keys(app.courseLessonMastered || {}).length;
    const lessonsPct = Math.round((lessonsDone / Math.max(1, lessonsTotal)) * 100);
    const krTotal = (window.LatinCourseData && window.LatinCourseData.EXERCISES) ? window.LatinCourseData.EXERCISES.length : 52;
    const krDone = Object.keys(app.courseMastered || {}).length;

    const isEn = app.lang === 'en';
    const chev = ICO.svg('chevron-right', 'lm-ico lm-ico-sm');
    const body = document.getElementById('stats-modal-body');
    body.innerHTML = `
      <div class="lm-stats-hero">
        <div class="lm-stats-hero-top">
          <div class="lm-stats-hero-val">${p.requiredMastered} <span>/ ${p.requiredTotal}</span></div>
          <span class="lm-stats-hero-pct">${totalPct}%</span>
        </div>
        <div class="lm-stats-dualbar" role="progressbar" aria-valuenow="${totalPct}" aria-valuemin="0" aria-valuemax="100" aria-label="${isEn ? 'Mastered aphorisms progress' : 'Прогресс изучения афоризмов'}">
          <span class="lm-stats-dualbar-ok" style="width:${totalPct}%"></span>
          <span class="lm-stats-dualbar-warn" style="width:${Math.min(100 - totalPct, reviewPct)}%"></span>
        </div>
        <div class="lm-stats-hero-meta">
          <span>${isEn ? 'Mastered aphorisms' : 'Выучено афоризмов'}${reviewCount > 0 ? ` · ${isEn ? `In review: ${reviewCount}` : `На повторе: ${reviewCount}`}` : ''}</span>
          <span>${isEn ? 'Streak:' : 'Серия:'} <strong style="color:var(--ink);">${app.streak}</strong></span>
        </div>
      </div>

      <div class="lm-stats-grid">
        <button type="button" class="lm-stat-link-card" data-stats-jump="sem1">
          <div class="lm-stat-card-top">
            <div class="lm-stat-val">${p.sem1.mastered} / ${p.sem1.total}</div>
            <span class="lm-stat-arrow" aria-hidden="true">${chev}</span>
          </div>
          <div class="lm-stat-lbl">${isEn ? `Semester 1 (${sem1Pct}%)` : `1 семестр (${sem1Pct}%)`}</div>
          <div class="lm-stat-bar-track"><span class="lm-stat-bar-fill is-ok" style="width:${sem1Pct}%"></span></div>
        </button>

        <button type="button" class="lm-stat-link-card" data-stats-jump="sem2">
          <div class="lm-stat-card-top">
            <div class="lm-stat-val">${p.sem2.mastered} / ${p.sem2.total}</div>
            <span class="lm-stat-arrow" aria-hidden="true">${chev}</span>
          </div>
          <div class="lm-stat-lbl">${isEn ? `Semester 2 (${sem2Pct}%)` : `2 семестр (${sem2Pct}%)`}</div>
          <div class="lm-stat-bar-track"><span class="lm-stat-bar-fill is-ok" style="width:${sem2Pct}%"></span></div>
        </button>

        <button type="button" class="lm-stat-link-card" data-stats-jump="due">
          <div class="lm-stat-card-top">
            <div class="lm-stat-val" style="${p.dueCount > 0 ? 'color:var(--warn);' : ''}">${p.dueCount}</div>
            <span class="lm-stat-arrow" aria-hidden="true">${chev}</span>
          </div>
          <div class="lm-stat-lbl">${isEn ? 'Due for review' : 'Пора повторить'}</div>
          <div class="lm-stat-sub">${p.dueCount > 0 ? (isEn ? 'Open trainer →' : 'Открыть тренажёр') : ((p.requiredMastered > 0 || reviewCount > 0) ? (isEn ? 'All caught up' : 'Всё повторено') : (isEn ? 'Not started' : 'Пока нет'))}</div>
        </button>

        <button type="button" class="lm-stat-link-card" data-stats-jump="starred">
          <div class="lm-stat-card-top">
            <div class="lm-stat-val">${starCount}</div>
            <span class="lm-stat-arrow" aria-hidden="true">${chev}</span>
          </div>
          <div class="lm-stat-lbl">${isEn ? 'Marked difficult' : 'Трудные фразы'}</div>
          <div class="lm-stat-sub">${starCount > 0 ? (isEn ? 'Review list' : 'К списку') : (isEn ? 'None marked' : 'Пока нет')}</div>
        </button>

        <button type="button" class="lm-stat-link-card" data-stats-jump="gaudeamus">
          <div class="lm-stat-card-top">
            <div class="lm-stat-val">${gaudCount} / 7</div>
            <span class="lm-stat-arrow" aria-hidden="true">${chev}</span>
          </div>
          <div class="lm-stat-lbl">${isEn ? 'Gaudeamus stanzas' : 'Гимн Gaudeamus'}</div>
          <div class="lm-stat-bar-track"><span class="lm-stat-bar-fill" style="width:${gaudPct}%"></span></div>
        </button>

        <button type="button" class="lm-stat-link-card" data-stats-jump="course">
          <div class="lm-stat-card-top">
            <div class="lm-stat-val">${lessonsDone} / ${lessonsTotal}</div>
            <span class="lm-stat-arrow" aria-hidden="true">${chev}</span>
          </div>
          <div class="lm-stat-lbl">${isEn ? 'Course lessons' : 'Уроки курса'}</div>
          <div class="lm-stat-sub">${isEn ? `KR drills: ${krDone}/${krTotal}` : `Задачи КР: ${krDone}/${krTotal}`}</div>
          <div class="lm-stat-bar-track"><span class="lm-stat-bar-fill is-ok" style="width:${lessonsPct}%"></span></div>
        </button>
      </div>

      ${p.dueCount > 0 ? `
        <div style="display:flex;justify-content:flex-end;padding-top:4px;">
          <button type="button" id="stats-go-due" class="lm-btn lm-btn-primary" style="width:100%;">${isEn ? `Review ${p.dueCount} due cards now` : `Повторить сейчас (${p.dueCount})`}</button>
        </div>` : ''}
    `;

    const statsModalEl = document.getElementById('stats-modal');
    body.querySelectorAll('[data-stats-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dest = btn.dataset.statsJump;
        closeModal(statsModalEl, { skipReturnFocus: true });
        if (dest === 'sem1') {
          applySemester('sem1', false);
          applyRange('all', false);
          setTab('learn', true);
        } else if (dest === 'sem2') {
          applySemester('sem2', false);
          applyRange('all', false);
          setTab('learn', true);
        } else if (dest === 'due') {
          applySemester('all', false);
          setTab('practice', true);
          applyRange(p.dueCount > 0 ? 'due' : 'all', true);
        } else if (dest === 'starred') {
          setTab('learn', true);
          applySemester('all', false);
          applyRange(starCount > 0 ? 'starred' : 'all', true);
        } else if (dest === 'gaudeamus') {
          setTab('gaudeamus', true);
        } else if (dest === 'course') {
          setTab('phonetics', true);
        }
      });
    });
    const dueBtn = document.getElementById('stats-go-due');
    if (dueBtn) {
      dueBtn.addEventListener('click', () => {
        closeModal(statsModalEl, { skipReturnFocus: true });
        applySemester('all', false);
        setTab('practice', true);
        applyRange('due', true);
      });
    }
    openModal(statsModalEl, triggerEl);
  }

  // --- Navigation & Position Helpers ---
  function captureLearnPosition() {
    if (app.tab !== 'learn') return;
    app.scrollY = Math.max(0, Math.round(window.scrollY || 0));
    const cards = document.querySelectorAll('#learn-container article[data-item-id]');
    let bestId = null;
    for (const el of cards) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom >= 130) {
        bestId = Number(el.dataset.itemId);
        break;
      }
    }
    if (bestId) app.lastLearnId = bestId;
  }

  function hideResumeBar() {
    const bar = document.getElementById('resume-bar');
    if (bar) bar.classList.add('hidden');
    document.body.classList.remove('has-resume-dock');
    syncHideBarTip();
  }

  function renderCurrentTab() {
    if (app.tab === 'learn') renderLearn();
    else if (app.tab === 'practice') renderPractice();
    else if (app.tab === 'exam') renderExam();
    else if (app.tab === 'gaudeamus') renderGaudeamus();
    else if (app.tab === 'phonetics') renderPhonetics();
  }

  function clearCardDrawerOverrides(kind) {
    Object.keys(app.openCardDrawers).forEach(id => {
      if (app.openCardDrawers[id] && kind in app.openCardDrawers[id]) {
        delete app.openCardDrawers[id][kind];
      }
    });
  }

  function closeGaudPopovers() {
    app.gaudPlayerOptsOpen = false;
    app.gaudTextOptsOpen = false;
    const pPop = document.getElementById('gaud-player-opts-popover');
    const pBtn = document.getElementById('gaud-player-opts-btn');
    if (pPop) closePopoverAnimated(pPop);
    if (pBtn) pBtn.setAttribute('aria-expanded', 'false');
    const tPop = document.getElementById('gaud-text-opts-popover');
    const tBtn = document.getElementById('gaud-text-opts-btn');
    if (tPop) tPop.classList.add('is-collapsed-mobile');
    if (tBtn) tBtn.setAttribute('aria-expanded', 'false');
  }

  const TAB_ORDER = ['learn', 'practice', 'exam', 'gaudeamus', 'phonetics'];
  let navIndicatorReady = false;
  let navIndicatorRaf = 0;
  let navAnimatingUntil = 0;
  let navPendingResyncTimer = 0;
  let lastNavWidth = 0;
  let lastNavTabKey = null;

  function syncNavIndicator(animate) {
    const nav = document.getElementById('primary-nav') || document.querySelector('.lm-nav');
    const ind = document.getElementById('nav-active-indicator');
    if (!nav || !ind) return;
    const activeBtn = nav.querySelector('.lm-nav-tab.is-active');
    if (!activeBtn) return;
    const w = activeBtn.offsetWidth;
    if (w <= 0) return;
    const x = activeBtn.offsetLeft;
    const navW = nav.clientWidth;
    const tabKey = activeBtn.dataset.tab || '';
    const changedTab = !!(lastNavTabKey && lastNavTabKey !== tabKey);
    const useAnim = !!animate && navIndicatorReady && changedTab && !isReducedMotion();
    lastNavWidth = navW;
    lastNavTabKey = tabKey;

    if (navPendingResyncTimer) { clearTimeout(navPendingResyncTimer); navPendingResyncTimer = 0; }

    if (useAnim) {
      if (navIndicatorRaf) { cancelAnimationFrame(navIndicatorRaf); navIndicatorRaf = 0; }
      if (ind.classList.contains('is-instant')) {
        ind.classList.remove('is-instant');
        // Force synchronous style flush AFTER removing .is-instant so the browser transitions FROM the previous position!
        void ind.offsetWidth;
      }
      navAnimatingUntil = performance.now() + 310;
      ind.style.width = `${w}px`;
      ind.style.transform = `translate3d(${x}px, 0, 0)`;
      nav.classList.add('has-indicator');
    } else {
      ind.classList.add('is-instant');
      ind.style.width = `${w}px`;
      ind.style.transform = `translate3d(${x}px, 0, 0)`;
      nav.classList.add('has-indicator');
      void ind.offsetWidth;
      navIndicatorReady = true;
      if (navIndicatorRaf) cancelAnimationFrame(navIndicatorRaf);
      navIndicatorRaf = requestAnimationFrame(() => {
        navIndicatorRaf = requestAnimationFrame(() => {
          navIndicatorRaf = 0;
          ind.classList.remove('is-instant');
        });
      });
    }
  }

  // Fluid sliding thumb for segmented controls (21st.dev @pmalay694/segmented-control #46708 + @ddoemonn/segmented-control #23552)
  const segReadySet = new WeakSet();
  const segLastBtnMap = new WeakMap();
  const segRafMap = new WeakMap();
  function syncSegmentedThumb(container, animate) {
    if (!container) return;
    const thumb = container.querySelector(':scope > .lm-seg-thumb');
    const activeBtn = container.querySelector(':scope > button.is-active');
    if (!thumb || !activeBtn) return;
    const w = activeBtn.offsetWidth;
    const h = activeBtn.offsetHeight;
    if (w <= 0 || h <= 0) {
      segReadySet.delete(container);
      segLastBtnMap.delete(container);
      return;
    }
    const x = activeBtn.offsetLeft;
    const y = activeBtn.offsetTop;
    const wasReady = segReadySet.has(container);
    const prevBtn = segLastBtnMap.get(container);
    const changedSelection = !!(prevBtn && prevBtn !== activeBtn);
    const useAnim = !!animate && wasReady && changedSelection && !isReducedMotion();
    segLastBtnMap.set(container, activeBtn);
    if (useAnim) {
      const prevRaf = segRafMap.get(container);
      if (prevRaf) { cancelAnimationFrame(prevRaf); segRafMap.delete(container); }
      if (thumb.classList.contains('is-instant')) {
        thumb.classList.remove('is-instant');
        void thumb.offsetWidth;
      }
      thumb.style.width = `${w}px`;
      thumb.style.height = `${h}px`;
      thumb.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      container.classList.add('has-thumb');
    } else {
      thumb.classList.add('is-instant');
      thumb.style.width = `${w}px`;
      thumb.style.height = `${h}px`;
      thumb.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      container.classList.add('has-thumb');
      void thumb.offsetWidth;
      segReadySet.add(container);
      const prevRaf = segRafMap.get(container);
      if (prevRaf) cancelAnimationFrame(prevRaf);
      const rafId = requestAnimationFrame(() => {
        const rafId2 = requestAnimationFrame(() => {
          segRafMap.delete(container);
          thumb.classList.remove('is-instant');
        });
        segRafMap.set(container, rafId2);
      });
      segRafMap.set(container, rafId);
    }
  }

  let segRoRef = null;
  function syncAllSegmentedThumbs(animate, excludeEl) {
    document.querySelectorAll('.lm-seg-sliding').forEach(el => {
      if (excludeEl && el === excludeEl) return;
      syncSegmentedThumb(el, animate);
    });
  }
  window.lmSyncSegThumbs = syncAllSegmentedThumbs;
  window.lmSyncSegThumb = (el, animate) => {
    if (!el) return;
    if (segRoRef) {
      try { segRoRef.observe(el); } catch (e) {}
    }
    syncSegmentedThumb(el, animate);
  };
  window.lmMotion = {
    animateCollapsible,
    animateMaskSlot,
    bindSmoothDetails,
    replayAnimClass,
    isReducedMotion
  };
  bindSmoothDetails(document);

  function setTab(newTab, persist) {
    const prevTab = app.tab;
    if (persist !== false && app.tab === 'learn' && newTab !== 'learn') captureLearnPosition();
    if (persist !== false) {
      hideResumeBar();
      hideToast({ immediate: true });
    }
    closeGaudPopovers();
    if (app.tab === 'exam' && newTab !== 'exam') stopExamTimer();
    app.tab = newTab;

    document.querySelectorAll('.lm-nav-tab').forEach(btn => {
      const active = btn.dataset.tab === newTab;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    syncNavIndicator(persist !== false && prevTab !== newTab);

    const showFilters = (newTab === 'learn' || newTab === 'practice' || newTab === 'exam');
    const ws = document.getElementById('workspace');
    if (ws) ws.classList.toggle('has-sidebar', showFilters);
    document.getElementById('shared-filters').classList.toggle('hidden', !showFilters);
    const deskRail = document.getElementById('desktop-sidebar-rail');
    if (deskRail) deskRail.classList.toggle('hidden', !showFilters);

    const tabViews = {
      learn: document.getElementById('view-learn'),
      practice: document.getElementById('view-practice'),
      exam: document.getElementById('view-exam'),
      gaudeamus: document.getElementById('view-gaudeamus'),
      phonetics: document.getElementById('view-phonetics')
    };
    Object.entries(tabViews).forEach(([k, el]) => {
      if (!el) return;
      const isTarget = k === newTab;
      el.classList.toggle('hidden', !isTarget);
      if (!isTarget) el.classList.remove('is-tab-entering', 'is-tab-entering-left', 'is-tab-entering-right');
    });
    if (persist !== false && prevTab !== newTab && tabViews[newTab]) {
      const prevIdx = TAB_ORDER.indexOf(prevTab);
      const nextIdx = TAB_ORDER.indexOf(newTab);
      const enterCls = (prevIdx !== -1 && nextIdx !== -1)
        ? (nextIdx > prevIdx ? 'is-tab-entering-right' : 'is-tab-entering-left')
        : 'is-tab-entering';
      replayAnimClass(tabViews[newTab], enterCls, 260);
    }

    const bottomBar = document.getElementById('floating-learn-bar');
    const showBottomBar = newTab === 'learn';
    if (bottomBar) bottomBar.classList.toggle('hidden', !showBottomBar);
    document.body.classList.toggle('has-bottom-bar', showBottomBar);

    syncControlsFromState({ animateThumbs: false });
    syncSectionTips();
    updateFollowPill();
    if (showFilters) rebuildDeck({ preservePosition: true });
    else renderCurrentTab();

    if (persist !== false) {
      saveState();
      window.scrollTo(0, 0);
    }
  }

  function setLearnHide(prop, value) {
    app[prop] = !!value;
    if (!app.hideBarTipDismissed) app.hideBarTipDismissed = true;
    if (prop === 'learnHideLatin') app.learnRevealedIds = {};
    if (prop === 'learnHideRu') app.learnRevealedRuIds = {};
    if (prop === 'learnHideDict') app.learnRevealedDictIds = {};
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') {
      const cards = Array.from(document.querySelectorAll('#learn-container article[data-item-id]'));
      if (!cards.length) return;
      const hdr = document.getElementById('app-header');
      const hdrH = hdr ? hdr.getBoundingClientRect().height : 106;
      const winH = window.innerHeight;
      // Scroll anchor: pin the topmost visible card so global hide/reveal NEVER jumps scroll!
      let anchorCard = null;
      let anchorTopBefore = 0;
      const visibleCards = [];
      const offscreenCards = [];
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        if (r.bottom > hdrH - 36 && r.top < winH + 36) {
          if (!anchorCard) {
            anchorCard = card;
            anchorTopBefore = r.top;
          }
          visibleCards.push(card);
        } else {
          offscreenCards.push(card);
        }
      }
      // 1. Update offscreen cards instantaneously (zero cascade animation cost!)
      for (const card of offscreenCards) {
        patchLearnCard(Number(card.dataset.itemId));
      }
      // 2. Restore scroll anchor immediately after offscreen height shifts above viewport
      if (anchorCard) {
        const delta = Math.round(anchorCard.getBoundingClientRect().top - anchorTopBefore);
        if (Math.abs(delta) > 1) window.scrollBy(0, delta);
      }
      // 3. Smoothly transition ONLY visible cards (typically 2-5 cards) with Frame-0 anti-spoiler!
      const en = app.lang === 'en';
      const mode = app[prop] ? 'hide' : 'reveal';
      const isLa = prop === 'learnHideLatin';
      const isRu = prop === 'learnHideRu';
      for (const card of visibleCards) {
        const id = Number(card.dataset.itemId);
        const it = APHORISMS.find(x => x.id === id);
        if (!it) continue;
        if (isLa) {
          const slot = card.querySelector(`[data-la-slot="${id}"]`);
          const latinMasked = !!app.learnHideLatin && !app.learnRevealedIds[id];
          animateMaskSlot(slot, () => {
            if (slot) slot.innerHTML = buildLearnCardLaHtml(it, !!app.learnHideLatin, latinMasked, app.openPopoverId === id, app.status[id], !!app.starred[id], en);
          }, mode);
          syncLearnCardFooterAndDrawers(card, it);
        } else if (isRu) {
          const slot = card.querySelector(`[data-ru-slot="${id}"]`);
          const ruMasked = !!app.learnHideRu && !app.learnRevealedRuIds[id];
          animateMaskSlot(slot, () => {
            if (slot) slot.innerHTML = buildLearnCardRuHtml(it, !!app.learnHideRu, ruMasked, en);
          }, mode);
          syncLearnCardFooterAndDrawers(card, it);
        } else {
          patchLearnCard(id);
        }
      }
    }
  }

  function setShowCardActions(visible, opts) {
    const next = !!visible;
    if (app.showCardActions === next) return;
    app.showCardActions = next;
    syncControlsFromState();
    updateStats();
    saveState();
    if (app.tab === 'learn') {
      document.querySelectorAll('#learn-container article[data-item-id]').forEach(el => {
        patchLearnCard(Number(el.dataset.itemId));
      });
    }
    if (!opts || opts.notify !== false) {
      const isEn = app.lang === 'en';
      if (!next) {
        showToast(isEn ? 'Card mark buttons hidden' : 'Кнопки отметок скрыты', {
          actionLabel: isEn ? 'Show' : 'Вернуть',
          durationMs: 5000,
          onAction: () => setShowCardActions(true, { notify: false })
        });
      } else {
        showToast(isEn ? 'Card mark buttons shown' : 'Кнопки отметок показаны');
      }
    }
  }

  // --- Event Wiring ---
  document.getElementById('brand-home').addEventListener('click', e => {
    e.preventDefault();
    setTab('learn', true);
  });
  document.getElementById('btn-toggle-theme').addEventListener('click', () => {
    applyTheme(app.theme === 'dark' ? 'light' : 'dark');
    saveState();
  });
  document.getElementById('btn-open-stats').addEventListener('click', e => openStatsModal(e.currentTarget));
  document.getElementById('btn-close-stats').addEventListener('click', () => closeModal(document.getElementById('stats-modal')));
  document.getElementById('stats-modal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal(e.currentTarget);
  });

  function focusFirstLearnControl() {
    const target = document.querySelector('#learn-container [data-toggle-master]') ||
      document.querySelector('#learn-container [data-speak-la]') ||
      document.getElementById('learn-search');
    if (target && typeof target.focus === 'function') {
      try { target.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  document.getElementById('btn-onboard-dismiss').addEventListener('click', () => {
    app.onboardingDismissed = true;
    document.getElementById('onboarding-strip').classList.add('hidden');
    document.documentElement.dataset.hideOnboard = '1';
    syncHideBarTip();
    saveState();
    focusFirstLearnControl();
  });
  document.getElementById('btn-hide-bar-tip-ok').addEventListener('click', () => dismissHideBarTip('mobile'));
  document.getElementById('btn-desk-hide-tip-ok').addEventListener('click', () => dismissHideBarTip('desktop'));

  document.querySelectorAll('.lm-nav-tab').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab, true));
  });

  // Global Audio Dock Controls
  document.getElementById('tts-btn-pause').addEventListener('click', () => speechCtrl.togglePause());
  document.getElementById('tts-btn-repeat').addEventListener('click', () => speechCtrl.repeat());
  document.getElementById('tts-btn-stop').addEventListener('click', () => speechCtrl.stop());

  // Semester, Filter, Order, Session Size & Blocks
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
    if (btn) {
      const key = btn.dataset.blockClick;
      applyRange(app.range === key ? 'all' : key, true);
    }
  });
  document.getElementById('btn-order-ordered').addEventListener('click', () => setOrderMode('ordered'));
  document.getElementById('btn-order-shuffled').addEventListener('click', () => setOrderMode('shuffled'));
  document.getElementById('btn-order-reshuffle').addEventListener('click', reshuffleOrder);
  document.getElementById('btn-mobile-order-quick').addEventListener('click', () => {
    setOrderMode(app.orderMode === 'shuffled' ? 'ordered' : 'shuffled');
  });
  document.getElementById('toast-action').addEventListener('click', () => {
    const fn = toastActionHandler;
    if (typeof fn !== 'function') return;
    hideToast();
    fn();
  });
  document.getElementById('select-session-size').addEventListener('change', e => {
    app.sessionSize = Number(e.target.value) || 0;
    syncControlsFromState();
    rebuildDeck({ preservePosition: false });
    saveState();
  });

  // Mobile Filter Drawer & Active Chips (smooth grid expand + inert hygiene)
  function syncMobileFilterDrawerInert() {
    const body = document.getElementById('filter-details-body');
    if (!body) return;
    const isCollapsedMobile = !app.mobileFiltersOpen && window.innerWidth < 1024;
    try { body.inert = isCollapsedMobile; } catch (e) {}
  }
  document.getElementById('btn-toggle-mobile-filters').addEventListener('click', () => {
    app.mobileFiltersOpen = !app.mobileFiltersOpen;
    if (app.mobileFiltersOpen) hideResumeBar();
    const body = document.getElementById('filter-details-body');
    const btn = document.getElementById('btn-toggle-mobile-filters');
    body.classList.toggle('is-collapsed-mobile', !app.mobileFiltersOpen);
    btn.setAttribute('aria-expanded', String(app.mobileFiltersOpen));
    syncMobileFilterDrawerInert();
    if (app.mobileFiltersOpen) {
      requestAnimationFrame(() => syncSegmentedThumb(document.getElementById('order-mode-seg'), false));
    }
  });

  // Collapsible Left Sidebar on Landscape Tablet & Desktop (>=1024px)
  document.getElementById('btn-sidebar-collapse').addEventListener('click', () => setSidebarCollapsed(true, { moveFocus: true }));
  document.getElementById('btn-sidebar-expand').addEventListener('click', () => setSidebarCollapsed(false, { moveFocus: true }));

  const handleClearChipClick = (e) => {
    const fromCollapsedBar = !!(e.currentTarget && e.currentTarget.id === 'desktop-collapsed-chips');
    const restoreCollapsedFocus = () => {
      if (!fromCollapsedBar) return;
      const nextChip = document.querySelector('#desktop-collapsed-chips button');
      const target = nextChip || document.getElementById('btn-sidebar-expand');
      if (target) try { target.focus({ preventScroll: true }); } catch (err) {}
    };
    const resetPeeksBtn = e.target.closest('[data-reset-peeks]');
    if (resetPeeksBtn) {
      resetAllPeeks();
      restoreCollapsedFocus();
      return;
    }
    const restoreBtn = e.target.closest('[data-restore-actions]');
    if (restoreBtn) {
      setShowCardActions(true);
      focusFirstLearnControl();
      return;
    }
    const btn = e.target.closest('[data-clear-chip]');
    if (!btn) return;
    const kind = btn.dataset.clearChip;
    if (kind === 'sem') applySemester('all', true);
    else if (kind === 'range') applyRange('all', true);
    else if (kind === 'order') setOrderMode('ordered');
    else if (kind === 'search') {
      app.learnSearch = '';
      const sEl = document.getElementById('learn-search');
      if (sEl) { sEl.value = ''; sEl.classList.remove('has-value'); }
      const cEl = document.getElementById('learn-search-clear');
      if (cEl) cEl.classList.add('hidden');
      renderActiveFilterChips();
      saveState();
      if (app.tab === 'learn') renderLearn();
    } else if (kind === 'hide-la') setLearnHide('learnHideLatin', false);
    else if (kind === 'hide-ru') setLearnHide('learnHideRu', false);
    else if (kind === 'size') {
      app.sessionSize = 0;
      syncControlsFromState();
      rebuildDeck({ preservePosition: false });
      saveState();
    }
    restoreCollapsedFocus();
  };
  document.getElementById('active-filter-chips').addEventListener('click', handleClearChipClick);
  document.getElementById('desktop-collapsed-chips').addEventListener('click', handleClearChipClick);
  document.getElementById('desk-actions-hidden-bar').addEventListener('click', e => {
    if (e.target.closest('[data-restore-actions]')) {
      setShowCardActions(true);
      focusFirstLearnControl();
    }
  });

  // Mobile "Ещё" Popover (View & Print)
  const closeMobileMore = () => {
    app.mobileMoreOpen = false;
    const pop = document.getElementById('mobile-more-popover');
    const btn = document.getElementById('btn-mobile-more');
    if (pop) closePopoverAnimated(pop);
    if (btn) btn.setAttribute('aria-expanded', 'false');
  };
  document.getElementById('btn-mobile-more').addEventListener('click', e => {
    e.stopPropagation();
    app.mobileMoreOpen = !app.mobileMoreOpen;
    const pop = document.getElementById('mobile-more-popover');
    if (app.mobileMoreOpen) openPopoverClean(pop);
    else closePopoverAnimated(pop);
    e.currentTarget.setAttribute('aria-expanded', String(app.mobileMoreOpen));
  });
  document.getElementById('mob-toggle-card-actions').addEventListener('click', () => {
    setShowCardActions(!app.showCardActions);
    closeMobileMore();
  });
  document.getElementById('mob-expand-dicts').addEventListener('click', () => {
    app.showAllDicts = !app.showAllDicts;
    clearCardDrawerOverrides('dict');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
    closeMobileMore();
  });
  document.getElementById('mob-toggle-rules').addEventListener('click', () => {
    app.showAllRules = !app.showAllRules;
    clearCardDrawerOverrides('rules');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
    closeMobileMore();
  });
  document.getElementById('mob-toggle-analogues').addEventListener('click', () => {
    app.showAllAnalogues = !app.showAllAnalogues;
    clearCardDrawerOverrides('analogue');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
    closeMobileMore();
  });
  document.getElementById('mob-print-list').addEventListener('click', () => {
    closeMobileMore();
    handlePrint();
  });

  // Debounced Search (150ms render, 400ms storage save — LM-R1-02) + 100%-width focus expand on narrow phones
  let searchDebounceTimer = null;
  const searchInputEl = document.getElementById('learn-search');
  const quickRowEl = document.getElementById('quick-row');
  searchInputEl.addEventListener('focus', () => {
    if (quickRowEl) quickRowEl.classList.add('is-searching');
  });
  searchInputEl.addEventListener('blur', () => {
    setTimeout(() => {
      if (quickRowEl && document.activeElement !== searchInputEl && document.activeElement !== document.getElementById('learn-search-clear')) {
        quickRowEl.classList.remove('is-searching');
      }
    }, 120);
  });
  searchInputEl.addEventListener('input', e => {
    app.learnSearch = e.target.value;
    searchInputEl.classList.toggle('has-value', !!app.learnSearch);
    document.getElementById('learn-search-clear').classList.toggle('hidden', !app.learnSearch);
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      renderActiveFilterChips();
      renderLearn();
      saveState(400);
    }, 150);
  });
  document.getElementById('learn-search-clear').addEventListener('click', () => {
    app.learnSearch = '';
    searchInputEl.value = '';
    searchInputEl.classList.remove('has-value');
    document.getElementById('learn-search-clear').classList.add('hidden');
    renderActiveFilterChips();
    saveState();
    renderLearn();
    searchInputEl.focus();
  });

  // Cross-scope search widen button
  document.getElementById('learn-jump-notice').addEventListener('click', e => {
    if (e.target.closest('#btn-widen-search')) {
      resetAllFilters(true);
      showToast(app.lang === 'en' ? 'Showing matches across all 216 aphorisms' : 'Показаны совпадения по всей базе (1–216)');
    }
  });

  // Desktop & Mobile Visibility Controls (single active set per viewport!)
  document.getElementById('desk-hide-latin').addEventListener('click', () => setLearnHide('learnHideLatin', !app.learnHideLatin));
  document.getElementById('desk-hide-ru').addEventListener('click', () => setLearnHide('learnHideRu', !app.learnHideRu));
  const resetAllPeeks = () => {
    app.learnRevealedIds = {};
    app.learnRevealedRuIds = {};
    syncVisibilityControls();
    renderActiveFilterChips();
    saveState();
    document.querySelectorAll('#learn-container article[data-item-id]').forEach(el => {
      patchLearnCard(Number(el.dataset.itemId));
    });
  };
  document.getElementById('desk-reset-peeks').addEventListener('click', resetAllPeeks);
  document.getElementById('bar-toggle-latin').addEventListener('click', () => setLearnHide('learnHideLatin', !app.learnHideLatin));
  document.getElementById('bar-toggle-ru').addEventListener('click', () => setLearnHide('learnHideRu', !app.learnHideRu));
  document.getElementById('bar-reset-peeks').addEventListener('click', resetAllPeeks);
  document.getElementById('bar-scroll-top').addEventListener('click', () => {
    app.scrollY = 0;
    app.lastLearnId = null;
    saveState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Desktop View & Print controls
  document.getElementById('opt-show-card-actions').addEventListener('change', e => {
    setShowCardActions(e.target.checked);
  });
  document.getElementById('opt-show-dicts').addEventListener('change', e => {
    app.showAllDicts = e.target.checked;
    clearCardDrawerOverrides('dict');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });
  document.getElementById('opt-show-rules').addEventListener('change', e => {
    app.showAllRules = e.target.checked;
    clearCardDrawerOverrides('rules');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });
  document.getElementById('opt-show-analogues').addEventListener('change', e => {
    app.showAllAnalogues = e.target.checked;
    clearCardDrawerOverrides('analogue');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });

  let printRestoreHide = null;
  function restoreAfterPrint() {
    if (!printRestoreHide) return;
    app.learnHideLatin = printRestoreHide.la;
    app.learnHideRu = printRestoreHide.ru;
    printRestoreHide = null;
    syncVisibilityControls();
    if (app.tab === 'learn') {
      document.querySelectorAll('#learn-container article[data-item-id]').forEach(el => {
        patchLearnCard(Number(el.dataset.itemId));
      });
    }
  }
  window.addEventListener('afterprint', restoreAfterPrint);

  function handlePrint() {
    // Ensure full unmasked handout when printing Learn list (LM-R2-11)
    if (app.tab === 'learn' && (app.learnHideLatin || app.learnHideRu)) {
      printRestoreHide = { la: app.learnHideLatin, ru: app.learnHideRu };
      app.learnHideLatin = false;
      app.learnHideRu = false;
      document.querySelectorAll('#learn-container article[data-item-id]').forEach(el => {
        patchLearnCard(Number(el.dataset.itemId));
      });
    }
    while (app.learnRenderedCount < app.learnItems.length) appendNextLearnChunk();
    window.print();
    setTimeout(restoreAfterPrint, 1200);
  }
  document.getElementById('btn-print-list').addEventListener('click', handlePrint);
  document.getElementById('btn-load-more').addEventListener('click', appendNextLearnChunk);

  function itemStillMatchesLearnStatusFilter(id) {
    if (!['unmastered', 'due', 'review', 'starred'].includes(app.range)) return true;
    const it = APHORISMS.find(x => x.id === id);
    if (!it) return false;
    return LatinState.filterAphorisms([it], {
      semester: app.semester,
      range: app.range,
      status: app.status,
      starred: app.starred,
      reviewLog: app.reviewLog
    }).length > 0;
  }

  function applyLearnStatusRemovalOrPatch(id, focusSelector, prevSnap, toastMsg) {
    if (itemStillMatchesLearnStatusFilter(id)) {
      patchLearnCard(id, focusSelector);
      if (focusSelector) {
        const pill = document.querySelector(`#learn-container article[data-item-id="${id}"] ${focusSelector} .lm-head-act-pill`);
        if (pill) replayAnimClass(pill, 'is-mark-pop', 250);
      }
      return;
    }
    const idx = app.learnItems.findIndex(x => x.id === id);
    const existing = document.querySelector(`#learn-container article[data-item-id="${id}"]`);
    const nextArt = existing && (existing.nextElementSibling || existing.previousElementSibling);
    if (idx !== -1) {
      app.learnItems.splice(idx, 1);
      if (idx < app.learnRenderedCount) app.learnRenderedCount = Math.max(0, app.learnRenderedCount - 1);
    }
    if (existing) existing.remove();
    if (app.learnRenderedCount < Math.min(LEARN_CHUNK_SIZE, app.learnItems.length)) {
      appendNextLearnChunk();
    }
    if (!app.learnItems.length) {
      renderLearn();
      const resetBtn = document.querySelector('#learn-container [data-empty-reset]');
      if (resetBtn) try { resetBtn.focus({ preventScroll: true }); } catch (e) {}
    } else if (nextArt) {
      const nextBtn = nextArt.querySelector('[data-toggle-master]') || nextArt.querySelector('[data-toggle-pop]') || nextArt.querySelector('button');
      if (nextBtn) try { nextBtn.focus({ preventScroll: true }); } catch (e) {}
    }
    updateDeckCountLabel(app.learnItems.length);
    showToast(toastMsg, {
      actionLabel: app.lang === 'en' ? 'Undo' : 'Отменить',
      durationMs: 5000,
      onAction: () => {
        if (prevSnap.status !== undefined) app.status[id] = prevSnap.status;
        else delete app.status[id];
        if (prevSnap.reviewEntry !== undefined) app.reviewLog[id] = prevSnap.reviewEntry;
        else delete app.reviewLog[id];
        if (prevSnap.starred) app.starred[id] = true;
        else delete app.starred[id];
        saveState();
        updateStats();
        renderLearn();
      }
    });
  }

  // Learn Container Delegation — 100% Targeted Card Patching! (LM-R1-02, LM-R2-04)
  document.getElementById('learn-container').addEventListener('click', e => {
    const emptyClearSearch = e.target.closest('[data-empty-clear-search]');
    if (emptyClearSearch) {
      app.learnSearch = '';
      const si = document.getElementById('learn-search');
      if (si) { si.value = ''; si.classList.remove('has-value'); si.focus(); }
      const sc = document.getElementById('learn-search-clear');
      if (sc) sc.classList.add('hidden');
      const qr = document.getElementById('quick-row');
      if (qr) qr.classList.remove('is-searching');
      renderActiveFilterChips();
      saveState();
      renderLearn();
      return;
    }
    const emptyReset = e.target.closest('[data-empty-reset]');
    if (emptyReset) {
      resetAllFilters(false);
      return;
    }
    const speakLa = e.target.closest('[data-speak-la]');
    if (speakLa) {
      const id = Number(speakLa.dataset.speakLa);
      if (app.openPopoverId) {
        const oldPop = app.openPopoverId;
        app.openPopoverId = null;
        patchLearnCard(oldPop);
      }
      const it = APHORISMS.find(x => x.id === id);
      if (it) {
        const masked = app.learnHideLatin && !app.learnRevealedIds[it.id];
        pendingSpeakingId = it.id;
        speechCtrl.playAphorism(it, false, { maskLabel: masked });
      }
      return;
    }
    const speakSlow = e.target.closest('[data-speak-slow]');
    if (speakSlow) {
      e.stopPropagation();
      const id = Number(speakSlow.dataset.speakSlow);
      const it = APHORISMS.find(x => x.id === id);
      if (app.openPopoverId) {
        const oldPop = app.openPopoverId;
        app.openPopoverId = null;
        patchLearnCard(oldPop, `[data-toggle-pop="${id}"]`);
      }
      if (it) {
        const masked = app.learnHideLatin && !app.learnRevealedIds[it.id];
        pendingSpeakingId = it.id;
        speechCtrl.playAphorism(it, true, { maskLabel: masked });
      }
      return;
    }
    const speakRu = e.target.closest('[data-speak-ru]');
    if (speakRu) {
      e.stopPropagation();
      const id = Number(speakRu.dataset.speakRu);
      const it = APHORISMS.find(x => x.id === id);
      app.openPopoverId = null;
      patchLearnCard(id, `[data-toggle-pop="${id}"]`);
      if (it) {
        pendingSpeakingId = it.id;
        speechCtrl.playRuTranslation(it, false);
      }
      return;
    }
    const copyBtn = e.target.closest('[data-copy-item]');
    if (copyBtn) {
      e.stopPropagation();
      const id = Number(copyBtn.dataset.copyItem);
      const it = APHORISMS.find(x => x.id === id);
      app.openPopoverId = null;
      patchLearnCard(id, `[data-toggle-pop="${id}"]`);
      if (it) {
        const isEn = app.lang === 'en';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(`${it.latin} — ${it.ru}`)
            .then(() => showToast(isEn ? 'Phrase copied' : 'Фраза скопирована'))
            .catch(() => showToast(isEn ? 'Could not copy to clipboard' : 'Не удалось скопировать в буфер'));
        } else {
          showToast(isEn ? 'Clipboard unavailable in this browser' : 'Копирование недоступно в этом браузере');
        }
      }
      return;
    }
    const popMaster = e.target.closest('[data-pop-master]');
    if (popMaster) {
      e.stopPropagation();
      const id = Number(popMaster.dataset.popMaster);
      const prevSnap = { status: app.status[id], reviewEntry: app.reviewLog[id], starred: !!app.starred[id] };
      const nextSt = app.status[id] === 'mastered' ? null : 'mastered';
      app.openPopoverId = null;
      setItemStatus(id, nextSt);
      const isEn = app.lang === 'en';
      applyLearnStatusRemovalOrPatch(id, `[data-toggle-pop="${id}"]`, prevSnap, nextSt ? (isEn ? `#${id} marked mastered` : `#${id} отмечено как выученное`) : (isEn ? `#${id} unmarked mastered` : `#${id} снято с «Выучил»`));
      return;
    }
    const popReview = e.target.closest('[data-pop-review]');
    if (popReview) {
      e.stopPropagation();
      const id = Number(popReview.dataset.popReview);
      const prevSnap = { status: app.status[id], reviewEntry: app.reviewLog[id], starred: !!app.starred[id] };
      const nextSt = app.status[id] === 'review' ? null : 'review';
      app.openPopoverId = null;
      setItemStatus(id, nextSt);
      const isEn = app.lang === 'en';
      applyLearnStatusRemovalOrPatch(id, `[data-toggle-pop="${id}"]`, prevSnap, nextSt ? (isEn ? `#${id} marked for review` : `#${id} отложено на повтор`) : (isEn ? `#${id} removed from review` : `#${id} снято с повтора`));
      return;
    }
    const popStar = e.target.closest('[data-pop-star]');
    if (popStar) {
      e.stopPropagation();
      const id = Number(popStar.dataset.popStar);
      const prevSnap = { status: app.status[id], reviewEntry: app.reviewLog[id], starred: !!app.starred[id] };
      const nextStar = !app.starred[id];
      app.openPopoverId = null;
      if (nextStar) {
        app.starred[id] = true;
        if (!app.onboardingDismissed) app.onboardingDismissed = true;
      } else {
        delete app.starred[id];
      }
      updateStats();
      saveState();
      const isEn = app.lang === 'en';
      applyLearnStatusRemovalOrPatch(id, `[data-toggle-pop="${id}"]`, prevSnap, nextStar ? (isEn ? `#${id} marked difficult` : `#${id} добавлено в трудные`) : (isEn ? `#${id} removed from difficult` : `#${id} убрано из трудных`));
      return;
    }
    const popBtn = e.target.closest('[data-toggle-pop]');
    if (popBtn) {
      e.stopPropagation();
      const id = Number(popBtn.dataset.togglePop);
      const prevPop = app.openPopoverId;
      app.openPopoverId = prevPop === id ? null : id;
      if (prevPop && prevPop !== id) patchLearnCard(prevPop);
      patchLearnCard(id, `[data-toggle-pop="${id}"]`);
      return;
    }
    const noteBtn = e.target.closest('[data-toggle-note]');
    if (noteBtn) {
      const id = Number(noteBtn.dataset.toggleNote);
      const it = APHORISMS.find(x => x.id === id);
      const nextOpen = !app.openNoteIds[id];
      if (nextOpen) app.openNoteIds[id] = true;
      else delete app.openNoteIds[id];
      noteBtn.classList.toggle('is-open', nextOpen);
      noteBtn.setAttribute('aria-expanded', String(nextOpen));
      const card = noteBtn.closest('article[data-item-id]');
      const noteAcc = card && card.querySelector(`[data-card-note-acc="${id}"]`);
      const noteInner = card && card.querySelector(`[data-card-note-inner="${id}"]`);
      if (noteAcc && noteInner && it && it.note) {
        animateCollapsible(
          noteAcc,
          () => { if (nextOpen) noteInner.innerHTML = `<div class="lm-inline-note">${escapeHtml(it.note)}</div>`; },
          nextOpen,
          { clearOnClose: () => { noteInner.innerHTML = ''; } }
        );
      } else {
        patchLearnCard(id, `[data-toggle-note="${id}"]`);
      }
      return;
    }
    const masterBtn = e.target.closest('[data-toggle-master]');
    if (masterBtn) {
      const id = Number(masterBtn.dataset.toggleMaster);
      const prevSnap = { status: app.status[id], reviewEntry: app.reviewLog[id], starred: !!app.starred[id] };
      const nextSt = app.status[id] === 'mastered' ? null : 'mastered';
      setItemStatus(id, nextSt);
      const isEn = app.lang === 'en';
      applyLearnStatusRemovalOrPatch(id, `[data-toggle-master="${id}"]`, prevSnap, nextSt ? (isEn ? `#${id} marked mastered` : `#${id} отмечено как выученное`) : (isEn ? `#${id} unmarked mastered` : `#${id} снято с «Выучил»`));
      return;
    }
    const revBtn = e.target.closest('[data-toggle-review]');
    if (revBtn) {
      const id = Number(revBtn.dataset.toggleReview);
      const prevSnap = { status: app.status[id], reviewEntry: app.reviewLog[id], starred: !!app.starred[id] };
      const nextSt = app.status[id] === 'review' ? null : 'review';
      setItemStatus(id, nextSt);
      const isEn = app.lang === 'en';
      applyLearnStatusRemovalOrPatch(id, `[data-toggle-review="${id}"]`, prevSnap, nextSt ? (isEn ? `#${id} marked for review` : `#${id} отложено на повтор`) : (isEn ? `#${id} removed from review` : `#${id} снято с повтора`));
      return;
    }
    const starBtn = e.target.closest('[data-toggle-star]');
    if (starBtn) {
      const id = Number(starBtn.dataset.toggleStar);
      const prevSnap = { status: app.status[id], reviewEntry: app.reviewLog[id], starred: !!app.starred[id] };
      const nextStar = !app.starred[id];
      if (nextStar) {
        app.starred[id] = true;
        if (!app.onboardingDismissed) app.onboardingDismissed = true;
      } else {
        delete app.starred[id];
      }
      updateStats();
      saveState();
      const isEn = app.lang === 'en';
      applyLearnStatusRemovalOrPatch(id, `[data-toggle-star="${id}"]`, prevSnap, nextStar ? (isEn ? `#${id} marked difficult` : `#${id} добавлено в трудные`) : (isEn ? `#${id} removed from difficult` : `#${id} убрано из трудных`));
      return;
    }
    const peekLa = e.target.closest('[data-peek-latin]');
    if (peekLa) {
      const id = Number(peekLa.dataset.peekLatin);
      const it = APHORISMS.find(x => x.id === id);
      const revealedNow = !app.learnRevealedIds[id];
      if (app.learnRevealedIds[id]) delete app.learnRevealedIds[id];
      else app.learnRevealedIds[id] = true;
      syncVisibilityControls();
      renderActiveFilterChips();
      saveState();
      const card = document.querySelector(`#learn-container article[data-item-id="${id}"]`);
      const slot = card && card.querySelector(`[data-la-slot="${id}"]`);
      if (card && slot && it) {
        const latinMasked = !!app.learnHideLatin && !app.learnRevealedIds[id];
        animateMaskSlot(slot, () => {
          slot.innerHTML = buildLearnCardLaHtml(it, !!app.learnHideLatin, latinMasked, app.openPopoverId === id, app.status[id], !!app.starred[id], app.lang === 'en');
        }, revealedNow ? 'reveal' : 'hide');
        syncLearnCardFooterAndDrawers(card, it);
        const focusEl = card.querySelector(`[data-peek-latin="${id}"]`);
        if (focusEl) try { focusEl.focus({ preventScroll: true }); } catch (err) {}
      } else {
        patchLearnCard(id, `[data-peek-latin="${id}"]`);
      }
      return;
    }
    const peekRu = e.target.closest('[data-peek-ru]');
    if (peekRu) {
      const id = Number(peekRu.dataset.peekRu);
      const it = APHORISMS.find(x => x.id === id);
      const revealedNow = !app.learnRevealedRuIds[id];
      if (app.learnRevealedRuIds[id]) delete app.learnRevealedRuIds[id];
      else app.learnRevealedRuIds[id] = true;
      syncVisibilityControls();
      renderActiveFilterChips();
      saveState();
      const card = document.querySelector(`#learn-container article[data-item-id="${id}"]`);
      const slot = card && card.querySelector(`[data-ru-slot="${id}"]`);
      if (card && slot && it) {
        const ruMasked = !!app.learnHideRu && !app.learnRevealedRuIds[id];
        animateMaskSlot(slot, () => {
          slot.innerHTML = buildLearnCardRuHtml(it, !!app.learnHideRu, ruMasked, app.lang === 'en');
        }, revealedNow ? 'reveal' : 'hide');
        syncLearnCardFooterAndDrawers(card, it);
        const focusEl = card.querySelector(`[data-peek-ru="${id}"]`);
        if (focusEl) try { focusEl.focus({ preventScroll: true }); } catch (err) {}
      } else {
        patchLearnCard(id, `[data-peek-ru="${id}"]`);
      }
      return;
    }
    const drawerBtn = e.target.closest('[data-toggle-drawer]');
    if (drawerBtn) {
      const [kind, idStr] = drawerBtn.dataset.toggleDrawer.split(':');
      const id = Number(idStr);
      const it = APHORISMS.find(x => x.id === id);
      if (!it) return;
      const curOpen = isCardDrawerOpen(id, kind);
      const nextOpen = !curOpen;
      if (!app.openCardDrawers[id]) app.openCardDrawers[id] = {};
      app.openCardDrawers[id][kind] = nextOpen;

      const latinMasked = !!app.learnHideLatin && !app.learnRevealedIds[id];
      const ruMasked = !!app.learnHideRu && !app.learnRevealedRuIds[id];
      const dictOpen = it.dict.length > 0 && isCardDrawerOpen(id, 'dict');
      const rulesOpen = it.rules.length > 0 && !latinMasked && isCardDrawerOpen(id, 'rules');
      const analogueOpen = !!it.analogue && !ruMasked && isCardDrawerOpen(id, 'analogue');
      const hasAnyOpenNow = dictOpen || rulesOpen || analogueOpen;

      // Update button state in-place without remounting DOM -> smooth SVG chevron rotation!
      drawerBtn.classList.toggle('is-open', nextOpen);
      drawerBtn.setAttribute('aria-expanded', String(nextOpen));

      const card = drawerBtn.closest('article[data-item-id]');
      const acc = card && card.querySelector(`[data-card-acc="${id}"]`);
      const accInner = card && card.querySelector(`[data-card-acc-inner="${id}"]`);
      if (acc && accInner) {
        const wasAlreadyOpen = acc.classList.contains('is-open');
        const enterKind = (nextOpen && wasAlreadyOpen) ? kind : null;
        animateCollapsible(
          acc,
          () => {
            if (hasAnyOpenNow) {
              accInner.innerHTML = buildLearnCardDrawersInnerHtml(it, dictOpen, rulesOpen, analogueOpen, app.lang === 'en', enterKind);
            }
          },
          hasAnyOpenNow,
          { clearOnClose: () => { accInner.innerHTML = ''; } }
        );
      } else {
        patchLearnCard(id, `[data-toggle-drawer="${kind}:${id}"]`);
      }
      return;
    }
  });

  // Close open popovers & word sheet on outside click (ignores detached nodes from in-place card patching!)
  document.addEventListener('click', e => {
    if ((app.fcAudioPopOpen || app.examAudioPopOpen) && e.target && e.target.isConnected && !e.target.closest('.lm-stage-audio, #exam-audio-popover')) {
      closeStageAudioPopovers();
    }
    if (app.openPopoverId && e.target && e.target.isConnected && !e.target.closest('.lm-card-audio-actions')) {
      const id = app.openPopoverId;
      app.openPopoverId = null;
      if (app.tab === 'learn') patchLearnCard(id);
    }
    if (app.mobileMoreOpen && e.target && e.target.isConnected && !e.target.closest('#mobile-more-wrap')) {
      closeMobileMore();
    }
    if (app.gaudPlayerOptsOpen && e.target && e.target.isConnected && !e.target.closest('#gaud-vocal-player')) {
      closeGaudPopovers();
    }
    if (app.gaudTextOptsOpen && e.target && e.target.isConnected && !e.target.closest('.lm-gaud-text-opts-wrap')) {
      closeGaudPopovers();
    }
  });

  // Practice listeners + WAI-ARIA tablist arrow navigation (LM-R1-07)
  const practiceTabs = [
    { id: 'pmode-cards', mode: 'cards' },
    { id: 'pmode-tiles', mode: 'tiles' },
    { id: 'pmode-type', mode: 'type' }
  ];
  practiceTabs.forEach((pt, idx) => {
    const el = document.getElementById(pt.id);
    const switchPracticeMode = (nextMode) => {
      if (app.practiceMode !== nextMode) {
        app.builderSessionDone = false;
        app.builderSessionGood = 0;
        app.builderSessionTotal = 0;
      }
      app.practiceMode = nextMode;
      saveState();
      renderPractice();
    };
    el.addEventListener('click', () => switchPracticeMode(pt.mode));
    el.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + practiceTabs.length) % practiceTabs.length;
        switchPracticeMode(practiceTabs[nextIdx].mode);
        document.getElementById(practiceTabs[nextIdx].id).focus();
      }
    });
  });

  // Quizlet-grade dual-engine (native Touch + non-touch Pointer) horizontal card swipe
  // Fixes Android Chrome / iOS Safari pointercancel & lostpointercapture while preserving vertical scroll & tap controls.
  function bindCardSwipe(surfaceEl, opts) {
    if (!surfaceEl) return { cancel: () => {} };
    const HARD_INTERACTIVE_SEL = 'a, input, select, textarea, summary, details, .lm-card-audio-actions, .lm-popover';
    const SOFT_BTN_SEL = 'button';
    let activeSource = null; // null | 'touch' | 'pointer'
    let activeId = null;
    let startX = 0;
    let startY = 0;
    let recentX = 0;
    let recentT = 0;
    let prevX = 0;
    let prevT = 0;
    let mode = null; // null | 'swipe' | 'scroll'
    let isBlocked = false;
    let startedOnBtn = false;
    let lastDx = 0;
    let lastDy = 0;
    let isFlying = false;
    let flyTimer = null;

    // Suppress accidental synthetic clicks on child buttons immediately after a real swipe
    surfaceEl.addEventListener('click', e => {
      if (Date.now() < app.suppressSwipeClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    const canInteract = typeof opts.canInteract === 'function' ? opts.canInteract : opts.canSwipe;
    const canGrade = typeof opts.canSwipe === 'function' ? opts.canSwipe : () => true;

    const setBadge = (el, opacity, scale) => {
      if (!el) return;
      el.style.opacity = String(opacity);
      el.style.transform = `scale(${scale.toFixed(3)})`;
    };

    const resetVisual = () => {
      surfaceEl.style.transform = '';
      surfaceEl.style.opacity = '';
      surfaceEl.classList.remove('is-dragging', 'is-flying', 'is-swiping-left', 'is-swiping-right');
      setBadge(opts.leftBadge, 0, 0.94);
      setBadge(opts.rightBadge, 0, 0.94);
    };

    const cancel = () => {
      if (flyTimer !== null) {
        clearTimeout(flyTimer);
        flyTimer = null;
      }
      isFlying = false;
      activeSource = null;
      activeId = null;
      mode = null;
      isBlocked = false;
      startedOnBtn = false;
      lastDx = 0;
      lastDy = 0;
      resetVisual();
    };

    const beginDrag = (source, id, x, y, target) => {
      if (isFlying || activeSource !== null || !canInteract()) return false;
      if (target && target.closest && target.closest(HARD_INTERACTIVE_SEL)) return false;
      const onBtn = !!(target && target.closest && target.closest(SOFT_BTN_SEL));
      // For mouse/pen, never hijack button presses; on touch, allow deliberate horizontal swipes across in-card hint chips
      if (onBtn && source !== 'touch') return false;
      activeSource = source;
      activeId = id;
      startX = x;
      startY = y;
      recentX = x;
      recentT = Date.now();
      prevX = x;
      prevT = recentT;
      mode = null;
      isBlocked = !canGrade();
      startedOnBtn = onBtn;
      lastDx = 0;
      lastDy = 0;
      return true;
    };

    const updateDrag = (x, y, nativeEvent) => {
      const dx = x - startX;
      const dy = y - startY;
      if (!mode) {
        const minDist = startedOnBtn ? 14 : 8;
        if (Math.hypot(dx, dy) < minDist) return;
        // Favor horizontal swipe naturally for thumb arcs (~48°), preserve clear vertical scrolling & taps on buttons
        const vRatio = startedOnBtn ? 0.85 : 1.18;
        if (Math.abs(dy) > Math.abs(dx) * vRatio) {
          mode = 'scroll';
          return;
        }
        mode = 'swipe';
        surfaceEl.classList.remove('is-entering');
        surfaceEl.classList.add('is-dragging');
      }
      if (mode !== 'swipe') return;
      if (nativeEvent && nativeEvent.cancelable) nativeEvent.preventDefault();

      const now = Date.now();
      if (now - recentT >= 45) {
        prevX = recentX;
        prevT = recentT;
        recentX = x;
        recentT = now;
      }
      lastDx = dx;
      lastDy = dy;

      if (isBlocked) {
        // Gentle elastic rubber-band feedback for unrevealed Exam card (never grades before reveal!)
        const damped = Math.sign(dx) * Math.min(22, Math.abs(dx) * 0.22);
        surfaceEl.style.transform = `translate3d(${damped.toFixed(1)}px, 0, 0)`;
        return;
      }

      const cardW = Math.max(240, surfaceEl.getBoundingClientRect().width || 340);
      const maxDrag = Math.min(220, cardW * 0.62);
      const clamped = Math.max(-maxDrag, Math.min(maxDrag, dx));
      const yOff = Math.max(-14, Math.min(14, dy * 0.08));
      const rot = isReducedMotion() ? 0 : Math.max(-7.5, Math.min(7.5, clamped * 0.042));
      surfaceEl.style.transform = `translate3d(${clamped.toFixed(1)}px, ${yOff.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;

      const threshold = Math.min(92, Math.max(64, cardW * 0.24));
      const prog = Math.min(1, Math.max(0, (Math.abs(dx) - 14) / Math.max(20, threshold - 14)));
      surfaceEl.classList.toggle('is-swiping-right', dx > 14);
      surfaceEl.classList.toggle('is-swiping-left', dx < -14);
      setBadge(opts.rightBadge, dx > 14 ? Number(prog.toFixed(2)) : 0, 0.94 + 0.06 * prog);
      setBadge(opts.leftBadge, dx < -14 ? Number(prog.toFixed(2)) : 0, 0.94 + 0.06 * prog);
    };

    const endDrag = (endX, cancelled) => {
      const wasSwipe = mode === 'swipe';
      const wasBlocked = isBlocked;
      const dx = (typeof endX === 'number' && !cancelled) ? (endX - startX) : lastDx;
      const dy = lastDy;
      const now = Date.now();
      const dt = Math.max(12, now - prevT);
      const vel = Math.abs((typeof endX === 'number' ? endX : (startX + lastDx)) - prevX) / dt;

      activeSource = null;
      activeId = null;
      mode = null;
      isBlocked = false;
      startedOnBtn = false;
      lastDx = 0;
      lastDy = 0;

      if (!wasSwipe) return;
      app.suppressSwipeClickUntil = Date.now() + 140;
      surfaceEl.classList.remove('is-dragging');

      if (wasBlocked) {
        resetVisual();
        if (!cancelled && Math.abs(dx) >= 28 && typeof opts.onBlockedSwipe === 'function') {
          opts.onBlockedSwipe();
        }
        return;
      }

      const cardW = Math.max(240, surfaceEl.getBoundingClientRect().width || 340);
      const threshold = Math.min(92, Math.max(64, cardW * 0.24));
      const triggered = !cancelled && !isFlying && canGrade() && (Math.abs(dx) >= threshold || (Math.abs(dx) >= 38 && vel >= 0.30));

      if (!triggered) {
        resetVisual();
        return;
      }

      const goRight = dx > 0;
      const expectedKey = typeof opts.getItemKey === 'function' ? opts.getItemKey() : null;
      if (isReducedMotion()) {
        resetVisual();
        if (goRight) opts.onSwipeRight();
        else opts.onSwipeLeft();
      } else {
        isFlying = true;
        const flyDist = Math.round(cardW * 1.18 + 48);
        const yOff = Math.max(-18, Math.min(18, dy * 0.12));
        surfaceEl.classList.add('is-flying');
        void surfaceEl.offsetWidth;
        surfaceEl.style.transform = `translate3d(${goRight ? flyDist : -flyDist}px, ${yOff.toFixed(1)}px, 0) rotate(${goRight ? 10 : -10}deg)`;
        surfaceEl.style.opacity = '0';
        flyTimer = setTimeout(() => {
          flyTimer = null;
          if (!isFlying) return;
          isFlying = false;
          resetVisual();
          if (!canGrade()) return;
          if (expectedKey !== null && typeof opts.getItemKey === 'function' && opts.getItemKey() !== expectedKey) return;
          if (goRight) opts.onSwipeRight();
          else opts.onSwipeLeft();
        }, 215);
      }
    };

    // --- Native Touch Engine (Android Chrome, Samsung Internet, iOS Safari, Tablets) ---
    const findTouch = (list, id) => {
      if (!list) return null;
      for (let i = 0; i < list.length; i++) {
        if (list[i].identifier === id) return list[i];
      }
      return null;
    };

    surfaceEl.addEventListener('touchstart', e => {
      if (!e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      beginDrag('touch', t.identifier, t.clientX, t.clientY, e.target);
    }, { passive: true });

    surfaceEl.addEventListener('touchmove', e => {
      if (activeSource !== 'touch' || isFlying) return;
      if (e.touches && e.touches.length > 1) {
        endDrag(null, true);
        return;
      }
      const t = findTouch(e.touches, activeId);
      if (!t) return;
      updateDrag(t.clientX, t.clientY, e);
    }, { passive: false });

    const onTouchFinish = (e, cancelled) => {
      if (activeSource !== 'touch') return;
      const t = findTouch(e.changedTouches, activeId);
      if (!t) return;
      endDrag(t.clientX, cancelled);
    };
    window.addEventListener('touchend', e => onTouchFinish(e, false), { passive: true });
    window.addEventListener('touchcancel', e => onTouchFinish(e, true), { passive: true });

    // --- Mouse & Pen Pointer Engine (Desktop & Stylus; touch ignored to prevent double-handling) ---
    surfaceEl.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button > 0) return;
      beginDrag('pointer', e.pointerId, e.clientX, e.clientY, e.target);
    });

    window.addEventListener('pointermove', e => {
      if (activeSource !== 'pointer' || e.pointerId !== activeId || isFlying) return;
      updateDrag(e.clientX, e.clientY, null);
    });

    window.addEventListener('pointerup', e => {
      if (activeSource !== 'pointer' || e.pointerId !== activeId) return;
      endDrag(e.clientX, false);
    });

    window.addEventListener('pointercancel', e => {
      if (activeSource !== 'pointer' || e.pointerId !== activeId) return;
      endDrag(null, true);
    });
    window.addEventListener('blur', () => {
      if (activeSource !== null) cancel();
    });

    return { cancel };
  }

  document.getElementById('fc-toggle-opts').addEventListener('click', () => {
    app.fcOptsOpen = !app.fcOptsOpen;
    const dr = document.getElementById('fc-opts-drawer');
    const btn = document.getElementById('fc-toggle-opts');
    if (dr) dr.classList.toggle('hidden', !app.fcOptsOpen);
    if (btn) btn.setAttribute('aria-expanded', String(app.fcOptsOpen));
    if (app.fcOptsOpen) {
      requestAnimationFrame(() => syncSegmentedThumb(document.getElementById('fc-dir-seg'), false));
    }
  });
  document.getElementById('card-dir-rula').addEventListener('click', () => { app.cardDir = 'rula'; app.cardFlipped = false; syncControlsFromState(); saveState(); renderFlashcard(); });
  document.getElementById('card-dir-laru').addEventListener('click', () => { app.cardDir = 'laru'; app.cardFlipped = false; syncControlsFromState(); saveState(); renderFlashcard(); });
  const flipCard = () => {
    if (!app.deck.length) return;
    app.cardFlipped = !app.cardFlipped;
    renderFlashcard({ animateFlip: true });
    const showingLatin = (app.cardDir === 'rula' && app.cardFlipped) || (app.cardDir === 'laru' && !app.cardFlipped);
    if (showingLatin && app.autoSpeak) speechCtrl.playAphorism(app.deck[app.cardIdx], false);
  };
  document.getElementById('fc-surface').addEventListener('click', e => {
    if (Date.now() < app.suppressSwipeClickUntil) return;
    if (e.target && e.target.closest('button, a, .lm-card-audio-actions, .lm-popover')) return;
    flipCard();
  });
  document.getElementById('fc-flip-zone').addEventListener('keydown', e => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      flipCard();
    }
  });
  cancelFcSwipe = bindCardSwipe(document.getElementById('fc-surface'), {
    canSwipe: () => app.tab === 'practice' && app.practiceMode === 'cards' && app.deck.length > 0 && !app.practiceSessionDone && !app.fcAudioPopOpen,
    getItemKey: () => app.deck[app.cardIdx] ? `${app.cardIdx}:${app.deck[app.cardIdx].id}` : null,
    leftBadge: document.getElementById('fc-swipe-left-badge'),
    rightBadge: document.getElementById('fc-swipe-right-badge'),
    onSwipeLeft: () => { dismissSectionTip('practice'); gradePracticeFlashcard('review'); },
    onSwipeRight: () => { dismissSectionTip('practice'); gradePracticeFlashcard('mastered'); }
  }).cancel;

  document.getElementById('fc-flip-btn').addEventListener('click', flipCard);
  document.getElementById('fc-prev').addEventListener('click', () => {
    if (!app.deck.length) return;
    app.cardIdx = (app.cardIdx - 1 + app.deck.length) % app.deck.length;
    app.cardItemId = app.deck[app.cardIdx].id;
    app.cardFlipped = false;
    app.fcDrawer = { dict: false, rules: false };
    saveState();
    renderFlashcard({ animateEnter: true });
  });
  document.getElementById('fc-next').addEventListener('click', () => {
    if (!app.deck.length) return;
    if (app.cardIdx + 1 >= app.deck.length) {
      app.practiceSessionDone = true;
      renderFlashcard();
      return;
    }
    app.cardIdx++;
    app.cardItemId = app.deck[app.cardIdx].id;
    app.cardFlipped = false;
    app.fcDrawer = { dict: false, rules: false };
    saveState();
    renderFlashcard({ animateEnter: true });
  });
  document.getElementById('fc-undo-btn').addEventListener('click', undoLastPracticeGrade);
  document.getElementById('fc-chip-dict').addEventListener('click', () => {
    app.fcDrawer.dict = !app.fcDrawer.dict;
    syncFlashcardDrawers(app.deck[app.cardIdx]);
  });
  document.getElementById('fc-chip-rules').addEventListener('click', () => {
    app.fcDrawer.rules = !app.fcDrawer.rules;
    syncFlashcardDrawers(app.deck[app.cardIdx]);
  });
  document.getElementById('fc-audio-more-btn').addEventListener('click', e => {
    e.stopPropagation();
    const next = !app.fcAudioPopOpen;
    closeStageAudioPopovers();
    app.fcAudioPopOpen = next;
    const pop = document.getElementById('fc-audio-popover');
    if (pop) {
      if (next) openPopoverClean(pop);
      else closePopoverAnimated(pop);
    }
    e.currentTarget.setAttribute('aria-expanded', String(next));
  });
  // Mask hidden Latin in audio bar when RU -> LA flashcard is not flipped
  document.getElementById('fc-speak-la').addEventListener('click', e => {
    e.stopPropagation();
    if (app.deck[app.cardIdx]) {
      speechCtrl.playAphorism(app.deck[app.cardIdx], false, { maskLabel: app.cardDir === 'rula' && !app.cardFlipped });
    }
  });
  document.getElementById('fc-speak-la-slow').addEventListener('click', e => {
    e.stopPropagation();
    closeStageAudioPopovers();
    if (app.deck[app.cardIdx]) {
      speechCtrl.playAphorism(app.deck[app.cardIdx], true, { maskLabel: app.cardDir === 'rula' && !app.cardFlipped });
    }
  });
  document.getElementById('fc-speak-ru').addEventListener('click', e => {
    e.stopPropagation();
    closeStageAudioPopovers();
    if (app.deck[app.cardIdx]) speechCtrl.playRuTranslation(app.deck[app.cardIdx], false);
  });
  document.getElementById('fc-mark-mastered').addEventListener('click', () => gradePracticeFlashcard('mastered'));
  document.getElementById('fc-mark-review').addEventListener('click', () => gradePracticeFlashcard('review'));
  document.getElementById('fc-star').addEventListener('click', () => {
    const it = app.deck[app.cardIdx];
    if (!it) return;
    if (app.starred[it.id]) delete app.starred[it.id];
    else app.starred[it.id] = true;
    updateStats();
    saveState();
    renderFlashcard();
  });
  document.getElementById('fc-reset-filter').addEventListener('click', () => resetAllFilters(false));
  document.getElementById('b-reset-filter').addEventListener('click', () => resetAllFilters(false));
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
    if (!app.builderSelected.length) { showToast(app.lang === 'en' ? 'Tap the words in order first' : 'Сначала выберите слова по порядку'); return; }
    const item = app.deck[app.builderIdx];
    const userStr = app.builderSelected.map(t => t.text).join(' ');
    showBuilderFeedback(LatinState.normalizeLatin(userStr) === LatinState.normalizeLatin(item.plain), userStr, item);
  });
  // Persistent inline first-letters hint (LM-R1-12 — stays visible until next card!)
  document.getElementById('b-type-hint').addEventListener('click', () => {
    if (!app.deck.length) return;
    const el = document.getElementById('b-type-hint-out');
    if (el) {
      el.textContent = firstLettersHint(app.deck[app.builderIdx].plain);
      el.classList.remove('hidden');
    }
  });
  const checkTyped = () => {
    if (!app.deck.length || app.builderChecked) return;
    const item = app.deck[app.builderIdx];
    const val = document.getElementById('b-type-input').value.trim();
    if (!val) { showToast(app.lang === 'en' ? 'Enter a Latin phrase to check' : 'Введите латинскую фразу для проверки'); return; }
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
    if (delta > 0 && app.builderIdx + 1 >= app.deck.length) {
      app.builderSessionDone = true;
      renderBuilder();
      return;
    }
    app.builderIdx = (app.builderIdx + delta + app.deck.length) % app.deck.length;
    app.builderItemId = app.deck[app.builderIdx].id;
    saveState();
    renderBuilder();
  };
  document.getElementById('b-star').addEventListener('click', () => {
    const it = app.deck[app.builderIdx];
    if (!it) return;
    if (app.starred[it.id]) delete app.starred[it.id];
    else app.starred[it.id] = true;
    updateStats();
    saveState();
    renderBuilder();
  });
  document.getElementById('b-next-after').addEventListener('click', () => advanceBuilder(1));
  document.getElementById('b-skip').addEventListener('click', () => advanceBuilder(1));
  document.getElementById('b-prev').addEventListener('click', () => advanceBuilder(-1));

  // Exam listeners (including Teacher quick-jump #id in header >=768px & drawer <768px!)
  function jumpToExamNumber(inputEl) {
    const inp = inputEl || document.getElementById('exam-jump-id');
    const num = Number(inp.value);
    if (!Number.isInteger(num) || num < 1 || num > APHORISMS.length) {
      showToast(app.lang === 'en' ? `Enter a number from 1 to ${APHORISMS.length}` : `Введите номер от 1 до ${APHORISMS.length}`);
      return;
    }
    let idx = app.deck.findIndex(x => x.id === num);
    if (idx === -1) {
      clearAllStageUndo();
      app.semester = 'all';
      app.range = 'all';
      app.sessionSize = 0;
      syncControlsFromState();
      updateStats();
      app.deck = getOrderedAphorisms();
      idx = app.deck.findIndex(x => x.id === num);
    }
    if (idx >= 0) {
      app.examSessionDone = false;
      app.examIdx = idx;
      app.examItemId = num;
      inp.value = '';
      saveState();
      renderExam();
      showToast(app.lang === 'en' ? `Opened aphorism #${num}` : `Открыт афоризм #${num}`);
    }
  }
  const examJumpHead = document.getElementById('exam-jump-id');
  const examJumpMob = document.getElementById('exam-jump-id-mob');
  examJumpHead.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    jumpToExamNumber(examJumpHead);
  });
  document.getElementById('exam-jump-go').addEventListener('click', () => jumpToExamNumber(examJumpHead));
  if (examJumpMob) {
    examJumpMob.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      jumpToExamNumber(examJumpMob);
    });
  }
  const examJumpGoMob = document.getElementById('exam-jump-go-mob');
  if (examJumpGoMob) examJumpGoMob.addEventListener('click', () => jumpToExamNumber(examJumpMob));

  function syncExamOptsExpanded() {
    const drawer = document.getElementById('exam-opts-drawer');
    const btn = document.getElementById('exam-toggle-opts');
    if (!drawer || !btn) return;
    drawer.classList.toggle('hidden', !app.examOptsOpen);
    btn.setAttribute('aria-expanded', String(!!app.examOptsOpen));
    if (app.examOptsOpen) {
      requestAnimationFrame(() => syncSegmentedThumb(document.getElementById('exam-dir-seg'), false));
    }
  }
  document.getElementById('exam-toggle-opts').addEventListener('click', () => {
    app.examOptsOpen = !app.examOptsOpen;
    syncExamOptsExpanded();
  });
  document.getElementById('exam-surface').addEventListener('click', e => {
    if (Date.now() < app.suppressSwipeClickUntil) return;
    if (app.examRevealed || app.examSessionDone || !app.deck.length) return;
    if (e.target && e.target.closest('button, a, input, select, textarea, summary, details, .lm-card-audio-actions, .lm-popover')) return;
    revealExamAnswer();
  });
  document.getElementById('exam-prompt-block').addEventListener('keydown', e => {
    if (app.examRevealed || app.examSessionDone || !app.deck.length) return;
    if (e.key === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      revealExamAnswer();
    }
  });
  cancelExamSwipe = bindCardSwipe(document.getElementById('exam-surface'), {
    canInteract: () => app.tab === 'exam' && app.deck.length > 0 && !app.examSessionDone && !app.examAudioPopOpen,
    canSwipe: () => app.tab === 'exam' && app.deck.length > 0 && !app.examSessionDone && app.examRevealed && !app.examAudioPopOpen,
    onBlockedSwipe: () => showToast(app.lang === 'en' ? 'Reveal the answer first (tap card or Show Answer)' : 'Сначала откройте ответ — нажмите на карточку или «Показать ответ»'),
    getItemKey: () => app.deck[app.examIdx] ? `${app.examIdx}:${app.deck[app.examIdx].id}` : null,
    leftBadge: document.getElementById('exam-swipe-left-badge'),
    rightBadge: document.getElementById('exam-swipe-right-badge'),
    onSwipeLeft: () => { dismissSectionTip('exam'); rateExam('again'); },
    onSwipeRight: () => { dismissSectionTip('exam'); rateExam('good'); }
  }).cancel;
  document.getElementById('exam-undo-btn').addEventListener('click', undoLastExamGrade);
  document.getElementById('exam-chip-dict').addEventListener('click', () => {
    app.examDrawer.dict = !app.examDrawer.dict;
    syncExamDrawers(app.deck[app.examIdx]);
  });
  document.getElementById('exam-chip-rules').addEventListener('click', () => {
    app.examDrawer.rules = !app.examDrawer.rules;
    syncExamDrawers(app.deck[app.examIdx]);
  });
  document.getElementById('exam-chip-note').addEventListener('click', () => {
    app.examDrawer.note = !app.examDrawer.note;
    syncExamDrawers(app.deck[app.examIdx]);
  });
  document.getElementById('exam-audio-more-btn').addEventListener('click', e => {
    e.stopPropagation();
    const next = !app.examAudioPopOpen;
    closeStageAudioPopovers();
    app.examAudioPopOpen = next;
    const pop = document.getElementById('exam-audio-popover');
    if (pop) {
      if (next) openPopoverClean(pop);
      else closePopoverAnimated(pop);
    }
    e.currentTarget.setAttribute('aria-expanded', String(next));
  });
  document.getElementById('exam-dir-rula').addEventListener('click', () => { app.examDir = 'rula'; syncControlsFromState(); saveState(); renderExam(); });
  document.getElementById('exam-dir-laru').addEventListener('click', () => { app.examDir = 'laru'; syncControlsFromState(); saveState(); renderExam(); });
  const applyStressToggle = (checked) => {
    app.showStress = !!checked;
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') {
      document.querySelectorAll('#learn-container article[data-item-id]').forEach(el => patchLearnCard(Number(el.dataset.itemId)));
    } else if (app.tab === 'practice' && app.practiceMode === 'cards') {
      renderFlashcard();
    } else if (app.tab === 'exam' && app.deck[app.examIdx]) {
      if (app.examDir === 'laru') updateExamPrompt(app.deck[app.examIdx]);
      if (app.examRevealed) document.getElementById('exam-latin').innerHTML = formatLatinText(getLatinDisplay(app.deck[app.examIdx]));
    }
  };
  document.getElementById('opt-show-stress').addEventListener('change', e => applyStressToggle(e.target.checked));
  document.getElementById('set-show-stress').addEventListener('change', e => applyStressToggle(e.target.checked));

  document.getElementById('opt-prompt-mode').addEventListener('change', e => {
    app.promptMode = e.target.value;
    syncControlsFromState();
    saveState();
    if (app.deck[app.examIdx]) updateExamPrompt(app.deck[app.examIdx]);
  });
  document.getElementById('opt-timer').addEventListener('change', e => {
    app.timerSec = Number(e.target.value) || 0;
    syncControlsFromState();
    saveState();
    if (!app.examRevealed && app.deck.length) {
      if (app.timerSec > 0) startExamTimer();
      else stopExamTimer();
    }
  });
  document.getElementById('exam-drill-errors').addEventListener('click', () => {
    const items = app.sessionWrongIds.map(id => APHORISMS.find(x => x.id === id)).filter(Boolean);
    if (!items.length) return;
    clearAllStageUndo();
    app.drillingErrors = true;
    app.examSessionDone = false;
    app.examSessionGood = 0;
    app.examSessionTotal = 0;
    app.deck = items;
    app.examIdx = 0;
    app.examItemId = items[0].id;
    renderExam();
    showToast(app.lang === 'en' ? `Drilling mistakes: ${items.length}` : `Повторение ошибок: ${items.length} шт.`);
  });
  document.getElementById('exam-speak-prompt').addEventListener('click', () => {
    const it = app.deck[app.examIdx];
    if (!it) return;
    if (app.examDir === 'laru') speechCtrl.playAphorism(it, false);
    else speechCtrl.playRuTranslation(it, false);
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
      : `<div>${app.lang === 'en' ? 'No glossary hints' : 'Словарных подсказок нет'}</div>`;
    el.classList.remove('hidden');
  });
  document.getElementById('exam-reveal-btn').addEventListener('click', () => revealExamAnswer());
  document.getElementById('exam-speak-la').addEventListener('click', e => { e.stopPropagation(); if (app.deck[app.examIdx]) speechCtrl.playAphorism(app.deck[app.examIdx], false); });
  document.getElementById('exam-speak-la-slow').addEventListener('click', e => { e.stopPropagation(); closeStageAudioPopovers(); if (app.deck[app.examIdx]) speechCtrl.playAphorism(app.deck[app.examIdx], true); });
  document.getElementById('exam-rate-again').addEventListener('click', () => rateExam('again'));
  document.getElementById('exam-rate-hard').addEventListener('click', () => rateExam('hard'));
  document.getElementById('exam-rate-good').addEventListener('click', () => rateExam('good'));
  document.getElementById('exam-star').addEventListener('click', () => {
    const it = app.deck[app.examIdx];
    if (!it) return;
    if (app.starred[it.id]) delete app.starred[it.id];
    else app.starred[it.id] = true;
    updateStats();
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
  document.getElementById('exam-reset-filter').addEventListener('click', () => resetAllFilters(false));

  // ==========================================================================
  // Gaudeamus Listeners — Zero-Jank Scrubbing & Non-Fighting Auto-Scroll
  // ==========================================================================
  function startVocalTrack(trackId, opts) {
    const tr = GAUD_AUDIO.TRACKS[trackId];
    if (!tr) return;
    app.activeVocalTrackId = trackId;
    app.gaudAutoPausedByUser = false;
    updateGaudeamusTrackButtons();
    speechCtrl.playGaudeamusVocal(tr, Object.assign({
      start: 0,
      end: null,
      loop: app.gaudLoopLine,
      suppressGlobalBar: true
    }, opts || {}));
  }

  function switchVocalRecording(nextTrackId, autoPlayStanzaNo) {
    const tr = GAUD_AUDIO.TRACKS[nextTrackId];
    if (!tr) return;
    app.gaudTrackMode = nextTrackId;
    app.activeVocalTrackId = nextTrackId;
    syncControlsFromState();
    saveState();
    if (app.tab === 'gaudeamus') renderGaudeamus();
    if (autoPlayStanzaNo) {
      const ast = GAUD_AUDIO.getStanzaInfo(autoPlayStanzaNo, nextTrackId);
      if (ast && ast.vocalAvailable) {
        updateVocalPlayerUI({
          active: true,
          playing: false,
          trackId: nextTrackId,
          time: ast.start,
          duration: tr.duration,
          stanza: autoPlayStanzaNo,
          lineNo: null
        });
        const isEn = app.lang === 'en';
        const disp = getGaudTrackDisplay(nextTrackId, isEn);
        startVocalTrack(nextTrackId, {
          start: ast.start,
          end: ast.end,
          stanza: autoPlayStanzaNo,
          label: isEn ? `Vocal (${disp.year}): Stanza ${autoPlayStanzaNo}` : `Вокал (${tr.year}): Куплет ${autoPlayStanzaNo}`
        });
        showToast(isEn ? `Selected recording: ${disp.shortLabel}` : `Выбрана запись: ${tr.shortLabel}`);
        return;
      }
    }
    updateVocalPlayerUI({
      active: true,
      playing: false,
      trackId: nextTrackId,
      time: 0,
      duration: tr.duration,
      stanza: null,
      lineNo: null
    });
    startVocalTrack(nextTrackId, { start: 0, end: null });
    const isEn2 = app.lang === 'en';
    showToast(isEn2 ? `Selected recording: ${getGaudTrackDisplay(nextTrackId, true).shortLabel}` : `Выбрана запись: ${tr.shortLabel}`);
  }

  document.getElementById('gaud-player-play').addEventListener('click', () => {
    const st = speechCtrl.getState();
    const activeTid = getPreferredVocalTrackId();
    const isEn = app.lang === 'en';
    if (st.activeKind === 'vocal' && app.activeVocalTrackId === activeTid) {
      speechCtrl.togglePause();
      return;
    }
    if (app.gaudActiveStanza > 0) {
      const ast = GAUD_AUDIO.getStanzaInfo(app.gaudActiveStanza, activeTid);
      if (ast && ast.vocalAvailable) {
        startVocalTrack(activeTid, {
          start: ast.start,
          end: ast.end,
          stanza: app.gaudActiveStanza,
          label: isEn ? `Vocal: Stanza ${app.gaudActiveStanza}` : `Вокал: Куплет ${app.gaudActiveStanza}`
        });
      } else if (ast && ast.alternatives && ast.alternatives.length) {
        const altTid = ast.alternatives[0];
        const altTr = GAUD_AUDIO.TRACKS[altTid];
        const altYear = getGaudTrackDisplay(altTid, isEn).year;
        showToast(isEn ? `Stanza ${app.gaudActiveStanza} is not in the current recording` : `Куплета ${app.gaudActiveStanza} нет в текущей записи`, {
          actionLabel: isEn ? `Switch to ${altYear}` : `Переключить на ${altTr.year}`,
          durationMs: 5500,
          onAction: () => switchVocalRecording(altTid, app.gaudActiveStanza)
        });
      } else {
        showToast(isEn
          ? 'No open-licensed vocal recording for Stanza 6 yet — use “Read”.'
          : 'Для 6-го куплета свободная вокальная запись пока недоступна — используйте «Прочитать».');
      }
      return;
    }
    startVocalTrack(activeTid, { start: 0, end: null });
  });

  document.getElementById('gaud-player-stop').addEventListener('click', () => {
    app.gaudAutoPausedByUser = false;
    speechCtrl.stop();
    updateFollowPill();
  });

  document.getElementById('gaud-player-opts-btn').addEventListener('click', e => {
    e.stopPropagation();
    const next = !app.gaudPlayerOptsOpen;
    closeGaudPopovers();
    app.gaudPlayerOptsOpen = next;
    const pop = document.getElementById('gaud-player-opts-popover');
    if (pop) {
      if (next) openPopoverClean(pop);
      else closePopoverAnimated(pop);
    }
    e.currentTarget.setAttribute('aria-expanded', String(next));
  });

  document.getElementById('gaud-text-opts-btn').addEventListener('click', e => {
    e.stopPropagation();
    const next = !app.gaudTextOptsOpen;
    closeGaudPopovers();
    app.gaudTextOptsOpen = next;
    const pop = document.getElementById('gaud-text-opts-popover');
    if (pop) pop.classList.toggle('is-collapsed-mobile', !next);
    e.currentTarget.setAttribute('aria-expanded', String(next));
  });

  document.getElementById('gaud-track-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-gaud-track]');
    if (!btn) return;
    const mode = btn.dataset.gaudTrack;
    if (!GAUD_AUDIO.TRACKS[mode]) return;
    closeGaudPopovers();
    const targetStanza = app.gaudActiveStanza > 0 && GAUD_AUDIO.getStanzaInfo(app.gaudActiveStanza, mode).vocalAvailable
      ? app.gaudActiveStanza
      : null;
    switchVocalRecording(mode, targetStanza);
  });

  // Scrubber state-machine (ENG-P1-3): preview on input, single commit on change, guaranteed release on cancel/blur/window pointerup!
  const scrubber = document.getElementById('gaud-scrubber');
  const startScrub = () => { app.isScrubbing = true; app.scrubDirty = false; };
  const releaseScrub = () => {
    if (!app.isScrubbing) return;
    app.isScrubbing = false;
    if (!app.scrubDirty) {
      const st = speechCtrl.getState();
      if (st.activeKind === 'vocal') {
        const tCur = document.getElementById('gaud-time-cur');
        if (tCur) { tCur.textContent = formatTime(st.time || 0); lastCurTimeStr = tCur.textContent; }
        setScrubberFill(scrubber, st.time || 0, scrubber.max);
      }
    }
  };
  const commitScrub = () => {
    const v = Number(scrubber.value) || 0;
    app.isScrubbing = false;
    app.scrubDirty = false;
    setScrubberFill(scrubber, v, scrubber.max);
    const st = speechCtrl.getState();
    const tid = st.activeKind === 'vocal' ? (app.activeVocalTrackId || getPreferredVocalTrackId()) : getPreferredVocalTrackId();
    const fallbackTr = GAUD_AUDIO.TRACKS[tid] || GAUD_AUDIO.TRACKS.loc1917;
    speechCtrl.seekVocal(v, fallbackTr, { suppressGlobalBar: true });
  };
  scrubber.addEventListener('pointerdown', startScrub);
  scrubber.addEventListener('touchstart', startScrub, { passive: true });
  scrubber.addEventListener('input', e => {
    app.isScrubbing = true;
    app.scrubDirty = true;
    const v = Number(e.target.value) || 0;
    setScrubberFill(e.target, v, e.target.max);
    const tCur = document.getElementById('gaud-time-cur');
    if (tCur) { tCur.textContent = formatTime(v); lastCurTimeStr = tCur.textContent; }
  });
  scrubber.addEventListener('change', commitScrub);
  scrubber.addEventListener('pointercancel', releaseScrub);
  scrubber.addEventListener('touchcancel', releaseScrub);
  scrubber.addEventListener('blur', releaseScrub);
  window.addEventListener('pointerup', releaseScrub, { passive: true });

  document.getElementById('gaud-loop-toggle').addEventListener('click', () => {
    app.gaudLoopLine = !app.gaudLoopLine;
    speechCtrl.setVocalLoop(app.gaudLoopLine);
    syncControlsFromState();
    if (speechCtrl.getState().activeKind !== 'vocal') updateVocalPlayerUI({ active: false });
    saveState();
    const isEn = app.lang === 'en';
    showToast(app.gaudLoopLine ? (isEn ? 'Segment loop enabled' : 'Повтор фрагмента включён') : (isEn ? 'Loop disabled' : 'Повтор выключен'));
  });
  document.getElementById('gaud-autoscroll-toggle').addEventListener('click', () => {
    app.gaudAutoScroll = !app.gaudAutoScroll;
    app.gaudAutoPausedByUser = false;
    syncControlsFromState();
    updateFollowPill();
    saveState();
  });
  document.getElementById('gaud-follow-pill').addEventListener('click', () => {
    app.gaudAutoPausedByUser = false;
    updateFollowPill();
    if (app.activeSingingKey) {
      const cur = document.querySelector(`[data-gaud-line="${app.activeSingingKey}"]`);
      if (cur) scrollLineIntoSafeZone(cur);
    }
  });

  document.getElementById('gaud-mode-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-gaud-mode]');
    if (!btn) return;
    const prevMode = app.gaudMode;
    app.gaudMode = btn.dataset.gaudMode;
    if (prevMode === app.gaudMode) return;
    app.gaudRevealedLines = {};
    app.gaudLineGlossary = {};
    app.activeWordKey = null;
    syncControlsFromState();
    saveState();
    renderGaudeamus();
    const gc = document.getElementById('gaud-container');
    if (gc) replayAnimClass(gc, 'lm-gaud-stanza-enter', 220);
  });
  document.getElementById('gaud-stanza-pills').addEventListener('click', e => {
    const btn = e.target.closest('[data-gaud-stanza]');
    if (!btn) return;
    app.gaudActiveStanza = Number(btn.dataset.gaudStanza);
    syncControlsFromState();
    saveState();
    renderGaudeamus();
    const gc = document.getElementById('gaud-container');
    if (gc) replayAnimClass(gc, 'lm-gaud-stanza-enter', 220);
    try { btn.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (err) {}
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

  const stepActiveInlineWord = (key, delta) => {
    const glState = app.gaudLineGlossary[key];
    if (!glState || glState.mode !== 'word') return;
    const entries = GAUD_GLOSSARY[key] || [];
    const nextIdx = (glState.wordIdx || 0) + delta;
    if (nextIdx < 0 || nextIdx >= entries.length) return;
    app.gaudLineGlossary[key] = { mode: 'word', wordIdx: nextIdx, revealedInHideRu: false };
    app.activeWordKey = key;
    const [sn, lno] = key.split('-').map(Number);
    patchGaudeamusLine(sn, lno, `[data-gaud-word="${key}:${nextIdx}"]`);
  };

  function syncGaudeamusGlossBtnState(glossBtn, isOpen, hideRu) {
    if (!glossBtn) return;
    const masked = !!(hideRu && !isOpen);
    glossBtn.classList.toggle('is-open', !!isOpen);
    glossBtn.classList.toggle('is-masked', masked);
    glossBtn.setAttribute('aria-expanded', String(!!isOpen));
    const wantIcon = masked ? 'eye-off' : 'book-open';
    const curIco = glossBtn.querySelector('.lm-chip-ico');
    if (curIco && curIco.getAttribute('data-ico') !== wantIcon) {
      curIco.setAttribute('data-ico', wantIcon);
      const tpl = document.createElement('template');
      tpl.innerHTML = ICO.svg(wantIcon, 'lm-ico lm-chip-ico').trim();
      const freshSvg = tpl.content.firstElementChild;
      if (freshSvg) curIco.replaceChildren(...freshSvg.childNodes);
    }
  }

  function closeGaudeamusGlossarySmooth(key, focusSel) {
    const [sn, lno] = key.split('-').map(Number);
    delete app.gaudLineGlossary[key];
    if (app.activeWordKey === key) app.activeWordKey = null;
    const lineEl = document.querySelector(`[data-gaud-line="${sn}:${lno}"]`);
    const acc = lineEl && lineEl.querySelector(`[data-gaud-gloss-acc="${key}"]`);
    const inner = lineEl && lineEl.querySelector(`[data-gaud-gloss-inner="${key}"]`);
    if (lineEl && acc && inner) {
      const hideRu = app.gaudMode === 'hide-ru' && !app.gaudRevealedLines[key];
      const glossBtn = lineEl.querySelector(`[data-gaud-gloss-toggle="${key}"]`);
      syncGaudeamusGlossBtnState(glossBtn, false, hideRu);
      lineEl.querySelectorAll('[data-gaud-word].is-selected').forEach(w => {
        w.classList.remove('is-selected');
        w.setAttribute('aria-expanded', 'false');
      });
      animateCollapsible(acc, null, false, { clearOnClose: () => { inner.innerHTML = ''; } });
      if (focusSel) {
        const target = lineEl.querySelector(focusSel);
        if (target) try { target.focus({ preventScroll: true }); } catch (err) {}
      }
      return;
    }
    patchGaudeamusLine(sn, lno, focusSel);
  }

  document.getElementById('gaud-container').addEventListener('click', e => {
    const wordBtn = e.target.closest('[data-gaud-word]');
    if (wordBtn) {
      const [key, idxStr] = wordBtn.dataset.gaudWord.split(':');
      const [sn, lno] = key.split('-').map(Number);
      const wi = Number(idxStr);
      markGaudWordTipSeen();
      const cur = app.gaudLineGlossary[key];
      if (cur && cur.mode === 'all') {
        cur.highlightIdx = cur.highlightIdx === wi ? null : wi;
        app.activeWordKey = key;
      } else if (cur && cur.mode === 'word' && cur.wordIdx === wi) {
        closeGaudeamusGlossarySmooth(key, `[data-gaud-word="${key}:${wi}"]`);
        return;
      } else {
        app.gaudLineGlossary[key] = { mode: 'word', wordIdx: wi, revealedInHideRu: false };
        app.activeWordKey = key;
      }
      patchGaudeamusLine(sn, lno, `[data-gaud-word="${key}:${wi}"]`);
      return;
    }
    const glossToggle = e.target.closest('[data-gaud-gloss-toggle]');
    if (glossToggle) {
      const key = glossToggle.dataset.gaudGlossToggle;
      const [sn, lno] = key.split('-').map(Number);
      markGaudWordTipSeen();
      const cur = app.gaudLineGlossary[key];
      const nextOpen = !(cur && cur.mode === 'all');
      if (!nextOpen) {
        closeGaudeamusGlossarySmooth(key, `[data-gaud-gloss-toggle="${key}"]`);
        return;
      }
      app.gaudLineGlossary[key] = { mode: 'all', highlightIdx: null, revealedInHideRu: false };
      app.activeWordKey = key;
      const st = GAUDEAMUS.find(x => x.stanza === sn);
      const line = st && st.lines.find(l => l.lineNo === lno);
      const lineEl = glossToggle.closest('.lm-gaud-line');
      const acc = lineEl && lineEl.querySelector(`[data-gaud-gloss-acc="${key}"]`);
      const inner = lineEl && lineEl.querySelector(`[data-gaud-gloss-inner="${key}"]`);
      const hideRu = app.gaudMode === 'hide-ru' && !app.gaudRevealedLines[key];
      if (st && line && acc && inner) {
        syncGaudeamusGlossBtnState(glossToggle, true, hideRu);
        lineEl.querySelectorAll('[data-gaud-word].is-selected').forEach(w => {
          w.classList.remove('is-selected');
          w.setAttribute('aria-expanded', 'false');
        });
        animateCollapsible(
          acc,
          () => { inner.innerHTML = buildLineGlossaryHtml(st, line, key, hideRu); },
          true,
          { clearOnClose: () => { inner.innerHTML = ''; } }
        );
      } else {
        patchGaudeamusLine(sn, lno, `[data-gaud-gloss-toggle="${key}"]`);
      }
      return;
    }
    const glossAll = e.target.closest('[data-gaud-gloss-all]');
    if (glossAll) {
      const key = glossAll.dataset.gaudGlossAll;
      const [sn, lno] = key.split('-').map(Number);
      const cur = app.gaudLineGlossary[key];
      app.gaudLineGlossary[key] = {
        mode: 'all',
        highlightIdx: (cur && typeof cur.wordIdx === 'number') ? cur.wordIdx : null,
        revealedInHideRu: !!(cur && cur.revealedInHideRu)
      };
      patchGaudeamusLine(sn, lno, `[data-gaud-gloss-toggle="${key}"]`);
      return;
    }
    const glossStep = e.target.closest('[data-gaud-gloss-step]');
    if (glossStep) {
      const [key, dStr] = glossStep.dataset.gaudGlossStep.split(':');
      stepActiveInlineWord(key, Number(dStr));
      return;
    }
    const glossReveal = e.target.closest('[data-gaud-gloss-reveal]');
    if (glossReveal) {
      const key = glossReveal.dataset.gaudGlossReveal;
      const [sn, lno] = key.split('-').map(Number);
      if (app.gaudLineGlossary[key]) {
        app.gaudLineGlossary[key].revealedInHideRu = true;
        patchGaudeamusLine(sn, lno, `[data-gaud-gloss-close="${key}"]`);
      }
      return;
    }
    const glossClose = e.target.closest('[data-gaud-gloss-close]');
    if (glossClose) {
      const key = glossClose.dataset.gaudGlossClose;
      const prev = app.gaudLineGlossary[key];
      const focusSel = (prev && prev.mode === 'word')
        ? `[data-gaud-word="${key}:${prev.wordIdx || 0}"]`
        : `[data-gaud-gloss-toggle="${key}"]`;
      closeGaudeamusGlossarySmooth(key, focusSel);
      return;
    }
    const readSt = e.target.closest('[data-gaud-read-stanza]');
    if (readSt) {
      const sn = Number(readSt.dataset.gaudReadStanza);
      const st = GAUDEAMUS.find(x => x.stanza === sn);
      if (st) {
        const isEn = app.lang === 'en';
        const steps = st.lines.map(ln => ({
          src: LatinSpeech.getGaudeamusReadPath(sn, ln.lineNo),
          label: isEn ? `Reading: Stanza ${sn}, line ${ln.lineNo}` : `Чтение: Куплет ${sn}, строка ${ln.lineNo}`,
          singKey: `${sn}:${ln.lineNo}`
        }));
        speechCtrl.playMp3Sequence(steps, {
          label: isEn ? `Reading: Stanza ${sn}` : `Чтение: Куплет ${sn}`,
          onStep: (step) => setActiveSingingHighlight(step ? step.singKey : null, 'read')
        });
      }
      return;
    }
    const switchTr = e.target.closest('[data-gaud-switch-track]');
    if (switchTr) {
      const [tid, stStr] = switchTr.dataset.gaudSwitchTrack.split(':');
      switchVocalRecording(tid, Number(stStr) || null);
      return;
    }
    const singSt = e.target.closest('[data-gaud-sing-stanza]');
    if (singSt) {
      const sn = Number(singSt.dataset.gaudSingStanza);
      const activeTid = getPreferredVocalTrackId();
      const ast = GAUD_AUDIO.getStanzaInfo(sn, activeTid);
      if (!ast || !ast.vocalAvailable) {
        showToast(app.lang === 'en' ? 'Vocal recording is unavailable for this stanza.' : ((ast && ast.unavailableReason) || 'Вокальная запись для этого куплета недоступна.'));
        return;
      }
      startVocalTrack(activeTid, {
        start: ast.start,
        end: ast.end,
        stanza: sn,
        label: app.lang === 'en' ? `Vocal: Stanza ${sn}` : `Вокал: Куплет ${sn}`
      });
      return;
    }
    const readLn = e.target.closest('[data-gaud-read-line]');
    if (readLn) {
      const [sn, lno] = readLn.dataset.gaudReadLine.split(':').map(Number);
      const st = GAUDEAMUS.find(x => x.stanza === sn);
      const ln = st && st.lines.find(x => x.lineNo === lno);
      const masked = app.gaudMode === 'train-la' && !app.gaudRevealedLines[`${sn}-${lno}`];
      if (ln) {
        speechCtrl.playGaudeamusLineRead(sn, ln, false, { maskLabel: masked });
        setActiveSingingHighlight(`${sn}:${lno}`, 'read');
      }
      return;
    }
    const singLn = e.target.closest('[data-gaud-sing-line]');
    if (singLn) {
      const [sn, lno] = singLn.dataset.gaudSingLine.split(':').map(Number);
      const activeTid = getPreferredVocalTrackId();
      const rng = GAUD_AUDIO.getLineVocalRange(sn, lno, false, activeTid);
      if (!rng) {
        showToast(app.lang === 'en' ? 'No sung segment for this line in the selected recording.' : 'Вокальный фрагмент для этой строки отсутствует в выбранной записи.');
        return;
      }
      startVocalTrack(rng.trackId, {
        start: rng.start,
        end: rng.end,
        stanza: sn,
        lineNo: lno,
        label: app.lang === 'en' ? `Vocal: Stanza ${sn}, line ${lno}` : `Вокал: Куплет ${sn}, строка ${lno}`
      });
      return;
    }
    const masterBtn = e.target.closest('[data-gaud-master]');
    if (masterBtn) {
      const sn = Number(masterBtn.dataset.gaudMaster);
      const next = app.gaudStanzaStatus[sn] === 'mastered' ? null : 'mastered';
      if (next) app.gaudStanzaStatus[sn] = next;
      else delete app.gaudStanzaStatus[sn];
      updateStats();
      syncControlsFromState();
      saveState();
      // Surgical stanza mastery toggle (zero full rebuild!)
      const art = masterBtn.closest('article[data-stanza]');
      if (art) art.classList.toggle('is-mastered', !!next);
      masterBtn.classList.toggle('is-mastered', !!next);
      masterBtn.setAttribute('aria-pressed', String(!!next));
      masterBtn.innerHTML = `${ICO.svg(next ? 'mark-learned-on' : 'mark-learned', 'lm-ico lm-ico-sm')}<span>${app.lang === 'en' ? 'Mastered' : 'Выучил'}</span>`;
      return;
    }
    const noteBtn = e.target.closest('[data-gaud-note]');
    if (noteBtn) {
      const key = noteBtn.dataset.gaudNote;
      const [sn, lno] = key.split('-').map(Number);
      const nextOpen = !app.gaudOpenNoteKeys[key];
      if (nextOpen) app.gaudOpenNoteKeys[key] = true;
      else delete app.gaudOpenNoteKeys[key];
      const st = GAUDEAMUS.find(x => x.stanza === sn);
      const line = st && st.lines.find(l => l.lineNo === lno);
      const lineEl = noteBtn.closest('.lm-gaud-line');
      const acc = lineEl && lineEl.querySelector(`[data-gaud-note-acc="${key}"]`);
      const inner = lineEl && lineEl.querySelector(`[data-gaud-note-inner="${key}"]`);
      if (st && line && acc && inner) {
        noteBtn.classList.toggle('is-open', nextOpen);
        noteBtn.setAttribute('aria-expanded', String(nextOpen));
        animateCollapsible(
          acc,
          () => { if (nextOpen) inner.innerHTML = buildGaudeamusLineNoteHtml(st, line, app.lang === 'en'); },
          nextOpen,
          { clearOnClose: () => { inner.innerHTML = ''; } }
        );
      } else {
        patchGaudeamusLine(sn, lno, `[data-gaud-note="${key}"]`);
      }
      return;
    }
    const peekBtn = e.target.closest('[data-gaud-peek]');
    if (peekBtn) {
      const key = peekBtn.dataset.gaudPeek;
      const [sn, lno] = key.split('-').map(Number);
      const revealedNow = !app.gaudRevealedLines[key];
      if (app.gaudLineGlossary[key]) {
        app.gaudLineGlossary[key].revealedInHideRu = false;
      }
      if (app.gaudRevealedLines[key]) delete app.gaudRevealedLines[key];
      else app.gaudRevealedLines[key] = true;
      saveState();
      const lineEl = document.querySelector(`[data-gaud-line="${sn}:${lno}"]`);
      const targetSlotSel = app.gaudMode === 'train-la' ? `[data-gaud-la-slot="${key}"]` : `[data-gaud-ru-slot="${key}"]`;
      const prevSlot = lineEl && lineEl.querySelector(targetSlotSel);
      const startH = prevSlot ? Math.round(prevSlot.getBoundingClientRect().height) : 0;
      patchGaudeamusLine(sn, lno, `[data-gaud-peek="${key}"]`);
      const newLineEl = document.querySelector(`[data-gaud-line="${sn}:${lno}"]`);
      const newSlot = newLineEl && newLineEl.querySelector(targetSlotSel);
      if (newSlot && !isReducedMotion()) {
        const targetH = Math.round(newSlot.scrollHeight);
        const child = newSlot.firstElementChild;
        if (child) replayAnimClass(child, revealedNow ? 'lm-mask-reveal-in' : 'lm-mask-veil-in', 230);
        if (startH > 0 && Math.abs(targetH - startH) >= 2 && typeof newSlot.animate === 'function') {
          newSlot.classList.add('is-mask-anim');
          const anim = newSlot.animate(
            [{ height: `${startH}px` }, { height: `${targetH}px` }],
            { duration: revealedNow ? 200 : 185, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
          const cleanupPeek = () => { newSlot.classList.remove('is-mask-anim'); };
          anim.onfinish = cleanupPeek;
          anim.oncancel = cleanupPeek;
        }
      }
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
  document.getElementById('btn-open-settings').addEventListener('click', e => {
    syncControlsFromState();
    openModal(settingsModal, e.currentTarget);
  });
  document.getElementById('btn-close-settings').addEventListener('click', () => closeModal(settingsModal));
  document.getElementById('btn-save-settings').addEventListener('click', () => closeModal(settingsModal));
  settingsModal.addEventListener('click', e => { if (e.target === settingsModal) closeModal(settingsModal); });

  document.getElementById('set-audio-rate').addEventListener('change', e => {
    app.audioRate = Number(e.target.value) || 1.0;
    syncSettingsAudioRateUI(true);
    saveState();
  });
  const setAudioRateSeg = document.getElementById('set-audio-rate-seg');
  if (setAudioRateSeg) {
    const selectRateBtn = (btn, moveFocus) => {
      if (!btn) return;
      const val = Number(btn.dataset.rate) || 1.0;
      app.audioRate = val;
      syncSettingsAudioRateUI(true);
      saveState();
      if (moveFocus) {
        try { btn.focus({ preventScroll: true }); } catch (err) { btn.focus(); }
      }
    };
    setAudioRateSeg.addEventListener('click', e => {
      selectRateBtn(e.target.closest('[data-rate]'), false);
    });
    setAudioRateSeg.addEventListener('keydown', e => {
      const btns = Array.from(setAudioRateSeg.querySelectorAll('[data-rate]'));
      if (!btns.length) return;
      const curIdx = btns.findIndex(b => b === document.activeElement || b.classList.contains('is-active'));
      const idx = curIdx >= 0 ? curIdx : 0;
      let nextIdx = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % btns.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + btns.length) % btns.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = btns.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        selectRateBtn(btns[nextIdx], true);
      }
    });
  }
  const setThemeLightBtn = document.getElementById('set-theme-light');
  const setThemeDarkBtn = document.getElementById('set-theme-dark');
  if (setThemeLightBtn) {
    setThemeLightBtn.addEventListener('click', () => {
      applyTheme('light', { animate: true });
      saveState();
    });
  }
  if (setThemeDarkBtn) {
    setThemeDarkBtn.addEventListener('click', () => {
      applyTheme('dark', { animate: true });
      saveState();
    });
  }
  document.getElementById('set-auto-speak').addEventListener('change', e => {
    app.autoSpeak = e.target.checked;
    saveState();
  });
  document.getElementById('set-show-card-actions').addEventListener('change', e => {
    setShowCardActions(e.target.checked);
  });
  document.getElementById('set-show-dicts').addEventListener('change', e => {
    app.showAllDicts = e.target.checked;
    clearCardDrawerOverrides('dict');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });
  document.getElementById('set-show-rules').addEventListener('change', e => {
    app.showAllRules = e.target.checked;
    clearCardDrawerOverrides('rules');
    syncControlsFromState();
    saveState();
    if (app.tab === 'learn') renderLearn();
  });
  document.getElementById('set-show-analogues').addEventListener('change', e => {
    app.showAllAnalogues = e.target.checked;
    clearCardDrawerOverrides('analogue');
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
    showToast(app.lang === 'en' ? 'Backup saved' : 'Резервная копия сохранена');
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
        showToast(res.error || (app.lang === 'en' ? 'Failed to import file' : 'Не удалось импортировать файл'));
        return;
      }
      Object.assign(app, res.state);
      app.learnHideDict = false;
      app.lang = res.state.lang === 'en' ? 'en' : 'ru';
      app.showRuTranscription = res.state.showRuTranscription !== false;
      app.courseSection = res.state.courseSection || 'phonetics';
      app.courseLessonId = res.state.courseLessonId || '1.1';
      app.courseStepDone = res.state.courseStepDone || {};
      app.courseLessonMastered = res.state.courseLessonMastered || {};
      app.courseMastered = res.state.courseMastered || {};
      app.courseErrors = res.state.courseErrors || {};
      app.enBannerDismissed = !!res.state.enBannerDismissed;
      app.swipeHintDismissed = !!res.state.swipeHintDismissed;
      app.sectionTipsDismissed = Object.assign({}, res.state.sectionTipsDismissed || {});
      syncSectionTips();
      clearAllStageUndo();
      if (courseCtrl && courseCtrl.resetSession) courseCtrl.resetSession();
      else if (courseCtrl && courseCtrl.resetDrill) courseCtrl.resetDrill();
      app.storagePersistent = res.persistent;
      applyLanguageAndTranscription();
      syncControlsFromState();
      if (speechCtrl.getState().activeKind !== 'vocal') {
        app.activeVocalTrackId = getPreferredVocalTrackId();
        updateVocalPlayerUI({ active: false });
      }
      updateStats();
      setTab(app.tab, false);
      const isEn = app.lang === 'en';
      closeModal(settingsModal);
      showToast(res.persistent
        ? (isEn ? 'Progress restored from backup' : 'Прогресс восстановлен из резервной копии')
        : (isEn ? 'Progress loaded for current tab only (storage restricted)' : 'Прогресс загружен только на текущую сессию (ограничение хранилища)'));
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
    clearAllStageUndo();
    app.status = {};
    app.starred = {};
    app.reviewLog = {};
    app.streak = 0;
    app.gaudStanzaStatus = {};
    app.courseSection = 'phonetics';
    app.courseLessonId = '1.1';
    app.courseStepDone = {};
    app.courseLessonMastered = {};
    app.courseMastered = {};
    app.courseErrors = {};
    app.sessionWrongIds = [];
    if (courseCtrl && courseCtrl.resetSession) courseCtrl.resetSession();
    else if (courseCtrl && courseCtrl.resetDrill) courseCtrl.resetDrill();
    saveState();
    updateStats();
    rebuildDeck({ preservePosition: false });
    if (courseCtrl) courseCtrl.render();
    closeModal(settingsModal);
    showToast(app.lang === 'en' ? 'Progress cleared' : 'Прогресс сброшен');
  });

  // Feedback Modal
  const fbModal = document.getElementById('feedback-modal');
  document.getElementById('btn-open-feedback').addEventListener('click', e => openModal(fbModal, e.currentTarget));
  document.getElementById('btn-close-feedback').addEventListener('click', () => closeModal(fbModal));
  fbModal.addEventListener('click', e => { if (e.target === fbModal) closeModal(fbModal); });
  document.getElementById('btn-copy-feedback').addEventListener('click', () => {
    const isEn = app.lang === 'en';
    const text = document.getElementById('feedback-text').value.trim();
    if (!text) { showToast(isEn ? 'Write a short note first' : 'Напишите краткое описание неточности'); return; }
    const payload = `[Lingua Medica · ${isEn ? 'note' : 'замечание'}]\n${text}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(() => {
        document.getElementById('feedback-text').value = '';
        closeModal(fbModal);
        showToast(isEn ? 'Note copied' : 'Заметка скопирована');
      }).catch(() => showToast(isEn ? 'Copy text manually' : 'Скопируйте текст вручную'));
    } else {
      showToast(isEn ? 'Clipboard unavailable — copy manually' : 'Копирование недоступно — скопируйте текст вручную');
    }
  });

  // Keyboard shortcuts & Modal Focus Trap (LM-R1-07, LM-R1-08)
  document.addEventListener('keydown', e => {
    // Global Quick-Jump Palette toggle: Ctrl+K / Cmd+K (works from ANY tab, layout-independent!)
    if ((e.ctrlKey || e.metaKey) && !e.altKey && e.code === 'KeyK') {
      e.preventDefault();
      const qjModal = document.getElementById('quick-jump-modal');
      if (activeModalEl === qjModal) {
        closeModal(qjModal);
      } else {
        if (activeModalEl) closeModal(activeModalEl, { instant: true });
        openQuickJumpModal(document.activeElement);
      }
      return;
    }

    if (e.key === 'Escape') {
      if (activeModalEl) { closeModal(activeModalEl); return; }
      if (app.activeWordKey && app.gaudLineGlossary[app.activeWordKey]) {
        const key = app.activeWordKey;
        const prev = app.gaudLineGlossary[key];
        const focusSel = (prev && prev.mode === 'word')
          ? `[data-gaud-word="${key}:${prev.wordIdx || 0}"]`
          : `[data-gaud-gloss-toggle="${key}"]`;
        closeGaudeamusGlossarySmooth(key, focusSel);
        return;
      }
      if (app.gaudPlayerOptsOpen || app.gaudTextOptsOpen) { closeGaudPopovers(); return; }
      if (app.fcAudioPopOpen || app.examAudioPopOpen) { closeStageAudioPopovers(); return; }
      if (app.mobileMoreOpen) { closeMobileMore(); return; }
      if (app.openPopoverId) {
        const id = app.openPopoverId;
        app.openPopoverId = null;
        if (app.tab === 'learn') patchLearnCard(id, `[data-toggle-pop="${id}"]`);
      }
      return;
    }

    // Focus trap inside active modal
    if (activeModalEl && e.key === 'Tab') {
      const focusables = getFocusableIn(activeModalEl);
      if (focusables.length) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }

    // Undo shortcut (Ctrl+Z / Cmd+Z or Z — layout-independent via e.code === 'KeyZ'!)
    if (!activeModalEl && (e.code === 'KeyZ' || e.key.toLowerCase() === 'z') && !e.altKey) {
      const ae = document.activeElement;
      const at = ae && ae.tagName;
      if (!at || !['INPUT', 'TEXTAREA', 'SELECT'].includes(at)) {
        if (app.tab === 'practice' && app.practiceMode === 'cards' && app.lastPracticeUndo) {
          e.preventDefault();
          undoLastPracticeGrade();
          return;
        }
        if (app.tab === 'exam' && app.lastExamUndo) {
          e.preventDefault();
          undoLastExamGrade();
          return;
        }
      }
    }

    if (activeModalEl || e.ctrlKey || e.metaKey || e.altKey) return;
    const activeEl = document.activeElement;
    const activeTag = activeEl && activeEl.tagName;
    if (activeTag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;

    // Slash shortcut '/' focuses quick search (auto-expands collapsed desktop sidebar!)
    if (e.key === '/' && app.tab === 'learn') {
      e.preventDefault();
      if (app.sidebarCollapsed && window.innerWidth >= 1024) setSidebarCollapsed(false);
      const sInp = document.getElementById('learn-search');
      if (sInp) sInp.focus();
      return;
    }

    // Question mark '?' opens Keyboard Shortcuts Guide on desktop
    if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openShortcutsModal(document.activeElement);
      return;
    }

    // Never hijack Space when user has focused a button, link, or summary! (LM-R1-08)
    const onInteractive = activeEl && (
      ['BUTTON', 'A', 'SUMMARY'].includes(activeTag) ||
      activeEl.getAttribute('role') === 'button' ||
      activeEl.getAttribute('role') === 'tab'
    );

    if (app.tab === 'exam' && app.deck.length && !app.examSessionDone) {
      if (e.code === 'Space' && !onInteractive) { e.preventDefault(); if (!app.examRevealed) revealExamAnswer(); }
      else if ((e.code === 'KeyL' || e.key.toLowerCase() === 'l') && app.examRevealed) { speechCtrl.playAphorism(app.deck[app.examIdx], false); }
      else if ((e.code === 'KeyH' || e.key.toLowerCase() === 'h') && !app.examRevealed) { document.getElementById('exam-hint-letters').click(); }
      else if (e.key === '1' && app.examRevealed) rateExam('again');
      else if (e.key === '2' && app.examRevealed) rateExam('hard');
      else if (e.key === '3' && app.examRevealed) rateExam('good');
    } else if (app.tab === 'practice' && app.practiceMode === 'cards' && app.deck.length && !app.practiceSessionDone) {
      if (e.code === 'Space' && !onInteractive) { e.preventDefault(); flipCard(); }
      else if (e.key === '1') gradePracticeFlashcard('review');
      else if (e.key === '2') gradePracticeFlashcard('mastered');
      else if (e.key === 'ArrowRight') document.getElementById('fc-next').click();
      else if (e.key === 'ArrowLeft') document.getElementById('fc-prev').click();
    } else if (app.tab === 'gaudeamus' && app.activeWordKey && app.gaudLineGlossary[app.activeWordKey] && app.gaudLineGlossary[app.activeWordKey].mode === 'word') {
      if (e.key === 'ArrowRight') { e.preventDefault(); stepActiveInlineWord(app.activeWordKey, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepActiveInlineWord(app.activeWordKey, -1); }
    }
  });

  // Manual scroll yields Gaudeamus auto-scroll cleanly instead of fighting! (LM-R1-04)
  const onManualScrollGesture = () => {
    if (Date.now() < app.programmaticScrollUntil) return;
    const st = speechCtrl.getState();
    if (app.tab === 'gaudeamus' && st.activeKind === 'vocal' && !st.isPaused && app.gaudAutoScroll && !app.gaudAutoPausedByUser) {
      app.gaudAutoPausedByUser = true;
      updateFollowPill();
    }
  };
  window.addEventListener('wheel', onManualScrollGesture, { passive: true });
  window.addEventListener('touchmove', onManualScrollGesture, { passive: true });
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) onManualScrollGesture();
  });

  // Scroll position capture + header height sync
  let scrollSaveTimer = null;
  window.addEventListener('scroll', () => {
    if (app.tab !== 'learn' || app.isInitializing) return;
    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = setTimeout(() => {
      captureLearnPosition();
      saveState();
    }, 300);
  }, { passive: true });
  window.addEventListener('resize', syncHeaderHeightVar, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      stopExamTimer();
      speechCtrl.pauseForBackground(); // Preserves Gaudeamus vocal timestamp! (LM-R1-16)
      captureLearnPosition();
      saveState();
    }
  });
  window.addEventListener('pagehide', () => {
    stopExamTimer();
    speechCtrl.pauseForBackground();
    captureLearnPosition();
    saveState();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      const fresh = LatinState.loadState().state;
      const keepExamRevealed = app.examRevealed;
      Object.assign(app, fresh);
      app.learnHideDict = false;
      app.enBannerDismissed = !!fresh.enBannerDismissed;
      app.swipeHintDismissed = !!fresh.swipeHintDismissed;
      app.sectionTipsDismissed = Object.assign({}, fresh.sectionTipsDismissed || {});
      syncSectionTips();
      clearAllStageUndo();
      if (courseCtrl && courseCtrl.resetSession) courseCtrl.resetSession();
      else if (courseCtrl && courseCtrl.resetDrill) courseCtrl.resetDrill();
      app.examRevealed = keepExamRevealed;
      applyLanguageAndTranscription();
      syncControlsFromState();
      if (speechCtrl.getState().activeKind !== 'vocal') {
        app.activeVocalTrackId = getPreferredVocalTrackId();
        updateVocalPlayerUI({ active: false });
      }
      updateStats();
      if (courseCtrl && app.tab === 'phonetics') courseCtrl.render();
    }
  });

  // Shared exact 2-phase settle jump to any Learn card ID (used by Resume Dock & Quick-Jump!)
  function scrollToLearnCardId(targetId) {
    if (!targetId) return;
    hideResumeBar();
    if (app.tab !== 'learn') setTab('learn', false);
    if (!ensureLearnRenderedToId(targetId)) {
      resetAllFilters(false);
      ensureLearnRenderedToId(targetId);
      showToast(app.lang === 'en' ? `Filters cleared to open #${targetId}` : `Фильтр сброшен для перехода к #${targetId}`);
    }
    app.lastLearnId = targetId;
    saveState();
    const el = document.querySelector(`#learn-container article[data-item-id="${targetId}"]`);
    if (el) {
      const hdr = document.getElementById('app-header');
      const offset = (hdr ? Math.round(hdr.getBoundingClientRect().height) : 112) + 14;
      el.scrollIntoView({ block: 'start', behavior: 'auto' });
      requestAnimationFrame(() => {
        const delta1 = Math.round(el.getBoundingClientRect().top - offset);
        if (Math.abs(delta1) > 2) window.scrollBy(0, delta1);
        requestAnimationFrame(() => {
          const delta2 = Math.round(el.getBoundingClientRect().top - offset);
          if (Math.abs(delta2) > 2) window.scrollBy(0, delta2);
        });
      });
    }
  }

  // Resume Dock (wired ONCE, zero-CLS, exact 2-phase settle jump — LM-R2-03)
  let resumeTargetId = null;
  document.getElementById('btn-resume-go').addEventListener('click', () => {
    hideResumeBar();
    scrollToLearnCardId(resumeTargetId);
  });
  document.getElementById('btn-resume-dismiss').addEventListener('click', hideResumeBar);

  function maybeShowResumeBar() {
    if (!app.lastLearnId || app.lastLearnId <= 1 || app.tab !== 'learn') return;
    const it = APHORISMS.find(x => x.id === app.lastLearnId);
    if (!it) return;
    const firstId = app.learnItems && app.learnItems[0] ? app.learnItems[0].id : null;
    if (firstId === it.id && (app.scrollY || 0) <= 40) return;
    resumeTargetId = it.id;
    const bar = document.getElementById('resume-bar');
    const txt = document.getElementById('resume-text');
    if (!bar || !txt) return;
    const pref = app.lang === 'en' ? `Continue from #${it.id}` : `Продолжить с #${it.id}`;
    const labelText = app.learnHideLatin
      ? (app.learnHideRu ? pref : `${pref} · ${it.ru}`)
      : `${pref} · ${it.plain}`;
    txt.textContent = labelText;
    bar.classList.remove('hidden');
    document.body.classList.add('has-resume-dock');
    syncHideBarTip();
  }

  // --- Global Quick-Jump Palette (Ctrl/Cmd+K) & Keyboard Shortcuts Sheet (?) ---
  const quickJumpModal = document.getElementById('quick-jump-modal');
  const quickJumpInput = document.getElementById('quick-jump-input');
  const quickJumpClear = document.getElementById('quick-jump-clear');
  const quickJumpList = document.getElementById('quick-jump-list');
  const shortcutsModal = document.getElementById('shortcuts-modal');
  let quickJumpItems = [];
  let quickJumpActiveIdx = 0;

  function buildQuickJumpCandidates(rawQuery) {
    const isEn = app.lang === 'en';
    const q = String(rawQuery || '').trim();
    const qLow = q.toLowerCase();
    const qLat = LatinState.normalizeLatin(q);
    const qNumStr = q.replace(/^#/, '').trim();
    const qNum = /^\d+$/.test(qNumStr) ? Number(qNumStr) : null;
    const groups = [];

    const resumeIt = (app.lastLearnId && app.lastLearnId > 1) ? APHORISMS.find(x => x.id === app.lastLearnId) : null;
    const resumeSub = resumeIt
      ? (app.learnHideLatin
          ? (app.learnHideRu ? (isEn ? 'Masked self-test active' : 'Режим скрытия активен') : resumeIt.ru)
          : resumeIt.plain)
      : '';
    const isDesktop = window.innerWidth >= 1024;
    const allActions = [
      ...(resumeIt ? [{
        kind: 'aph',
        id: resumeIt.id,
        badge: `#${resumeIt.id}`,
        title: isEn ? `Resume aphorism #${resumeIt.id}` : `Продолжить с #${resumeIt.id}`,
        sub: resumeSub,
        search: `continue resume продолжить #${resumeIt.id}`
      }] : []),
      {
        kind: 'tab',
        tab: 'learn',
        badge: isEn ? 'Tab' : 'Раздел',
        title: isEn ? 'Learn (216 aphorisms)' : 'Учить (216 афоризмов)',
        sub: isEn ? 'Full list, self-test masking & audio' : 'Список, самопроверка и озвучка',
        search: 'учить афоризмы learn aphorisms'
      },
      {
        kind: 'tab',
        tab: 'practice',
        badge: isEn ? 'Tab' : 'Раздел',
        title: isEn ? 'Trainer (Cards · Build · Type)' : 'Тренажёр (Карточки · Собрать · Написать)',
        sub: isEn ? 'Active recall drills' : 'Закрепление памяти',
        search: 'тренажёр карточки собрать написать trainer practice flashcards'
      },
      {
        kind: 'tab',
        tab: 'exam',
        badge: isEn ? 'Tab' : 'Раздел',
        title: isEn ? 'Oral Exam' : 'Устный зачёт',
        sub: isEn ? '3-tier self-grading, timer & ticket jump' : 'Самооценка 1–3, таймер и переход к билету',
        search: 'зачёт экзамен билет exam oral'
      },
      {
        kind: 'tab',
        tab: 'gaudeamus',
        badge: isEn ? 'Hymn' : 'Гимн',
        title: 'Gaudeamus igitur',
        sub: isEn ? '7 stanzas · vocal recordings & word-by-word' : '7 куплетов · вокал и пословный разбор',
        search: 'gaudeamus гимн куплеты hymn vocal'
      },
      {
        kind: 'tab',
        tab: 'phonetics',
        badge: isEn ? 'Course' : 'Курс',
        title: isEn ? 'Medical Latin Course (25 lessons)' : 'Курс медицинской латыни (25 уроков)',
        sub: isEn ? 'Semesters I–II theory & KR practice' : 'Теория I–II семестров и задачи КР',
        search: 'курс фонетика склонения клиника рецепт course lessons grammar kr'
      },
      {
        kind: 'action',
        action: 'stats',
        badge: isEn ? 'Tool' : 'Меню',
        title: isEn ? 'Study Statistics' : 'Статистика изучения',
        sub: isEn ? 'Progress by semester, hymn & course' : 'Прогресс по семестрам, гимну и курсу',
        search: 'статистика прогресс stats progress'
      },
      {
        kind: 'action',
        action: 'settings',
        badge: isEn ? 'Tool' : 'Меню',
        title: isEn ? 'Settings & Backup' : 'Настройки и экспорт',
        sub: isEn ? 'Speech speed, language, JSON export' : 'Скорость речи, язык, экспорт JSON',
        search: 'настройки экспорт импорт settings backup'
      },
      {
        kind: 'action',
        action: 'theme',
        badge: isEn ? 'Theme' : 'Тема',
        title: app.theme === 'dark'
          ? (isEn ? 'Switch to Light theme' : 'Включить светлую тему')
          : (isEn ? 'Switch to Dark theme' : 'Включить тёмную тему'),
        sub: isEn ? 'Toggle parchment / dark mode' : 'Переключить светлую и тёмную тему',
        search: 'тема светлая тёмная theme light dark'
      },
      {
        kind: 'action',
        action: 'lang',
        badge: app.lang === 'en' ? 'RU' : 'EN',
        title: app.lang === 'en' ? 'Switch interface to Russian (RU)' : 'Switch interface to English (EN)',
        sub: isEn ? 'Bilingual interface toggle' : 'Переключение языка интерфейса',
        search: 'язык english русский lang language'
      },
      ...(isDesktop ? [{
        kind: 'action',
        action: 'shortcuts',
        badge: '?',
        title: isEn ? 'Keyboard shortcuts' : 'Горячие клавиши',
        sub: 'Ctrl+K · Space · 1–3 · ←/→ · Z',
        search: 'клавиши горячие shortcuts keyboard keys'
      }] : [])
    ];

    if (!q) {
      groups.push({ label: isEn ? 'Quick navigation' : 'Быстрая навигация', items: allActions.slice(0, 7) });
      groups.push({ label: isEn ? 'Actions & tools' : 'Действия и настройки', items: allActions.slice(7) });
      return groups;
    }

    // 1. Aphorisms (exact #ID first, then Latin / Russian / analogue match)
    const aphMatches = [];
    if (qNum !== null && qNum >= 1 && qNum <= APHORISMS.length) {
      const exact = APHORISMS.find(x => x.id === qNum);
      if (exact) aphMatches.push(exact);
    }
    for (const it of APHORISMS) {
      if (aphMatches.length >= 8) break;
      if (aphMatches.some(x => x.id === it.id)) continue;
      if (LatinState.matchesSearch(it, q)) aphMatches.push(it);
    }
    if (aphMatches.length) {
      const inExam = app.tab === 'exam';
      const hideLa = (app.tab === 'learn' && !!app.learnHideLatin) || (inExam && app.examDir === 'rula');
      const hideRu = (app.tab === 'learn' && !!app.learnHideRu) || (inExam && app.examDir === 'laru');
      groups.push({
        label: isEn ? `Aphorisms (${aphMatches.length})` : `Афоризмы (${aphMatches.length})`,
        items: aphMatches.map(it => {
          const title = hideLa
            ? (hideRu ? (isEn ? `Aphorism #${it.id}` : `Афоризм #${it.id}`) : it.ru)
            : it.plain;
          const sub = hideLa
            ? (hideRu ? (isEn ? 'Answer masked' : 'Ответ скрыт') : (inExam ? (isEn ? 'Open exam card' : 'Открыть билет') : (isEn ? 'Latin masked' : 'Латынь скрыта')))
            : (hideRu ? (inExam ? (isEn ? 'Open exam card' : 'Открыть билет') : (isEn ? 'Translation masked' : 'Перевод скрыт')) : it.ru);
          return {
            kind: 'aph',
            id: it.id,
            badge: `#${it.id}`,
            title,
            sub,
            latinTitle: !hideLa
          };
        })
      });
    }

    // 2. Course Lessons (all 25 verified FFM MSU lessons — exact/prefix ID match ranks FIRST!)
    const lessons = (window.LatinCourseLessons && window.LatinCourseLessons.LESSONS) || [];
    const looksLikeLessonId = /^\d+(?:\.\d*)?$/.test(q);
    const exactLessons = [];
    const titleLessons = [];
    for (const ls of lessons) {
      if (ls.id === q || (looksLikeLessonId && ls.id.startsWith(q))) {
        exactLessons.push(ls);
        continue;
      }
      if (looksLikeLessonId) continue;
      const hay = `${ls.id} ${ls.title.ru || ''} ${ls.title.en || ''} ${ls.shortTitle.ru || ''} ${ls.shortTitle.en || ''}`.toLowerCase();
      const hayLat = LatinState.normalizeLatin(hay);
      if (hay.includes(qLow) || (qLat && hayLat.includes(qLat))) {
        titleLessons.push(ls);
      }
    }
    const lessonMatches = exactLessons.concat(titleLessons).slice(0, 5);
    if (lessonMatches.length) {
      groups.push({
        label: isEn ? `Course lessons (${lessonMatches.length})` : `Уроки курса (${lessonMatches.length})`,
        items: lessonMatches.map(ls => ({
          kind: 'lesson',
          lessonId: ls.id,
          badge: ls.id,
          title: isEn ? (ls.title.en || ls.title.ru) : ls.title.ru,
          sub: isEn ? (ls.shortTitle.en || ls.shortTitle.ru) : ls.shortTitle.ru
        }))
      });
    }

    // 3. Gaudeamus Stanzas (1–7)
    const gaudMatches = [];
    for (const st of GAUDEAMUS) {
      const hay = `куплет ${st.stanza} stanza ${st.stanza} gaudeamus ${st.lines.map(l => l.latin + ' ' + l.ru).join(' ')}`.toLowerCase();
      const hayLat = LatinState.normalizeLatin(hay);
      if (hay.includes(qLow) || (qLat && hayLat.includes(qLat))) {
        gaudMatches.push(st);
      }
    }
    if (gaudMatches.length) {
      groups.push({
        label: isEn ? `Gaudeamus (${gaudMatches.length})` : `Гимн Gaudeamus (${gaudMatches.length})`,
        items: gaudMatches.slice(0, 4).map(st => ({
          kind: 'gaud',
          stanza: st.stanza,
          badge: isEn ? `St. ${st.stanza}` : `Купл. ${st.stanza}`,
          title: st.lines[0] ? st.lines[0].latin : `Gaudeamus ${st.stanza}`,
          sub: st.lines[0] ? st.lines[0].ru : '',
          latinTitle: true
        }))
      });
    }

    // 4. Matching quick actions
    const actMatches = allActions.filter(a => a.search.includes(qLow) || a.title.toLowerCase().includes(qLow));
    if (actMatches.length) {
      groups.push({
        label: isEn ? 'Actions' : 'Действия',
        items: actMatches.slice(0, 4)
      });
    }

    return groups;
  }

  function executeQuickJumpItem(item) {
    if (!item) return;
    const keepFocusReturn = item.kind === 'action' && (item.action === 'theme' || item.action === 'lang');
    if (quickJumpInput && document.activeElement === quickJumpInput) {
      try { quickJumpInput.blur(); } catch (e) {}
    }
    closeModal(quickJumpModal, { instant: true, skipReturnFocus: !keepFocusReturn });
    if (item.kind === 'aph') {
      if (app.tab === 'exam') {
        const inp = document.getElementById('exam-jump-id');
        if (inp) {
          inp.value = String(item.id);
          jumpToExamNumber(inp);
          return;
        }
      }
      scrollToLearnCardId(item.id);
    } else if (item.kind === 'lesson') {
      if (app.tab === 'phonetics') {
        if (courseCtrl && typeof courseCtrl.openLesson === 'function') {
          courseCtrl.openLesson(item.lessonId);
        }
      } else {
        if (courseCtrl && typeof courseCtrl.openLesson === 'function') {
          courseCtrl.openLesson(item.lessonId, { deferRender: true });
        }
        setTab('phonetics', true);
      }
    } else if (item.kind === 'gaud') {
      app.gaudActiveStanza = item.stanza;
      syncControlsFromState();
      saveState();
      setTab('gaudeamus', true);
    } else if (item.kind === 'tab') {
      setTab(item.tab, true);
    } else if (item.kind === 'action') {
      if (item.action === 'stats') openStatsModal(document.getElementById('btn-open-stats'));
      else if (item.action === 'settings') {
        syncControlsFromState({ animateThumbs: false });
        openModal(settingsModal, document.getElementById('btn-open-settings'));
      } else if (item.action === 'theme') {
        applyTheme(app.theme === 'dark' ? 'light' : 'dark');
        saveState();
      } else if (item.action === 'lang') {
        setLanguage(app.lang === 'en' ? 'ru' : 'en');
      } else if (item.action === 'shortcuts') {
        openShortcutsModal(document.getElementById('btn-open-shortcuts'));
      }
    }
  }

  function syncQuickJumpActiveOption() {
    if (!quickJumpList || !quickJumpInput) return;
    const opts = quickJumpList.querySelectorAll('[data-jump-idx]');
    opts.forEach((btn, idx) => {
      const active = idx === quickJumpActiveIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) {
        quickJumpInput.setAttribute('aria-activedescendant', btn.id);
        try { btn.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      }
    });
    if (!opts.length) quickJumpInput.removeAttribute('aria-activedescendant');
  }

  function renderQuickJumpResults(rawQuery) {
    if (!quickJumpList) return;
    const isEn = app.lang === 'en';
    const groups = buildQuickJumpCandidates(rawQuery);
    quickJumpItems = [];
    if (!groups.length) {
      quickJumpActiveIdx = 0;
      quickJumpList.innerHTML = `
        <div class="lm-empty-card" style="padding:20px 12px;">
          <div class="lm-empty-ico" aria-hidden="true">${ICO.svg('search', 'lm-ico')}</div>
          <p class="lm-empty-title">${isEn ? `Nothing found for “${escapeHtml(rawQuery)}”` : `Ничего не найдено по запросу «${escapeHtml(rawQuery)}»`}</p>
          <p class="lm-empty-desc" style="margin-bottom:0;">${isEn ? 'Try a number (#1–216), Latin word, stanza 1–7, or lesson (1.1–6.3).' : 'Попробуйте номер (#1–216), латинское слово, куплет 1–7 или урок (1.1–6.3).'}</p>
        </div>`;
      if (quickJumpInput) quickJumpInput.removeAttribute('aria-activedescendant');
      return;
    }

    let flatIdx = 0;
    quickJumpList.innerHTML = groups.map(g => {
      const rows = g.items.map(it => {
        const idx = flatIdx++;
        quickJumpItems.push(it);
        return `
          <button type="button" id="qj-opt-${idx}" role="option" tabindex="-1" aria-selected="${idx === 0}" data-jump-idx="${idx}" class="lm-jump-item${idx === 0 ? ' is-active' : ''}">
            <span class="lm-jump-badge">${escapeHtml(it.badge)}</span>
            <span class="lm-jump-item-main">
              <span class="lm-jump-item-title${it.latinTitle ? ' font-latin' : ''}">${escapeHtml(it.title)}</span>
              ${it.sub ? `<span class="lm-jump-item-sub">${escapeHtml(it.sub)}</span>` : ''}
            </span>
          </button>`;
      }).join('');
      return `<div class="lm-jump-group-lbl">${escapeHtml(g.label)}</div>${rows}`;
    }).join('');
    quickJumpActiveIdx = 0;
    syncQuickJumpActiveOption();
  }

  function openQuickJumpModal(triggerEl) {
    if (!quickJumpModal || !quickJumpInput) return;
    quickJumpInput.value = '';
    if (quickJumpClear) quickJumpClear.classList.add('hidden');
    renderQuickJumpResults('');
    openModal(quickJumpModal, triggerEl);
    requestAnimationFrame(() => {
      try { quickJumpInput.focus({ preventScroll: true }); } catch (e) {}
    });
  }

  if (quickJumpModal && quickJumpInput && quickJumpList) {
    const btnOpenJump = document.getElementById('btn-open-jump');
    const btnOpenJumpFoot = document.getElementById('btn-open-jump-foot');
    const btnCloseJump = document.getElementById('btn-close-jump');
    if (btnOpenJump) btnOpenJump.addEventListener('click', e => openQuickJumpModal(e.currentTarget));
    if (btnOpenJumpFoot) btnOpenJumpFoot.addEventListener('click', e => openQuickJumpModal(e.currentTarget));
    if (btnCloseJump) btnCloseJump.addEventListener('click', () => closeModal(quickJumpModal));
    quickJumpModal.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal(quickJumpModal);
    });
    quickJumpInput.addEventListener('input', () => {
      const val = quickJumpInput.value || '';
      if (quickJumpClear) quickJumpClear.classList.toggle('hidden', val.length === 0);
      renderQuickJumpResults(val);
    });
    quickJumpInput.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (quickJumpItems.length) {
          quickJumpActiveIdx = (quickJumpActiveIdx + 1) % quickJumpItems.length;
          syncQuickJumpActiveOption();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (quickJumpItems.length) {
          quickJumpActiveIdx = (quickJumpActiveIdx - 1 + quickJumpItems.length) % quickJumpItems.length;
          syncQuickJumpActiveOption();
        }
      } else if (e.key === 'Enter') {
        if (quickJumpItems[quickJumpActiveIdx]) {
          e.preventDefault();
          e.stopPropagation();
          executeQuickJumpItem(quickJumpItems[quickJumpActiveIdx]);
        }
      }
    });
    if (quickJumpClear) {
      quickJumpClear.addEventListener('click', () => {
        quickJumpInput.value = '';
        quickJumpClear.classList.add('hidden');
        renderQuickJumpResults('');
        quickJumpInput.focus();
      });
    }
    quickJumpList.addEventListener('click', e => {
      const btn = e.target.closest('[data-jump-idx]');
      if (!btn) return;
      const idx = Number(btn.dataset.jumpIdx);
      if (quickJumpItems[idx]) executeQuickJumpItem(quickJumpItems[idx]);
    });
  }

  function openShortcutsModal(triggerEl) {
    if (!shortcutsModal) return;
    const isEn = app.lang === 'en';
    const body = document.getElementById('shortcuts-modal-body');
    if (body) {
      const groups = [
        {
          head: isEn ? 'Navigation & search' : 'Навигация и поиск',
          rows: [
            [isEn ? 'Global Quick-Jump (phrases, stanzas, lessons)' : 'Быстрый переход (фразы, куплеты, уроки)', ['Ctrl', 'K']],
            [isEn ? 'Focus search in Learn' : 'Поиск в разделе «Учить»', ['/']],
            [isEn ? 'Open this shortcuts guide' : 'Открыть справку по клавишам', ['?']],
            [isEn ? 'Close modal, menu or word tooltip' : 'Закрыть окно, меню или подсказку', ['Esc']]
          ]
        },
        {
          head: isEn ? 'Trainer & Oral Exam' : 'Тренажёр и Зачёт',
          rows: [
            [isEn ? 'Flip flashcard / Show exam answer' : 'Перевернуть карточку / Показать ответ', ['Space']],
            [isEn ? 'Grade in Trainer (Review / Mastered)' : 'Оценить в Тренажёре (На повтор / Выучил)', ['1', '2']],
            [isEn ? 'Grade in Exam (Forgot / Hesitated / Mastered)' : 'Оценить на Зачёте (Не помню / С паузой / Выучил)', ['1', '2', '3']],
            [isEn ? 'Undo last grade' : 'Отменить последнюю оценку', ['Z']],
            [isEn ? 'Previous / Next card (Trainer)' : 'Предыдущая / Следующая карточка (Тренажёр)', ['←', '→']],
            [isEn ? 'Listen to Latin answer (Exam)' : 'Прослушать латинский ответ (Зачёт)', ['L']],
            [isEn ? 'First-letters hint (Exam)' : 'Подсказка «Первые буквы» (Зачёт)', ['H']]
          ]
        },
        {
          head: isEn ? 'Gaudeamus & Course KR' : 'Gaudeamus и практика КР',
          rows: [
            [isEn ? 'Step between words in line breakdown' : 'Переход между словами в строке гимна', ['←', '→']],
            [isEn ? 'Choose option in Course KR quiz' : 'Выбор ответа в тесте КР курса', ['1', '2', '3']],
            [isEn ? 'Next Course KR question' : 'Следующее задание КР курса', ['Enter']]
          ]
        }
      ];
      body.innerHTML = groups.map(g => `
        <div class="lm-shortcuts-group">
          <div class="lm-shortcuts-head">${escapeHtml(g.head)}</div>
          <div class="lm-shortcuts-card">
            ${g.rows.map(([lbl, keys]) => `
              <div class="lm-shortcuts-row">
                <span>${escapeHtml(lbl)}</span>
                <span class="lm-shortcuts-keys">${keys.map(k => `<kbd class="lm-kbd">${escapeHtml(k)}</kbd>`).join('')}</span>
              </div>`).join('')}
          </div>
        </div>
      `).join('');
    }
    openModal(shortcutsModal, triggerEl);
  }

  if (shortcutsModal) {
    const btnOpenShort = document.getElementById('btn-open-shortcuts');
    const btnCloseShort = document.getElementById('btn-close-shortcuts');
    if (btnOpenShort) btnOpenShort.addEventListener('click', e => openShortcutsModal(e.currentTarget));
    if (btnCloseShort) btnCloseShort.addEventListener('click', () => closeModal(shortcutsModal));
    shortcutsModal.addEventListener('click', e => {
      if (e.target === e.currentTarget) closeModal(shortcutsModal);
    });
  }

  // Register Service Worker cleanly on http(s) origins and request update check
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        if (reg && typeof reg.update === 'function') reg.update().catch(() => {});
      }).catch(() => {});
    });
  }

  // --- Stage 2+: Bilingual RU/EN Interface, Optional RU Transcription & Structured Course ---
  const I18N = window.LatinI18n;

  function syncSectionTips() {
    const tips = app.sectionTipsDismissed || {};
    const map = [
      { key: 'practice', id: 'fc-swipe-tip', ds: 'hideTipPractice' },
      { key: 'exam', id: 'exam-swipe-tip', ds: 'hideTipExam' },
      { key: 'gaudeamus', id: 'gaud-section-tip', ds: 'hideTipGaudeamus' },
      { key: 'phonetics', id: 'course-section-tip', ds: 'hideTipPhonetics' }
    ];
    map.forEach(item => {
      const hide = !!tips[item.key];
      document.documentElement.dataset[item.ds] = hide ? '1' : '0';
      const el = document.getElementById(item.id);
      if (el) el.classList.toggle('hidden', hide);
    });
    const allSwipesDone = !!(tips.practice && tips.exam);
    document.documentElement.dataset.hideSwipeTip = allSwipesDone ? '1' : '0';
  }

  function focusSectionPrimaryControl(sectionKey) {
    let candidates = [];
    if (sectionKey === 'practice') {
      candidates = [
        document.getElementById('fc-flip-btn'),
        document.getElementById('fc-flip-zone'),
        document.getElementById('b-check-tiles'),
        document.getElementById('b-check-type'),
        document.getElementById('pmode-cards')
      ];
    } else if (sectionKey === 'exam') {
      candidates = [
        document.getElementById('exam-reveal-btn'),
        document.getElementById('exam-rate-good'),
        document.getElementById('exam-prompt-block')
      ];
    } else if (sectionKey === 'gaudeamus') {
      candidates = [document.getElementById('gaud-player-play')];
    } else if (sectionKey === 'phonetics') {
      candidates = [document.querySelector('#course-app-root button:not([disabled])')];
    }
    const target = candidates.find(el => el && el.offsetParent !== null && typeof el.focus === 'function');
    if (target) {
      try { target.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function dismissSectionTip(sectionKey, opts) {
    if (!sectionKey) return;
    if (!app.sectionTipsDismissed) app.sectionTipsDismissed = {};
    let changed = false;
    if (!app.sectionTipsDismissed[sectionKey]) {
      app.sectionTipsDismissed[sectionKey] = true;
      changed = true;
    }
    if (sectionKey === 'gaudeamus' && !app.gaudWordTipSeen) {
      app.gaudWordTipSeen = true;
      changed = true;
    }
    if (app.sectionTipsDismissed.practice && app.sectionTipsDismissed.exam && !app.swipeHintDismissed) {
      app.swipeHintDismissed = true;
      changed = true;
    }
    if (changed) saveState();
    syncSectionTips();
    if (opts && opts.moveFocus) focusSectionPrimaryControl(sectionKey);
  }

  document.querySelectorAll('[data-dismiss-section-tip]').forEach(btn => {
    btn.addEventListener('click', () => {
      dismissSectionTip(btn.dataset.dismissSectionTip, { moveFocus: true });
    });
  });

  const replayTipsBtn = document.getElementById('btn-replay-tips');
  if (replayTipsBtn) {
    replayTipsBtn.addEventListener('click', () => {
      app.onboardingDismissed = false;
      app.hideBarTipDismissed = false;
      app.swipeHintDismissed = false;
      app.gaudWordTipSeen = false;
      app.sectionTipsDismissed = {};
      delete document.documentElement.dataset.hideOnboard;
      delete document.documentElement.dataset.hideBarTip;
      delete document.documentElement.dataset.hideSwipeTip;
      delete document.documentElement.dataset.hideTipPractice;
      delete document.documentElement.dataset.hideTipExam;
      delete document.documentElement.dataset.hideTipGaudeamus;
      delete document.documentElement.dataset.hideTipPhonetics;
      syncSectionTips();
      updateStats();
      syncHideBarTip();
      saveState();
      closeModal(settingsModal);
      showToast(app.lang === 'en' ? 'Interface tips restored' : 'Подсказки интерфейса снова показаны');
    });
  }

  const courseCtrl = window.LatinCourse ? window.LatinCourse.createCourseController({
    getApp: () => app,
    saveState,
    onCourseInteract: () => dismissSectionTip('phonetics'),
    formatLatinText,
    formatTranscription,
    getAphorismById: id => APHORISMS.find(x => x.id === id) || null,
    playAphorismById: id => {
      const it = APHORISMS.find(x => x.id === id);
      if (it) speechCtrl.playAphorism(it, false);
    },
    jumpToAphorisms: (sem, targetTab) => {
      if (sem) applySemester(sem, false);
      setTab(targetTab || 'learn', true);
    }
  }) : null;

  function applyLanguageAndTranscription(opts) {
    if (!I18N) return;
    const lang = I18N.normalizeLang(app.lang);
    const t = (k) => I18N.t(k, lang);
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    if (app.showRuTranscription === false) document.documentElement.dataset.hideTr = '1';
    else delete document.documentElement.dataset.hideTr;
    if (app.enBannerDismissed) document.documentElement.dataset.hideEnBanner = '1';
    else delete document.documentElement.dataset.hideEnBanner;

    const langBtn = document.getElementById('btn-toggle-lang');
    if (langBtn) {
      langBtn.textContent = lang === 'en' ? 'EN' : 'RU';
      langBtn.setAttribute('aria-label', t('langSwitchLabel'));
      langBtn.title = t('langSwitchLabel');
    }
    const setRuBtn = document.getElementById('set-lang-ru');
    const setEnBtn = document.getElementById('set-lang-en');
    if (setRuBtn && setEnBtn) {
      setRuBtn.classList.toggle('is-active', lang === 'ru');
      setRuBtn.setAttribute('aria-pressed', String(lang === 'ru'));
      setEnBtn.classList.toggle('is-active', lang === 'en');
      setEnBtn.setAttribute('aria-pressed', String(lang === 'en'));
    }
    const trCb = document.getElementById('set-show-ru-tr');
    if (trCb) trCb.checked = app.showRuTranscription !== false;
    const trLbl = document.getElementById('set-show-ru-tr-lbl');
    if (trLbl) trLbl.textContent = t('settingTrLabel');
    const langHint = document.getElementById('set-lang-hint');
    if (langHint) langHint.textContent = t('settingLangHint');

    // Update primary 5 nav tab labels (preserve icons!)
    const tabMap = {
      learn: t('navLearn'),
      practice: t('navPractice'),
      exam: t('navExam'),
      gaudeamus: t('navGaudeamus'),
      phonetics: t('navCourse')
    };
    document.querySelectorAll('.lm-nav-tab').forEach(btn => {
      const span = btn.querySelector('span:last-child');
      if (span && tabMap[btn.dataset.tab]) span.textContent = tabMap[btn.dataset.tab];
    });

    const setTxt = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    const setSelTxt = (sel, text) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = text;
    };
    const setSpan = (id, text) => {
      const el = document.getElementById(id);
      const sp = el && el.querySelector('span:not(.lm-ico):not(.lm-grade-cue):not(.lm-grade-dot):not(.lm-opts-dot):not(#ico-fc-opts-slot):not(#ico-exam-opts-slot):not(.lm-kbd-hint)');
      if (sp) sp.textContent = text;
    };
    const setBrandSub = document.querySelector('.lm-brand-sub');
    if (setBrandSub) {
      setBrandSub.innerHTML = lang === 'en'
        ? 'Medical Latin<span class="lm-brand-sub-ext"> · Semesters 1–2</span>'
        : 'Медицинская латынь<span class="lm-brand-sub-ext"> · 1–2 семестр</span>';
    }
    const isEn = lang === 'en';
    setSelTxt('.lm-hdr-settings-lbl', t('settingsBtn'));
    setSelTxt('.lm-jump-hdr-lbl', isEn ? 'Jump' : 'Поиск');
    setTxt('settings-title', t('settingsTitle'));
    setTxt('stats-title', t('statsTitle'));
    setTxt('feedback-title', isEn ? 'Report an issue' : 'Сообщить о неточности');
    setTxt('feedback-desc', isEn
      ? 'Mention the card number (e.g., #15) or Gaudeamus stanza and your note. No personal data is collected.'
      : 'Укажите номер карточки (например, #15) или куплет Gaudeamus и описание замечания. Персональные данные не собираются.');
    const fbInp = document.getElementById('feedback-text');
    if (fbInp) fbInp.placeholder = isEn ? 'e.g., #… — clarify stress or translation…' : 'Например: #… — уточнить ударение или перевод…';
    setTxt('btn-copy-feedback', isEn ? 'Copy note' : 'Скопировать заметку');
    setTxt('quick-jump-title', isEn ? 'Quick Jump' : 'Быстрый переход по платформе');
    setTxt('shortcuts-title', isEn ? 'Keyboard shortcuts' : 'Горячие клавиши');
    const qjInp = document.getElementById('quick-jump-input');
    if (qjInp) {
      qjInp.placeholder = isEn
        ? 'Number (#147), Latin, translation, stanza or lesson (5.1)…'
        : 'Номер (#147), латынь, перевод, куплет или урок (5.1)…';
    }
    const qjFoot = document.getElementById('quick-jump-foot');
    if (qjFoot) {
      qjFoot.innerHTML = isEn
        ? '<span><kbd class="lm-kbd">↑</kbd> <kbd class="lm-kbd">↓</kbd> select</span><span><kbd class="lm-kbd">Enter</kbd> open</span><span><kbd class="lm-kbd">Esc</kbd> close</span>'
        : '<span><kbd class="lm-kbd">↑</kbd> <kbd class="lm-kbd">↓</kbd> выбор</span><span><kbd class="lm-kbd">Enter</kbd> перейти</span><span><kbd class="lm-kbd">Esc</kbd> закрыть</span>';
    }
    const setAria = (id, v) => { const el = document.getElementById(id); if (el) el.setAttribute('aria-label', v); };
    setAria('btn-close-settings', isEn ? 'Close settings' : 'Закрыть настройки');
    setAria('btn-close-stats', isEn ? 'Close statistics' : 'Закрыть статистику');
    setAria('btn-close-feedback', isEn ? 'Close window' : 'Закрыть окно');
    setAria('btn-close-jump', isEn ? 'Close quick jump' : 'Закрыть быстрый переход');
    setAria('btn-close-shortcuts', isEn ? 'Close shortcuts guide' : 'Закрыть справку по клавишам');
    setAria('btn-open-jump', isEn ? 'Quick Jump (Ctrl+K)' : 'Быстрый переход по платформе (Ctrl+K)');
    setSelTxt('label[for="learn-search"]', isEn ? 'Search aphorism by Latin, translation, or number' : 'Поиск афоризма по латыни, переводу или номеру');
    const searchInp = document.getElementById('learn-search');
    if (searchInp) searchInp.placeholder = t('searchPlaceholder');

    // Sidebar & filter panel labels
    setSelTxt('.lm-sidebar-desk-title', t('sidebarTitle'));
    setSelTxt('#btn-sidebar-collapse span:last-child', t('sidebarCollapse'));
    setSelTxt('.lm-sidebar-expand-lbl', t('sidebarPanel'));
    setSelTxt('#semester-pills [data-sem="all"]', t('semAll'));
    setSelTxt('#semester-pills [data-sem="sem1"]', t('sem1'));
    setSelTxt('#semester-pills [data-sem="sem2"]', t('sem2'));
    setTxt('lbl-order-title', t('orderTitle'));
    setSpan('btn-order-ordered', t('orderOrdered'));
    setSpan('btn-order-shuffled', t('orderShuffled'));
    setSpan('btn-order-reshuffle', t('orderReshuffle'));
    setSelTxt('#desktop-hide-controls .lm-rail-label span', t('hideSectionTitle'));
    setSelTxt('#desk-hide-tip > span', lang === 'en' ? 'Mask Latin or Translation for self-testing' : 'Скрывайте Латынь или Перевод для самопроверки');
    setTxt('btn-desk-hide-tip-ok', lang === 'en' ? 'Got it' : 'Понятно');
    setSelTxt('label[for="select-session-size"]', t('sessionSizeTitle'));
    setSelTxt('#select-session-size option[value="0"]', t('sessionAll'));
    setSelTxt('#select-session-size option[value="10"]', t('session10'));
    setSelTxt('#select-session-size option[value="20"]', t('session20'));
    setSelTxt('#select-session-size option[value="40"]', t('session40'));
    setSelTxt('#range-pills [data-range="all"]', t('statusAll'));
    setSelTxt('#range-pills [data-range="unmastered"]', t('statusUnmastered'));
    setSelTxt('#range-pills [data-range="due"]', t('statusDue'));
    setSelTxt('#range-pills [data-range="review"]', t('statusReview'));
    setSelTxt('#range-pills [data-range="starred"]', t('statusStarred'));
    setTxt('lbl-status-title', t('statusTitle'));
    setTxt('lbl-ranges-title', t('rangesTitle'));
    setSelTxt('#desktop-view-details > summary', t('viewPrintSummary'));
    setTxt('lbl-opt-show-card-actions', t('optShowActions'));
    setTxt('lbl-opt-show-dicts', t('optShowDicts'));
    setTxt('lbl-opt-show-rules', t('optShowRules'));
    setTxt('lbl-opt-show-analogues', t('optShowAnalogues'));
    setSpan('btn-print-list', t('printList'));
    setSpan('mob-print-list', t('printList'));

    // Practice & Exam chrome labels (NEVER overwrite .lm-kbd-hint!)
    setSpan('pmode-cards', t('pmodeCards'));
    setSpan('pmode-tiles', t('pmodeTiles'));
    setSpan('pmode-type', t('pmodeType'));
    setSelTxt('#fc-toggle-opts .lm-stage-mini-lbl', t('optionsBtn'));
    setSelTxt('#exam-toggle-opts .lm-stage-mini-lbl', t('optionsBtn'));
    setSelTxt('#fc-opts-drawer .lm-stage-opts-lbl', t('directionLbl'));
    setSpan('btn-practice-to-exam', t('goToExam'));
    setSpan('fc-mark-review', t('btnReview'));
    setSpan('fc-mark-mastered', t('btnMastered'));
    setSpan('fc-prev', t('btnPrev'));
    setSpan('fc-next', t('btnNext'));
    setSpan('fc-undo-btn', t('btnUndo'));
    setSpan('b-prev', t('btnPrev'));
    setSpan('b-skip', t('btnSkip'));
    setSpan('b-type-hint', t('btnFirstLetters'));
    setSpan('b-speak-correct', isEn ? 'Pronunciation' : 'Произношение');
    setTxt('b-next-after', t('btnNext'));
    setTxt('b-mode-label', app.practiceMode === 'type'
      ? (isEn ? 'Type in Latin' : 'Напишите по-латыни')
      : (isEn ? 'Build the phrase' : 'Соберите фразу'));
    const bTypeInp = document.getElementById('b-type-input');
    if (bTypeInp) bTypeInp.placeholder = isEn ? 'Latin phrase (no stress marks)…' : 'Латинская фраза (без ударений)…';
    setTxt('b-check-tiles', t('btnCheck'));
    setTxt('b-check-type', t('btnCheck'));
    setTxt('b-clear', t('btnClear'));
    setTxt('exam-reveal-label', t('examReveal'));
    setSpan('exam-prev', t('btnPrev'));
    setSpan('exam-next', app.examRevealed ? t('btnNext') : t('btnSkip'));
    setSpan('exam-undo-btn', t('btnUndo'));
    setTxt('opt-show-stress-lbl', isEn ? 'Stress marks' : 'Ударения');
    const exJumpMob = document.getElementById('exam-jump-id-mob');
    if (exJumpMob) exJumpMob.placeholder = isEn ? 'Card #1–216' : 'Билет #1–216';
    setSelTxt('#opt-prompt-mode option[value="both"]', isEn ? 'Translation + analogue' : 'Перевод + аналог');
    setSelTxt('#opt-prompt-mode option[value="ru"]', isEn ? 'Translation only' : 'Только перевод');
    setSelTxt('#opt-prompt-mode option[value="analogue"]', isEn ? 'Analogue only' : 'Только аналог');
    setSelTxt('#opt-timer option[value="0"]', isEn ? 'No timer' : 'Без таймера');
    setSelTxt('#opt-timer option[value="7"]', isEn ? '7 sec timer' : 'Таймер 7 сек');
    setSelTxt('#opt-timer option[value="12"]', isEn ? '12 sec timer' : 'Таймер 12 сек');
    setSelTxt('#opt-timer option[value="20"]', isEn ? '20 sec timer' : 'Таймер 20 сек');
    setSelTxt('#fc-rules-sec .lm-drawer-sec-title', isEn ? 'Reading rules' : 'Правила чтения');
    setSelTxt('#fc-dict-sec .lm-drawer-sec-title', isEn ? 'Glossary' : 'Словарный разбор');
    setSelTxt('#exam-rules-sec .lm-drawer-sec-title', isEn ? 'Reading rules' : 'Правила чтения');
    setSelTxt('#exam-dict-sec .lm-drawer-sec-title', isEn ? 'Glossary' : 'Словарный разбор');
    syncStageEmptyCard('fc');
    syncStageEmptyCard('b');
    syncStageEmptyCard('exam');

    // Gaudeamus chrome (player, track list, toolbar, text switches, license disclosure, follow pill)
    setTxt('gaud-player-opts-lbl', isEn ? 'Player' : 'Плеер');
    setTxt('gaud-track-sec-lbl', isEn ? 'Vocal recording (PD / CC0)' : 'Вокальное исполнение (PD / CC0)');
    setTxt('gaud-show-stress-lbl', isEn ? 'Text stress marks' : 'Ударения в тексте');
    setTxt('gaud-show-docx-lbl', isEn ? 'Singing accents' : 'Ударения при пении');
    setTxt('gaud-license-summary', isEn ? 'Vocal recordings sources & licenses' : 'Источники и лицензии вокальных записей');
    setTxt('gaud-follow-lbl', isEn ? 'To singing line' : 'К поющей строке');
    setSelTxt('#gaud-stanza-pills [data-gaud-stanza="0"]', isEn ? 'All 7' : 'Все 7');
    setSelTxt('#gaud-mode-pills [data-gaud-mode="read"]', isEn ? 'Full text' : 'Весь текст');
    setSelTxt('#gaud-mode-pills [data-gaud-mode="hide-ru"]', isEn ? 'Hide translation' : 'Без перевода');
    setSelTxt('#gaud-mode-pills [data-gaud-mode="train-la"]', isEn ? 'Hide Latin' : 'Без латыни');
    const setTrackCard = (id, titleHtml, subTxt) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const tEl = btn.querySelector('.lm-track-opt-title');
      const sEl = btn.querySelector('.lm-track-opt-sub');
      if (tEl) tEl.innerHTML = titleHtml;
      if (sEl) sEl.textContent = subTxt;
    };
    setTrackCard('gaud-track-1917',
      isEn ? 'Baritone & Orchestra (1917) <span class="lm-track-default-tag">default</span>' : 'Баритон и оркестр (1917) <span class="lm-track-default-tag">по умолчанию</span>',
      isEn ? 'Arthur Herschmann · stanzas 1, 2, 3, 7' : 'Arthur Herschmann · куплеты 1, 2, 3, 7');
    setTrackCard('gaud-track-2024',
      isEn ? 'Choir, Brass & Organ (2024) <span class="lm-track-default-tag">CC0</span>' : 'Хор, медь и орган (2024) <span class="lm-track-default-tag">CC0</span>',
      isEn ? 'Caltech Glee Club · stanzas 1, 2, 4 (+ Alma Mater)' : 'Caltech Glee Club · куплеты 1, 2, 4 (+ Alma Mater)');
    setTrackCard('gaud-track-1902',
      isEn ? 'Baritone & Piano (1902)' : 'Баритон и фортепиано (1902)',
      isEn ? 'Robert Leonhardt · stanzas 1, 4, 5' : 'Robert Leonhardt · куплеты 1, 4, 5');

    // Global audio dock buttons & paused vocal player subtitle
    const audioStNow = speechCtrl.getState();
    const curPaused = audioStNow.isPaused;
    const ttsPauseBtn = document.getElementById('tts-btn-pause');
    if (ttsPauseBtn) {
      ttsPauseBtn.dataset.iconState = (curPaused ? 'play' : 'pause') + ':' + (isEn ? 'en' : 'ru');
      ttsPauseBtn.innerHTML = curPaused
        ? `${ICO.svg('play', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Resume' : 'Продолжить'}</span>`
        : `${ICO.svg('pause', 'lm-ico lm-ico-sm')}<span>${isEn ? 'Pause' : 'Пауза'}</span>`;
      ttsPauseBtn.setAttribute('aria-label', curPaused ? (isEn ? 'Resume' : 'Продолжить') : (isEn ? 'Pause' : 'Пауза'));
    }
    setSpan('tts-btn-repeat', isEn ? 'Repeat' : 'Повтор');
    setSpan('tts-btn-stop', isEn ? 'Stop' : 'Стоп');
    renderGaudeamusLicenseInfo(isEn);
    lastSubText = '';
    if (audioStNow.activeKind !== 'vocal') {
      updateVocalPlayerUI({ active: false });
    } else {
      updateVocalPlayerUI({ active: true, playing: !curPaused, trackId: app.activeVocalTrackId || getPreferredVocalTrackId(), time: Number((document.getElementById('gaud-scrubber') || {}).value) || 0 });
    }
    setTxt('storage-warning', isEn
      ? 'Local storage is restricted by this browser — progress stays in the current tab only. Save a copy via Settings → Export.'
      : 'Браузер ограничил локальное хранилище — прогресс сохраняется только в текущей вкладке. Вы можете сохранить его через «Настройки → Экспорт».');
    setSelTxt('#desk-actions-hidden-bar .lm-chip-restore span:last-child', isEn ? 'Marks hidden · Show' : 'Отметки скрыты · Показать');
    setSelTxt('#fc-chip-dict .lm-chip-pill > span:first-of-type', t('btnDict'));
    setSelTxt('#fc-chip-rules .lm-chip-pill > span:first-of-type', t('btnRules'));
    setSelTxt('#exam-chip-dict .lm-chip-pill > span:first-of-type', t('btnDict'));
    setSelTxt('#exam-chip-rules .lm-chip-pill > span:first-of-type', t('btnRules'));
    setSelTxt('#exam-chip-note .lm-chip-pill > span:first-of-type', lang === 'en' ? 'Note' : 'Примечание');
    setSelTxt('#exam-hint-letters .lm-chip-pill > span:last-child', t('btnFirstLetters'));
    setSelTxt('#exam-hint-dict .lm-chip-pill > span:last-child', t('btnDict'));
    setTxt('fc-tap-hint', app.cardFlipped
      ? (lang === 'en' ? 'Tap for prompt' : 'Нажмите — к вопросу')
      : (lang === 'en' ? 'Tap for answer' : 'Нажмите — ответ'));
    setTxt('exam-tap-hint', lang === 'en' ? 'Tap to reveal' : 'Нажмите — ответ');
    const fcSwipeTip = document.getElementById('fc-swipe-tip-txt');
    if (fcSwipeTip) {
      fcSwipeTip.innerHTML = lang === 'en'
        ? '<strong>Trainer:</strong> tap the card to flip, swipe <strong>← Review</strong> or <strong>→ Mastered</strong> (or use buttons below). Switch modes above: Cards, Build, Type.'
        : '<strong>Тренажёр:</strong> нажмите на карточку для ответа, свайп <strong>← на повтор</strong>, <strong>→ выучил</strong> (или кнопки ниже). Сверху — режимы «Карточки / Собрать / Написать».';
    }
    const exSwipeTip = document.getElementById('exam-swipe-tip-txt');
    if (exSwipeTip) {
      exSwipeTip.innerHTML = lang === 'en'
        ? '<strong>Exam:</strong> answer aloud → Show Answer<span class="lm-hint-desk-only"> (Space)</span> → self-grade with <span class="lm-hint-mob-only">buttons below</span><span class="lm-hint-desk-only"><strong>1–3</strong></span> or swipe <strong>← / →</strong>. Open Options for direction, timer, and card jump.'
        : '<strong>Зачёт:</strong> назовите ответ вслух → «Показать ответ»<span class="lm-hint-desk-only"> (Space)</span> → оцените себя <span class="lm-hint-mob-only">кнопками ниже</span><span class="lm-hint-desk-only">кнопками <strong>1–3</strong></span> или свайпом <strong>← / →</strong>. В «Опциях» — направление, таймер и номер билета.';
    }
    const gdTip = document.getElementById('gaud-section-tip-txt');
    if (gdTip) {
      gdTip.innerHTML = lang === 'en'
        ? '<strong>Gaudeamus:</strong> pick a vocal recording above, use line buttons to read or sing, and tap any Latin word or “Word-by-word” for its meaning.'
        : '<strong>Gaudeamus:</strong> сверху — выбор вокальной записи, в строках — чтение и пение; нажмите на любое латинское слово или «Пословно» для перевода.';
    }
    const crTip = document.getElementById('course-section-tip-txt');
    if (crTip) {
      crTip.innerHTML = lang === 'en'
        ? '<strong>Semesters I–II Course:</strong> follow modules in order — concise theory with inline checks plus practice drills; lesson progress saves automatically.'
        : '<strong>Курс I–II семестров:</strong> проходите модули по порядку — теория с мини-проверками в каждом уроке и итоговая практика; прогресс сохраняется автоматически.';
    }
    document.querySelectorAll('[data-dismiss-section-tip]').forEach(b => {
      b.textContent = lang === 'en' ? 'Got it' : 'Понятно';
    });
    syncSectionTips();
    setTxt('fc-swipe-left-badge', t('btnReview'));
    setTxt('fc-swipe-right-badge', t('btnMastered'));
    setTxt('exam-swipe-left-badge', t('examAgain'));
    setTxt('exam-swipe-right-badge', t('examGood'));

    // Exam 3-tier rating buttons (preserve .lm-kbd-hint 1 / 2 / 3!)
    const setRateBtn = (id, mainText, subText) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const main = btn.querySelector('.lm-rate-main');
      const kbd = main && main.querySelector('.lm-kbd-hint');
      const sub = btn.querySelector('.lm-rate-sub');
      if (main) {
        main.textContent = mainText;
        if (kbd) main.appendChild(kbd);
      }
      if (sub) sub.textContent = subText;
    };
    setRateBtn('exam-rate-again', t('examAgain'), t('examAgainSub'));
    setRateBtn('exam-rate-hard', t('examHard'), t('examHardSub'));
    setRateBtn('exam-rate-good', t('examGood'), t('examGoodSub'));

    // Settings sheet labels (deterministic explicit IDs — zero brittle positional indexing!)
    setTxt('set-sec-audio-lbl', t('settingSecAudio'));
    setTxt('set-sec-lang-lbl', t('settingSecLang'));
    setTxt('set-sec-cards-lbl', t('settingSecCards'));
    setTxt('set-sec-progress-lbl', t('settingSecProgress'));
    setTxt('set-rate-lbl', t('settingRateLbl'));
    setSelTxt('#set-audio-rate option[value="0.72"]', lang === 'en' ? '0.72× (very slow)' : '0.72× (очень медленно)');
    setSelTxt('#set-audio-rate option[value="0.9"]', lang === 'en' ? '0.9× (slower)' : '0.9× (чуть медленнее)');
    setSelTxt('#set-audio-rate option[value="1"]', lang === 'en' ? '1.0× (natural standard)' : '1.0× (обычная норма)');
    setSelTxt('#set-audio-rate option[value="1.1"]', lang === 'en' ? '1.1× (faster)' : '1.1× (быстрее)');
    syncSettingsAudioRateUI(false);
    setSpan('fc-speak-la-slow', lang === 'en' ? 'Slow (0.8×)' : 'Медленно (0.8×)');
    setSpan('fc-speak-ru', lang === 'en' ? 'Read translation (RU)' : 'Озвучить перевод (RU)');
    setSpan('exam-speak-la-slow', lang === 'en' ? 'Slow (0.8×)' : 'Медленно (0.8×)');
    setTxt('lbl-set-auto-speak', t('settingAutoSpeak'));
    setTxt('sub-set-auto-speak', t('settingAutoSpeakSub'));
    setTxt('lbl-set-show-stress', t('settingStress'));
    setTxt('set-lang-heading', t('settingLangLabel'));
    setTxt('set-theme-heading', t('settingThemeLabel'));
    setTxt('set-theme-light', t('settingThemeLight'));
    setTxt('set-theme-dark', t('settingThemeDark'));
    setTxt('set-backup-hint', t('settingBackupHint'));
    setTxt('set-replay-tips-head', t('settingReplayTipsHead'));
    setTxt('set-replay-tips-hint', t('settingReplayTipsHint'));
    setTxt('btn-replay-tips', t('settingReplayTipsBtn'));
    setSpan('btn-export-progress', lang === 'en' ? 'Export JSON' : 'Экспорт JSON');
    setSpan('btn-import-progress', lang === 'en' ? 'Import JSON' : 'Импорт JSON');
    setTxt('lbl-set-show-card-actions', t('optShowActions'));
    setTxt('sub-set-show-card-actions', t('settingShowActionsSub'));
    setTxt('lbl-set-show-dicts', t('optShowDicts'));
    setTxt('lbl-set-show-rules', t('optShowRules'));
    setTxt('lbl-set-show-analogues', t('optShowAnalogues'));
    setTxt('set-reset-head', t('settingResetHead'));
    setTxt('set-reset-hint', t('settingResetHint'));
    setTxt('btn-ask-reset', t('settingResetBtn'));
    setTxt('set-reset-confirm-lbl', lang === 'en' ? 'Confirm progress reset' : 'Подтвердите сброс прогресса');
    setTxt('btn-cancel-reset', lang === 'en' ? 'Cancel' : 'Отмена');
    setTxt('btn-do-reset', lang === 'en' ? 'Yes, reset' : 'Да, сбросить');
    setTxt('btn-save-settings', t('settingDoneBtn'));

    // Legacy Phonetics Rules section headers
    setTxt('phon-legacy-summary', lang === 'en'
      ? 'Reading rules reference, pronunciation traditions & audio examples'
      : 'Справочник правил чтения, традиции произношения и аудиопримеры');
    setTxt('phon-rules-title', lang === 'en' ? 'Medical Latin Reading Rules (Audio Examples)' : 'Правила чтения медицинской латыни');
    const phonIntro = document.getElementById('phon-rules-intro');
    if (phonIntro) {
      phonIntro.innerHTML = lang === 'en'
        ? 'Tap any example to hear standard Medical Latin pronunciation. The acute (<span class="font-latin" style="font-weight:700;color:var(--ink);">á, é, í, ó, ú</span>) marks <strong>stress</strong>; macron (<span class="font-latin" style="font-weight:700;color:var(--ink);">ā, ē, ī, ō, ū</span>) and breve (<span class="font-latin" style="font-weight:700;color:var(--ink);">ă, ĕ, ĭ, ŏ, ŭ</span>) mark <strong>vowel length</strong>.'
        : 'Нажмите на любой пример, чтобы прослушать нормативное произношение. Знак акута (<span class="font-latin" style="font-weight:700;color:var(--ink);">á, é, í, ó, ú</span>) обозначает <strong>ударение</strong>, а макрон (<span class="font-latin" style="font-weight:700;color:var(--ink);">ā, ē, ī, ō, ū</span>) и бреве (<span class="font-latin" style="font-weight:700;color:var(--ink);">ă, ĕ, ĭ, ŏ, ŭ</span>) — <strong>долготу или краткость</strong> слога.';
    }
    setTxt('phon-trad-sum', lang === 'en' ? 'Pronunciation traditions (Medical, Classical, Ecclesiastical)' : 'Сравнение традиций произношения (медицинская, классическая, церковная)');
    const phonHead = document.getElementById('phon-trad-head');
    if (phonHead) {
      phonHead.innerHTML = lang === 'en'
        ? '<th>Feature</th><th>Medical (used here)</th><th>Classical</th><th>Ecclesiastical</th>'
        : '<th>Элемент</th><th>Медицинская (принята здесь)</th><th>Классическая</th><th>Церковная</th>';
    }
    const phonBody = document.getElementById('phon-trad-body');
    if (phonBody) {
      phonBody.innerHTML = lang === 'en'
        ? `<tr><td class="font-latin" style="font-weight:600;">c before e, i, y, ae, oe</td><td style="font-weight:600;">[ts]</td><td>[k]</td><td>[tʃ]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">ti + vowel</td><td style="font-weight:600;">[tsi] (except after s/t/x or stressed)</td><td>[ti]</td><td>[tsi]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">ae, oe</td><td style="font-weight:600;">[e]</td><td>[ae], [oe]</td><td>[e]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">v</td><td style="font-weight:600;">[v]</td><td>[w]</td><td>[v]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">gn</td><td style="font-weight:600;">[gn]</td><td>[ŋn] / [gn]</td><td>[ɲ]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">h</td><td style="font-weight:600;">aspirated [h]</td><td>light [h]</td><td>silent</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">s between vowels</td><td style="font-weight:600;">[z]</td><td>[s]</td><td>[z]</td></tr>`
        : `<tr><td class="font-latin" style="font-weight:600;">c перед e, i, y, ae, oe</td><td style="font-weight:600;">[ц]</td><td>[к]</td><td>[ч]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">ti + гласная</td><td style="font-weight:600;">[ци] (кроме s/t/x и под ударением)</td><td>[ти]</td><td>[ци]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">ae, oe</td><td style="font-weight:600;">[э]</td><td>[аэ], [оэ]</td><td>[э]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">v</td><td style="font-weight:600;">[в]</td><td>[ў]</td><td>[в]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">gn</td><td style="font-weight:600;">[гн]</td><td>[нгн] / [гн]</td><td>[нь]</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">h</td><td style="font-weight:600;">придых. [г / х]</td><td>слабый [h]</td><td>немое</td></tr>
           <tr><td class="font-latin" style="font-weight:600;">s между гласными</td><td style="font-weight:600;">[з]</td><td>[с]</td><td>[з]</td></tr>`;
    }
    setTxt('phon-audio-sum', lang === 'en' ? 'About the audio engine' : 'О системе озвучки');
    setTxt('phon-audio-body', lang === 'en'
      ? 'All 216 aphorisms, reading examples, 35 Gaudeamus lines, and 216 Russian translations use pre-recorded 48 kHz male studio narration at a natural, lively teaching pace with clear Medical Latin stress and articulation (lazy-loaded on demand). Optional slow mode (0.8×) preserves pitch; browser TTS is used only as an offline fallback.'
      : 'Все 216 афоризмов, примеры раздела «Чтение», 35 строк гимна и 216 русских переводов озвучены студийными аудиозаписями спокойного мужского преподавательского голоса (48 кГц) в естественном живом темпе с точными латинскими ударениями и отчётливыми предлогами (загружаются лениво по запросу). Дополнительный замедленный режим (0.8×) сохраняет высоту тона; системный синтезатор браузера используется только как резерв при отсутствии сети.');

    // Footer
    setTxt('footer-note-txt', t('footerNote'));
    setTxt('btn-open-feedback', t('footerFeedback'));
    setTxt('btn-open-shortcuts', isEn ? 'Shortcuts (?)' : 'Клавиши (?)');
    setTxt('btn-open-jump-foot', isEn ? 'Quick Jump' : 'Быстрый переход');

    // EN international student compact dismissible strip on Learn
    const enBanner = document.getElementById('en-aphorism-banner');
    const enBannerTxt = document.getElementById('en-aphorism-banner-txt');
    const enTrBtn = document.getElementById('btn-en-toggle-tr');
    if (enBanner && enBannerTxt) {
      enBanner.classList.toggle('hidden', lang !== 'en' || !!app.enBannerDismissed);
      enBannerTxt.textContent = t('enAphorismBanner');
      if (enTrBtn) {
        enTrBtn.textContent = app.showRuTranscription === false
          ? 'Show [RU]'
          : 'Hide [RU]';
      }
    }

    // Mobile filter button, onboarding strip & hide-bar tip
    const mobFiltSpan = document.querySelector('#btn-toggle-mobile-filters .lm-filter-label');
    if (mobFiltSpan) mobFiltSpan.textContent = t('filtersBtn');
    const obTitle = document.querySelector('#onboarding-strip .lm-onboarding-title');
    if (obTitle) obTitle.textContent = lang === 'en' ? 'Mark cards in the top-right:' : 'Отмечайте карточки сверху справа:';
    const obLeg = document.querySelector('#onboarding-strip .lm-onboard-legend');
    if (obLeg) {
      obLeg.innerHTML = lang === 'en'
        ? `<span class="lm-onboard-pill is-mastered">${ICO.svg('mark-learned-on', 'lm-ico lm-ob-ico')}Mastered</span><span class="lm-onboard-pill is-review">${ICO.svg('mark-review', 'lm-ico lm-ob-ico')}Review</span><span class="lm-onboard-pill is-starred">${ICO.svg('mark-flag-on', 'lm-ico lm-ob-ico')}Hard</span>`
        : `<span class="lm-onboard-pill is-mastered">${ICO.svg('mark-learned-on', 'lm-ico lm-ob-ico')}Выучил</span><span class="lm-onboard-pill is-review">${ICO.svg('mark-review', 'lm-ico lm-ob-ico')}Повтор</span><span class="lm-onboard-pill is-starred">${ICO.svg('mark-flag-on', 'lm-ico lm-ob-ico')}Трудное</span>`;
    }
    const obSub = document.querySelector('#onboarding-strip .lm-onboarding-sub');
    if (obSub) {
      obSub.innerHTML = lang === 'en'
        ? 'Header: <strong>RU / EN</strong>, dark theme &amp; settings<span class="lm-ob-where-desk"> · Hide Latin/Translation in the left panel</span><span class="lm-ob-where-desk-col"> · Hide Latin/Translation in “Panel”</span>'
        : 'В шапке: <strong>RU / EN</strong>, тёмная тема и настройки<span class="lm-ob-where-desk"> · Скрыть перевод/латынь — в панели слева</span><span class="lm-ob-where-desk-col"> · Скрыть перевод/латынь — в кнопке «Панель»</span>';
    }
    const obOk = document.getElementById('btn-onboard-dismiss');
    if (obOk) obOk.textContent = lang === 'en' ? 'Got it' : 'Понятно';
    const hideTipTxt = document.querySelector('#hide-bar-tip .lm-hide-tip-text');
    if (hideTipTxt) {
      hideTipTxt.innerHTML = lang === 'en'
        ? '<strong>Self-test:</strong> mask “Latin” or “Translation” with the buttons below'
        : '<strong>Самопроверка:</strong> скрывайте «Латынь» или «Перевод» кнопками ниже';
    }
    const hideTipOk = document.getElementById('btn-hide-bar-tip-ok');
    if (hideTipOk) hideTipOk.textContent = lang === 'en' ? 'Got it' : 'Понятно';

    updateDeckCountLabel();
    updateStats();
    syncVisibilityControls();
    renderActiveFilterChips();
    const courseRoot = document.getElementById('course-app-root');
    if (app.tab === 'phonetics' || (courseCtrl && courseRoot && courseRoot.childElementCount > 0)) {
      renderPhonetics();
    }
    syncNavIndicator(false);
    const langSegEl = document.getElementById('set-lang-seg');
    if (opts && opts.animateLangThumb && langSegEl) {
      syncSegmentedThumb(langSegEl, true);
      syncAllSegmentedThumbs(false, langSegEl);
    } else {
      syncAllSegmentedThumbs(false);
    }
  }

  function setLanguage(nextLang, opts) {
    const langSegEl = document.getElementById('set-lang-seg');
    const animLang = !!(opts && opts.animateLangThumb);
    app.lang = nextLang === 'en' ? 'en' : 'ru';
    saveState();
    applyLanguageAndTranscription({ animateLangThumb: animLang });
    syncControlsFromState({ animateThumbs: false, skipEl: animLang ? langSegEl : null });
    renderCurrentTab();
    syncHeaderHeightVar();
  }

  const enBannerCloseBtn = document.getElementById('btn-en-banner-close');
  if (enBannerCloseBtn) {
    enBannerCloseBtn.addEventListener('click', () => {
      app.enBannerDismissed = true;
      document.documentElement.dataset.hideEnBanner = '1';
      const b = document.getElementById('en-aphorism-banner');
      if (b) b.classList.add('hidden');
      saveState();
      focusFirstLearnControl();
    });
  }

  const langToggleBtn = document.getElementById('btn-toggle-lang');
  if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => setLanguage(app.lang === 'en' ? 'ru' : 'en'));
  }
  const setLangRuBtn = document.getElementById('set-lang-ru');
  const setLangEnBtn = document.getElementById('set-lang-en');
  if (setLangRuBtn) setLangRuBtn.addEventListener('click', () => setLanguage('ru', { animateLangThumb: true }));
  if (setLangEnBtn) setLangEnBtn.addEventListener('click', () => setLanguage('en', { animateLangThumb: true }));

  function setShowRuTranscription(val) {
    app.showRuTranscription = !!val;
    saveState();
    applyLanguageAndTranscription();
  }
  const setTrCb = document.getElementById('set-show-ru-tr');
  if (setTrCb) setTrCb.addEventListener('change', e => setShowRuTranscription(e.target.checked));
  const enTrBtn = document.getElementById('btn-en-toggle-tr');
  if (enTrBtn) enTrBtn.addEventListener('click', () => setShowRuTranscription(!app.showRuTranscription));

  // Shared hover glide pill for desktop pointer devices (21st.dev @paceui/motion-navigation-menu #47265)
  const primaryNavEl = document.getElementById('primary-nav') || document.querySelector('.lm-nav');
  const navHoverEl = document.getElementById('nav-hover-indicator');
  if (primaryNavEl && navHoverEl) {
    let hoverVisible = false;
    primaryNavEl.querySelectorAll('.lm-nav-tab').forEach(tabBtn => {
      tabBtn.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || isReducedMotion()) return;
        const w = tabBtn.offsetWidth;
        if (w <= 0) return;
        const x = tabBtn.offsetLeft;
        if (!hoverVisible) {
          navHoverEl.classList.add('is-instant');
          navHoverEl.style.width = `${w}px`;
          navHoverEl.style.transform = `translate3d(${x}px, 0, 0)`;
          void navHoverEl.offsetWidth;
          navHoverEl.classList.remove('is-instant');
          navHoverEl.classList.add('is-visible');
          hoverVisible = true;
        } else {
          navHoverEl.style.width = `${w}px`;
          navHoverEl.style.transform = `translate3d(${x}px, 0, 0)`;
        }
      });
    });
    primaryNavEl.addEventListener('pointerleave', () => {
      hoverVisible = false;
      navHoverEl.classList.remove('is-visible');
    });
  }

  // Strictly isolated ResizeObservers + width-only resize guard so vertical Android URL-bar resize NEVER cancels tab glide!
  const scheduleNavResyncIfNeeded = () => {
    if (!primaryNavEl) return;
    const w = primaryNavEl.clientWidth;
    if (Math.abs(w - lastNavWidth) <= 1) return;
    const now = performance.now();
    if (now < navAnimatingUntil) {
      if (navPendingResyncTimer) clearTimeout(navPendingResyncTimer);
      navPendingResyncTimer = setTimeout(() => {
        navPendingResyncTimer = 0;
        syncNavIndicator(false);
      }, Math.max(40, Math.ceil(navAnimatingUntil - now) + 20));
      return;
    }
    syncNavIndicator(false);
  };
  if (typeof ResizeObserver === 'function') {
    if (primaryNavEl) {
      const navRo = new ResizeObserver(scheduleNavResyncIfNeeded);
      navRo.observe(primaryNavEl);
    }
    const segRo = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const target = entry.target;
        if (target && target.classList && target.classList.contains('lm-seg-sliding')) {
          syncSegmentedThumb(target, false);
        }
      }
    });
    segRoRef = segRo;
    document.querySelectorAll('.lm-seg-sliding').forEach(el => segRo.observe(el));
  }
  let lastWinWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    const nextW = window.innerWidth;
    const widthChanged = Math.abs(nextW - lastWinWidth) > 1;
    if (widthChanged) {
      lastWinWidth = nextW;
      scheduleNavResyncIfNeeded();
      syncAllSegmentedThumbs(false);
    }
    syncHideBarTip();
    syncMobileFilterDrawerInert();
  }, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      syncNavIndicator(false);
      syncAllSegmentedThumbs(false);
    }).catch(() => {});
  }

  // --- Boot ---
  initStaticIcons();
  applyLanguageAndTranscription();
  app.activeVocalTrackId = getPreferredVocalTrackId();
  syncControlsFromState();
  updateVocalPlayerUI({ active: false });
  updateStats();
  setTab(app.tab, false);
  initLearnInfiniteObserver();
  syncHeaderHeightVar();
  syncExamOptsExpanded();
  syncMobileFilterDrawerInert();
  maybeShowResumeBar();
  requestAnimationFrame(() => {
    syncHeaderHeightVar();
    syncNavIndicator(false);
    syncAllSegmentedThumbs(false);
    app.isInitializing = false;
  });
})();
