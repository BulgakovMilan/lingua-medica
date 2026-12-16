import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const LatinSpeech = require(path.join(ROOT, 'js', 'speech.js'));
const LatinState = require(path.join(ROOT, 'js', 'state.js'));
const APHORISMS = require(path.join(ROOT, 'js', 'aphorisms-data.js'));
const GAUDEAMUS = require(path.join(ROOT, 'js', 'gaudeamus-data.js'));
const GAUD_GLOSSARY = require(path.join(ROOT, 'js', 'gaudeamus-glossary.js'));
const GAUD_AUDIO = require(path.join(ROOT, 'js', 'gaudeamus-audio.js'));

function hexToRgb(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(a, b) {
  const la = relLuminance(a);
  const lb = relLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

test('LatinSpeech enforces single-source audio exclusivity (zero overlap between MP3, vocal and TTS)', () => {
  const createdAudios = [];
  class FakeAudio {
    constructor(src) {
      this.src = src;
      this.paused = true;
      this.currentTime = 0;
      this.duration = 120;
      this.playbackRate = 1;
      createdAudios.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  let cancelled = 0;
  const spoken = [];
  const fakeSynth = {
    paused: false,
    getVoices() { return [{ name: 'Microsoft Irina', lang: 'ru-RU' }, { name: 'Zira', lang: 'en-US' }]; },
    cancel() { cancelled++; },
    speak(u) { spoken.push(u); },
    pause() { this.paused = true; },
    resume() { this.paused = false; }
  };
  class FakeUtt { constructor(t) { this.text = t; } }

  const ctrl = LatinSpeech.createController({
    AudioCtor: FakeAudio,
    synth: fakeSynth,
    UtteranceCtor: FakeUtt,
    getRate: () => 1.0
  });

  // 1. Play aphorism MP3
  const r1 = ctrl.playAphorism(APHORISMS[0], false);
  assert.equal(r1.ok, true);
  assert.equal(createdAudios[0].src, './audio/la/001.mp3?v4');
  assert.equal(createdAudios[0].paused, false);

  // 2. Starting vocal Gaudeamus MUST pause previous aphorism MP3 immediately
  const r2 = ctrl.playGaudeamusVocal({ id: 'loc1917', src: './audio/gaudeamus-1917.mp3', duration: 186.11 }, { start: 7.97, end: 11.78, loop: true });
  assert.equal(r2.ok, true);
  assert.equal(createdAudios[0].paused, true, 'Previous aphorism audio must be paused');
  assert.equal(createdAudios[1].paused, false);

  // 3. Looping line wraps time back to start when reaching end
  createdAudios[1].currentTime = 11.9;
  createdAudios[1].ontimeupdate();
  assert.equal(createdAudios[1].currentTime, 7.97);
  assert.equal(createdAudios[1].paused, false);

  // 4. Speaking RU translation pauses vocal track and uses ru-RU voice (never en-US)
  const r3 = ctrl.speakRu('С начала', '#1');
  assert.equal(r3.ok, true);
  assert.equal(createdAudios[1].paused, true, 'Vocal track must pause when RU TTS starts');
  assert.equal(spoken[0].voice.lang, 'ru-RU');

  // 5. Never falls back to English when only en-US exists
  const enOnlyCtrl = LatinSpeech.createController({
    AudioCtor: FakeAudio,
    synth: { getVoices: () => [{ name: 'Zira', lang: 'en-US' }], cancel() {}, speak() { throw new Error('Should not speak en-US'); } },
    UtteranceCtor: FakeUtt
  });
  assert.equal(enOnlyCtrl.speakRu('Тест').ok, false);
  assert.ok(cancelled >= 3);

  // 6. Simultaneous onerror + play().catch() triggers fallback speech ONLY ONCE
  const dblSpoken = [];
  let shownLabel = '';
  class FailingAudio {
    constructor(src) { this.src = src; this.paused = true; }
    pause() { this.paused = true; }
    play() {
      if (this.onerror) this.onerror();
      return Promise.reject(new Error('404'));
    }
  }
  const failCtrl = LatinSpeech.createController({
    AudioCtor: FailingAudio,
    synth: { getVoices: () => [{ name: 'Irina', lang: 'ru-RU' }], cancel() {}, speak(u) { dblSpoken.push(u); } },
    UtteranceCtor: FakeUtt,
    onShowBar: (lbl) => { shownLabel = lbl; }
  });
  failCtrl.playAphorism(APHORISMS[0], false, { maskLabel: true });
  assert.equal(dblSpoken.length, 1, 'Fallback must trigger exactly once even on double error+reject');
  assert.ok(!shownLabel.includes('Ab initio'), 'Masked label must not leak hidden Latin');

  // 7. MediaSession metadata (playAphorism & playGaudeamusVocal), cached vocal restart at start=0, pauseForBackground & seekVocal
  const prevNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const prevMM = globalThis.MediaMetadata;
  const msHandlers = {};
  const fakeMediaSession = {
    metadata: null,
    setActionHandler(name, fn) { msHandlers[name] = fn; }
  };
  Object.defineProperty(globalThis, 'navigator', {
    value: { mediaSession: fakeMediaSession },
    configurable: true
  });
  globalThis.MediaMetadata = class { constructor(init) { Object.assign(this, init); } };
  try {
    const audioPool = [];
    class TrackableAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 0;
        this.duration = 186;
        this.readyState = 4;
        this.paused = true;
        audioPool.push(this);
      }
      play() { this.paused = false; return Promise.resolve(); }
      pause() { this.paused = true; }
      load() {}
    }
    const msCtrl = LatinSpeech.createController({
      AudioCtor: TrackableAudio,
      synth: { getVoices: () => [], cancel() {}, speak() {} },
      UtteranceCtor: FakeUtt
    });
    // playAphorism sets MediaMetadata without ReferenceError
    msCtrl.playAphorism(APHORISMS[0], false);
    assert.ok(fakeMediaSession.metadata, 'MediaSession metadata must be populated for aphorisms');
    assert.equal(fakeMediaSession.metadata.album, 'Медицинская латынь');
    assert.equal(msHandlers.seekto, null);

    // Cached vocal restart at start=0 resets currentTime from 50.08 back to 0
    msCtrl.playGaudeamusVocal(GAUD_AUDIO.TRACKS.loc1917, { start: 50.08, end: 88.92, stanza: 2, suppressGlobalBar: true });
    const vocalAudio = audioPool[audioPool.length - 1];
    assert.equal(vocalAudio.currentTime, 50.08);
    assert.equal(fakeMediaSession.metadata.album, 'Gaudeamus igitur');

    // pauseForBackground pauses vocal preserving timestamp
    assert.equal(msCtrl.pauseForBackground(), 'paused_vocal');
    assert.equal(vocalAudio.paused, true);
    assert.equal(vocalAudio.currentTime, 50.08);

    // stop() then restart at start=0 must reset currentTime back to 0!
    msCtrl.stop();
    msCtrl.playGaudeamusVocal(GAUD_AUDIO.TRACKS.loc1917, { start: 0, end: null, suppressGlobalBar: true });
    assert.equal(vocalAudio.currentTime, 0, 'Restarting cached vocal at start=0 must reset currentTime to 0');

    // seekVocal works both while playing and from idle with fallbackTrackMeta
    assert.equal(msCtrl.seekVocal(42), true);
    assert.equal(vocalAudio.currentTime, 42);
    msCtrl.stop();
    const idleSeek = msCtrl.seekVocal(25, GAUD_AUDIO.TRACKS.loc1917, { suppressGlobalBar: true });
    assert.equal(idleSeek.ok, true);
    assert.equal(vocalAudio.currentTime, 25);
  } finally {
    if (prevNav) Object.defineProperty(globalThis, 'navigator', prevNav);
    else delete globalThis.navigator;
    if (prevMM === undefined) delete globalThis.MediaMetadata;
    else globalThis.MediaMetadata = prevMM;
  }
});

test('Lingua Medica brand, navigation order, SVG-only UI (zero emoji), typography and WCAG AA contrast', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css', 'design-system.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');

  // Brand & metadata
  assert.match(html, /Lingua Medica/);
  assert.match(html, /og:image/);
  assert.match(html, /manifest\.webmanifest/);
  assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'favicon.svg')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets', 'og-card.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'manifest.webmanifest')));
  assert.ok(fs.existsSync(path.join(ROOT, 'sw.js')));

  // Zero Tailwind CDN dependency
  assert.ok(!/cdn\.tailwindcss\.com/.test(html), 'Must not depend on runtime Tailwind CDN');

  // Exact nav tab order: Учить → Тренажёр → Зачёт → Gaudeamus → Чтение
  const navTabs = [...html.matchAll(/data-tab="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(navTabs, ['learn', 'practice', 'exam', 'gaudeamus', 'phonetics']);

  // Zero emoji in functional UI (index.html and js/app.js)
  const emojiRx = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  assert.ok(!emojiRx.test(html), 'index.html must contain zero UI emoji');
  assert.ok(!emojiRx.test(appJs), 'js/app.js must contain zero UI emoji');

  // Clean diacritic typography (Noto Sans + Noto Serif + CSS-anchored Cyrillic stress)
  assert.match(html, /family=Noto\+Sans/);
  assert.match(html, /family=Noto\+Serif/);
  assert.ok(!/family=Inter\b|family=Newsreader\b/.test(html));
  assert.match(css, /\.stressed-vowel::before/);
  assert.match(appJs, /replace\(\/\(\[АЕЁИОУЫЭЮЯ\]\)\\u0301\/g,\s*'<span class="stressed-vowel">\$1<\/span>'\)/);

  // Explicit order controls in Learn/Practice/Exam & zero separate #216 extra UI
  assert.match(html, /id="btn-order-ordered"/);
  assert.match(html, /id="btn-order-shuffled"/);
  assert.match(html, /id="btn-order-reshuffle"/);
  assert.ok(!/extra-216|#216 Доп\./.test(html));

  // WCAG 2.2 AA contrast ratios (>= 4.5:1 text, >= 3:1 non-text input border)
  assert.ok(contrastRatio('#1B1917', '#F6F3EC') >= 4.5, 'Light ink on bg');
  assert.ok(contrastRatio('#1B1917', '#FFFFFF') >= 4.5, 'Light ink on surface');
  assert.ok(contrastRatio('#5C554D', '#F6F3EC') >= 4.5, 'Light muted on bg');
  assert.ok(contrastRatio('#7F1D2C', '#FFFFFF') >= 4.5, 'Light accent on surface');
  assert.ok(contrastRatio('#FFFFFF', '#7F1D2C') >= 4.5, 'White on light accent');
  assert.ok(contrastRatio('#6E511E', '#FAF3E6') >= 4.5, 'Gold rating text on gold-soft');
  assert.ok(contrastRatio('#7A4408', '#FDF5E8') >= 4.5, 'Warn rating text on warn-soft');
  assert.ok(contrastRatio('#7A7367', '#FFFFFF') >= 3.0, 'Light input border >= 3:1');
  assert.ok(contrastRatio('#F3F0E9', '#111318') >= 4.5, 'Dark ink on bg');
  assert.ok(contrastRatio('#F3F0E9', '#1A1D24') >= 4.5, 'Dark ink on surface');
  assert.ok(contrastRatio('#A39D93', '#1A1D24') >= 4.5, 'Dark muted on surface');
  assert.ok(contrastRatio('#F28B9B', '#1A1D24') >= 4.5, 'Dark accent text on surface');
  assert.ok(contrastRatio('#FFFFFF', '#A92D41') >= 4.5, 'White on dark accent');
  assert.ok(contrastRatio('#FFFFFF', '#922436') >= 4.5, 'White on dark accent hover');
  assert.ok(contrastRatio('#6D7584', '#1A1D24') >= 3.0, 'Dark input border >= 3:1');

  // Regression guards from Round 1 UX/A11y/Engineering audit
  assert.ok(!/app\.cardDirection/.test(appJs), 'Must use app.cardDir, not typo app.cardDirection');
  assert.ok(!/<summary>(?:(?!<\/summary>)[\s\S])*<button/i.test(appJs), 'Must not nest <button> inside <summary>');
  assert.ok(!/DOCX/.test(html), 'Must not expose internal DOCX jargon in HTML UI');
  assert.ok(!/\(DOCX\)/.test(appJs), 'Must not expose internal DOCX jargon in JS UI');

  // Privacy, relative paths & Service Worker CORE_ASSETS completeness
  const swText = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.match(swText, /req\.mode === 'navigate'/, 'sw.js must restrict index.html fallback to navigation requests');
  for (const m of html.matchAll(/(?:src|href)="(\.\/(?:css|js)\/[^"]+)"/g)) {
    assert.ok(swText.includes(`'${m[1]}'`), `sw.js CORE_ASSETS is missing ${m[1]}`);
  }

  const filesToScan = [
    'index.html', 'css/design-system.css', 'js/app.js', 'js/icons.js',
    'js/state.js', 'js/speech.js', 'js/aphorisms-data.js',
    'js/gaudeamus-data.js', 'js/gaudeamus-glossary.js', 'js/gaudeamus-audio.js', 'docs/CORRECTIONS_LEDGER.md'
  ];
  for (const rel of filesToScan) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/docs\.google\.com|drive\.google\.com/i.test(content), `Private Drive URL leaked in ${rel}`);
    assert.ok(!/C:\\Users\\[^\\]+|C:\/Users\/[^/]+/i.test(content), `Local path leaked in ${rel}`);
    assert.ok(!/[a-z0-9._%+-]+@gmail\.com/i.test(content), `Personal Gmail address leaked in ${rel}`);
  }
  for (const m of html.matchAll(/<script\s+src="(\.\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(ROOT, m[1])), `Broken script path: ${m[1]}`);
  }
});

test('Zero mixed Cyrillic+Latin homoglyphs across all aphorisms and Gaudeamus', () => {
  const checkNoMixed = (str, ctx) => {
    for (const tok of String(str || '').match(/[A-Za-zÀ-ÿĀ-žḀ-ỿА-Яа-яЁё]+/g) || []) {
      assert.ok(!(/[А-Яа-яЁё]/.test(tok) && /[A-Za-zÀ-ÿĀ-žḀ-ỿ]/.test(tok)), `Mixed homoglyph "${tok}" in ${ctx}`);
    }
  };
  for (const it of APHORISMS) {
    checkNoMixed(it.latin, `#${it.id}.latin`);
    checkNoMixed(it.ru, `#${it.id}.ru`);
    for (const d of it.dict) checkNoMixed(d, `#${it.id}.dict`);
  }
  for (const st of GAUDEAMUS) {
    for (const ln of st.lines) {
      checkNoMixed(ln.latin, `G${st.stanza}.${ln.lineNo}.latin`);
      checkNoMixed(ln.normativeLatin, `G${st.stanza}.${ln.lineNo}.normativeLatin`);
      checkNoMixed(ln.ru, `G${st.stanza}.${ln.lineNo}.ru`);
    }
  }
  assert.equal(LatinState.sanitizeState({ semester: 'sem2', range: '201-215' }).range, '201-216');
  assert.equal(LatinState.sanitizeState({ semester: 'all', range: 'extra-216' }).range, 'all');
});

test('Gaudeamus word-by-word glossary covers 100% of words across all 7 stanzas with accurate homonyms', () => {
  const gaudDataText = fs.readFileSync(path.join(ROOT, 'js', 'gaudeamus-data.js'), 'utf8');
  const appJsText = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
  assert.ok(!/в разборе|файле разбора|в пении и разборе|акцент разбора/i.test(gaudDataText), 'gaudeamus-data.js must not contain stale "разбор" wording');
  assert.ok(appJsText.includes('/\\p{L}[\\p{L}\\p{M}]*/gu'), 'buildInteractiveLatinHtml must use Unicode \\p{L}[\\p{L}\\p{M}]* so NFC ḗ/ṓ never split words');
  assert.ok(appJsText.includes('\\u1E17') && appJsText.includes('\\u1E53'), 'formatLatinText must normalize precomposed ḗ/ṓ consistently');

  const wordRx = /\p{L}[\p{L}\p{M}]*/gu;
  let totalWords = 0;
  for (const st of GAUDEAMUS) {
    for (const ln of st.lines) {
      const key = `${st.stanza}-${ln.lineNo}`;
      const entries = GAUD_GLOSSARY[key];
      assert.ok(Array.isArray(entries), `Missing glossary array for ${key}`);
      for (const field of ['plain', 'normativeLatin', 'stressedSlide', 'docxStressed']) {
        if (!ln[field]) continue;
        const toks = String(ln[field]).normalize('NFC').match(wordRx) || [];
        assert.equal(toks.length, entries.length, `Token count mismatch for ${key}.${field}: ${JSON.stringify(toks)}`);
        for (const t of toks) {
          assert.ok(!/^[\u1E17\u1E53\u1E16\u1E52]$/.test(t), `Isolated macron+acute char in ${key}.${field}`);
        }
      }
      for (const e of entries) {
        assert.ok(e.w && e.ctx && e.dict && e.pos && e.form && e.tr, `Incomplete glossary entry in ${key}: ${JSON.stringify(e)}`);
        totalWords++;
      }
    }
  }
  assert.equal(totalWords, 99);
  // Homonyms & key academic checks
  assert.match(GAUD_GLOSSARY['2-5'][0].dict, /hic, haec, hoc/); // Hos (demonstrative pronoun)
  assert.match(GAUD_GLOSSARY['6-5'][2].pos, /наречие/); // hic (adverb "here")
  assert.match(GAUD_GLOSSARY['3-2'][0].usage, /brévi/i); // Breve / Brevi note
  assert.match(GAUD_GLOSSARY['7-4'][1].w, /antibúrschĭus/i);

  // Per-line glossary (no stanza-bottom table) + equal-width Phonetics grid (minmax(0, 1fr))
  const cssText = fs.readFileSync(path.join(ROOT, 'css', 'design-system.css'), 'utf8');
  assert.ok(appJsText.includes('data-gaud-gloss-toggle'), 'Each Gaudeamus line must expose per-line word-by-word toggle');
  assert.ok(!appJsText.includes('Словарь и грамматический разбор куплета'), 'Stanza-bottom dictionary table must be replaced by per-line translation');
  assert.ok(cssText.includes('repeat(2, minmax(0, 1fr))'), 'Phonetics grid must use minmax(0, 1fr) for identical card widths');
});

test('Gaudeamus multi-track architecture enforces explicit track choice without silent substitution, and SVG brand mark uses 100% paths', () => {
  assert.equal(GAUD_AUDIO.DEFAULT_TRACK_ID, 'loc1917');
  assert.deepEqual(GAUD_AUDIO.TRACK_ORDER, ['loc1917', 'caltech2024', 'leonhardt1902']);
  assert.deepEqual(GAUD_AUDIO.TRACKS.loc1917.stanzas, [1, 2, 3, 7]);
  assert.deepEqual(GAUD_AUDIO.TRACKS.caltech2024.stanzas, [1, 2, 4]);
  assert.deepEqual(GAUD_AUDIO.TRACKS.leonhardt1902.stanzas, [1, 4, 5]);
  assert.ok(fs.existsSync(path.join(ROOT, 'audio', 'gaudeamus-caltech-2024.mp3')), 'CC0 Caltech 2024 MP3 must exist on disk');

  // Legacy 'auto' migrates cleanly to default 'loc1917'
  assert.equal(LatinState.sanitizeState({ gaudTrackMode: 'auto' }).gaudTrackMode, 'loc1917');
  assert.equal(LatinState.sanitizeState({ gaudTrackMode: 'caltech2024' }).gaudTrackMode, 'caltech2024');
  assert.equal(LatinState.sanitizeState({ gaudTrackMode: 'leonhardt1902' }).gaudTrackMode, 'leonhardt1902');

  // Stanza 1 is available in ALL 3 verified open-licensed tracks with distinct timelines!
  const s1_1917 = GAUD_AUDIO.getStanzaInfo(1, 'loc1917');
  const s1_2024 = GAUD_AUDIO.getStanzaInfo(1, 'caltech2024');
  const s1_1902 = GAUD_AUDIO.getStanzaInfo(1, 'leonhardt1902');
  assert.equal(s1_1917.vocalAvailable, true);
  assert.equal(s1_2024.vocalAvailable, true);
  assert.equal(s1_1902.vocalAvailable, true);
  assert.equal(s1_1917.trackId, 'loc1917');
  assert.equal(s1_2024.trackId, 'caltech2024');
  assert.equal(s1_1902.trackId, 'leonhardt1902');
  assert.equal(s1_2024.segments.length, 8);
  assert.equal(s1_1902.segments.length, 8);
  assert.equal(GAUD_AUDIO.findActiveSegment('caltech2024', 25.0)?.stanza, 1);
  assert.equal(GAUD_AUDIO.findActiveSegment('caltech2024', 82.0)?.stanza, 2);
  assert.equal(GAUD_AUDIO.findActiveSegment('caltech2024', 165.0)?.stanza, 4);
  assert.equal(GAUD_AUDIO.findActiveSegment('caltech2024', 265.0), null, 'Bonus Alma Mater stanza must not falsely highlight curriculum stanzas');
  assert.equal(GAUD_AUDIO.findActiveSegment('leonhardt1902', 2.0)?.stanza, 1);
  assert.equal(GAUD_AUDIO.findActiveSegment('leonhardt1902', 39.0)?.stanza, 4);
  assert.equal(GAUD_AUDIO.findActiveSegment('leonhardt1902', 75.0)?.stanza, 5);

  // Stanza 4 on loc1917 MUST NOT silently substitute; exposes both 2024 & 1902 explicit alternatives
  const s4_on_1917 = GAUD_AUDIO.getStanzaInfo(4, 'loc1917');
  assert.equal(s4_on_1917.vocalAvailable, false);
  assert.deepEqual(s4_on_1917.alternatives, ['caltech2024', 'leonhardt1902']);
  assert.equal(GAUD_AUDIO.getLineVocalRange(4, 1, false, 'loc1917'), null);
  assert.ok(GAUD_AUDIO.getLineVocalRange(4, 1, false, 'caltech2024'));
  assert.ok(GAUD_AUDIO.getLineVocalRange(4, 1, false, 'leonhardt1902'));

  // Stanza 2 on leonhardt1902 exposes explicit alternatives loc1917 & caltech2024
  const s2_on_1902 = GAUD_AUDIO.getStanzaInfo(2, 'leonhardt1902');
  assert.equal(s2_on_1902.vocalAvailable, false);
  assert.deepEqual(s2_on_1902.alternatives, ['loc1917', 'caltech2024']);

  // Stanza 3 & 7 on caltech2024 expose explicit alternative loc1917; Stanza 5 exposes leonhardt1902
  assert.deepEqual(GAUD_AUDIO.getStanzaInfo(3, 'caltech2024').alternatives, ['loc1917']);
  assert.deepEqual(GAUD_AUDIO.getStanzaInfo(5, 'caltech2024').alternatives, ['leonhardt1902']);
  assert.deepEqual(GAUD_AUDIO.getStanzaInfo(7, 'caltech2024').alternatives, ['loc1917']);

  // Stanza 6 honestly has zero vocal recordings and zero fabricated timestamps
  const s6 = GAUD_AUDIO.getStanzaInfo(6, 'loc1917');
  assert.equal(s6.vocalAvailable, false);
  assert.deepEqual(s6.alternatives, []);

  // Vector medallion & favicon must contain 0 <text> nodes (100% font-independent vector paths)
  const favicon = fs.readFileSync(path.join(ROOT, 'assets', 'favicon.svg'), 'utf8');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(!/<text\b/i.test(favicon), 'favicon.svg must not use font-dependent <text>');
  assert.match(favicon, /<circle\b/);
  assert.match(favicon, /<path\b/);
  assert.match(html, /class="lm-medallion"/);
  assert.ok(!/class="lm-crest"/.test(html), 'Old placeholder div.lm-crest must be replaced by vector medallion');
});
