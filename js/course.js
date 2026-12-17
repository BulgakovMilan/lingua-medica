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

  function createCourseController(ctx) {
    const DATA = global.LatinCourseData;
    const I18N = global.LatinI18n;
    const ICO = global.LM_ICONS;
    const fmtLatin = ctx.formatLatinText || esc;
    const fmtTr = ctx.formatTranscription || esc;

    const ui = {
      sylIdx: 0,
      sylStep: 4, // 1=syllables, 2=numbers, 3=quantity, 4=full stress
      declView: 'main', // 'main' | 'third'
      nounFilter: 'all', // 'all' | '12' | '3cons' | '3mix' | '4irreg'
      nounHideAns: false,
      nounPeeked: {}, // keyed by stable n.nom
      osHideForms: false,
      osPeeked: {}, // keyed by case name r.c
      termIdx: 0,
      termSelfTest: false,
      termPeeked: {}, // keyed by `${term.id}:${rowIdx}`
      // Practice / Mock KR runner state
      drillMode: 'all', // 'all' | 'kr1' | 'kr2' | 'kr3' | 'kr4' | 'errors' | 'mock'
      drillQueue: [],
      drillIdx: 0,
      drillAnswered: null, // { ok: boolean, chosen: string }
      drillHintOpen: false,
      shuffledOptions: {}, // q.id -> shuffled options array (stable per drill session!)
      mockResults: {}, // q.id -> boolean
      mockAnswers: {}, // q.id -> { ok, chosen } (locks submitted Mock KR answers!)
      mockDone: false
    };

    const getLang = () => (ctx.getApp().lang === 'en' ? 'en' : 'ru');
    const L = (obj) => I18N.pick(obj, getLang());
    const T = (key) => I18N.t(key, getLang());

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
      if (mode === 'kr1' || mode === 'kr2' || mode === 'kr3' || mode === 'kr4') {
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

    function renderPhoneticsSection() {
      const lang = getLang();
      const item = DATA.SYLLABLE_LAB[ui.sylIdx] || DATA.SYLLABLE_LAB[0];
      const total = item.syllables.length;
      const paenIdx = total - 2;
      const step = ui.sylStep;

      const pillsHtml = DATA.SYLLABLE_LAB.map((w, idx) => `
        <button type="button" data-course-syl="${idx}" class="lm-pill${idx === ui.sylIdx ? ' is-active' : ''}" aria-pressed="${idx === ui.sylIdx}">
          ${fmtLatin(w.word)}
        </button>
      `).join('');

      const boxesHtml = item.syllables.map((syl, idx) => {
        const fromEnd = total - idx;
        const isPaen = idx === paenIdx;
        const isStressed = idx === item.stressIdx;
        const showNum = step >= 2;
        const showQty = step >= 3 && isPaen;
        const showStress = step >= 4 && isStressed;
        // Prevent spoiling stress/quantity on early self-test steps 1–3!
        let displaySylHtml = '';
        if (step >= 4) {
          displaySylHtml = fmtLatin(syl);
        } else if (step === 3 && isPaen) {
          displaySylHtml = fmtLatin(stripAcuteOnly(syl));
        } else {
          displaySylHtml = esc(stripAllLatinMarks(syl));
        }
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
            ${showNum ? `<span class="lm-syl-num">${fromEnd}${isPaen ? (lang === 'en' ? ' (paen.)' : ' (предп.)') : ''}</span>` : ''}
            ${showQty ? `<span class="lm-syl-qty">${esc(qtyLabel)}</span>` : ''}
          </div>
        `;
      }).join('');

      const titleHtml = step >= 4
        ? fmtLatin(item.marked)
        : esc(stripAllLatinMarks(item.word));

      const stepBtns = [
        [1, lang === 'en' ? '1. Syllables' : '1. Слоги'],
        [2, lang === 'en' ? '2. Number' : '2. Счёт'],
        [3, lang === 'en' ? '3. Length' : '3. Долгота'],
        [4, lang === 'en' ? '4. Stress' : '4. Ударение']
      ].map(([s, lbl]) => `
        <button type="button" data-course-syl-step="${s}" class="lm-seg${step === s ? ' is-active' : ''}" aria-pressed="${step === s}">${esc(lbl)}</button>
      `).join('');

      return `
        <div class="lm-panel lm-course-card">
          <div class="lm-course-head-row">
            <div>
              <h3 class="lm-course-sec-title">${lang === 'en' ? 'Syllable, Quantity & Stress Lab' : 'Схема слогов, долготы и ударения'}</h3>
              <p class="lm-course-sec-sub">${lang === 'en' ? 'Count from the end (3 ← 2 ← 1). Penultimate long → stressed; short → stress shifts to 3rd.' : 'Нумерация с конца (3 ← 2 ← 1). 2-й слог долгий → ударный; краткий → ударение на 3-й.'}</p>
            </div>
          </div>

          <div class="lm-course-word-pills" data-scroll-key="syl-pills" role="group" aria-label="${lang === 'en' ? 'Select anatomical word' : 'Выберите анатомический термин'}">
            ${pillsHtml}
          </div>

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
              <div class="lm-seg-group" role="group" aria-label="${lang === 'en' ? 'Analysis step' : 'Шаг разбора'}">
                ${stepBtns}
              </div>
            </div>

            ${step >= 3 ? `<div class="lm-course-explain">${esc(L(item.explain))}</div>` : `<div class="lm-course-explain is-muted">${lang === 'en' ? 'Advance to steps 3–4 to check vowel length and stress placement.' : 'Переключите на шаг 3–4, чтобы проверить правило долготы и место ударения.'}</div>`}
          </div>
        </div>
      `;
    }

    function renderNounsSection() {
      const lang = getLang();
      const tbl = ui.declView === 'third' ? DATA.DECLENSION_III : DATA.DECLENSIONS_MAIN;
      const headHtml = tbl.headers.map(h => `<th>${esc(L(h))}</th>`).join('');
      const rowsHtml = tbl.rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th>${esc(L(c))}</th>` : `<td class="font-latin">${esc(L(c))}</td>`).join('')}</tr>`).join('');

      const filteredNouns = DATA.NOUN_LEXICON.filter(n => {
        if (ui.nounFilter === '12') return n.decl === 'I' || n.decl === 'II';
        if (ui.nounFilter === '3cons') return n.decl === 'III' && n.thirdType === 'cons';
        if (ui.nounFilter === '3mix') return n.decl === 'III' && n.thirdType === 'mixed';
        if (ui.nounFilter === '4irreg') return n.decl === 'IV' || n.decl === 'III/II';
        return true;
      });

      const nounCardsHtml = filteredNouns.map((n) => {
        const key = n.nom; // Stable key independent of filter index!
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
        <div class="lm-panel lm-course-card">
          <div class="lm-course-head-row">
            <div>
              <h3 class="lm-course-sec-title">${lang === 'en' ? 'Nouns: Declensions I–V & III Subtypes' : 'Существительные: склонения I–V и подтипы III склонения'}</h3>
              <p class="lm-course-sec-sub">${lang === 'en' ? 'Determine declension strictly by Gen. sg. (-ae I, -i II, -is III, -us IV, -ei V); stem = Gen. sg. minus ending.' : 'Склонение определяйте строго по Gen. sg. (-ae I, -i II, -is III, -us IV, -ei V); основа = Gen. sg. без окончания.'}</p>
            </div>
            <div class="lm-seg-group" role="group" aria-label="${lang === 'en' ? 'Declension table' : 'Таблица склонений'}">
              <button type="button" data-course-decl-view="main" class="lm-seg${ui.declView === 'main' ? ' is-active' : ''}" aria-pressed="${ui.declView === 'main'}">I · II · IV · V</button>
              <button type="button" data-course-decl-view="third" class="lm-seg${ui.declView === 'third' ? ' is-active' : ''}" aria-pressed="${ui.declView === 'third'}">${lang === 'en' ? 'Decl. III subtypes' : 'III склонение'}</button>
            </div>
          </div>

          <div class="lm-table-scroll">
            <table class="lm-course-table">
              <thead><tr>${headHtml}</tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>

          <div class="lm-course-callout">
            <strong>${lang === 'en' ? 'Three classic KR2 traps:' : 'Три главные ловушки КР2:'}</strong>
            <ul>
              <li>${lang === 'en' ? '<strong>-us is ambiguous:</strong> bulbus, i m (II) · corpus, ŏris n (III cons.) · arcus, us m (IV). Never guess without Gen. sg.!' : '<strong>Ловушка на -us:</strong> bulbus, i m (II) · corpus, ŏris n (III согл.) · arcus, us m (IV). Без Gen. sg. склонение угадывать нельзя!'}</li>
              <li>${lang === 'en' ? '<strong>III mixed rules:</strong> parisyllabic -is/-es (canalis, pubes) OR ≥2 consonants before -is (dens → dentis, phalanx → phalangis, os → ossis) → Abl. sg. -e, Gen. pl. <strong>-ium</strong>.' : '<strong>III смешанный:</strong> равносложные на -is/-es (canalis, pubes) ИЛИ ≥2 согласных перед -is (dens → dentis, phalanx → phalangis, os → ossis) → Abl. sg. -e, но Gen. pl. <strong>-ium</strong>.'}</li>
              <li>${lang === 'en' ? '<strong>vas, vasis n (heteroclite):</strong> Decl. III in singular (vas, vasis), but <strong>Decl. II in plural</strong> (vasa, vasōrum, vasis). Distinguish <strong>os, ossis n</strong> (bone) from <strong>ōs, ōris n</strong> (mouth).' : '<strong>vas, vasis n (гетероклит):</strong> в ед. ч. III скл. (vas, vasis), а <strong>во мн. ч. — II скл.</strong> (vasa, vasōrum, vasis). Не путайте <strong>os, ossis n</strong> (кость) и <strong>ōs, ōris n</strong> (рот).'}</li>
            </ul>
          </div>
        </div>

        <div class="lm-panel lm-course-card">
          <div class="lm-course-head-row">
            <div>
              <h3 class="lm-course-sec-title">${lang === 'en' ? 'Core Anatomical Dictionary Forms (Self-Test)' : 'Словарные формы: тренировка Gen. sg., рода и основы'}</h3>
              <p class="lm-course-sec-sub">${lang === 'en' ? 'All 18 core anatomical nouns with tap-to-reveal self-test.' : '18 базовых анатомических существительных с поштучным самораскрытием.'}</p>
            </div>
            <button type="button" data-course-noun-hide="1" class="lm-btn ${ui.nounHideAns ? 'lm-btn-primary' : 'lm-btn-surface'}" aria-pressed="${ui.nounHideAns}">
              ${ICO.svg(ui.nounHideAns ? 'eye' : 'eye-off', 'lm-ico lm-ico-sm')}
              <span>${ui.nounHideAns ? (lang === 'en' ? 'Show all' : 'Показать все') : (lang === 'en' ? 'Self-test' : 'Самопроверка')}</span>
            </button>
          </div>

          <div class="lm-course-word-pills" data-scroll-key="noun-pills">${filterBtns}</div>
          <div class="lm-lex-grid">${nounCardsHtml}</div>
        </div>
      `;
    }

    function renderAdjectivesSection() {
      const lang = getLang();
      const os = DATA.PHRASE_DECLENSION_OS_TRAPEZOIDEUM;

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

      const agreeHtml = DATA.AGREEMENT_EXAMPLES.map(ex => `
        <div class="lm-lex-card">
          <div class="lm-lex-top">
            <strong class="font-latin lm-lex-nom">${esc(ex.latin)}</strong>
            <span class="lm-lex-meaning">${esc(lang === 'en' ? `${ex.en} (${ex.ru})` : ex.ru)}</span>
          </div>
          <div class="lm-lex-note">${esc(L(ex.note))}</div>
        </div>
      `).join('');

      return `
        <div class="lm-panel lm-course-card">
          <h3 class="lm-course-sec-title">${lang === 'en' ? 'Adjective Groups I–II & Comparative Degree' : 'Прилагательные I–II групп и сравнительная степень'}</h3>
          <div class="lm-adj-tiers">
            <div class="lm-adj-tier">
              <div class="lm-adj-tier-badge">${lang === 'en' ? 'Group I' : 'I группа'}</div>
              <div class="font-latin lm-adj-tier-pat">-us (m), -a (f), -um (n)<br/>-er, -(e)ra, -(e)rum</div>
              <p>${lang === 'en' ? 'Declines like Decl. II (m/n) and Decl. I (f). Examples: rotundus, caecus, trapezoideus, externus.' : 'Склоняются по II (m/n) и I (f) склонениям. Примеры: rotundus, caecus, trapezoideus, externus.'}</p>
            </div>
            <div class="lm-adj-tier">
              <div class="lm-adj-tier-badge">${lang === 'en' ? 'Group II' : 'II группа'}</div>
              <div class="font-latin lm-adj-tier-pat">3: -er, -is, -e · 2: -is, -e<br/>1: -x / -ns / -ps (triceps)</div>
              <p>${lang === 'en' ? 'Declines by <strong>III vowel</strong>: Abl. sg. <strong>-i</strong>, Nom./Acc. pl. n <strong>-ia</strong> (m/f <strong>-es</strong>), Gen. pl. <strong>-ium</strong>.' : 'Склоняются по <strong>III гласному</strong>: Abl. sg. <strong>-i</strong>, Nom./Acc. pl. n <strong>-ia</strong> (m/f <strong>-es</strong>), Gen. pl. <strong>-ium</strong>.'}</p>
            </div>
            <div class="lm-adj-tier is-warn">
              <div class="lm-adj-tier-badge">${lang === 'en' ? 'Comparative (TRAP!)' : 'Сравнит. степень (ЛОВУШКА!)'}</div>
              <div class="font-latin lm-adj-tier-pat">-ior (m/f), -ius (n)<br/>Gen. sg. -iōris</div>
              <p>${lang === 'en' ? 'Declines by <strong>III CONSONANT</strong> (NOT vowel!): Abl. sg. <strong>-e</strong>, Nom. pl. n <strong>-a</strong>, Gen. pl. <strong>-um</strong> (anterior, posterior, superior, inferior, major, minor).' : 'Склоняются по <strong>III СОГЛАСНОМУ</strong> (не гласному!): Abl. sg. <strong>-e</strong>, Nom. pl. n <strong>-a</strong>, Gen. pl. <strong>-um</strong> (anterior, posterior, superior, inferior, major, minor).'}</p>
            </div>
          </div>

          <div class="lm-table-scroll" style="margin-top:12px;">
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
        </div>

        <div class="lm-panel lm-course-card">
          <div class="lm-course-head-row">
            <div>
              <h3 class="lm-course-sec-title">${lang === 'en' ? 'Full Phrase Declension: os trapezoideum' : 'Полное склонение словосочетания: os trapezoideum'}</h3>
              <p class="lm-course-sec-sub">${esc(L(os.meta))}</p>
            </div>
            <button type="button" data-course-os-hide="1" class="lm-btn ${ui.osHideForms ? 'lm-btn-primary' : 'lm-btn-surface'}" aria-pressed="${ui.osHideForms}">
              ${ICO.svg(ui.osHideForms ? 'eye' : 'eye-off', 'lm-ico lm-ico-sm')}
              <span>${ui.osHideForms ? (lang === 'en' ? 'Show all cases' : 'Показать все') : (lang === 'en' ? 'Self-test' : 'Самопроверка')}</span>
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

        <div class="lm-panel lm-course-card">
          <h3 class="lm-course-sec-title">${lang === 'en' ? 'Worked Agreement Models (Noun + Adjective)' : 'Разобранные модели согласования (существительное + прилагательное)'}</h3>
          <div class="lm-lex-grid">${agreeHtml}</div>
        </div>
      `;
    }

    function renderTermsSection() {
      const lang = getLang();
      const term = DATA.ANATOMICAL_TERMS[ui.termIdx] || DATA.ANATOMICAL_TERMS[0];

      const termPills = DATA.ANATOMICAL_TERMS.map((tm, idx) => `
        <button type="button" data-course-term="${idx}" class="lm-pill${idx === ui.termIdx ? ' is-active' : ''}" aria-pressed="${idx === ui.termIdx}">
          ${esc(tm.latin)}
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

      return `
        <div class="lm-panel lm-course-card">
          <div class="lm-course-head-row">
            <div>
              <h3 class="lm-course-sec-title">${lang === 'en' ? '6-Column Term Analysis & S/A Diagrams' : 'Структура термина: 6 колонок и схема S/A'}</h3>
              <p class="lm-course-sec-sub">${lang === 'en' ? '1. Word · 2. Dict. form · 3. Stem · 4. Decl. & III type · 5. Case/Num/Gen · 6. S/A tree' : '1. Слово · 2. Словарь · 3. Основа · 4. Скл. и тип III · 5. Форма · 6. Схема S/A'}</p>
            </div>
            <button type="button" data-course-term-test="1" class="lm-btn ${ui.termSelfTest ? 'lm-btn-primary' : 'lm-btn-surface'}" aria-pressed="${ui.termSelfTest}">
              ${ICO.svg(ui.termSelfTest ? 'eye' : 'eye-off', 'lm-ico lm-ico-sm')}
              <span>${ui.termSelfTest ? (lang === 'en' ? 'Show all rows' : 'Показать все') : (lang === 'en' ? 'Self-test (2–5)' : 'Самопроверка (2–5)')}</span>
            </button>
          </div>

          <div class="lm-course-word-pills" data-scroll-key="term-pills" role="group" aria-label="${lang === 'en' ? 'Select anatomical term' : 'Выберите анатомический термин'}">
            ${termPills}
          </div>

          <div class="lm-kr4-banner">
            <span class="lm-id-tag">${esc(L(term.badge))}</span>
            <h4 class="font-latin lm-kr4-latin">${esc(term.latin)}</h4>
            <p class="lm-kr4-trans">${esc(lang === 'en' ? `${term.en} · RU: ${term.ru}` : `${term.ru} · EN: ${term.en}`)}</p>
          </div>

          <!-- Column 6: Interactive S/A Dependency Diagram (scrollable on narrow phones to keep text legible!) -->
          <div class="lm-diag-wrap">
            <div class="lm-diag-title">${lang === 'en' ? 'Column 6 — S/A Dependency Diagram' : 'Колонка 6 — Схема зависимостей S/A'}</div>
            <div class="lm-diag-scroll">${renderDiagramSvg(term)}</div>
          </div>

          <!-- Columns 1–5 (Desktop/Tablet Table + Mobile Stacked Rows) -->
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

        <div class="lm-panel lm-course-card">
          <h3 class="lm-course-sec-title">${lang === 'en' ? 'Prepositions & Case Government' : 'Предлоги и падежное управление'}</h3>
          <div class="lm-prep-grid">${prepCards}</div>
        </div>
      `;
    }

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
            <p>${lang === 'en' ? 'No unresolved course errors! Try a Mock Control Work or another topic.' : 'Неисправленных ошибок по курсу нет! Попробуйте пробную КР или другой раздел.'}</p>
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
            <p>${lang === 'en' ? 'Mock Control Work complete. Missed items were added to your targeted error-repetition queue.' : 'Пробная контрольная завершена. Ошибочные задания автоматически добавлены в «Повторить ошибки».'}</p>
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
        const modLabel = q.module.toUpperCase();
        const ans = getActiveAnswer(q);
        const isDone = !!ans;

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
              <strong>${ans.ok ? (lang === 'en' ? 'Correct!' : 'Верно!') : (lang === 'en' ? 'Needs review' : 'Ошибка — добавлено в повтор')}</strong>
              ${q.displayAnswer ? `<span class="font-latin">${lang === 'en' ? 'Expected:' : 'Эталон:'} <strong>${esc(q.displayAnswer)}</strong></span>` : ''}
            </div>
            <p>${esc(L(q.explain))}</p>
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
              <h3 class="lm-course-sec-title">${lang === 'en' ? 'Practice, Mock KR & Error Drill' : 'Практика, пробная КР и повтор ошибок'}</h3>
              <p class="lm-course-sec-sub">${lang === 'en' ? `Mastered: ${masteredCount}/${DATA.EXERCISES.length} · Errors: ${errCount} · Keys 1–3, Enter` : `Освоено: ${masteredCount}/${DATA.EXERCISES.length} · Ошибки: ${errCount} · Клавиши 1–3, Enter`}</p>
            </div>
          </div>
          <div class="lm-course-word-pills" data-scroll-key="drill-pills">${modePills}</div>
          ${stageBody}
        </div>
      `;
    }

    function render(opts) {
      const root = document.getElementById('course-app-root');
      if (!root) return;
      const o = opts || {};

      // Snapshot scroll positions of horizontal pill/subtab strips before re-render!
      const savedScroll = {};
      root.querySelectorAll('[data-scroll-key]').forEach(el => {
        savedScroll[el.dataset.scrollKey] = el.scrollLeft;
      });

      const app = ctx.getApp();
      const lang = getLang();
      const sec = app.courseSection || 'phonetics';
      const errCount = Object.keys(app.courseErrors || {}).length;
      const masteredCount = Object.keys(app.courseMastered || {}).length;

      // Keep legacy reading reference visible ONLY inside Phonetics module
      const legacyRules = document.getElementById('phonetics-legacy-rules');
      if (legacyRules) legacyRules.classList.toggle('hidden', sec !== 'phonetics');

      const subtabs = [
        ['phonetics', T('courseSubPhonetics')],
        ['nouns', T('courseSubNouns')],
        ['adjectives', T('courseSubAdj')],
        ['terms', T('courseSubTerms')],
        ['practice', errCount > 0 ? `${T('courseSubPractice')} (${errCount})` : T('courseSubPractice')]
      ];

      const subtabsHtml = subtabs.map(([id, lbl]) => `
        <button type="button" data-course-sec="${id}" class="lm-subtab${sec === id ? ' is-active' : ''}" role="tab" aria-selected="${sec === id}" tabindex="${sec === id ? '0' : '-1'}">
          ${esc(lbl)}
        </button>
      `).join('');

      let bodyHtml = '';
      if (sec === 'phonetics') bodyHtml = renderPhoneticsSection();
      else if (sec === 'nouns') bodyHtml = renderNounsSection();
      else if (sec === 'adjectives') bodyHtml = renderAdjectivesSection();
      else if (sec === 'terms') bodyHtml = renderTermsSection();
      else bodyHtml = renderPracticeSection();

      const sem1Mastered = Object.keys(app.status || {}).filter(id => Number(id) <= 100 && app.status[id] === 'mastered').length;

      root.innerHTML = `
        <div class="lm-course-compact-head">
          <div class="lm-course-compact-top">
            <h2 class="lm-course-title">${esc(T('courseTitle'))}</h2>
            <div class="lm-course-head-badges">
              <span class="lm-course-progress-pill" aria-label="${lang === 'en' ? 'Course mastery' : 'Прогресс курса'}">
                <strong>${masteredCount}/${DATA.EXERCISES.length}</strong>
              </span>
              <button type="button" data-course-jump="sem1-learn" class="lm-course-aph-link" title="${lang === 'en' ? 'Jump to Semester 1 Aphorisms (1–100)' : 'Перейти к афоризмам I семестра (1–100)'}">
                <span>${esc(T('courseAphorismsShort'))} (${sem1Mastered}/100)</span>
                ${ICO.svg('arrow-right', 'lm-ico lm-ico-sm')}
              </button>
            </div>
          </div>

          <div class="lm-subtabs lm-course-subtabs" data-scroll-key="course-subtabs" role="tablist" aria-label="${esc(T('courseTitle'))}">
            ${subtabsHtml}
          </div>
        </div>

        <div class="lm-course-body">${bodyHtml}</div>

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

      // Restore horizontal strip scroll positions & gently reveal active pill!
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

      // Restore keyboard focus cleanly without jumping viewport
      if (o.focusSelector) {
        const target = root.querySelector(o.focusSelector);
        if (target) {
          try { target.focus({ preventScroll: true }); } catch (err) {}
        }
      }
    }

    function submitAnswer(val) {
      const q = ui.drillQueue[ui.drillIdx];
      if (!q || getActiveAnswer(q)) return;
      let ok = false;
      if (q.kind === 'mcq') {
        ok = val === q.answer;
      } else {
        const cleaned = normLatinInput(val);
        ok = (q.accepted || []).some(acc => normLatinInput(acc) === cleaned);
      }
      const record = { ok, chosen: val };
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
      render({ focusSelector: '[data-course-drill-nav="1"]' });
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
          if (ui.drillMode === 'mock') {
            ui.mockDone = true;
          } else if (ui.drillMode === 'errors') {
            // Re-evaluate remaining errors so resolved errors clear cleanly!
            resetDrill('errors');
          } else {
            resetDrill(ui.drillMode);
          }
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
        const secBtn = e.target.closest('[data-course-sec]');
        if (secBtn) {
          const app = ctx.getApp();
          app.courseSection = secBtn.dataset.courseSec;
          if (app.courseSection === 'practice' && !ui.drillQueue.length) resetDrill('all');
          ctx.saveState();
          render({ focusSelector: `[data-course-sec="${app.courseSection}"]`, centerKey: 'course-subtabs' });
          return;
        }
        const jumpBtn = e.target.closest('[data-course-jump]');
        if (jumpBtn) {
          ctx.jumpToAphorisms('sem1', 'learn');
          return;
        }
        const sylBtn = e.target.closest('[data-course-syl]');
        if (sylBtn) {
          ui.sylIdx = Number(sylBtn.dataset.courseSyl) || 0;
          ui.sylStep = 4;
          render({ focusSelector: `[data-course-syl="${ui.sylIdx}"]`, centerKey: 'syl-pills' });
          return;
        }
        const sylStepBtn = e.target.closest('[data-course-syl-step]');
        if (sylStepBtn) {
          ui.sylStep = Number(sylStepBtn.dataset.courseSylStep) || 4;
          render({ focusSelector: `[data-course-syl-step="${ui.sylStep}"]` });
          return;
        }
        const declBtn = e.target.closest('[data-course-decl-view]');
        if (declBtn) {
          ui.declView = declBtn.dataset.courseDeclView === 'third' ? 'third' : 'main';
          render({ focusSelector: `[data-course-decl-view="${ui.declView}"]` });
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

      // WAI-ARIA ArrowLeft/ArrowRight on Course tablist + Enter in drill input
      root.addEventListener('keydown', e => {
        if (e.target && e.target.id === 'course-drill-input' && e.key === 'Enter') {
          e.preventDefault();
          if (e.target.value.trim()) submitAnswer(e.target.value);
          return;
        }
        const secBtn = e.target && e.target.closest && e.target.closest('[data-course-sec]');
        if (secBtn && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          const order = ['phonetics', 'nouns', 'adjectives', 'terms', 'practice'];
          const cur = order.indexOf(secBtn.dataset.courseSec);
          const nextIdx = (cur + (e.key === 'ArrowRight' ? 1 : -1) + order.length) % order.length;
          const nextSec = order[nextIdx];
          const app = ctx.getApp();
          app.courseSection = nextSec;
          if (nextSec === 'practice' && !ui.drillQueue.length) resetDrill('all');
          ctx.saveState();
          render({ focusSelector: `[data-course-sec="${nextSec}"]`, centerKey: 'course-subtabs' });
        }
      });

      // Global keyboard hotkeys 1/2/3 (MCQ choice) & Enter (Next after answer) when Course Practice is active!
      document.addEventListener('keydown', e => {
        const app = ctx.getApp();
        if (app.tab !== 'phonetics' || app.courseSection !== 'practice') return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        // Do not intercept if a modal is open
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
    return { render, resetDrill, getDrillState: () => ({ mode: ui.drillMode, queue: ui.drillQueue, shuffledOptions: ui.shuffledOptions }) };
  }

  const api = { createCourseController, normLatinInput, shuffleArray };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.LatinCourse = api;
})(typeof window !== 'undefined' ? window : globalThis);
