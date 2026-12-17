import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const LatinState = require(path.join(ROOT, 'js', 'state.js'));
const APHORISMS = require(path.join(ROOT, 'js', 'aphorisms-data.js'));
const GAUDEAMUS = require(path.join(ROOT, 'js', 'gaudeamus-data.js'));
const GAUD_AUDIO = require(path.join(ROOT, 'js', 'gaudeamus-audio.js'));

test('migrates v1 progress to v3 without losing status or starred items and preserves v1 key', () => {
  const mem = LatinState.createMemoryStorage();
  mem.setItem(LatinState.LEGACY_STORAGE_KEY, JSON.stringify({
    status: { '1': 'mastered', '15': 'review', '100': 'mastered', bad: 'hacked' },
    starred: { '15': true, '99': true },
    streak: 7,
    showStress: false
  }));

  const loaded = LatinState.loadState(mem);
  assert.equal(loaded.migratedFrom, LatinState.LEGACY_STORAGE_KEY);
  assert.equal(loaded.state.version, 3);
  assert.equal(loaded.state.semester, 'sem1');
  assert.deepEqual(loaded.state.status, { '1': 'mastered', '15': 'review', '100': 'mastered' });
  assert.deepEqual(loaded.state.starred, { '15': true, '99': true });
  assert.equal(loaded.state.streak, 7);
  assert.equal(loaded.state.showStress, false);
  assert.ok(mem.getItem(LatinState.LEGACY_STORAGE_KEY), 'v1 key must stay intact for rollback');
  assert.ok(mem.getItem(LatinState.STORAGE_KEY), 'v2/v3 key must be written');
});

test('persists hide modes, shuffle order, disclosure settings, spaced repetition and backup round-trip', () => {
  const mem = LatinState.createMemoryStorage();
  const base = LatinState.createDefaultState();
  const shuffled = LatinState.createShuffledOrder(APHORISMS.map(x => x.id), () => 0.42);

  base.tab = 'learn';
  base.semester = 'sem2';
  base.range = '101-120';
  base.orderMode = 'shuffled';
  base.shuffledOrder = shuffled;
  base.learnHideLatin = true;
  base.learnHideRu = true;
  base.showAllDicts = true;
  base.showAllRules = true;
  base.showCardActions = false;
  base.scrollY = 1280;
  base.lastLearnId = 114;
  base.theme = 'dark';
  base.gaudLoopLine = true;
  base.gaudAutoScroll = false;
  base.gaudTrackMode = 'caltech2024';
  base.gaudWordTipSeen = true;
  base.hideBarTipDismissed = true;
  base.sidebarCollapsed = true;
  base.lang = 'en';
  base.showRuTranscription = false;
  base.courseSection = 'terms';
  base.courseMastered = { 'kr1-01': true, 'kr4-02': true, 'bad-key': true };
  base.courseErrors = { 'kr3-02': true };
  base.enBannerDismissed = true;
  base.gaudStanzaStatus = { '1': 'mastered', '4': 'mastered' };
  base.reviewLog = LatinState.recordStudyReview({}, 15, 'review', 1000);
  base.reviewLog = LatinState.recordStudyReview(base.reviewLog, 1, 'mastered', 1000);

  const saved = LatinState.saveState(base, mem);
  assert.equal(saved.ok, true);

  const reloaded = LatinState.loadState(mem).state;
  assert.equal(reloaded.orderMode, 'shuffled');
  assert.deepEqual(reloaded.shuffledOrder, shuffled);
  assert.equal(reloaded.learnHideLatin, true);
  assert.equal(reloaded.learnHideRu, true);
  assert.equal(reloaded.showAllDicts, true);
  assert.equal(reloaded.showAllRules, true);
  assert.equal(reloaded.showCardActions, false);
  assert.equal(reloaded.scrollY, 1280);
  assert.equal(reloaded.lastLearnId, 114);
  assert.equal(reloaded.theme, 'dark');
  assert.equal(reloaded.gaudLoopLine, true);
  assert.equal(reloaded.gaudAutoScroll, false);
  assert.equal(reloaded.gaudTrackMode, 'caltech2024');
  assert.equal(reloaded.gaudWordTipSeen, true);
  assert.equal(reloaded.hideBarTipDismissed, true);
  assert.equal(reloaded.sidebarCollapsed, true);
  assert.equal(reloaded.lang, 'en');
  assert.equal(reloaded.showRuTranscription, false);
  assert.equal(reloaded.courseSection, 'terms');
  assert.deepEqual(reloaded.courseMastered, { 'kr1-01': true, 'kr4-02': true });
  assert.deepEqual(reloaded.courseErrors, { 'kr3-02': true });
  assert.equal(reloaded.enBannerDismissed, true);

  // Deterministic ordering across filters without duplicates
  const sem2 = LatinState.filterAphorisms(APHORISMS, { semester: 'sem2', range: 'all' });
  const ordA = LatinState.applyOrderToItems(sem2, 'shuffled', reloaded.shuffledOrder);
  const ordB = LatinState.applyOrderToItems(sem2, 'shuffled', reloaded.shuffledOrder);
  assert.equal(ordA.length, 116);
  assert.equal(new Set(ordA.map(x => x.id)).size, 116);
  assert.deepEqual(ordA.map(x => x.id), ordB.map(x => x.id));

  // Spaced repetition due checks
  assert.equal(LatinState.isDueForReview(15, { '15': 'review' }, reloaded.reviewLog, 2000), true);
  assert.equal(LatinState.isDueForReview(1, { '1': 'mastered' }, reloaded.reviewLog, 2000), false);
  assert.equal(LatinState.isDueForReview(1, { '1': 'mastered' }, reloaded.reviewLog, 1000 + 5 * 86400000), true);

  // Export & Import JSON backup
  const backupStr = LatinState.exportBackup(reloaded);
  const mem2 = LatinState.createMemoryStorage();
  const imp = LatinState.importBackup(backupStr, mem2);
  assert.equal(imp.ok, true);
  assert.equal(imp.state.lastLearnId, 114);
  assert.equal(imp.state.orderMode, 'shuffled');
  assert.equal(imp.state.showCardActions, false);
  assert.equal(imp.state.hideBarTipDismissed, true);
  assert.equal(imp.state.sidebarCollapsed, true);
  assert.equal(imp.state.lang, 'en');
  assert.equal(imp.state.showRuTranscription, false);
  assert.equal(imp.state.courseSection, 'terms');
  assert.deepEqual(imp.state.courseMastered, { 'kr1-01': true, 'kr4-02': true });
  assert.deepEqual(imp.state.courseErrors, { 'kr3-02': true });
  assert.equal(imp.state.enBannerDismissed, true);
  assert.equal(LatinState.importBackup('{bad json', mem2).ok, false);
  assert.equal(LatinState.importBackup('{"hello":"world"}', mem2).ok, false);
});

test('handles corrupted JSON, invalid values, and throwing storage gracefully', () => {
  const mem = LatinState.createMemoryStorage();
  mem.setItem(LatinState.STORAGE_KEY, '{broken');
  const res = LatinState.loadState(mem);
  assert.equal(res.recoveredFromCorruption, true);
  assert.equal(res.state.tab, 'learn');

  const throwing = {
    getItem() { const e = new Error('Denied'); e.name = 'SecurityError'; throw e; },
    setItem() { const e = new Error('Full'); e.name = 'QuotaExceededError'; throw e; }
  };
  assert.equal(LatinState.loadState(throwing).recoveredFromCorruption, true);
  assert.equal(LatinState.saveState(LatinState.createDefaultState(), throwing).error, 'QuotaExceededError');
});

test('migrates v2 state to v3, masks Cyrillic in firstLettersHint, and persists revealed RU/Dict IDs', () => {
  const mem = LatinState.createMemoryStorage();
  mem.setItem(LatinState.STORAGE_KEY, JSON.stringify({
    version: 2,
    tab: 'exam',
    semester: 'sem2',
    range: '201-215',
    shuffle: true,
    ttsRate: 0.65,
    status: { '101': 'mastered' },
    learnRevealedRuIds: { '12': true },
    learnRevealedDictIds: { '14': true }
  }));
  const loaded = LatinState.loadState(mem).state;
  assert.equal(loaded.version, 3);
  assert.equal(loaded.range, '201-216');
  assert.equal(loaded.orderMode, 'shuffled');
  assert.equal(loaded.audioRate, 0.72);
  assert.equal(loaded.showCardActions, true);
  assert.equal(loaded.hideBarTipDismissed, false);
  assert.equal(loaded.sidebarCollapsed, false);
  assert.equal(LatinState.sanitizeState({ learnHideDict: true }).learnHideDict, false, 'Removed global Hide Analysis toggle must always sanitize to false');
  assert.deepEqual(loaded.learnRevealedRuIds, { '12': true });
  assert.deepEqual(loaded.learnRevealedDictIds, { '14': true });

  // Cyrillic & Latin masking in firstLettersHint (LA -> RU exam leak guard, incl. hyphenated/slashed words)
  assert.equal(LatinState.firstLettersHint('Ab initio'), 'A• i••••');
  assert.equal(LatinState.firstLettersHint('Врач лечит болезни'), 'В••• л•••• б••••');
  assert.equal(LatinState.firstLettersHint('С начала'), 'С н••••');
  assert.equal(LatinState.firstLettersHint('Из-за жемчуга/бисера'), 'И•-з• ж••••/б••••');

  // Reject minimal non-progress objects in importBackup
  assert.equal(LatinState.importBackup('{"tab":"learn"}', mem).ok, false);
});

test('runtime QuotaExceededError on global localStorage invalidates probe cache and falls back to memory storage', () => {
  const prevLS = globalThis.localStorage;
  let shouldThrow = false;
  const backing = new Map();
  globalThis.localStorage = {
    getItem(k) { return backing.has(k) ? backing.get(k) : null; },
    setItem(k, v) {
      if (shouldThrow) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      backing.set(k, String(v));
    },
    removeItem(k) { backing.delete(k); }
  };
  try {
    const initial = LatinState.createDefaultState();
    initial.status = { '1': 'mastered' };
    assert.equal(LatinState.saveState(initial).ok, true);

    shouldThrow = true;
    const updated = LatinState.createDefaultState();
    updated.status = { '1': 'mastered', '2': 'review' };
    const failed = LatinState.saveState(updated);
    assert.equal(failed.ok, false);
    assert.equal(failed.persistent, false);

    // Subsequent loadState() should read updated fallback instead of stale localStorage
    const reloaded = LatinState.loadState();
    assert.equal(reloaded.persistent, false);
    assert.deepEqual(reloaded.state.status, { '1': 'mastered', '2': 'review' });
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
  }
});

test('dataset has unique IDs 1-216 (100 Sem1 + 116 Sem2), clean NFC and valid dict lines', () => {
  assert.equal(APHORISMS.length, 216);
  const ids = APHORISMS.map(x => x.id);
  assert.deepEqual(ids, Array.from({ length: 216 }, (_, i) => i + 1));
  assert.equal(APHORISMS.filter(x => x.semester === 1).length, 100);
  assert.equal(APHORISMS.filter(x => x.semester === 2).length, 116);
  assert.equal(APHORISMS[99].plain, 'Lapsus memoriae');
  assert.equal(APHORISMS[100].plain, 'Lapsus naturae');
  assert.equal(APHORISMS[214].plain, 'Zona nivalis');
  assert.equal(APHORISMS[215].plain, 'Zona perusta');

  for (const it of APHORISMS) {
    assert.ok(it.latin && it.plain && it.ru && it.tr, `Missing required text on #${it.id}`);
    assert.equal(it.latin.normalize('NFC'), it.latin);
    assert.equal(it.plain.normalize('NFC'), it.plain);
    assert.ok(!/[\u0305\u0131\u03CC\u0430-\u044F\u0410-\u042F\u0451]/.test(it.latin));
    assert.ok(!/[\u{1D400}-\u{1D7FF}]/u.test(it.dict.join(' ')));
    for (const d of it.dict) {
      assert.ok(d.trim().length > 0 && d.normalize('NFC') === d);
    }
  }
});

test('Gaudeamus dataset has 7 stanzas, normative stresses, singing notes and verified vocal manifest', () => {
  assert.equal(GAUDEAMUS.length, 7);
  for (let i = 0; i < 7; i++) {
    const st = GAUDEAMUS[i];
    assert.equal(st.stanza, i + 1);
    assert.equal(st.lines.length, 5);
    for (const ln of st.lines) {
      assert.ok(ln.latin && ln.normativeLatin && ln.normativeTr && ln.ru && ln.tr);
      assert.equal(ln.normativeLatin.normalize('NFC'), ln.normativeLatin);
    }
    const ast = GAUD_AUDIO.STANZAS[st.stanza];
    assert.ok(ast, `Missing audio manifest for stanza ${st.stanza}`);
    if (st.stanza === 6) {
      assert.equal(ast.vocalAvailable, false);
      assert.equal(ast.segments.length, 0, 'Stanza 6 must never have fabricated timestamps');
    } else {
      assert.equal(ast.vocalAvailable, true);
      assert.ok(ast.end > ast.start);
      assert.equal(ast.segments.length, 8);
      for (const seg of ast.segments) {
        assert.ok(seg.end > seg.start, `Invalid segment in stanza ${st.stanza}`);
      }
      for (let lno = 1; lno <= 5; lno++) {
        const rng = GAUD_AUDIO.getLineVocalRange(st.stanza, lno, false);
        assert.ok(rng && rng.end > rng.start, `Missing vocal range ${st.stanza}.${lno}`);
      }
    }
  }
});

test('all 216 aphorism LA MP3s, 216 RU translation MP3s, 35 Gaudeamus spoken MP3s and 3 open-licensed vocal MP3s exist on disk', () => {
  for (let id = 1; id <= 216; id++) {
    const fLa = path.join(ROOT, 'audio', 'la', `${String(id).padStart(3, '0')}.mp3`);
    assert.ok(fs.existsSync(fLa), `Missing LA audio file ${fLa}`);
    assert.ok(fs.statSync(fLa).size > 1500, `Suspiciously tiny LA MP3 ${fLa}`);
    const fRu = path.join(ROOT, 'audio', 'ru', `${String(id).padStart(3, '0')}.mp3`);
    assert.ok(fs.existsSync(fRu), `Missing RU audio file ${fRu}`);
    assert.ok(fs.statSync(fRu).size > 1500, `Suspiciously tiny RU MP3 ${fRu}`);
  }
  for (let s = 1; s <= 7; s++) {
    for (let l = 1; l <= 5; l++) {
      const f = path.join(ROOT, 'audio', 'gaud-read', `s${s}-l${l}.mp3`);
      assert.ok(fs.existsSync(f), `Missing Gaudeamus read MP3 ${f}`);
      assert.ok(fs.statSync(f).size > 1500, `Suspiciously tiny MP3 ${f}`);
    }
  }
  for (const tr of Object.values(GAUD_AUDIO.TRACKS)) {
    const f = path.join(ROOT, tr.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(f), `Missing vocal MP3 ${f}`);
    assert.ok(fs.statSync(f).size > 100000, `Vocal MP3 too small: ${f}`);
  }
});

test('persists Round 15/16 course micro-lessons, Sem 2 exercises, swipe tip & explicit onboarding replay with marks', () => {
  const mem = LatinState.createMemoryStorage();
  const base = LatinState.createDefaultState();
  base.status = { '1': 'mastered', '2': 'review' };
  base.onboardingDismissed = false; // explicit replay even though user has marks!
  base.swipeHintDismissed = true;
  base.courseSection = 'clinical';
  base.courseLessonId = '5.4';
  base.courseStepDone = { 'c-1.1-s1': true, 'c-5.4-s1': true, 'm-5.4': true };
  base.courseLessonMastered = { '1.1': true, '5.4': true, '6.3': true };
  base.courseMastered = { 'krc-01': true, 'prx-01': true };
  base.courseErrors = { 'krc-03': true, 'prx-08': true };

  assert.equal(LatinState.saveState(base, mem).ok, true);
  const reloaded = LatinState.loadState(mem).state;
  assert.equal(reloaded.onboardingDismissed, false, 'Explicit onboarding replay must persist even when status has marks');
  assert.equal(reloaded.swipeHintDismissed, true);
  assert.equal(reloaded.courseSection, 'clinical');
  assert.equal(reloaded.courseLessonId, '5.4');
  assert.deepEqual(reloaded.courseStepDone, { 'c-1.1-s1': true, 'c-5.4-s1': true, 'm-5.4': true });
  assert.deepEqual(reloaded.courseLessonMastered, { '1.1': true, '5.4': true, '6.3': true });
  assert.deepEqual(reloaded.courseMastered, { 'krc-01': true, 'prx-01': true });
  assert.deepEqual(reloaded.courseErrors, { 'krc-03': true, 'prx-08': true });

  // Export & import backup round-trip preserves all Round 15/16 fields AND accepts lesson-only backups
  const bkp = LatinState.exportBackup(reloaded);
  const mem2 = LatinState.createMemoryStorage();
  const imp = LatinState.importBackup(bkp, mem2);
  assert.equal(imp.ok, true);
  assert.equal(imp.state.onboardingDismissed, false);
  assert.equal(imp.state.courseLessonId, '5.4');
  assert.deepEqual(imp.state.courseLessonMastered, { '1.1': true, '5.4': true, '6.3': true });
  assert.deepEqual(imp.state.courseStepDone, { 'c-1.1-s1': true, 'c-5.4-s1': true, 'm-5.4': true });
  assert.equal(imp.state.swipeHintDismissed, true);

  // Course-lesson-only unwrapped backup must be accepted by importBackup
  const lessonOnly = JSON.stringify({ courseLessonMastered: { '1.1': true }, courseStepDone: { 'c-1.1-s1': true } });
  const impLessonOnly = LatinState.importBackup(lessonOnly, LatinState.createMemoryStorage());
  assert.equal(impLessonOnly.ok, true);
  assert.deepEqual(impLessonOnly.state.courseLessonMastered, { '1.1': true });
});

test('persists independent per-section tips and never couples onboardingDismissed with hideBarTipDismissed', () => {
  const mem = LatinState.createMemoryStorage();
  const st = LatinState.createDefaultState();
  st.onboardingDismissed = true;
  st.hideBarTipDismissed = false;
  st.sectionTipsDismissed = { practice: true, gaudeamus: true, unknownKey: true };

  assert.equal(LatinState.saveState(st, mem).ok, true);
  const loaded = LatinState.loadState(mem).state;
  assert.equal(loaded.onboardingDismissed, true);
  assert.equal(loaded.hideBarTipDismissed, false, 'Dismissing onboarding must NEVER set hideBarTipDismissed');
  assert.deepEqual(loaded.sectionTipsDismissed, { practice: true, gaudeamus: true });
  assert.equal(loaded.sectionTipsDismissed.exam, undefined, 'Dismissing practice tip must not suppress exam tip');
  assert.equal(loaded.sectionTipsDismissed.phonetics, undefined, 'Dismissing other tips must not suppress course tip');

  // Export & import preserves exact independent sectionTipsDismissed
  const bkp = LatinState.exportBackup(loaded);
  const imp = LatinState.importBackup(bkp, LatinState.createMemoryStorage());
  assert.equal(imp.ok, true);
  assert.equal(imp.state.hideBarTipDismissed, false);
  assert.deepEqual(imp.state.sectionTipsDismissed, { practice: true, gaudeamus: true });

  // Legacy state with swipeHintDismissed=true and no sectionTipsDismissed migrates practice+exam, keeping phonetics unseen
  const legacy = LatinState.sanitizeState({ swipeHintDismissed: true, gaudWordTipSeen: false });
  assert.deepEqual(legacy.sectionTipsDismissed, { practice: true, exam: true });
  // Explicit empty sectionTipsDismissed (e.g. Replay Tips) stays empty even if swipeHintDismissed is false
  const replayed = LatinState.sanitizeState({ onboardingDismissed: false, hideBarTipDismissed: false, swipeHintDismissed: false, sectionTipsDismissed: {} });
  assert.deepEqual(replayed.sectionTipsDismissed, {});
});

test('all JS scripts and inline boot script parse cleanly without syntax errors', () => {
  const jsFiles = [
    'js/icons.js', 'js/i18n.js', 'js/state.js', 'js/speech.js',
    'js/aphorisms-data.js', 'js/gaudeamus-data.js',
    'js/gaudeamus-glossary.js', 'js/gaudeamus-audio.js',
    'js/course-lessons.js', 'js/course-sem2.js',
    'js/course-data.js', 'js/course.js', 'js/app.js', 'sw.js'
  ];
  for (const rel of jsFiles) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    new vm.Script(code, { filename: rel });
  }
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(inlineScripts.length >= 1);
  inlineScripts.forEach((m, i) => new vm.Script(m[1], { filename: `inline-${i}.js` }));
});
