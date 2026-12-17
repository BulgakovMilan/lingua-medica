(function (global) {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripAllLatinMarks(str) {
    return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  }

  function stripAcuteOnly(str) {
    return String(str || '').normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
  }

  function normLatinInput(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[-–—]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function shuffleArray(arr, rng) {
    const out = arr.slice();
    const rand = typeof rng === 'function' ? rng : Math.random;
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function findInputDiagnostic(item, rawVal, lang, I18N) {
    const cleaned = normLatinInput(rawVal);
    if (Array.isArray(item.mistakeHints)) {
      for (const mh of item.mistakeHints) {
        if (normLatinInput(mh.match) === cleaned) {
          return I18N.pick(mh.why, lang);
        }
      }
    }
    return '';
  }

  function createCourseController(ctx) {
    const DATA = global.LatinCourseData;
    const CURR = global.LatinCourseLessons;
    const I18N = global.LatinI18n;
    const ICO = global.LM_ICONS;
    const fmtLatin = ctx.formatLatinText || esc;
    const fmtTr = ctx.formatTranscription || esc;

    const initSec = ctx.getApp().courseSection || 'phonetics';
    const ui = {
      activeSem: (initSec === 'clinical' || initSec === 'chem_rx') ? 2 : 1,
      sylIdx: 0,
      sylStep: 1, // Start at Step 1 (self-test) instead of spoiling Step 4 immediately!
      declView: 'main',
      nounFilter: 'all',
      nounHideAns: false,
      nounPeeked: {},
      osHideForms: false,
      osPeeked: {},
      termIdx: 0,
      termSelfTest: false,
      termPeeked: {},
      // Embedded micro-lesson check states (ephemeral per session; mastery persists in state!)
      checkShuffled: {},  // check.id -> shuffled options array
      checkHintOpen: {},  // check.id -> boolean
      checkAttempt: {},   // check.id -> { ok, chosen, why }
      // Cumulative KR1–KR4 / Mock KR runner state
      drillMode: 'all',
      drillQueue: [],
      drillIdx: 0,
      drillAnswered: null,
      drillHintOpen: false,
      shuffledOptions: {},
      mockResults: {},
      mockAnswers: {},
      mockDone: false
    };

    const getLang = () => (ctx.getApp().lang === 'en' ? 'en' : 'ru');
    const L = (obj) => I18N.pick(obj, getLang());
    const T = (key) => I18N.t(key, getLang());

    function getSourceBadge(tag, lang) {
      if (tag === 'verified_ffm_deck') {
        return lang === 'en' ? 'FFM MSU deck' : 'По презентации ФФМ МГУ';
      }
      if (tag === 'verified_ffm_kr') {
        return lang === 'en' ? 'FFM KR format' : 'Подтв. формат КР ФФМ';
      }
      if (tag === 'verified_ffm_slide_practice') {
        return lang === 'en' ? 'Slide practice' : 'Практикум по слайдам';
      }
      if (tag === 'recovered_kr_model') {
        return lang === 'en' ? 'KR study format' : 'Формат карточек КР';
      }
      if (tag === 'practice_synth') {
        return lang === 'en' ? 'Practice drill' : 'Учебная практика';
      }
      return lang === 'en' ? 'Verified medical Latin' : 'Норма медлатыни';
    }

    function getActiveLessonForSection(sec) {
      const app = ctx.getApp();
      const mod = CURR && CURR.MODULES_BY_ID[sec];
      if (!mod) return null;
      const curId = app.courseLessonId;
      if (curId && mod.lessonIds.includes(curId) && CURR.LESSONS_BY_ID[curId]) {
        return CURR.LESSONS_BY_ID[curId];
      }
      // Pick first unmastered lesson in this module, or first lesson if all mastered
      const firstUnmastered = mod.lessonIds.find(id => !(app.courseLessonMastered && app.courseLessonMastered[id]));
      const pickId = firstUnmastered || mod.lessonIds[0];
      return CURR.LESSONS_BY_ID[pickId] || null;
    }

    function findCheckById(checkId) {
      if (!CURR) return null;
      for (const ls of CURR.LESSONS) {
        for (const st of ls.steps) {
          if (st.check && st.check.id === checkId) return { lesson: ls, check: st.check, isMastery: false };
        }
        if (ls.masteryCheck && ls.masteryCheck.id === checkId) {
          return { lesson: ls, check: ls.masteryCheck, isMastery: true };
        }
      }
      return null;
    }

    function getShuffledCheckOptions(check) {
      if (!check || check.kind !== 'mcq') return [];
      if (!ui.checkShuffled[check.id]) {
        ui.checkShuffled[check.id] = shuffleArray(check.options || []);
      }
      return ui.checkShuffled[check.id];
    }

    function getExercisesForMode(mode) {
      const app = ctx.getApp();
      const all = DATA.EXERCISES;
      if (mode === 'errors') {
        return all.filter(ex => app.courseErrors && app.courseErrors[ex.id]);
      }
      if (mode === 'mock') {
        const picks = [];
        for (const m of ['kr1', 'kr2', 'kr3', 'kr4']) {
          const pool = all.filter(ex => ex.module === m);
          const sorted = pool.slice().sort((a, b) => {
            const ae = app.courseErrors[a.id] ? 0 : (app.courseMastered[a.id] ? 2 : 1);
            const be = app.courseErrors[b.id] ? 0 : (app.courseMastered[b.id] ? 2 : 1);
            return ae - be;
          });
          picks.push(...sorted.slice(0, 3));
        }
        return picks;
      }
      if (mode === 'kr1' || mode === 'kr2' || mode === 'kr3' || mode === 'kr4' || mode === 'kr_clin' || mode === 'prac_chem_rx') {
        return all.filter(ex => ex.module === mode);
      }
      return all.slice();
    }

    function buildShuffledOptionsMap(queue) {
      const map = {};
      for (const q of queue) {
        if (q.kind === 'mcq' && Array.isArray(q.options)) {
          map[q.id] = shuffleArray(q.options);
        }
      }
      return map;
    }

    function resetDrill(mode) {
      const nextMode = mode || ui.drillMode || 'all';
      ui.drillMode = nextMode;
      ui.drillQueue = getExercisesForMode(nextMode);
      ui.shuffledOptions = buildShuffledOptionsMap(ui.drillQueue);
      ui.drillIdx = 0;
      ui.drillAnswered = null;
      ui.drillHintOpen = false;
      ui.mockResults = {};
      ui.mockAnswers = {};
      ui.mockDone = false;
    }

    function resetSession() {
      const app = ctx.getApp();
      const sec = app.courseSection || 'phonetics';
      ui.activeSem = (sec === 'clinical' || sec === 'chem_rx') ? 2 : 1;
      ui.checkShuffled = {};
      ui.checkHintOpen = {};
      ui.checkAttempt = {};
      ui.nounPeeked = {};
      ui.osPeeked = {};
      ui.termPeeked = {};
      resetDrill(ui.activeSem === 2 ? 'kr_clin' : 'all');
    }

    function ensureQueue() {
      if (!ui.drillQueue.length && ui.drillMode !== 'errors') {
        ui.drillQueue = getExercisesForMode(ui.drillMode);
        ui.shuffledOptions = buildShuffledOptionsMap(ui.drillQueue);
      }
    }

    function getActiveAnswer(q) {
      if (!q) return null;
      if (ui.drillMode === 'mock' && ui.mockAnswers[q.id]) {
        return ui.mockAnswers[q.id];
      }
      return ui.drillAnswered;
    }

    // =========================================================================
    // EMBEDDED INTERACTIVE WIDGETS (Only placed AFTER concepts are taught!)
    // =========================================================================

    function renderDiagramSvg(term) {
      const d = term.diagram;
      if (!d || !d.nodes || !d.nodes.length) return '';
      const W = 540;
      const H = d.nodes.some(n => n.y > 70) ? 182 : 96;
      const boxW = 122;
      const boxH = 46;
      const byId = {};
      d.nodes.forEach(n => { byId[n.id] = n; });

      const edgesSvg = (d.edges || []).map(ed => {
        const a = byId[ed.from];
        const b = byId[ed.to];
        if (!a || !b) return '';
        const sameRow = Math.abs(a.y - b.y) < 25;
        let x1, y1, x2, y2, lx, ly;
        if (sameRow) {
          x1 = a.x + boxW;
          y1 = a.y + boxH / 2;
          x2 = b.x - 4;
          y2 = b.y + boxH / 2;
          lx = (x1 + x2) / 2;
          ly = y1 - 9;
        } else {
          x1 = a.x + boxW / 2;
          y1 = a.y + boxH;
          x2 = b.x + boxW / 2;
          y2 = b.y - 4;
          const dx = x2 - x1;
          lx = (x1 + x2) / 2 + (dx < -20 ? -28 : (dx > 20 ? 28 : 0));
          ly = (y1 + y2) / 2 + (Math.abs(dx) > 40 ? -9 : (Math.abs(dx) > 20 ? -4 : 4));
        }
        return `
          <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="lm-diag-edge" marker-end="url(#lm-arrow-${esc(term.id)})" />
          <text x="${lx}" y="${ly}" text-anchor="middle" class="lm-diag-elbl">${esc(ed.label)}</text>
        `;
      }).join('');

      let coordSvg = '';
      if (d.coord) {
        const a = byId[d.coord.from];
        const b = byId[d.coord.to];
        if (a && b) {
          const x1 = a.x + boxW;
          const y1 = a.y + boxH / 2;
          const x2 = b.x;
          const y2 = b.y + boxH / 2;
          coordSvg = `
            <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="lm-diag-coord" />
            <text x="${(x1 + x2) / 2}" y="${y1 - 7}" text-anchor="middle" class="lm-diag-clbl">${esc(d.coord.label)}</text>
          `;
        }
      }

      const nodesSvg = d.nodes.map(n => `
        <g class="lm-diag-node is-${esc(n.kind)}" transform="translate(${n.x}, ${n.y})">
          <rect width="${boxW}" height="${boxH}" rx="10" />
          <text x="${boxW / 2}" y="17" text-anchor="middle" class="lm-diag-code">${esc(n.code)}</text>
          <text x="${boxW / 2}" y="35" text-anchor="middle" class="lm-diag-word">${esc(n.word)}</text>
        </g>
      `).join('');

      return `
        <svg class="lm-diag-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(term.latin)} — S/A dependency diagram">
          <defs>
            <marker id="lm-arrow-${esc(term.id)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" class="lm-diag-arrow-head" />
            </marker>
          </defs>
          ${edgesSvg}
          ${coordSvg}
          ${nodesSvg}
        </svg>
      `;
    }

    function renderSyllableLabWidget() {
      const lang = getLang();
      const item = DATA.SYLLABLE_LAB[ui.sylIdx] || DATA.SYLLABLE_LAB[0];
      const total = item.syllables.length;
      const paenIdx = total - 2;
      const step = ui.sylStep;

      const pillsHtml = DATA.SYLLABLE_LAB.map((w, idx) => `
        <button type="button" data-course-syl="${idx}" class="lm-pill${idx === ui.sylIdx ? ' is-active' : ''}" aria-pressed="${idx === ui.sylIdx}">
          ${esc(stripAllLatinMarks(w.word))}
        </button>
      `).join('');

      const boxesHtml = item.syllables.map((syl, idx) => {
        const fromEnd = total - idx;
        const isPaen = idx === paenIdx;
        const isStressed = idx === item.stressIdx;
        const showNum = step >= 2;
        const showQty = step >= 3 && isPaen;
        const showStress = step >= 4 && isStressed;
        let displaySylHtml = '';
        if (step >= 4) displaySylHtml = fmtLatin(syl);
        else if (step === 3 && isPaen) displaySylHtml = fmtLatin(stripAcuteOnly(syl));
        else displaySylHtml = esc(stripAllLatinMarks(syl));

        const qtyLabel = item.paenQuantity === 'long'
          ? (lang === 'en' ? '— long' : '— долгий')
          : (lang === 'en' ? '˘ short' : '˘ краткий');
        const cls = [
          'lm-syl-box',
          showStress ? 'is-stressed' : '',
          showQty ? (item.paenQuantity === 'long' ? 'is-long' : 'is-short') : ''
        ].filter(Boolean).join(' ');
        return `
          <div class="${cls}">
            ${showStress ? `<span class="lm-syl-accent-tag">${lang === 'en' ? 'STRESS' : 'УДАРЕНИЕ'}</span>` : ''}
            <span class="lm-syl-text font-latin">${displaySylHtml}</span>
            ${showNum ? `<span class="lm-syl-num">${fromEnd}${isPaen ? (lang === 'en' ? ' (2nd)' : ' (предп.)') : ''}</span>` : ''}
            ${showQty ? `<span class="lm-syl-qty">${esc(qtyLabel)}</span>` : ''}
          </div>
        `;
      }).join('');

      const titleHtml = step >= 4 ? fmtLatin(item.marked) : esc(stripAllLatinMarks(item.word));
      const stepBtns = [
        [1, lang === 'en' ? '1. Syllables' : '1. Слоги'],
        [2, lang === 'en' ? '2. Count' : '2. Счёт'],
        [3, lang === 'en' ? '3. Quantity' : '3. Долгота'],
        [4, lang === 'en' ? '4. Stress' : '4. Ударение']
      ].map(([s, lbl]) => `
        <button type="button" data-course-syl-step="${s}" class="lm-seg${step === s ? ' is-active' : ''}" aria-pressed="${step === s}">${esc(lbl)}</button>
      `).join('');

      return `
        <div class="lm-lesson-widget">
          <div class="lm-widget-head">
            <strong>${lang === 'en' ? 'Interactive Stress Lab (14 anatomical words)' : 'Интерактивная лаборатория ударения (14 терминов)'}</strong>
            <span class="lm-widget-sub">${lang === 'en' ? 'Try to predict stress on Step 1, then reveal Steps 2 → 3 → 4.' : 'Попробуйте угадать ударение на Шаге 1, затем открывайте шаги 2 → 3 → 4.'}</span>
          </div>
          <div class="lm-course-word-pills" data-scroll-key="syl-pills" role="group" aria-label="${lang === 'en' ? 'Select word' : 'Выберите слово'}">${pillsHtml}</div>
          <div class="lm-syl-stage">
            <div class="lm-syl-word-head">
              <div>
                <div class="lm-syl-word-title font-latin">${titleHtml}</div>
                <div class="lm-syl-word-gloss">
                  <span>${esc(lang === 'en' ? `${item.en} (${item.ru})` : `${item.ru} · ${item.en}`)}</span>
                  ${step >= 4 ? `<span class="tr-line lm-syl-tr">[${fmtTr(item.ruTr)}]</span>` : ''}
                </div>
              </div>
              ${step >= 3 ? `<span class="lm-sem-tag">${esc(L(item.ruleBadge))}</span>` : ''}
            </div>
            <div class="lm-syl-boxes">${boxesHtml}</div>
            <div class="lm-syl-steps-bar">
              <div class="lm-seg-group" role="group" aria-label="${lang === 'en' ? 'Analysis step' : 'Шаг разбора'}">${stepBtns}</div>
            </div>
            ${step >= 3
              ? `<div class="lm-course-explain">${esc(L(item.explain))}</div>`
              : `<div class="lm-course-explain is-muted">${lang === 'en' ? 'Predict whether the 2nd syllable from the end is long or short, then click Step 3 and Step 4 to check.' : 'Определите сами, долгий ли 2-й слог с конца, затем нажмите Шаг 3 и Шаг 4 для проверки.'}</div>`}
          </div>
        </div>
      `;
    }

    function renderDeclMainTableWidget() {
      const lang = getLang();
      const tbl = DATA.DECLENSIONS_MAIN;
      const headHtml = tbl.headers.map(h => `<th>${esc(L(h))}</th>`).join('');
      const rowsHtml = tbl.rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th>${esc(L(c))}</th>` : `<td class="font-latin">${esc(L(c))}</td>`).join('')}</tr>`).join('');
      return `
        <details class="lm-details lm-lesson-disclosure">
          <summary>${lang === 'en' ? 'Full reference table: all 10 case endings for Declensions I, II, IV, V' : 'Полная справочная таблица всех падежей I, II, IV и V склонений'}</summary>
          <div class="lm-table-scroll" style="margin-top:8px;">
            <table class="lm-course-table">
              <thead><tr>${headHtml}</tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </details>
      `;
    }

    function renderDeclThirdTableWidget() {
      const lang = getLang();
      const tbl = DATA.DECLENSION_III;
      const headHtml = tbl.headers.map(h => `<th>${esc(L(h))}</th>`).join('');
      const rowsHtml = tbl.rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th>${esc(L(c))}</th>` : `<td class="font-latin">${esc(L(c))}</td>`).join('')}</tr>`).join('');
      return `
        <details class="lm-details lm-lesson-disclosure">
          <summary>${lang === 'en' ? 'Full reference table: all 10 cases of Declension III (3 subtypes)' : 'Полная справочная таблица всех падежей III склонения (3 подтипа)'}</summary>
          <div class="lm-table-scroll" style="margin-top:8px;">
            <table class="lm-course-table">
              <thead><tr>${headHtml}</tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </details>
      `;
    }

    function renderNounLexiconWidget() {
      const lang = getLang();
      const filteredNouns = DATA.NOUN_LEXICON.filter(n => {
        if (ui.nounFilter === '12') return n.decl === 'I' || n.decl === 'II';
        if (ui.nounFilter === '3cons') return n.decl === 'III' && n.thirdType === 'cons';
        if (ui.nounFilter === '3mix') return n.decl === 'III' && n.thirdType === 'mixed';
        if (ui.nounFilter === '4irreg') return n.decl === 'IV' || n.decl === 'III/II';
        return true;
      });

      const nounCardsHtml = filteredNouns.map(n => {
        const key = n.nom;
        const hidden = ui.nounHideAns && !ui.nounPeeked[key];
        const thirdBadge = n.thirdType === 'cons' ? (lang === 'en' ? 'III cons.' : 'III согл.')
          : n.thirdType === 'mixed' ? (lang === 'en' ? 'III mixed' : 'III смеш.')
          : n.thirdType === 'irreg' ? 'sg. III / pl. II'
          : `${n.decl}`;
        return `
          <div class="lm-lex-card">
            <div class="lm-lex-top">
              <strong class="font-latin lm-lex-nom">${esc(n.nom)}</strong>
              <span class="lm-lex-meaning">${esc(lang === 'en' ? `${n.en} (${n.ru})` : n.ru)}</span>
            </div>
            ${hidden ? `
              <button type="button" data-course-noun-peek="${esc(key)}" aria-expanded="false" class="lm-hidden-trigger lm-lex-reveal">
                ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
                <span>${lang === 'en' ? 'Show Gen. sg., stem & declension' : 'Показать Gen. sg., основу и склонение'}</span>
              </button>
            ` : `
              <div class="lm-lex-ans">
                <div class="lm-lex-meta">
                  <span class="font-latin"><strong>${esc(n.nom)}, ${esc(n.gen)} ${esc(n.gender)}</strong></span>
                  <span class="lm-id-tag">${esc(thirdBadge)}</span>
                  <span class="lm-sem-tag">${lang === 'en' ? 'Stem:' : 'Основа:'} <strong class="font-latin">${esc(n.stem)}</strong></span>
                </div>
                <div class="lm-lex-note">${esc(L(n.note))}</div>
              </div>
            `}
          </div>
        `;
      }).join('');

      const filterBtns = [
        ['all', lang === 'en' ? `All (${DATA.NOUN_LEXICON.length})` : `Все (${DATA.NOUN_LEXICON.length})`],
        ['12', 'I · II'],
        ['3cons', lang === 'en' ? 'III cons.' : 'III согл.'],
        ['3mix', lang === 'en' ? 'III mixed' : 'III смеш.'],
        ['4irreg', lang === 'en' ? 'IV / Irreg.' : 'IV / Искл.']
      ].map(([id, lbl]) => `
        <button type="button" data-course-noun-filter="${id}" class="lm-pill${ui.nounFilter === id ? ' is-active' : ''}" aria-pressed="${ui.nounFilter === id}">${esc(lbl)}</button>
      `).join('');

      return `
        <details class="lm-details lm-lesson-disclosure" open>
          <summary>${lang === 'en' ? '18 Core Anatomical Nouns — Self-Test (Gen. sg., stem, declension)' : '18 базовых существительных КР2 — самопроверка словарных форм'}</summary>
          <div style="margin-top:10px;">
            <div class="lm-course-head-row" style="margin-bottom:8px;">
              <div class="lm-course-word-pills" data-scroll-key="noun-pills" style="margin-bottom:0;">${filterBtns}</div>
              <button type="button" data-course-noun-hide="1" class="lm-btn ${ui.nounHideAns ? 'lm-btn-primary' : 'lm-btn-surface'}" aria-pressed="${ui.nounHideAns}">
                ${ICO.svg(ui.nounHideAns ? 'eye' : 'eye-off', 'lm-ico lm-ico-sm')}
                <span>${ui.nounHideAns ? (lang === 'en' ? 'Show all' : 'Показать все') : (lang === 'en' ? 'Self-test' : 'Самопроверка')}</span>
              </button>
            </div>
            <div class="lm-lex-grid">${nounCardsHtml}</div>
          </div>
        </details>
      `;
    }

    function renderAdjLexiconWidget() {
      const lang = getLang();
      const lexRows = DATA.ADJECTIVE_LEXICON.map(a => `
        <tr>
          <td class="font-latin"><strong>${esc(a.dict)}</strong></td>
          <td><span class="lm-sem-tag">${esc(L(a.group))}</span></td>
          <td>${esc(L(a.decl))}</td>
          <td class="font-latin">${esc(a.stem)}</td>
          <td>${esc(lang === 'en' ? `${a.en} (${a.ru})` : a.ru)}</td>
          <td class="font-latin">${esc(a.example)}</td>
        </tr>
      `).join('');
      return `
        <details class="lm-details lm-lesson-disclosure">
          <summary>${lang === 'en' ? 'Reference list: 12 high-yield anatomical adjectives (Groups I–II & comparatives)' : 'Справочник 12 базовых анатомических прилагательных (I–II гр. и сравн. ст.)'}</summary>
          <div class="lm-table-scroll" style="margin-top:8px;">
            <table class="lm-course-table">
              <thead>
                <tr>
                  <th>${lang === 'en' ? 'Dictionary form' : 'Словарная форма'}</th>
                  <th>${lang === 'en' ? 'Group' : 'Группа'}</th>
                  <th>${lang === 'en' ? 'Declension' : 'Склонение'}</th>
                  <th>${lang === 'en' ? 'Stem' : 'Основа'}</th>
                  <th>${lang === 'en' ? 'Meaning' : 'Значение'}</th>
                  <th>${lang === 'en' ? 'Example' : 'Пример'}</th>
                </tr>
              </thead>
              <tbody>${lexRows}</tbody>
            </table>
          </div>
        </details>
      `;
    }

    function renderOsTrapezoideumWidget() {
      const lang = getLang();
      const os = DATA.PHRASE_DECLENSION_OS_TRAPEZOIDEUM;
      const osRows = os.rows.map(r => {
        const peeked = !!ui.osPeeked[r.c];
        const hideSg = ui.osHideForms && r.c !== 'Nom.' && !peeked;
        const hidePl = ui.osHideForms && !peeked;
        const revealBtn = `<button type="button" data-course-os-peek="${esc(r.c)}" aria-expanded="false" class="lm-tbl-reveal">${ICO.svg('eye', 'lm-ico lm-ico-sm')}<span>${lang === 'en' ? 'Reveal' : 'Показать'}</span></button>`;
        return `
          <tr>
            <th>${esc(r.c)}</th>
            <td class="font-latin">${hideSg ? revealBtn : esc(r.sg)}</td>
            <td class="font-latin">${hidePl ? revealBtn : esc(r.pl)}</td>
          </tr>
        `;
      }).join('');
      return `
        <div class="lm-lesson-widget">
          <div class="lm-course-head-row" style="margin-bottom:8px;">
            <div>
              <strong style="font-size:14px;">${lang === 'en' ? 'Interactive Phrase Table: os trapezoideum' : 'Интерактивное склонение: os trapezoideum'}</strong>
              <div class="lm-widget-sub">${esc(L(os.meta))}</div>
            </div>
            <button type="button" data-course-os-hide="1" class="lm-btn ${ui.osHideForms ? 'lm-btn-primary' : 'lm-btn-surface'}" aria-pressed="${ui.osHideForms}">
              ${ICO.svg(ui.osHideForms ? 'eye' : 'eye-off', 'lm-ico lm-ico-sm')}
              <span>${ui.osHideForms ? (lang === 'en' ? 'Show all' : 'Показать все') : (lang === 'en' ? 'Self-test' : 'Самопроверка')}</span>
            </button>
          </div>
          <div class="lm-table-scroll">
            <table class="lm-course-table">
              <thead>
                <tr>
                  <th>${lang === 'en' ? 'Case' : 'Падеж'}</th>
                  <th>Singularis (${esc(lang === 'en' ? os.en : os.ru)})</th>
                  <th>Pluralis</th>
                </tr>
              </thead>
              <tbody>${osRows}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    function renderPrepositionsWidget() {
      const prepCards = DATA.PREPOSITIONS.map(grp => `
        <div class="lm-prep-card is-${esc(grp.tone)}">
          <div class="lm-prep-head">${esc(L(grp.caseLabel))}</div>
          <ul class="lm-prep-list">
            ${grp.items.map(it => `
              <li>
                <strong class="font-latin">${esc(it.prep)}</strong> — ${esc(L(it.meaning))}
                <span class="lm-prep-ex font-latin">(${esc(it.ex)})</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `).join('');
      return `<div class="lm-prep-grid" style="margin-top:10px;">${prepCards}</div>`;
    }

    function renderKr4TermsWidget() {
      const lang = getLang();
      const term = DATA.ANATOMICAL_TERMS[ui.termIdx] || DATA.ANATOMICAL_TERMS[0];

      const termPills = DATA.ANATOMICAL_TERMS.map((tm, idx) => `
        <button type="button" data-course-term="${idx}" class="lm-pill${idx === ui.termIdx ? ' is-active' : ''}" aria-pressed="${idx === ui.termIdx}">
          ${idx + 1}. ${esc(tm.latin)}
        </button>
      `).join('');

      const desktopRows = term.rows.map((r, rIdx) => {
        const pKey = `${term.id}:${rIdx}`;
        const masked = ui.termSelfTest && !ui.termPeeked[pKey];
        if (masked) {
          return `
            <tr>
              <td class="font-latin"><strong>${esc(r.word)}</strong> <span class="lm-role-tag">${esc(L(r.role))}</span></td>
              <td colspan="4">
                <button type="button" data-course-term-peek="${esc(pKey)}" aria-expanded="false" class="lm-tbl-reveal">
                  ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
                  <span>${lang === 'en' ? `Reveal columns 2–5 for “${r.word}”` : `Показать колонки 2–5 для «${r.word}»`}</span>
                </button>
              </td>
            </tr>
          `;
        }
        return `
          <tr>
            <td class="font-latin"><strong>${esc(r.word)}</strong> <span class="lm-role-tag">${esc(L(r.role))}</span></td>
            <td class="font-latin">${esc(r.dict)}</td>
            <td class="font-latin">${esc(r.stem)}</td>
            <td>${esc(L(r.decl))}</td>
            <td class="font-latin">${esc(L(r.form))}</td>
          </tr>
        `;
      }).join('');

      const mobileCards = term.rows.map((r, rIdx) => {
        const pKey = `${term.id}:${rIdx}`;
        const masked = ui.termSelfTest && !ui.termPeeked[pKey];
        return `
          <div class="lm-kr4-mob-row">
            <div class="lm-kr4-mob-head">
              <strong class="font-latin">${esc(r.word)}</strong>
              <span class="lm-role-tag">${esc(L(r.role))}</span>
            </div>
            ${masked ? `
              <button type="button" data-course-term-peek="${esc(pKey)}" aria-expanded="false" class="lm-hidden-trigger lm-lex-reveal">
                ${ICO.svg('eye', 'lm-ico lm-ico-sm')}
                <span>${lang === 'en' ? 'Reveal columns 2–5' : 'Показать колонки 2–5'}</span>
              </button>
            ` : `
              <div class="lm-kr4-mob-grid">
                <div><span>${lang === 'en' ? '2. Dict. form' : '2. Словарь'}</span><strong class="font-latin">${esc(r.dict)}</strong></div>
                <div><span>${lang === 'en' ? '3. Stem' : '3. Основа'}</span><strong class="font-latin">${esc(r.stem)}</strong></div>
                <div><span>${lang === 'en' ? '4. Decl. / III' : '4. Скл. / тип III'}</span><strong>${esc(L(r.decl))}</strong></div>
                <div><span>${lang === 'en' ? '5. Form' : '5. Форма'}</span><strong class="font-latin">${esc(L(r.form))}</strong></div>
              </div>
            `}
          </div>
        `;
      }).join('');

      return `
        <div class="lm-lesson-widget">
          <div class="lm-course-head-row" style="margin-bottom:8px;">
            <div>
              <strong style="font-size:14px;">${lang === 'en' ? 'Progressive 6-Column Lab (1 → 8: simple to complex)' : 'Практикум 6 колонок (от простого 1 → к сложному 8)'}</strong>
              <div class="lm-widget-sub">${lang === 'en' ? 'Study columns 1–6, then switch on Self-test to check yourself.' : 'Изучите колонки 1–6, затем включите «Самопроверка».'}</div>
            </div>
            <button type="button" data-course-term-test="1" class="lm-btn ${ui.termSelfTest ? 'lm-btn-primary' : 'lm-btn-surface'}" aria-pressed="${ui.termSelfTest}">
              ${ICO.svg(ui.termSelfTest ? 'eye' : 'eye-off', 'lm-ico lm-ico-sm')}
              <span>${ui.termSelfTest ? (lang === 'en' ? 'Show all' : 'Показать все') : (lang === 'en' ? 'Self-test (2–5)' : 'Самопроверка (2–5)')}</span>
            </button>
          </div>

          <div class="lm-course-word-pills" data-scroll-key="term-pills" role="group" aria-label="${lang === 'en' ? 'Select anatomical term' : 'Выберите анатомический термин'}">${termPills}</div>

          <div class="lm-kr4-banner">
            <span class="lm-id-tag">${esc(L(term.badge))}</span>
            <h4 class="font-latin lm-kr4-latin">${esc(term.latin)}</h4>
            <p class="lm-kr4-trans">${esc(lang === 'en' ? `${term.en} · RU: ${term.ru}` : `${term.ru} · EN: ${term.en}`)}</p>
          </div>

          <div class="lm-diag-wrap">
            <div class="lm-diag-title">${lang === 'en' ? 'Column 6 — S/A Dependency Diagram' : 'Колонка 6 — Схема зависимостей S/A'}</div>
            <div class="lm-diag-scroll">${renderDiagramSvg(term)}</div>
          </div>

          <div class="lm-table-scroll lm-kr4-desk-table">
            <table class="lm-course-table">
              <thead>
                <tr>
                  <th>${lang === 'en' ? '1. Word & role' : '1. Слово и роль'}</th>
                  <th>${lang === 'en' ? '2. Dictionary form' : '2. Словарная форма'}</th>
                  <th>${lang === 'en' ? '3. Stem' : '3. Основа'}</th>
                  <th>${lang === 'en' ? '4. Declension + III type' : '4. Склонение + тип III'}</th>
                  <th>${lang === 'en' ? '5. Case · Num · Gen' : '5. Падеж · число · род'}</th>
                </tr>
              </thead>
              <tbody>${desktopRows}</tbody>
            </table>
          </div>
          <div class="lm-kr4-mob-list">${mobileCards}</div>

          <div class="lm-course-explain">${esc(L(term.note))}</div>
        </div>
      `;
    }

    function renderWidget(name) {
      if (name === 'syllable_lab') return renderSyllableLabWidget();
      if (name === 'decl_main_table') return renderDeclMainTableWidget();
      if (name === 'decl_third_table') return renderDeclThirdTableWidget();
      if (name === 'noun_lexicon') return renderNounLexiconWidget();
      if (name === 'adj_lexicon') return renderAdjLexiconWidget();
      if (name === 'os_trapezoideum') return renderOsTrapezoideumWidget();
      if (name === 'prepositions') return renderPrepositionsWidget();
      if (name === 'kr4_terms') return renderKr4TermsWidget();
      return '';
    }

    // =========================================================================
    // EMBEDDED GUIDED PRACTICE & MASTERY CHECK COMPONENT
    // =========================================================================
    function renderInlineCheck(check, isMastery) {
      if (!check) return '';
      const lang = getLang();
      const app = ctx.getApp();
      const persistedOk = !!(app.courseStepDone && app.courseStepDone[check.id]);
      const attempt = ui.checkAttempt[check.id] || null;
      const hintOpen = !!ui.checkHintOpen[check.id];
      const isDone = !!attempt;

      const badgeLbl = isMastery
        ? (lang === 'en' ? 'Mastery Check (no open hints)' : 'Итоговая проверка урока')
        : (lang === 'en' ? 'Quick Practice' : 'Проверка правила');

      let bodyHtml = '';
      if (check.kind === 'mcq') {
        const opts = getShuffledCheckOptions(check);
        bodyHtml = `<div class="lm-course-mcq">${opts.map((opt, idx) => {
          let cls = '';
          if (isDone) {
            if (opt.id === check.answer) cls = ' is-correct';
            else if (opt.id === attempt.chosen) cls = ' is-wrong';
          }
          return `
            <button type="button" data-lesson-mcq="${esc(check.id)}" data-choice="${esc(opt.id)}" class="lm-mcq-opt${cls}" ${isDone ? 'disabled' : ''}>
              <span class="lm-mcq-key">${idx + 1}</span>
              <span>${esc(L(opt.label))}</span>
            </button>
          `;
        }).join('')}</div>`;
      } else {
        const inpId = `chk-inp-${check.id}`;
        bodyHtml = `
          <div class="lm-course-input-row">
            <label for="${esc(inpId)}" class="sr-only">${lang === 'en' ? 'Type your answer' : 'Введите ответ'}</label>
            <input id="${esc(inpId)}" data-lesson-input-field="${esc(check.id)}" type="text" autocomplete="off" spellcheck="false" class="lm-text-input font-latin"
              placeholder="${lang === 'en' ? 'Type Latin form (accents optional)…' : 'Введите форму (без ударений)…'}"
              value="${isDone ? esc(attempt.chosen) : ''}" ${isDone ? 'disabled' : ''} />
            ${!isDone ? `<button type="button" data-lesson-input-submit="${esc(check.id)}" class="lm-btn lm-btn-primary">${esc(T('btnCheck'))}</button>` : ''}
          </div>
        `;
      }

      let fbHtml = '';
      if (isDone) {
        fbHtml = `
          <div class="lm-course-fb ${attempt.ok ? 'is-ok' : 'is-err'}" role="status" aria-live="polite">
            <div class="lm-course-fb-head">
              <strong>${attempt.ok ? (lang === 'en' ? 'Correct!' : 'Верно!') : (lang === 'en' ? 'Not quite — let’s fix it' : 'Есть ошибка — разберём почему')}</strong>
              ${!attempt.ok && check.displayAnswer ? `<span class="font-latin">${lang === 'en' ? 'Expected:' : 'Эталон:'} <strong>${esc(typeof check.displayAnswer === 'object' ? L(check.displayAnswer) : check.displayAnswer)}</strong></span>` : ''}
            </div>
            ${!attempt.ok && attempt.why ? `<p class="lm-fb-why"><strong>${lang === 'en' ? 'Why:' : 'Почему ошибка:'}</strong> ${esc(attempt.why)}</p>` : ''}
            <p class="lm-fb-how"><strong>${attempt.ok ? (lang === 'en' ? 'Rule confirmed:' : 'Алгоритм:') : (lang === 'en' ? 'How to solve:' : 'Как исправить:')}</strong> ${esc(L(check.correctWhy))}</p>
            ${!attempt.ok ? `
              <div style="margin-top:8px;">
                <button type="button" data-lesson-retry="${esc(check.id)}" class="lm-btn lm-btn-surface lm-btn-sm">
                  ${ICO.svg('rotate-cw', 'lm-ico lm-ico-sm')}
                  <span>${lang === 'en' ? 'Try again' : 'Попробовать снова'}</span>
                </button>
              </div>
            ` : ''}
          </div>
        `;
      }

      return `
        <div class="lm-inline-check${isMastery ? ' is-mastery' : ''}${persistedOk ? ' is-passed' : ''}" data-check-box="${esc(check.id)}">
          <div class="lm-inline-check-head">
            <div class="lm-inline-check-meta">
              <span class="lm-id-tag">${esc(badgeLbl)}</span>
              ${persistedOk ? `<span class="lm-status-tag is-mastered">${ICO.svg('check', 'lm-ico lm-ico-sm')} ${lang === 'en' ? 'Done' : 'Пройдено'}</span>` : ''}
            </div>
            ${check.hint && (!isMastery || (attempt && !attempt.ok)) ? `
              <button type="button" data-lesson-hint="${esc(check.id)}" class="lm-stage-mini-btn" aria-expanded="${hintOpen}">
                ${ICO.svg('lightbulb', 'lm-ico lm-ico-sm')}
                <span>${lang === 'en' ? 'Hint' : 'Подсказка'}</span>
              </button>
            ` : ''}
          </div>
          <p class="lm-inline-check-prompt">${esc(L(check.prompt))}</p>
          ${hintOpen && check.hint ? `<div class="lm-course-hint">${esc(L(check.hint))}</div>` : ''}
          ${bodyHtml}
          ${fbHtml}
        </div>
      `;
    }

    // =========================================================================
    // MICRO-LESSON RENDERER (Modules 1–4)
    // =========================================================================
    function renderModuleLessonView(sec) {
      const lang = getLang();
      const app = ctx.getApp();
      const mod = CURR.MODULES_BY_ID[sec];
      const lesson = getActiveLessonForSection(sec);
      if (!mod || !lesson) return '';

      const masteredMap = app.courseLessonMastered || {};
      const allLessons = CURR.LESSONS;
      const globalIdx = allLessons.findIndex(x => x.id === lesson.id);
      const prevLesson = globalIdx > 0 ? allLessons[globalIdx - 1] : null;
      const nextLesson = globalIdx >= 0 && globalIdx + 1 < allLessons.length ? allLessons[globalIdx + 1] : null;
      const isLastInModule = mod.lessonIds[mod.lessonIds.length - 1] === lesson.id;

      // Lesson strip inside current module (NO forced lockouts — every lesson clickable!)
      const lessonPillsHtml = mod.lessonIds.map(id => {
        const ls = CURR.LESSONS_BY_ID[id];
        const active = ls.id === lesson.id;
        const done = !!masteredMap[ls.id];
        return `
          <button type="button" data-course-open-lesson="${esc(ls.id)}" class="lm-pill lm-lesson-pill${active ? ' is-active' : ''}${done ? ' is-done' : ''}" aria-pressed="${active}">
            ${done ? ICO.svg('check', 'lm-ico lm-ico-sm') : ''}
            <span>${esc(L(ls.shortTitle))}</span>
          </button>
        `;
      }).join('');

      // Soft non-blocking prerequisite links when jumping ahead
      const missingReqs = (lesson.requires || []).filter(reqId => !masteredMap[reqId] && CURR.LESSONS_BY_ID[reqId]);
      const prereqHtml = missingReqs.length ? `
        <div class="lm-prereq-bar" role="note">
          <span class="lm-prereq-lbl">${lang === 'en' ? 'Builds on:' : 'Опирается на:'}</span>
          ${missingReqs.map(rid => {
            const rl = CURR.LESSONS_BY_ID[rid];
            return `<button type="button" data-course-open-lesson="${esc(rid)}" class="lm-prereq-chip">${esc(L(rl.shortTitle))}</button>`;
          }).join('')}
        </div>
      ` : '';

      // Terminology explained BEFORE rules!
      const glossaryHtml = (lesson.glossary && lesson.glossary.length) ? `
        <div class="lm-lesson-glossary">
          <div class="lm-lesson-sec-kicker">${lang === 'en' ? 'Key Terms (explained first)' : 'Новые термины (объясняем до правил)'}</div>
          <div class="lm-glossary-grid">
            ${lesson.glossary.map(g => `
              <div class="lm-glossary-item">
                <strong>${esc(L(g.term))}</strong>
                <span>${esc(L(g.def))}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : '';

      // Sequential concept steps (Rule -> Table -> Worked Reasoning -> Audio -> Widget -> Immediate Guided Check)
      const stepsHtml = lesson.steps.map((st, sIdx) => {
        const tblHtml = st.table ? `
          <div class="lm-table-scroll" style="margin-top:8px;">
            <table class="lm-course-table">
              <thead><tr>${st.table.headers.map(h => `<th>${esc(L(h))}</th>`).join('')}</tr></thead>
              <tbody>${st.table.rows.map(r => `<tr>${r.map((c, ci) => `<td${ci === 0 ? ' class="font-latin" style="font-weight:600;"' : ''}>${esc(L(c))}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          </div>
        ` : '';

        const workedHtml = (st.worked && st.worked.length) ? `
          <div class="lm-worked-box">
            <div class="lm-worked-kicker">${lang === 'en' ? 'Step-by-step worked example' : 'Пошаговый разбор примера'}</div>
            ${st.worked.map(w => `
              <div class="lm-worked-item">
                <div class="lm-worked-title font-latin">${esc(typeof w.label === 'object' ? L(w.label) : w.label)}</div>
                <ol class="lm-worked-steps">
                  ${w.steps.map(line => `<li>${esc(L(line))}</li>`).join('')}
                </ol>
              </div>
            `).join('')}
          </div>
        ` : '';

        const audioBtns = (st.audioIds && st.audioIds.length && typeof ctx.getAphorismById === 'function') ? `
          <div class="lm-lesson-audio-row">
            <span class="lm-lesson-audio-lbl">${lang === 'en' ? 'Listen to example:' : 'Послушайте пример:'}</span>
            ${st.audioIds.map(aid => {
              const ap = ctx.getAphorismById(aid);
              if (!ap) return '';
              return `
                <button type="button" data-course-play-aph="${aid}" class="lm-pill lm-audio-chip" aria-label="${lang === 'en' ? 'Listen to' : 'Прослушать'} ${esc(ap.plain)}">
                  ${ICO.svg('volume-2', 'lm-ico lm-ico-sm')}
                  <span class="font-latin">${esc(ap.plain)}</span>
                </button>
              `;
            }).join('')}
          </div>
        ` : '';

        return `
          <section class="lm-lesson-step">
            <div class="lm-step-head">
              <span class="lm-step-num">${lang === 'en' ? `Step ${sIdx + 1}/${lesson.steps.length}` : `Шаг ${sIdx + 1} из ${lesson.steps.length}`}</span>
              <h4 class="lm-step-title">${esc(L(st.title))}</h4>
            </div>
            <div class="lm-step-rule">${L(st.rule)}</div>
            ${tblHtml}
            ${workedHtml}
            ${audioBtns}
            ${st.widget ? renderWidget(st.widget) : ''}
            ${renderInlineCheck(st.check, false)}
          </section>
        `;
      }).join('');

      const krBtnLabel = mod.krTarget === 'kr_clin'
        ? (lang === 'en' ? 'Take Clinical KR' : 'Пройти КР по клинике')
        : (mod.krTarget === 'prac_chem_rx'
          ? (lang === 'en' ? 'Open Slide Practice' : 'Практикум по слайдам')
          : (lang === 'en' ? `Take ${mod.krTarget.toUpperCase()} Check` : `Пройти ${mod.krTarget.toUpperCase().replace('KR', 'КР')}`));
      const krCtaHtml = isLastInModule ? `
        <button type="button" data-course-start-kr="${esc(mod.krTarget)}" class="lm-btn lm-btn-primary">
          <span>${esc(krBtnLabel)}</span>
          ${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
        </button>
      ` : '';

      return `
        <div class="lm-panel lm-course-card lm-lesson-shell">
          <div class="lm-course-word-pills lm-lesson-strip" data-scroll-key="lesson-pills" role="group" aria-label="${lang === 'en' ? 'Module lessons' : 'Уроки модуля'}">
            ${lessonPillsHtml}
          </div>

          <header class="lm-lesson-header">
            <div class="lm-lesson-meta-row">
              <span class="lm-sem-tag">${esc(getSourceBadge(lesson.sourceTag, lang))}</span>
              <span class="lm-lesson-time">~${lesson.estMin} ${lang === 'en' ? 'min' : 'мин'}</span>
              ${masteredMap[lesson.id] ? `<span class="lm-status-tag is-mastered">${ICO.svg('check', 'lm-ico lm-ico-sm')} ${lang === 'en' ? 'Lesson mastered' : 'Урок освоен'}</span>` : ''}
            </div>
            <h3 class="lm-lesson-title">${esc(L(lesson.title))}</h3>
            <div class="lm-lesson-goal">
              <div><strong>${lang === 'en' ? 'Goal:' : 'Цель:'}</strong> ${esc(L(lesson.objective))}</div>
              <div class="lm-lesson-why"><strong>${lang === 'en' ? 'Why it matters:' : 'Зачем это нужно:'}</strong> ${esc(L(lesson.motivation))}</div>
            </div>
            ${prereqHtml}
          </header>

          ${glossaryHtml}
          <div class="lm-lesson-steps-stack">${stepsHtml}</div>
          ${renderInlineCheck(lesson.masteryCheck, true)}

          <footer class="lm-lesson-foot">
            ${prevLesson ? `
              <button type="button" data-course-open-lesson="${esc(prevLesson.id)}" class="lm-stage-nav-btn">
                ${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}
                <span>${esc(L(prevLesson.shortTitle))}</span>
              </button>
            ` : '<span></span>'}
            <div class="lm-lesson-foot-right">
              ${krCtaHtml}
              ${nextLesson ? `
                <button type="button" data-course-open-lesson="${esc(nextLesson.id)}" class="lm-stage-nav-btn${isLastInModule ? '' : ' is-accent-nav'}">
                  <span>${esc(L(nextLesson.shortTitle))}</span>
                  ${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
                </button>
              ` : ''}
            </div>
          </footer>
        </div>
      `;
    }

    // =========================================================================
    // CUMULATIVE KR1–KR4, MOCK KR & TARGETED ERROR DRILL (Tab 5 -> Practice)
    // =========================================================================
    function renderPracticeSection() {
      const lang = getLang();
      const app = ctx.getApp();
      ensureQueue();

      const errCount = Object.keys(app.courseErrors || {}).length;
      const masteredCount = Object.keys(app.courseMastered || {}).length;

      const modes = [
        ['all', lang === 'en' ? `All (${DATA.EXERCISES.length})` : `Все (${DATA.EXERCISES.length})`],
        ['kr1', lang === 'en' ? 'KR1 Phonetics' : 'КР1 Фонетика'],
        ['kr2', lang === 'en' ? 'KR2 Nouns' : 'КР2 Сущ.'],
        ['kr3', lang === 'en' ? 'KR3 Adjectives' : 'КР3 Прил.'],
        ['kr4', lang === 'en' ? 'KR4 Terms' : 'КР4 Термины'],
        ['kr_clin', lang === 'en' ? 'Sem 2 · Clinical KR' : 'Сем. 2 · КР-Клин'],
        ['prac_chem_rx', lang === 'en' ? 'Sem 2 · Chem & Rx' : 'Сем. 2 · Хим/Рец (практ.)'],
        ['mock', T('courseMockKrBtn')],
        ['errors', `${T('courseErrorsBtn')} (${errCount})`]
      ];

      const modePills = modes.map(([id, lbl]) => `
        <button type="button" data-course-drill-mode="${id}" class="lm-pill${ui.drillMode === id ? ' is-active' : ''}${id === 'errors' && errCount > 0 ? ' is-warn-pill' : ''}" aria-pressed="${ui.drillMode === id}">
          ${esc(lbl)}
        </button>
      `).join('');

      let stageBody = '';
      if (ui.drillMode === 'errors' && ui.drillQueue.length === 0) {
        stageBody = `
          <div class="lm-course-empty">
            <p>${lang === 'en' ? 'No unresolved KR errors! Try a Mock Control Work or review any module lesson.' : 'Неисправленных ошибок в КР нет! Попробуйте пробную КР или любой микроурок.'}</p>
            <button type="button" data-course-drill-mode="mock" class="lm-btn lm-btn-primary">${esc(T('courseMockKrBtn'))}</button>
          </div>
        `;
      } else if (ui.drillMode === 'mock' && ui.mockDone) {
        const total = ui.drillQueue.length;
        const okCount = ui.drillQueue.filter(q => ui.mockResults[q.id] === true).length;
        const pct = total ? Math.round((okCount / total) * 100) : 0;
        const byMod = ['kr1', 'kr2', 'kr3', 'kr4'].map(m => {
          const items = ui.drillQueue.filter(q => q.module === m);
          const got = items.filter(q => ui.mockResults[q.id] === true).length;
          return `<div class="lm-mock-stat"><span>${m.toUpperCase()}</span><strong>${got} / ${items.length}</strong></div>`;
        }).join('');
        stageBody = `
          <div class="lm-course-empty">
            <div class="lm-mock-score">${okCount} / ${total} (${pct}%)</div>
            <p>${lang === 'en' ? 'Mock Control Work complete. Missed items were added to targeted retry with direct links to their lessons.' : 'Пробная контрольная завершена. Ошибочные задания добавлены в «Повторить ошибки» со ссылками на нужные уроки.'}</p>
            <div class="lm-mock-grid">${byMod}</div>
            <div class="lm-mock-actions">
              ${errCount > 0 ? `<button type="button" data-course-drill-mode="errors" class="lm-btn lm-btn-primary">${esc(T('courseErrorsBtn'))} (${errCount})</button>` : ''}
              <button type="button" data-course-drill-mode="mock" class="lm-btn lm-btn-surface">${lang === 'en' ? 'Start new Mock KR' : 'Новая пробная КР'}</button>
            </div>
          </div>
        `;
      } else {
        const q = ui.drillQueue[ui.drillIdx] || ui.drillQueue[0];
        const posLabel = `${ui.drillIdx + 1} / ${ui.drillQueue.length}`;
        const modLabel = q.module === 'kr_clin'
          ? (lang === 'en' ? 'CLINICAL KR' : 'КР-КЛИН')
          : (q.module === 'prac_chem_rx'
            ? (lang === 'en' ? 'SLIDE PRACTICE' : 'ПРАКТИКУМ')
            : (lang === 'en' ? q.module.toUpperCase() : q.module.toUpperCase().replace('KR', 'КР')));
        const ans = getActiveAnswer(q);
        const isDone = !!ans;
        const linkedLesson = q.lessonId && CURR && CURR.LESSONS_BY_ID[q.lessonId];

        let inputHtml = '';
        if (q.kind === 'mcq') {
          const opts = ui.shuffledOptions[q.id] || q.options;
          inputHtml = `<div class="lm-course-mcq">${opts.map((opt, oi) => {
            let stCls = '';
            if (isDone) {
              if (opt.id === q.answer) stCls = ' is-correct';
              else if (opt.id === ans.chosen) stCls = ' is-wrong';
            }
            return `
              <button type="button" data-course-choice="${esc(opt.id)}" data-course-key="${oi + 1}" class="lm-mcq-opt${stCls}" ${isDone ? 'disabled' : ''}>
                <span class="lm-mcq-key">${oi + 1}</span>
                <span>${esc(L(opt.label))}</span>
              </button>
            `;
          }).join('')}</div>`;
        } else {
          inputHtml = `
            <div class="lm-course-input-row">
              <label for="course-drill-input" class="sr-only">${lang === 'en' ? 'Type Latin answer' : 'Введите латинскую форму'}</label>
              <input id="course-drill-input" type="text" autocomplete="off" spellcheck="false" class="lm-text-input font-latin"
                placeholder="${lang === 'en' ? 'Type Latin form (accents optional)…' : 'Латинская форма (без ударений)…'}"
                value="${isDone ? esc(ans.chosen) : ''}" ${isDone ? 'disabled' : ''} />
              ${!isDone ? `<button type="button" id="course-drill-submit" class="lm-btn lm-btn-primary">${esc(T('btnCheck'))}</button>` : ''}
            </div>
          `;
        }

        const feedbackHtml = isDone ? `
          <div class="lm-course-fb ${ans.ok ? 'is-ok' : 'is-err'}" role="status" aria-live="polite">
            <div class="lm-course-fb-head">
              <strong>${ans.ok ? (lang === 'en' ? 'Correct!' : 'Верно!') : (lang === 'en' ? 'Needs review (added to Error Drill)' : 'Ошибка — добавлено в повтор')}</strong>
              ${q.displayAnswer ? `<span class="font-latin">${lang === 'en' ? 'Expected:' : 'Эталон:'} <strong>${esc(typeof q.displayAnswer === 'object' ? L(q.displayAnswer) : q.displayAnswer)}</strong></span>` : ''}
            </div>
            ${!ans.ok && ans.why ? `<p class="lm-fb-why"><strong>${lang === 'en' ? 'Why:' : 'Почему ошибка:'}</strong> ${esc(ans.why)}</p>` : ''}
            <p class="lm-fb-how"><strong>${ans.ok ? (lang === 'en' ? 'Rule:' : 'Пояснение:') : (lang === 'en' ? 'How to fix:' : 'Как правильно:')}</strong> ${esc(L(q.explain))}</p>
            ${linkedLesson ? `
              <div style="margin-top:8px;">
                <button type="button" data-course-open-lesson="${esc(linkedLesson.id)}" class="lm-btn lm-btn-surface lm-btn-sm">
                  <span>${lang === 'en' ? `Review rule in Lesson ${linkedLesson.id}` : `Повторить правило: Урок ${linkedLesson.id}`}</span>
                  ${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
                </button>
              </div>
            ` : ''}
          </div>
        ` : '';

        const isLast = ui.drillIdx + 1 >= ui.drillQueue.length;
        const nextLabel = isLast
          ? (ui.drillMode === 'mock' ? (lang === 'en' ? 'Finish KR' : 'Итоги КР') : (lang === 'en' ? 'Restart' : 'Сначала'))
          : T('btnNext');

        stageBody = `
          <div class="lm-stage-card lm-course-drill-card">
            <div class="lm-stage-head">
              <div class="lm-card-meta">
                <span class="lm-id-tag">${esc(modLabel)}</span>
                <span class="lm-sem-tag">${esc(getSourceBadge(q.sourceTag, lang))}</span>
                <span class="lm-stage-pos">${esc(posLabel)}</span>
                ${app.courseMastered[q.id] ? `<span class="lm-status-tag is-mastered">${lang === 'en' ? 'Mastered' : 'Освоено'}</span>` : ''}
              </div>
              <div class="lm-stage-head-right">
                <button type="button" data-course-hint="1" class="lm-stage-mini-btn" aria-expanded="${ui.drillHintOpen}">
                  ${ICO.svg('lightbulb', 'lm-ico lm-ico-sm')}
                  <span>${lang === 'en' ? 'Hint' : 'Подсказка'}</span>
                </button>
              </div>
            </div>

            <div class="lm-stage-body">
              <h4 class="lm-course-q-prompt">${esc(L(q.prompt))}</h4>
              ${ui.drillHintOpen ? `<div class="lm-course-hint">${esc(L(q.hint))}</div>` : ''}
              ${inputHtml}
              ${feedbackHtml}
            </div>

            <div class="lm-stage-foot">
              <button type="button" data-course-drill-nav="-1" class="lm-stage-nav-btn" ${ui.drillIdx === 0 ? 'disabled' : ''}>
                ${ICO.svg('arrow-left', 'lm-ico lm-ico-sm')}<span>${esc(T('btnPrev'))}</span>
              </button>
              <button type="button" data-course-drill-nav="1" class="lm-stage-nav-btn${isDone ? ' is-accent-nav' : ''}">
                <span>${esc(nextLabel)}</span>${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
              </button>
            </div>
          </div>
        `;
      }

      return `
        <div class="lm-panel lm-course-card">
          <div class="lm-course-head-row">
            <div>
              <h3 class="lm-course-sec-title">${lang === 'en' ? 'KR1–KR4, Clinical KR, Slide Practice & Error Drill' : 'КР1–КР4, КР по клинике, практикум II сем. и работа над ошибками'}</h3>
              <p class="lm-course-sec-sub">${lang === 'en' ? `Mastered: ${masteredCount}/${DATA.EXERCISES.length} · Errors: ${errCount} · Keys 1–3, Enter` : `Освоено: ${masteredCount}/${DATA.EXERCISES.length} · Ошибки: ${errCount} · Клавиши 1–3, Enter`}</p>
            </div>
          </div>
          <div class="lm-course-word-pills" data-scroll-key="drill-pills">${modePills}</div>
          ${stageBody}
        </div>
      `;
    }

    // =========================================================================
    // MAIN RENDER
    // =========================================================================
    function render(opts) {
      const root = document.getElementById('course-app-root');
      if (!root) return;
      const o = opts || {};

      const savedScroll = {};
      root.querySelectorAll('[data-scroll-key]').forEach(el => {
        savedScroll[el.dataset.scrollKey] = el.scrollLeft;
      });

      const app = ctx.getApp();
      const lang = getLang();
      const sec = app.courseSection || 'phonetics';
      const errCount = Object.keys(app.courseErrors || {}).length;
      const masteredKrCount = Object.keys(app.courseMastered || {}).length;
      const lessonsTotal = CURR ? CURR.LESSONS.length : 25;
      const lessonsDone = Object.keys(app.courseLessonMastered || {}).length;

      // Legacy reading reference stays folded cleanly ONLY under Module 1 (Phonetics)
      const legacyRules = document.getElementById('phonetics-legacy-rules');
      if (legacyRules) legacyRules.classList.toggle('hidden', sec !== 'phonetics');

      if (sec === 'clinical' || sec === 'chem_rx') ui.activeSem = 2;
      else if (sec !== 'practice') ui.activeSem = 1;
      const activeSem = ui.activeSem === 2 ? 2 : 1;
      const sem2Loaded = !!(CURR && CURR.MODULES_BY_ID.clinical);

      const subtabs = activeSem === 2 && sem2Loaded
        ? [
          ['clinical', T('courseSubClinical')],
          ['chem_rx', T('courseSubChemRx')],
          ['practice', errCount > 0 ? `${T('courseSubPracticeSem2')} (${errCount})` : T('courseSubPracticeSem2')]
        ]
        : [
          ['phonetics', T('courseSubPhonetics')],
          ['nouns', T('courseSubNouns')],
          ['adjectives', T('courseSubAdj')],
          ['terms', T('courseSubTerms')],
          ['practice', errCount > 0 ? `${T('courseSubPractice')} (${errCount})` : T('courseSubPractice')]
        ];

      const semSwitchHtml = sem2Loaded ? `
        <div class="lm-course-sem-switch lm-seg-sliding" id="course-sem-switch" role="group" aria-label="${lang === 'en' ? 'Course semester' : 'Семестр курса'}">
          <span class="lm-seg-thumb" aria-hidden="true"></span>
          <button type="button" data-course-sem="1" class="lm-course-sem-btn${activeSem === 1 ? ' is-active' : ''}" aria-pressed="${activeSem === 1}">${esc(T('courseSem1'))}</button>
          <button type="button" data-course-sem="2" class="lm-course-sem-btn${activeSem === 2 ? ' is-active' : ''}" aria-pressed="${activeSem === 2}">${esc(T('courseSem2'))}</button>
        </div>
      ` : '';

      const subtabsHtml = subtabs.map(([id, lbl]) => `
        <button type="button" data-course-sec="${id}" class="lm-subtab${sec === id ? ' is-active' : ''}" role="tab" aria-selected="${sec === id}" tabindex="${sec === id ? '0' : '-1'}">
          ${esc(lbl)}
        </button>
      `).join('');

      // Compact Resume pill if the user has a saved lesson in another section (or next recommended lesson)
      const savedLesson = CURR && CURR.LESSONS_BY_ID[app.courseLessonId || '1.1'];
      const showResume = savedLesson && (sec === 'practice' || savedLesson.module !== sec);
      const resumeHtml = showResume ? `
        <button type="button" data-course-open-lesson="${esc(savedLesson.id)}" class="lm-course-resume-pill">
          <span>${lang === 'en' ? `Resume: ${L(savedLesson.shortTitle)}` : `Продолжить: ${L(savedLesson.shortTitle)}`}</span>
          ${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
        </button>
      ` : '';

      const bodyHtml = sec === 'practice'
        ? renderPracticeSection()
        : renderModuleLessonView(sec);

      const sem1Mastered = Object.keys(app.status || {}).filter(id => Number(id) <= 100 && app.status[id] === 'mastered').length;
      const sem2Mastered = Object.keys(app.status || {}).filter(id => Number(id) >= 101 && app.status[id] === 'mastered').length;
      const aphTarget = activeSem === 2 ? 'sem2-learn' : 'sem1-learn';
      const aphLabel = activeSem === 2
        ? `${T('courseAphorismsShortSem2')} (${sem2Mastered}/116)`
        : `${T('courseAphorismsShort')} (${sem1Mastered}/100)`;
      const aphTitle = activeSem === 2
        ? (lang === 'en' ? 'Jump to Semester 2 Aphorisms (101–216)' : 'Перейти к афоризмам II семестра (101–216)')
        : (lang === 'en' ? 'Jump to Semester 1 Aphorisms (1–100)' : 'Перейти к афоризмам I семестра (1–100)');

      root.innerHTML = `
        <div class="lm-course-compact-head">
          <div class="lm-course-compact-top">
            <h2 class="lm-course-title">${esc(T('courseTitle'))}</h2>
            <div class="lm-course-head-badges">
              <span class="lm-course-progress-pill" title="${lang === 'en' ? 'Mastered micro-lessons & KR exercises' : 'Пройдено микроуроков и заданий КР'}">
                <strong>${lessonsDone}/${lessonsTotal}</strong>
                <span class="lm-course-prog-sep">·</span>
                <span>${lang === 'en' ? 'KR' : 'КР'} ${masteredKrCount}/${DATA.EXERCISES.length}</span>
              </span>
              <button type="button" data-course-jump="${aphTarget}" class="lm-course-aph-link" title="${esc(aphTitle)}">
                <span>${esc(aphLabel)}</span>
                ${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
              </button>
            </div>
          </div>

          ${semSwitchHtml}

          <div class="lm-subtabs lm-course-subtabs" data-scroll-key="course-subtabs" role="tablist" aria-label="${esc(T('courseTitle'))}">
            ${subtabsHtml}
          </div>
        </div>

        <div class="lm-course-body">${resumeHtml}${bodyHtml}</div>

        <div class="lm-panel lm-course-sources-foot">
          <details class="lm-details" style="border-top:none;padding-top:0;">
            <summary>${esc(T('courseShowSources'))}</summary>
            <div class="lm-details-body" style="font-size:12.5px;color:var(--muted);line-height:1.5;">
              <p style="margin:0 0 6px;"><strong style="color:var(--ink-soft);">${esc(T('courseProvenanceTag'))}</strong></p>
              <p style="margin:0;">${esc(T('courseProvenanceBody'))}</p>
            </div>
          </details>
        </div>
      `;

      root.querySelectorAll('[data-scroll-key]').forEach(el => {
        const key = el.dataset.scrollKey;
        if (Object.prototype.hasOwnProperty.call(savedScroll, key)) {
          el.scrollLeft = savedScroll[key];
        }
        if (o.centerKey === key || o.centerAll) {
          const active = el.querySelector('.is-active');
          if (active && el.scrollWidth > el.clientWidth) {
            const targetLeft = active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2;
            el.scrollLeft = Math.max(0, targetLeft);
          }
        }
      });

      if (o.scrollToTop) {
        const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        try {
          window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        } catch (err) {
          window.scrollTo(0, 0);
        }
      }

      if (o.focusSelector) {
        const target = root.querySelector(o.focusSelector);
        if (target) {
          try { target.focus({ preventScroll: true }); } catch (err) {}
        }
      }

      if (typeof window !== 'undefined' && typeof window.lmSyncSegThumb === 'function') {
        const semSw = root.querySelector('#course-sem-switch');
        if (semSw) window.lmSyncSegThumb(semSw, false);
      }
    }

    // =========================================================================
    // CHECK & DRILL SUBMISSION LOGIC
    // =========================================================================
    function submitInlineCheck(checkId, rawVal) {
      const found = findCheckById(checkId);
      if (!found || ui.checkAttempt[checkId]) return;
      const { lesson, check, isMastery } = found;
      const lang = getLang();
      let ok = false;
      let why = '';

      if (check.kind === 'mcq') {
        ok = rawVal === check.answer;
        if (!ok) {
          const chosenOpt = (check.options || []).find(o => o.id === rawVal);
          why = chosenOpt && chosenOpt.wrongWhy ? I18N.pick(chosenOpt.wrongWhy, lang) : '';
        }
      } else {
        const cleaned = normLatinInput(rawVal);
        ok = (check.accepted || []).some(acc => normLatinInput(acc) === cleaned);
        if (!ok) {
          why = findInputDiagnostic(check, rawVal, lang, I18N);
        }
      }

      ui.checkAttempt[checkId] = { ok, chosen: rawVal, why };
      const app = ctx.getApp();
      if (!app.courseStepDone) app.courseStepDone = {};
      if (!app.courseLessonMastered) app.courseLessonMastered = {};
      if (ok) {
        app.courseStepDone[checkId] = true;
        if (isMastery) app.courseLessonMastered[lesson.id] = true;
      }
      ctx.saveState();
      if (typeof ctx.onCourseInteract === 'function') ctx.onCourseInteract();
      render({ focusSelector: `[data-check-box="${checkId}"]` });
    }

    function submitAnswer(val) {
      const q = ui.drillQueue[ui.drillIdx];
      if (!q || getActiveAnswer(q)) return;
      const lang = getLang();
      let ok = false;
      let why = '';

      if (q.kind === 'mcq') {
        ok = val === q.answer;
        if (!ok) {
          const chosenOpt = (q.options || []).find(o => o.id === val);
          why = chosenOpt && chosenOpt.wrongWhy ? I18N.pick(chosenOpt.wrongWhy, lang) : '';
        }
      } else {
        const cleaned = normLatinInput(val);
        ok = (q.accepted || []).some(acc => normLatinInput(acc) === cleaned);
        if (!ok) {
          why = findInputDiagnostic(q, val, lang, I18N);
        }
      }

      const record = { ok, chosen: val, why };
      ui.drillAnswered = record;
      const app = ctx.getApp();
      if (ok) {
        app.courseMastered[q.id] = true;
        delete app.courseErrors[q.id];
      } else {
        app.courseErrors[q.id] = true;
      }
      if (ui.drillMode === 'mock') {
        ui.mockResults[q.id] = ok;
        ui.mockAnswers[q.id] = record;
      }
      ctx.saveState();
      if (typeof ctx.onCourseInteract === 'function') ctx.onCourseInteract();
      render({ focusSelector: '[data-course-drill-nav="1"]' });
    }

    function openLesson(lessonId, opts) {
      if (!CURR || !CURR.LESSONS_BY_ID[lessonId]) return;
      const ls = CURR.LESSONS_BY_ID[lessonId];
      const app = ctx.getApp();
      app.courseSection = ls.module;
      app.courseLessonId = ls.id;
      ui.activeSem = (ls.module === 'clinical' || ls.module === 'chem_rx') ? 2 : 1;
      ctx.saveState();
      render(Object.assign({ centerAll: true, scrollToTop: true }, opts || {}));
    }

    function navigateDrill(delta) {
      if (delta < 0 && ui.drillIdx > 0) {
        ui.drillIdx--;
        const q = ui.drillQueue[ui.drillIdx];
        ui.drillAnswered = (ui.drillMode === 'mock' && q && ui.mockAnswers[q.id]) ? ui.mockAnswers[q.id] : null;
        ui.drillHintOpen = false;
        render({ focusSelector: '[data-course-drill-nav="-1"]' });
        return;
      }
      if (delta > 0) {
        if (ui.drillIdx + 1 >= ui.drillQueue.length) {
          if (ui.drillMode === 'mock') ui.mockDone = true;
          else if (ui.drillMode === 'errors') resetDrill('errors');
          else resetDrill(ui.drillMode);
        } else {
          ui.drillIdx++;
          const q = ui.drillQueue[ui.drillIdx];
          ui.drillAnswered = (ui.drillMode === 'mock' && q && ui.mockAnswers[q.id]) ? ui.mockAnswers[q.id] : null;
          ui.drillHintOpen = false;
        }
        render({ focusSelector: '[data-course-drill-nav="1"]' });
      }
    }

    function bindEvents() {
      const root = document.getElementById('course-app-root');
      if (!root) return;

      root.addEventListener('click', e => {
        const semSwitchBtn = e.target.closest('[data-course-sem]');
        if (semSwitchBtn) {
          const targetSem = Number(semSwitchBtn.dataset.courseSem) === 2 ? 2 : 1;
          ui.activeSem = targetSem;
          const app = ctx.getApp();
          if (targetSem === 2 && CURR && CURR.MODULES_BY_ID.clinical) {
            app.courseSection = 'clinical';
            const activeLs = getActiveLessonForSection('clinical');
            if (activeLs) app.courseLessonId = activeLs.id;
          } else {
            app.courseSection = 'phonetics';
            const activeLs = getActiveLessonForSection('phonetics');
            if (activeLs) app.courseLessonId = activeLs.id;
          }
          ctx.saveState();
          render({ focusSelector: `[data-course-sem="${targetSem}"]`, centerAll: true, scrollToTop: true });
          return;
        }
        const secBtn = e.target.closest('[data-course-sec]');
        if (secBtn) {
          const app = ctx.getApp();
          app.courseSection = secBtn.dataset.courseSec;
          if (app.courseSection === 'practice') {
            if (ui.activeSem === 2) resetDrill('kr_clin');
            else if (!ui.drillQueue.length || ui.drillMode === 'kr_clin' || ui.drillMode === 'prac_chem_rx') resetDrill('all');
          } else {
            ui.activeSem = (app.courseSection === 'clinical' || app.courseSection === 'chem_rx') ? 2 : 1;
            const activeLs = getActiveLessonForSection(app.courseSection);
            if (activeLs) app.courseLessonId = activeLs.id;
          }
          ctx.saveState();
          render({ focusSelector: `[data-course-sec="${app.courseSection}"]`, centerAll: true });
          return;
        }
        const openLsBtn = e.target.closest('[data-course-open-lesson]');
        if (openLsBtn) {
          openLesson(openLsBtn.dataset.courseOpenLesson);
          return;
        }
        const krBtn = e.target.closest('[data-course-start-kr]');
        if (krBtn) {
          const app = ctx.getApp();
          app.courseSection = 'practice';
          resetDrill(krBtn.dataset.courseStartKr || 'all');
          ctx.saveState();
          render({ centerAll: true, scrollToTop: true });
          return;
        }
        const playAph = e.target.closest('[data-course-play-aph]');
        if (playAph && typeof ctx.playAphorismById === 'function') {
          ctx.playAphorismById(Number(playAph.dataset.coursePlayAph));
          return;
        }
        const jumpBtn = e.target.closest('[data-course-jump]');
        if (jumpBtn) {
          ctx.jumpToAphorisms(jumpBtn.dataset.courseJump === 'sem2-learn' ? 'sem2' : 'sem1', 'learn');
          return;
        }
        // Inline micro-lesson checks
        const lHint = e.target.closest('[data-lesson-hint]');
        if (lHint) {
          const cid = lHint.dataset.lessonHint;
          ui.checkHintOpen[cid] = !ui.checkHintOpen[cid];
          render({ focusSelector: `[data-lesson-hint="${cid}"]` });
          return;
        }
        const lMcq = e.target.closest('[data-lesson-mcq]');
        if (lMcq) {
          submitInlineCheck(lMcq.dataset.lessonMcq, lMcq.dataset.choice);
          return;
        }
        const lInpSub = e.target.closest('[data-lesson-input-submit]');
        if (lInpSub) {
          const cid = lInpSub.dataset.lessonInputSubmit;
          const inp = root.querySelector(`[data-lesson-input-field="${cid}"]`);
          if (inp && inp.value.trim()) submitInlineCheck(cid, inp.value);
          return;
        }
        const lRetry = e.target.closest('[data-lesson-retry]');
        if (lRetry) {
          const cid = lRetry.dataset.lessonRetry;
          delete ui.checkAttempt[cid];
          render({ focusSelector: `[data-check-box="${cid}"]` });
          return;
        }
        // Embedded widget controls
        const sylBtn = e.target.closest('[data-course-syl]');
        if (sylBtn) {
          ui.sylIdx = Number(sylBtn.dataset.courseSyl) || 0;
          ui.sylStep = 1;
          render({ focusSelector: `[data-course-syl="${ui.sylIdx}"]`, centerKey: 'syl-pills' });
          return;
        }
        const sylStepBtn = e.target.closest('[data-course-syl-step]');
        if (sylStepBtn) {
          ui.sylStep = Number(sylStepBtn.dataset.courseSylStep) || 1;
          render({ focusSelector: `[data-course-syl-step="${ui.sylStep}"]` });
          return;
        }
        const nfBtn = e.target.closest('[data-course-noun-filter]');
        if (nfBtn) {
          ui.nounFilter = nfBtn.dataset.courseNounFilter || 'all';
          render({ focusSelector: `[data-course-noun-filter="${ui.nounFilter}"]`, centerKey: 'noun-pills' });
          return;
        }
        if (e.target.closest('[data-course-noun-hide]')) {
          ui.nounHideAns = !ui.nounHideAns;
          ui.nounPeeked = {};
          render({ focusSelector: '[data-course-noun-hide="1"]' });
          return;
        }
        const peekBtn = e.target.closest('[data-course-noun-peek]');
        if (peekBtn) {
          ui.nounPeeked[peekBtn.dataset.courseNounPeek] = true;
          render({ focusSelector: '[data-course-noun-hide="1"]' });
          return;
        }
        if (e.target.closest('[data-course-os-hide]')) {
          ui.osHideForms = !ui.osHideForms;
          ui.osPeeked = {};
          render({ focusSelector: '[data-course-os-hide="1"]' });
          return;
        }
        const osPeek = e.target.closest('[data-course-os-peek]');
        if (osPeek) {
          ui.osPeeked[osPeek.dataset.courseOsPeek] = true;
          render({ focusSelector: '[data-course-os-hide="1"]' });
          return;
        }
        const termBtn = e.target.closest('[data-course-term]');
        if (termBtn) {
          ui.termIdx = Number(termBtn.dataset.courseTerm) || 0;
          ui.termPeeked = {};
          render({ focusSelector: `[data-course-term="${ui.termIdx}"]`, centerKey: 'term-pills' });
          return;
        }
        if (e.target.closest('[data-course-term-test]')) {
          ui.termSelfTest = !ui.termSelfTest;
          ui.termPeeked = {};
          render({ focusSelector: '[data-course-term-test="1"]' });
          return;
        }
        const termPeek = e.target.closest('[data-course-term-peek]');
        if (termPeek) {
          ui.termPeeked[termPeek.dataset.courseTermPeek] = true;
          render({ focusSelector: '[data-course-term-test="1"]' });
          return;
        }
        // Cumulative KR drill controls
        const dmBtn = e.target.closest('[data-course-drill-mode]');
        if (dmBtn) {
          const m = dmBtn.dataset.courseDrillMode || 'all';
          resetDrill(m);
          render({ focusSelector: `[data-course-drill-mode="${m}"]`, centerKey: 'drill-pills' });
          return;
        }
        if (e.target.closest('[data-course-hint]')) {
          ui.drillHintOpen = !ui.drillHintOpen;
          render({ focusSelector: '[data-course-hint="1"]' });
          return;
        }
        const chBtn = e.target.closest('[data-course-choice]');
        if (chBtn) {
          submitAnswer(chBtn.dataset.courseChoice);
          return;
        }
        if (e.target.closest('#course-drill-submit')) {
          const inp = document.getElementById('course-drill-input');
          if (inp && inp.value.trim()) submitAnswer(inp.value);
          return;
        }
        const navBtn = e.target.closest('[data-course-drill-nav]');
        if (navBtn) {
          navigateDrill(Number(navBtn.dataset.courseDrillNav) || 0);
        }
      });

      root.addEventListener('keydown', e => {
        if (e.target && e.target.id === 'course-drill-input' && e.key === 'Enter') {
          e.preventDefault();
          if (e.target.value.trim()) submitAnswer(e.target.value);
          return;
        }
        if (e.target && e.target.dataset && e.target.dataset.lessonInputField && e.key === 'Enter') {
          e.preventDefault();
          if (e.target.value.trim()) submitInlineCheck(e.target.dataset.lessonInputField, e.target.value);
          return;
        }
        const secBtn = e.target && e.target.closest && e.target.closest('[data-course-sec]');
        if (secBtn && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          const visibleBtns = Array.from(root.querySelectorAll('[data-course-sec]'));
          const order = visibleBtns.map(b => b.dataset.courseSec);
          const cur = order.indexOf(secBtn.dataset.courseSec);
          const nextIdx = (cur + (e.key === 'ArrowRight' ? 1 : -1) + order.length) % order.length;
          const nextSec = order[nextIdx];
          const app = ctx.getApp();
          app.courseSection = nextSec;
          if (nextSec === 'practice') {
            if (ui.activeSem === 2) resetDrill('kr_clin');
            else if (!ui.drillQueue.length || ui.drillMode === 'kr_clin' || ui.drillMode === 'prac_chem_rx') resetDrill('all');
          } else {
            ui.activeSem = (nextSec === 'clinical' || nextSec === 'chem_rx') ? 2 : 1;
            const activeLs = getActiveLessonForSection(nextSec);
            if (activeLs) app.courseLessonId = activeLs.id;
          }
          ctx.saveState();
          render({ focusSelector: `[data-course-sec="${nextSec}"]`, centerAll: true });
        }
      });

      document.addEventListener('keydown', e => {
        const app = ctx.getApp();
        if (app.tab !== 'phonetics' || app.courseSection !== 'practice') return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (document.querySelector('.lm-modal-backdrop:not(.hidden)')) return;
        const q = ui.drillQueue[ui.drillIdx];
        if (!q || (ui.drillMode === 'mock' && ui.mockDone) || !ui.drillQueue.length) return;
        const ans = getActiveAnswer(q);
        if (!ans && q.kind === 'mcq' && (e.key === '1' || e.key === '2' || e.key === '3')) {
          const btn = root.querySelector(`[data-course-key="${e.key}"]`);
          if (btn && !btn.disabled) {
            e.preventDefault();
            submitAnswer(btn.dataset.courseChoice);
          }
        } else if (ans && e.key === 'Enter' && tag !== 'BUTTON') {
          e.preventDefault();
          navigateDrill(1);
        }
      });
    }

    bindEvents();
    return {
      render,
      resetDrill,
      resetSession,
      openLesson,
      getDrillState: () => ({ mode: ui.drillMode, queue: ui.drillQueue, shuffledOptions: ui.shuffledOptions })
    };
  }

  const api = { createCourseController, normLatinInput, shuffleArray, findInputDiagnostic };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.LatinCourse = api;
})(typeof window !== 'undefined' ? window : globalThis);
