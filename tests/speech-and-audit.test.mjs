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

  // 1. Play aphorism MP3 (v7 male teacher voice) & optional slow mode (0.8× with preservesPitch)
  const r1 = ctrl.playAphorism(APHORISMS[0], false);
  assert.equal(r1.ok, true);
  assert.equal(createdAudios[0].src, './audio/la/001.mp3?v7');
  assert.equal(createdAudios[0].paused, false);
  assert.equal(createdAudios[0].playbackRate, 1);

  const r1Slow = ctrl.playAphorism(APHORISMS[0], true);
  assert.equal(r1Slow.ok, true);
  assert.equal(createdAudios[0].paused, true, 'Slow mode must stop normal playback');
  assert.equal(createdAudios[1].src, './audio/la/001.mp3?v7');
  assert.equal(createdAudios[1].playbackRate, 0.8);

  // 2. Starting vocal Gaudeamus MUST pause previous aphorism MP3 immediately
  const r2 = ctrl.playGaudeamusVocal({ id: 'loc1917', src: './audio/gaudeamus-1917.mp3', duration: 186.11 }, { start: 7.97, end: 11.78, loop: true });
  assert.equal(r2.ok, true);
  assert.equal(createdAudios[1].paused, true, 'Previous aphorism audio must be paused');
  assert.equal(createdAudios[2].paused, false);

  // 3. Looping line wraps time back to start when reaching end
  createdAudios[2].currentTime = 11.9;
  createdAudios[2].ontimeupdate();
  assert.equal(createdAudios[2].currentTime, 7.97);
  assert.equal(createdAudios[2].paused, false);

  // 3b. Studio Russian translation MP3 (v7 male teacher voice) pauses vocal track and respects slow mode
  const rRuMp3 = ctrl.playRuTranslation(APHORISMS[0], false);
  assert.equal(rRuMp3.ok, true);
  assert.equal(createdAudios[2].paused, true, 'Vocal track must pause when RU studio MP3 starts');
  assert.equal(createdAudios[3].src, './audio/ru/001.mp3?v7');
  assert.equal(createdAudios[3].paused, false);

  const rRuSlow = ctrl.playRuTranslation(APHORISMS[0], true);
  assert.equal(rRuSlow.ok, true);
  assert.equal(createdAudios[4].src, './audio/ru/001.mp3?v7');
  assert.equal(createdAudios[4].playbackRate, 0.8);

  const rRuViaOpt = ctrl.speakRu('С начала', '#1', { itemId: 1 });
  assert.equal(rRuViaOpt.ok, true);
  assert.equal(createdAudios[5].src, './audio/ru/001.mp3?v7');
  assert.equal(LatinSpeech.getGaudeamusReadPath(1, 1), './audio/gaud-read/s1-l1.mp3?v7');
  assert.equal(ctrl.playAphorism({}).ok, false);
  assert.equal(ctrl.playRuTranslation({}).ok, false);

  // 4. Direct speakRu without itemId falls back cleanly to system ru-RU voice (preferring male RU voices when available)
  const r3 = ctrl.speakRu('С начала', '#1');
  assert.equal(r3.ok, true);
  assert.equal(createdAudios[5].paused, true, 'RU MP3 must pause when system TTS starts');
  assert.equal(spoken[0].voice.lang, 'ru-RU');
  assert.equal(
    LatinSpeech.pickRuVoice([
      { name: 'Microsoft Irina', lang: 'ru-RU' },
      { name: 'Microsoft Dmitry Online', lang: 'ru-RU' },
      { name: 'Google русский', lang: 'ru-RU' }
    ]).name,
    'Microsoft Dmitry Online',
    'pickRuVoice must prioritize male Russian voices for offline fallback consistency'
  );
  assert.equal(
    LatinSpeech.pickRuVoice([
      { name: 'Милена', lang: 'ru-RU' },
      { name: 'Дмитрий (Россия)', lang: 'ru-RU' }
    ]).name,
    'Дмитрий (Россия)',
    'pickRuVoice must recognize Cyrillic male voice names'
  );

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
  failCtrl.playRuTranslation(APHORISMS[0], false);
  assert.equal(dblSpoken.length, 2, 'playRuTranslation must fall back cleanly to item.ru once on error');
  assert.equal(dblSpoken[1].text, APHORISMS[0].ru);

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

  // Zero emoji and zero emoji-prone triangle arrows (◀/▶) in functional UI
  const emojiRx = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  assert.ok(!emojiRx.test(html), 'index.html must contain zero UI emoji');
  assert.ok(!emojiRx.test(appJs), 'js/app.js must contain zero UI emoji');
  assert.ok(!/[\u25C0\u25B6]/.test(html), 'index.html must use crisp ←/→ instead of emoji-prone ◀/▶');
  assert.ok(!/[\u25C0\u25B6]/.test(appJs), 'js/app.js must use crisp ←/→ instead of emoji-prone ◀/▶');
  assert.ok(!/[\u25C0\u25B6]/.test(css), 'design-system.css must not use emoji-prone ◀/▶');

  // Accessible flashcard nesting: #fc-surface has NO role="button", #fc-flip-zone HAS role="button"
  const fcSurfaceTag = /<div[^>]*id="fc-surface"[^>]*>/.exec(html);
  const fcFlipTag = /<div[^>]*id="fc-flip-zone"[^>]*>/.exec(html);
  assert.ok(fcSurfaceTag && !/role="button"/.test(fcSurfaceTag[0]), '#fc-surface must not wrap interactive buttons in role="button"');
  assert.ok(fcFlipTag && /role="button"/.test(fcFlipTag[0]), '#fc-flip-zone must carry role="button" for keyboard flip');

  // Clean diacritic typography (self-hosted OFL 1.1 Golos Text + Literata WOFF2 + CSS-anchored Cyrillic stress)
  assert.match(html, /golos-text-normal-cyrillic\.woff2/);
  assert.match(html, /literata-normal-latin\.woff2/);
  assert.ok(!/fonts\.googleapis\.com/.test(html), 'Fonts must be self-hosted locally for offline PWA & zero external CDN dependency');
  assert.match(css, /font-family:\s*'Golos Text'/);
  assert.match(css, /font-family:\s*'Literata'/);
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
  assert.ok(contrastRatio('#7F1D2C', '#F9EBEE') >= 4.5, 'Exam again text on accent-soft (light)');
  assert.ok(contrastRatio('#1D6442', '#EBF7F1') >= 4.5, 'Exam good text on ok-soft (light)');
  assert.ok(contrastRatio('#7A7367', '#FFFFFF') >= 3.0, 'Light input border >= 3:1');
  assert.ok(contrastRatio('#F3F0E9', '#111318') >= 4.5, 'Dark ink on bg');
  assert.ok(contrastRatio('#F3F0E9', '#1A1D24') >= 4.5, 'Dark ink on surface');
  assert.ok(contrastRatio('#A39D93', '#1A1D24') >= 4.5, 'Dark muted on surface');
  assert.ok(contrastRatio('#F28B9B', '#1A1D24') >= 4.5, 'Dark accent text on surface');
  assert.ok(contrastRatio('#F28B9B', '#2C1820') >= 4.5, 'Exam again text on accent-soft (dark)');
  assert.ok(contrastRatio('#F6B966', '#2B2012') >= 4.5, 'Exam hard text on warn-soft (dark)');
  assert.ok(contrastRatio('#5FD397', '#13281E') >= 4.5, 'Exam good text on ok-soft (dark)');
  assert.ok(contrastRatio('#FFFFFF', '#A92D41') >= 4.5, 'White on dark accent');
  assert.ok(contrastRatio('#FFFFFF', '#922436') >= 4.5, 'White on dark accent hover');
  assert.ok(contrastRatio('#6D7584', '#1A1D24') >= 3.0, 'Dark input border >= 3:1');

  // Regression guards from Round 1 UX/A11y/Engineering audit
  assert.ok(!/app\.cardDirection/.test(appJs), 'Must use app.cardDir, not typo app.cardDirection');
  assert.ok(!/<summary>(?:(?!<\/summary>)[\s\S])*<button/i.test(appJs), 'Must not nest <button> inside <summary>');
  assert.ok(!/DOCX/.test(html), 'Must not expose internal DOCX jargon in HTML UI');
  assert.ok(!/\(DOCX\)/.test(appJs), 'Must not expose internal DOCX jargon in JS UI');

  // Mobile onboarding decoupling, 5-section contextual hints & animated active-tab indicator guards
  const onboardClickMatch = /getElementById\('btn-onboard-dismiss'\)\.addEventListener\('click',[\s\S]*?\}\);/.exec(appJs);
  assert.ok(onboardClickMatch, 'btn-onboard-dismiss handler must exist');
  assert.ok(!/hideBarTipDismissed\s*=\s*true/.test(onboardClickMatch[0]), 'btn-onboard-dismiss MUST NOT set hideBarTipDismissed=true');
  assert.match(html, /id="nav-active-indicator"/, 'Primary nav must include animated sliding indicator');
  assert.match(css, /\.lm-nav-indicator\s*\{/, 'CSS must define .lm-nav-indicator');
  assert.match(css, /@keyframes lmTabPanelIn\b/, 'CSS must define subtle tab transition animation');
  assert.match(css, /@keyframes lmCueHighlight\b/, 'CSS must define one-shot bottom button cue highlight');
  assert.match(appJs, /function syncNavIndicator\(/, 'app.js must position sliding active tab indicator');
  for (const sec of ['practice', 'exam', 'gaudeamus', 'phonetics']) {
    assert.ok(html.includes(`data-section-tip="${sec}"`), `Missing contextual section tip for ${sec}`);
    assert.ok(html.includes(`data-dismiss-section-tip="${sec}"`), `Missing independent dismiss button for ${sec}`);
  }
  assert.ok(!appJs.includes('id="gaud-word-tip"'), 'Duplicate inline #gaud-word-tip must be consolidated into #gaud-section-tip');
  assert.ok(appJs.includes('data-ru-slot') && !appJs.includes('.lm-ru-line'), 'Reveal animation must target real [data-ru-slot], not nonexistent .lm-ru-line');
  assert.ok(!css.includes('.lm-gaud-line-gloss'), 'CSS must not contain dead .lm-gaud-line-gloss selector');
  assert.ok(appJs.includes('e.target !== el') && appJs.includes('animationcancel'), 'replayAnimClass must filter bubbled animationend and handle animationcancel');
  assert.ok(appJs.includes('focusSectionPrimaryControl'), 'Dismissing section tips must restore keyboard focus to primary section control');

  // Round 18 21st.dev-inspired academic redesign & independent audit regression guards
  assert.match(css, /\.lm-accordion-wrap\s*\{[\s\S]*overflow:\s*hidden;/, 'CSS must define smooth reversible collapsible accordion wrapper');
  assert.match(css, /\.lm-seg-thumb\s*\{/, 'CSS must define fluid sliding segmented thumb');
  assert.match(css, /\.lm-switch-track\s*\{[\s\S]*background:\s*var\(--border-input\)/, 'Desktop switch OFF track must use WCAG >=3:1 --border-input');
  assert.match(css, /\.lm-deck-layer\s*\{/, 'CSS must define subtle stacked card deck layers');
  assert.match(css, /\.lm-swipe-viewport:not\(\.is-single-card\):has\(\.is-dragging,\s*\.is-flying\)\s+\.lm-deck-layer-1/, 'Deck layer 1 must never appear on single-card swipe');
  assert.match(css, /\.lm-swipe-viewport:not\(\.is-single-card\):not\(\.is-two-cards\):has\(\.is-dragging,\s*\.is-flying\)\s+\.lm-deck-layer-2/, 'Deck layer 2 must never appear on 1-2 card swipe');
  assert.match(css, /\.lm-progress-track\s*\{[\s\S]*top:\s*0;/, 'Progress track must sit at top: 0 so it never overlaps bottom underline nav indicator');
  assert.match(css, /\[data-theme="dark"\]\s+\.lm-order-btn\.is-active\s*\{/, 'Dark theme must provide high-contrast active state for order toggle');
  assert.match(css, /\.lm-theme-glyph\s*\{/, 'CSS must define smooth sun/moon theme morph');
  assert.match(appJs, /function syncSegmentedThumb\(/, 'app.js must position sliding segmented thumbs');
  assert.match(appJs, /segReadySet\.delete\(container\)/, 'Hidden segmented controls must clear ready flag to prevent stale glide after resize');
  assert.match(appJs, /collapsibleAnims/, 'Collapsible animations must be tracked and cancelled cleanly to prevent race conditions');
  assert.match(appJs, /anim\.onfinish = done;\s*anim\.oncancel = done;/, 'WAAPI collapsible/mask animations must finalize cleanly on external oncancel (e.g. tab hide)');
  assert.match(appJs, /const shouldOpen = prev \? !prev\.targetOpen : !details\.open;/, 'bindSmoothDetails must track targetOpen to reverse mid-flight cleanly without inverting direction');
  assert.match(appJs, /borderTopWidth[\s\S]*borderBottomWidth/, 'bindSmoothDetails close height must include border widths');
  assert.ok(!appJs.includes('cardAccCloseCleanups'), 'Dead cardAccCloseCleanups map must be removed');
  assert.match(appJs, /function closeGaudeamusGlossarySmooth\(/, 'Gaudeamus gloss close / Escape must collapse smoothly via shared helper');
  assert.match(html, /literata-normal-latin-ext\.woff2/, 'index.html must preload literata-normal-latin-ext.woff2 for first-paint Latin macrons/breves');
  const courseJs = fs.readFileSync(path.join(ROOT, 'js/course.js'), 'utf8');
  assert.match(courseJs, /pracTab\.textContent !== nextTxt[\s\S]*window\.lmSyncSegThumb\(subEl,\s*false\)/, 'Course practice error counter change must resync #course-subtabs sliding thumb');
  assert.ok(html.includes('id="desk-hide-latin" class="lm-hide-toggle" role="switch" aria-checked="false"'), 'Desktop self-test switch must use WAI-ARIA role="switch" + aria-checked');
  assert.ok(html.includes('class="lm-switch-track"') && html.includes('class="lm-deck-layer lm-deck-layer-1"'), 'index.html must include desktop switch and stacked deck markup');

  // Privacy, relative paths & Service Worker CORE_ASSETS completeness
  const swText = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.match(swText, /req\.mode === 'navigate'/, 'sw.js must restrict index.html fallback to navigation requests');
  for (const m of html.matchAll(/(?:src|href)="(\.\/(?:css|js)\/[^"]+)"/g)) {
    assert.ok(swText.includes(`'${m[1]}'`), `sw.js CORE_ASSETS is missing ${m[1]}`);
  }

  const filesToScan = [
    'index.html', 'README.md', 'css/design-system.css', 'js/app.js', 'js/icons.js', 'js/i18n.js',
    'js/state.js', 'js/speech.js', 'js/aphorisms-data.js',
    'js/gaudeamus-data.js', 'js/gaudeamus-glossary.js', 'js/gaudeamus-audio.js',
    'js/course-lessons.js', 'js/course-sem2.js', 'js/course-data.js', 'js/course.js', 'docs/CORRECTIONS_LEDGER.md', 'docs/EDITORIAL_STYLE.md', 'docs/CURRICULUM_SOURCES.md', 'docs/COURSE_PEDAGOGY_MAP.md'
  ];
  for (const rel of filesToScan) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/docs\.google\.com|drive\.google\.com/i.test(content), `Private Drive URL leaked in ${rel}`);
    assert.ok(!/t\.me\/c\//i.test(content), `Private Telegram channel URL leaked in ${rel}`);
    assert.ok(!/C:\\Users\\[^\\]+|C:\/Users\/[^/]+/i.test(content), `Local path leaked in ${rel}`);
    assert.ok(!/[a-z0-9._%+-]+@gmail\.com/i.test(content), `Personal Gmail address leaked in ${rel}`);
    assert.ok(!/Зенина|106 гр\./i.test(content), `Student PII leaked in ${rel}`);
  }
  for (const rel of ['js/course-lessons.js', 'js/course-sem2.js', 'js/course-data.js']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/pelvis\s*\(ae/i.test(content), `Declension error "pelvis (ae" leaked in ${rel}`);
    assert.ok(!/Infinitivum\b/i.test(content), `Latin typo "Infinitivum" leaked in ${rel}`);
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

  // Collapsible desktop/tablet sidebar, removed redundant Hide Analysis button, and symmetric one-handed re-hide bar
  assert.match(html, /id="btn-sidebar-collapse"/);
  assert.match(html, /id="btn-sidebar-expand"/);
  assert.ok(!/id="bar-toggle-dict"/.test(html), 'Redundant global mobile Hide Analysis button must be removed');
  assert.ok(!/id="desk-hide-dict"/.test(html), 'Redundant global desktop Hide Analysis button must be removed');
  const css = fs.readFileSync(path.join(ROOT, 'css', 'design-system.css'), 'utf8');
  assert.match(css, /\.lm-rehide-bar\s*\{/);
  // Trainer & Exam swipeable stage, Undo buttons, and compact above-the-fold grading
  assert.match(html, /id="fc-undo-btn"/);
  assert.match(html, /id="exam-undo-btn"/);
  assert.match(html, /id="fc-swipe-left-badge"/);
  assert.match(html, /id="exam-swipe-left-badge"/);
  assert.match(css, /\.lm-fc-primary-dock\s*\{/);

  // Verify all 80 Gaudeamus segments across all 3 tracks are strictly ordered and non-overlapping
  let totalSegments = 0;
  for (const tid of GAUD_AUDIO.TRACK_ORDER) {
    const tr = GAUD_AUDIO.TRACKS[tid];
    for (const [sn, entry] of Object.entries(tr.timeline)) {
      assert.equal(entry.segments.length, 8, `${tid} stanza ${sn} must have 8 segments`);
      let prevEnd = entry.start;
      for (const seg of entry.segments) {
        assert.ok(seg.start >= prevEnd - 0.001, `${tid} S${sn} segment overlap: ${seg.start} < ${prevEnd}`);
        assert.ok(seg.end > seg.start + 1.5, `${tid} S${sn} segment too short: ${seg.start}-${seg.end}`);
        assert.ok(seg.end <= entry.end + 0.001, `${tid} S${sn} segment exceeds stanza end`);
        prevEnd = seg.end;
        totalSegments++;
      }
    }
  }
  assert.equal(totalSegments, 80, 'Expected 80 audited Gaudeamus segments across 3 recordings');
});

test('LatinSpeech stops bounded Gaudeamus vocal lines precisely via boundary guard without waiting for ontimeupdate', async () => {
  const created = [];
  class TimedFakeAudio {
    constructor(src) {
      this.src = src;
      this.paused = true;
      this.currentTime = 0;
      this.duration = 120;
      this.readyState = 4;
      this.defaultPlaybackRate = 1;
      this.playbackRate = 1;
      this.preservesPitch = false;
      this.webkitPreservesPitch = false;
      created.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    load() {}
  }

  const updates = [];
  const ctrl = LatinSpeech.createController({
    AudioCtor: TimedFakeAudio,
    synth: { getVoices: () => [], cancel() {}, speak() {} },
    UtteranceCtor: class {},
    onVocalUpdate: (u) => updates.push(u)
  });

  // Start bounded 90ms clip (simulating end of line right ahead!)
  ctrl.playGaudeamusVocal(GAUD_AUDIO.TRACKS.leonhardt1902, {
    start: 88.99,
    end: 93.20,
    stanza: 5,
    lineNo: 3,
    loop: false,
    suppressGlobalBar: true
  });
  const aud = created[0];
  assert.equal(aud.paused, false);
  assert.equal(aud.currentTime, 88.99);

  // Advance audio clock to 93.195 WITHOUT firing ontimeupdate; precision guard must pause automatically!
  aud.currentTime = 93.195;
  await new Promise(r => setTimeout(r, 150));
  assert.equal(aud.paused, true, 'Precision boundary guard must stop line clip without waiting for slow ontimeupdate');
  assert.equal(updates[updates.length - 1].active, false);

  // Also verify playMp3Sequence preloads next clip and sets defaultPlaybackRate + pitch preservation
  const seqRes = ctrl.playMp3Sequence([
    { src: './audio/gaud-read/s1-l1.mp3', label: '1.1' },
    { src: './audio/gaud-read/s1-l2.mp3', label: '1.2' }
  ], { rate: 0.72 });
  assert.equal(seqRes.ok, true);
  assert.ok(created.length >= 3, 'playMp3Sequence must preload next line while playing current line');
  assert.equal(created[1].defaultPlaybackRate, 0.72);
  assert.equal(created[1].playbackRate, 0.72);
  assert.equal(created[1].preservesPitch, true);
  assert.equal(created[1].webkitPreservesPitch, true);
  ctrl.stop();
});

test('LatinSpeech loop vocal guard never stack-overflows when currentTime seek throws or stays stale', async () => {
  let seekAttempts = 0;
  class StaleSeekAudio {
    constructor(src) {
      this.src = src;
      this.paused = true;
      this.duration = 120;
      this.readyState = 4;
      this._t = 12.0;
    }
    get currentTime() { return this._t; }
    set currentTime(val) {
      seekAttempts++;
      if (seekAttempts === 1) throw new Error('InvalidStateError');
      // On subsequent writes simulate slow/async media pipeline where currentTime remains >= end briefly
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    load() {}
  }

  let loopUpdates = 0;
  const ctrl = LatinSpeech.createController({
    AudioCtor: StaleSeekAudio,
    synth: { getVoices: () => [], cancel() {}, speak() {} },
    UtteranceCtor: class {},
    onVocalUpdate: (u) => { if (u.active) loopUpdates++; }
  });

  // Must not throw RangeError: Maximum call stack size exceeded even though _t stays at 12.0 >= end (11.78)
  const res = ctrl.playGaudeamusVocal(GAUD_AUDIO.TRACKS.loc1917, {
    start: 7.97,
    end: 11.78,
    stanza: 1,
    lineNo: 1,
    loop: true,
    suppressGlobalBar: true
  });
  assert.equal(res.ok, true);
  await new Promise(r => setTimeout(r, 150));
  assert.ok(seekAttempts >= 2, 'Loop guard should attempt async seeks without sync recursion');
  assert.ok(loopUpdates >= 1, 'Loop guard should emit active updates asynchronously');
  ctrl.stop();
});

test('All 216 Russian aphorism translations and analogues conform to documented Russian editorial style', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'EDITORIAL_STYLE.md')), 'Editorial style guide must exist');
  for (const it of APHORISMS) {
    const ru = it.ru;
    assert.equal(ru, ru.trim(), `#${it.id} ru has outer whitespace`);
    assert.ok(!/\s{2,}/.test(ru), `#${it.id} ru has double spaces`);
    // Must start with uppercase letter (allowing leading [, (, «, or "1. ")
    const leadMatch = /^(?:[\[\(«]|\d+\.\s+)?(.)/u.exec(ru);
    assert.ok(leadMatch && /\p{Lu}/u.test(leadMatch[1]), `#${it.id} ru must start with uppercase: ${ru}`);
    assert.ok(!/\s[-–]\s|[А-Яа-яЁё]-\s|\s-[А-Яа-яЁё]/.test(ru), `#${it.id} ru uses hyphen/en-dash instead of em-dash: ${ru}`);
    assert.ok(!/["']/.test(ru), `#${it.id} ru uses straight quotes instead of guillemets: ${ru}`);
    assert.ok(!/!;|;\s+[А-ЯЁ]/.test(ru), `#${it.id} ru has inconsistent punctuation/capital after semicolon: ${ru}`);
    assert.ok(!/\.$/.test(ru), `#${it.id} ru should not end with trailing period: ${ru}`);
    assert.ok(!/[А-Яа-яЁё]\/[А-Яа-яЁё]/.test(ru), `#${it.id} ru must space Cyrillic slashes as " / ": ${ru}`);

    if (it.analogue) {
      const an = it.analogue;
      assert.equal(an, an.trim(), `#${it.id} analogue has outer whitespace`);
      assert.ok(!/\s{2,}/.test(an), `#${it.id} analogue has double spaces`);
      const anLead = /^(?:[\[\(«])?(.)/u.exec(an);
      assert.ok(anLead && /\p{Lu}/u.test(anLead[1]), `#${it.id} analogue must start with uppercase: ${an}`);
      assert.ok(!/\s[-–]\s/.test(an), `#${it.id} analogue uses hyphen/en-dash instead of em-dash: ${an}`);
      assert.ok(!/["']/.test(an), `#${it.id} analogue uses straight quotes: ${an}`);
      assert.ok(!/[А-Яа-яЁё]\/[А-Яа-яЁё]/.test(an), `#${it.id} analogue must space Cyrillic slashes as " / ": ${an}`);
    }
  }
  // Spot-check Round 11 editorial & ё consistency fixes
  const byId = Object.fromEntries(APHORISMS.map(x => [x.id, x]));
  assert.ok(!/определенно|вперед|нелегкой|тяжелых|еще|все же/.test(APHORISMS.map(x => `${x.ru} ${x.analogue || ''}`).join(' ')), 'All key Russian ё words must use ё consistently');
  assert.ok(!/^1\.\s+Внутренним/.test(byId[2].ru) || byId[2].ru.includes(';'), '#2 must keep clean Russian punctuation');
});

test('Stage 2 Medical Latin Course data, RU/EN i18n, 6-column KR4 models, S/A diagrams and 32 exercises are valid and complete', () => {
  const CourseData = require(path.join(ROOT, 'js', 'course-data.js'));
  const I18n = require(path.join(ROOT, 'js', 'i18n.js'));
  const courseJs = fs.readFileSync(path.join(ROOT, 'js', 'course.js'), 'utf8');
  const emojiRx = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  assert.ok(!emojiRx.test(courseJs), 'js/course.js must contain zero UI emoji');
  assert.ok(fs.existsSync(path.join(ROOT, 'docs', 'CURRICULUM_SOURCES.md')), 'CURRICULUM_SOURCES.md must exist');

  // RU/EN dictionary parity
  const ruKeys = Object.keys(I18n.DICT.ru).sort();
  const enKeys = Object.keys(I18n.DICT.en).sort();
  assert.deepEqual(ruKeys, enKeys, 'RU and EN i18n dictionaries must have identical key sets');
  assert.equal(I18n.t('navCourse', 'ru'), 'Курс');
  assert.equal(I18n.t('navCourse', 'en'), 'Course');

  // Module 1: 14 Syllable Lab items — stress must always be 2nd or 3rd from end + exact philological parity
  assert.equal(CourseData.SYLLABLE_LAB.length, 14);
  const labById = Object.fromEntries(CourseData.SYLLABLE_LAB.map(w => [w.id, w]));
  assert.equal(labById['syl-trapezoideum'].ruTr, 'трапэзоИ\u0301дэум', 'Greek z in trapezoideum must transcribe as [з] with U+0301');
  assert.equal(labById['syl-mastoideus'].syllables[0], 'mas', 'mastoideus syllabifies as mas-to-ī́-dĕ-us');
  for (const w of CourseData.SYLLABLE_LAB) {
    assert.ok(w.syllables.length >= 2, `Syllables too short on ${w.id}`);
    const fromEnd = w.syllables.length - w.stressIdx;
    assert.ok(fromEnd === 2 || fromEnd === 3, `Invalid Latin stress position (${fromEnd} from end) on ${w.id}`);
    assert.deepEqual(w.marked.split('-'), w.syllables, `marked.split('-') must match syllables on ${w.id}`);
    assert.match(w.ruTr, /[АЕЁИОУЫЭЮЯ]\u0301/, `ruTr must use uppercase vowel + U+0301 on ${w.id}: ${w.ruTr}`);
    assert.ok(w.ru && w.en && w.explain.ru && w.explain.en, `Incomplete bilingual text on ${w.id}`);
  }

  // Declension III 6th column (III vowel) must explicitly state both m/f and n forms
  const d3AccSg = CourseData.DECLENSION_III.rows.find(r => r[0] === 'Acc. sg.')[5];
  const d3NomPl = CourseData.DECLENSION_III.rows.find(r => r[0] === 'Nom. pl.')[5];
  const d3AccPl = CourseData.DECLENSION_III.rows.find(r => r[0] === 'Acc. pl.')[5];
  assert.ok(d3AccSg.ru.includes('m/f: -em') && d3AccSg.ru.includes('n: = Nom.'), 'DECLENSION_III vowel Acc. sg. RU must state m/f and n');
  assert.ok(d3AccSg.en.includes('m/f: -em') && d3AccSg.en.includes('n: = Nom.'), 'DECLENSION_III vowel Acc. sg. EN must state m/f and n');
  assert.ok(d3NomPl.ru.includes('m/f: -es') && d3NomPl.ru.includes('n: -ia'), 'DECLENSION_III vowel Nom. pl. RU must state m/f and n');
  assert.ok(d3AccPl.en.includes('m/f: -es') && d3AccPl.en.includes('n: -ia'), 'DECLENSION_III vowel Acc. pl. EN must state m/f and n');

  // Module 2: Nouns lexicon & key philological verifications
  assert.ok(CourseData.NOUN_LEXICON.length >= 16);
  const byNom = Object.fromEntries(CourseData.NOUN_LEXICON.map(n => [n.nom, n]));
  assert.equal(byNom.phalanx.thirdType, 'mixed', 'phalanx, phalangis f must be III mixed');
  assert.equal(byNom.canalis.thirdType, 'mixed', 'canalis, is m must be III mixed');
  assert.equal(byNom.dens.thirdType, 'mixed', 'dens, dentis m must be III mixed');
  assert.equal(byNom.vas.decl, 'III/II', 'vas, vasis n must flag plural Decl. II heteroclite');
  assert.equal(byNom.aquaeductus.decl, 'IV', 'aquaeductus, us m must be Decl. IV');
  assert.ok(byNom.os && !/[А-Яа-яЁё]/.test(byNom.os.nom), 'os noun nom must contain pure Latin without embedded Cyrillic');
  assert.equal(byNom.chiasma.ru, 'перекрёст', 'chiasma Russian gloss must use ё');

  // Module 4: os trapezoideum full 5-case declension
  const osRows = CourseData.PHRASE_DECLENSION_OS_TRAPEZOIDEUM.rows;
  assert.equal(osRows.length, 5);
  assert.equal(osRows[0].pl, 'ossa trapezoidea');
  assert.equal(osRows[1].pl, 'ossium trapezoideorum');

  // Module 5: 8 anatomical terms with valid 6-column rows & S/A graph integrity
  assert.equal(CourseData.ANATOMICAL_TERMS.length, 8);
  const termNames = CourseData.ANATOMICAL_TERMS.map(t => t.latin);
  for (const reqTerm of [
    'Musculi rotatores cervicis et thoracis',
    'Hiatus canalis nervi petrosi majoris',
    'Aditus ad antrum mastoideum',
    'Foramina sacralia pelvina et dorsalia'
  ]) {
    assert.ok(termNames.includes(reqTerm), `Missing KR4 flagship term: ${reqTerm}`);
  }
  for (const tm of CourseData.ANATOMICAL_TERMS) {
    assert.ok(tm.rows.length >= 2 && tm.ru && tm.en && tm.note.ru && tm.note.en);
    const nodeIds = new Set(tm.diagram.nodes.map(n => n.id));
    for (const ed of tm.diagram.edges) {
      assert.ok(nodeIds.has(ed.from) && nodeIds.has(ed.to), `Broken diagram edge in ${tm.id}`);
    }
  }

  // Practice & Mock KR bank: 52 verified exercises (KR1=8, KR2=10, KR3=8, KR4=10, Clinical KR=8, Chem/Rx Slide Practice=8)
  assert.equal(CourseData.EXERCISES.length, 52);
  const seenEx = new Set();
  assert.equal(CourseData.EXERCISES.filter(e => e.module === 'kr1').length, 8);
  assert.equal(CourseData.EXERCISES.filter(e => e.module === 'kr2').length, 10);
  assert.equal(CourseData.EXERCISES.filter(e => e.module === 'kr3').length, 8);
  assert.equal(CourseData.EXERCISES.filter(e => e.module === 'kr4').length, 10);
  assert.equal(CourseData.EXERCISES.filter(e => e.module === 'kr_clin').length, 8);
  assert.equal(CourseData.EXERCISES.filter(e => e.module === 'prac_chem_rx').length, 8);
  for (const ex of CourseData.EXERCISES) {
    assert.match(ex.id, /^(kr[1-4]|krc|prx)-\d{2}$/);
    assert.ok(!seenEx.has(ex.id), `Duplicate exercise ID: ${ex.id}`);
    seenEx.add(ex.id);
    assert.ok(ex.prompt.ru && ex.prompt.en && ex.hint.ru && ex.hint.en && ex.explain.ru && ex.explain.en);
    if (ex.kind === 'mcq') {
      assert.ok(ex.options.some(o => o.id === ex.answer), `Missing answer option on ${ex.id}`);
    } else {
      assert.ok(Array.isArray(ex.accepted) && ex.accepted.length >= 1 && ex.displayAnswer, `Invalid input item ${ex.id}`);
    }
  }
  const kr107 = CourseData.EXERCISES.find(e => e.id === 'kr1-07');
  assert.ok(kr107.options.every(o => o.label && o.label.ru && o.label.en && !/[āēīōūăĕĭŏŭ]/i.test(o.label.ru) && !/[āēīōūăĕĭŏŭ]/i.test(o.label.en)), 'kr1-07 options must not spoil length marks');

  // LatinCourse Fisher-Yates shuffle produces valid permutations & actually varies order
  const LatinCourse = require(path.join(ROOT, 'js', 'course.js'));
  const baseArr = ['a', 'b', 'c', 'd', 'e', 'f'];
  const shuffledOpts = LatinCourse.shuffleArray(baseArr);
  assert.equal(shuffledOpts.length, 6);
  assert.deepEqual([...shuffledOpts].sort(), baseArr);
  let sawDifferent = false;
  for (let i = 0; i < 20; i++) {
    if (LatinCourse.shuffleArray(baseArr).join('') !== baseArr.join('')) { sawDifferent = true; break; }
  }
  assert.equal(sawDifferent, true, 'shuffleArray must actually permute arrays');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
  assert.match(html, /id="exam-reveal-label"[\s\S]*class="lm-kbd-hint"[^>]*>Space</, 'Exam reveal button must keep Space kbd hint');
  assert.match(appJs, /setTxt\('exam-reveal-label',\s*t\('examReveal'\)\)/, 'app.js must update #exam-reveal-label without wiping .lm-kbd-hint');
  assert.match(appJs, /setSpan\('exam-next',\s*app\.examRevealed\s*\?\s*t\('btnNext'\)\s*:\s*t\('btnSkip'\)\)/, 'app.js must keep Skip/Пропустить on #exam-next before reveal');
});

test('Reworked 25-lesson Semesters 1–2 Course Pedagogy DAG, diagnostic feedback, copyright hygiene & persistence', () => {
  const Lessons = require(path.join(ROOT, 'js', 'course-lessons.js'));
  require(path.join(ROOT, 'js', 'course-sem2.js'));
  const CourseData = require(path.join(ROOT, 'js', 'course-data.js'));
  const Course = require(path.join(ROOT, 'js', 'course.js'));

  assert.equal(Lessons.MODULES.length, 6);
  assert.equal(Lessons.LESSONS.length, 25);

  // Copyright hygiene: ZERO private .pptx / .docx / .pdf source files inside public repository!
  const walkFiles = (dir) => {
    const out = [];
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...walkFiles(full));
      else out.push(full);
    }
    return out;
  };
  const leakedPrivate = walkFiles(ROOT).filter(f => /\.(pptx|docx|pdf)$/i.test(f));
  assert.deepEqual(leakedPrivate, [], `Private source files must NEVER be in public repo: ${leakedPrivate.join(', ')}`);

  // Strict prerequisite DAG: every lesson may ONLY depend on earlier lessons in sequence (zero cycles / forward deps!)
  const seenLessons = new Set();
  const seenCheckIds = new Set();
  const validWidgets = new Set(['syllable_lab', 'decl_main_table', 'decl_third_table', 'noun_lexicon', 'adj_lexicon', 'os_trapezoideum', 'prepositions', 'kr4_terms']);
  const validSourceTags = new Set(['verified_norm', 'recovered_kr_model', 'verified_ffm_deck', 'verified_ffm_kr', 'verified_ffm_slide_practice']);
  const aphIds = new Set(APHORISMS.map(a => a.id));

  for (const ls of Lessons.LESSONS) {
    assert.ok(ls.id && ls.module && Lessons.MODULES_BY_ID[ls.module], `Invalid module on lesson ${ls.id}`);
    assert.ok(ls.title.ru && ls.title.en && ls.shortTitle.ru && ls.shortTitle.en, `Missing titles on ${ls.id}`);
    assert.ok(ls.objective.ru && ls.objective.en && ls.motivation.ru && ls.motivation.en, `Missing objective/motivation on ${ls.id}`);
    assert.ok(validSourceTags.has(ls.sourceTag), `Invalid provenance sourceTag "${ls.sourceTag}" on ${ls.id}`);
    for (const req of ls.requires || []) {
      assert.ok(seenLessons.has(req), `Lesson ${ls.id} requires ${req}, which has NOT been taught earlier!`);
    }
    for (const g of ls.glossary || []) {
      assert.ok(g.term.ru && g.term.en && g.def.ru && g.def.en, `Incomplete glossary item in ${ls.id}`);
    }
    assert.ok(Array.isArray(ls.steps) && ls.steps.length >= 1, `Lesson ${ls.id} has no steps`);
    const validateCheck = (chk, ctxLbl) => {
      assert.ok(chk && chk.id && !seenCheckIds.has(chk.id), `Missing or duplicate check ID in ${ctxLbl}`);
      seenCheckIds.add(chk.id);
      assert.ok(chk.prompt.ru && chk.prompt.en && chk.correctWhy.ru && chk.correctWhy.en, `Missing RU/EN prompt or correctWhy in ${ctxLbl}`);
      if (chk.kind === 'mcq') {
        assert.ok(Array.isArray(chk.options) && chk.options.length === 3, `MCQ must have 3 options in ${ctxLbl}`);
        assert.ok(chk.options.some(o => o.id === chk.answer), `Missing answer option in ${ctxLbl}`);
        for (const opt of chk.options) {
          assert.ok(opt.label.ru && opt.label.en, `Missing option label in ${ctxLbl}`);
          if (opt.id !== chk.answer) {
            assert.ok(opt.wrongWhy && opt.wrongWhy.ru && opt.wrongWhy.en, `Missing diagnostic wrongWhy on wrong option ${opt.id} in ${ctxLbl}`);
          }
        }
      } else {
        assert.equal(chk.kind, 'input');
        assert.ok(Array.isArray(chk.accepted) && chk.accepted.length >= 1 && chk.displayAnswer, `Invalid input check in ${ctxLbl}`);
        assert.ok(Array.isArray(chk.mistakeHints) && chk.mistakeHints.length >= 1, `Input check ${ctxLbl} must include diagnostic mistakeHints`);
      }
    };
    for (const st of ls.steps) {
      assert.ok(st.title.ru && st.title.en && st.rule.ru && st.rule.en, `Missing step rule in ${ls.id}/${st.id}`);
      if (st.widget) assert.ok(validWidgets.has(st.widget), `Unknown widget ${st.widget} in ${ls.id}`);
      for (const aid of st.audioIds || []) assert.ok(aphIds.has(aid), `Invalid audioId ${aid} in ${ls.id}`);
      for (const wk of st.worked || []) {
        assert.ok(wk.label && typeof wk.label === 'object' && wk.label.ru && wk.label.en, `Non-bilingual worked.label in ${ls.id}/${st.id}`);
      }
      validateCheck(st.check, `${ls.id}/${st.id}`);
    }
    validateCheck(ls.masteryCheck, `${ls.id}/mastery`);
    seenLessons.add(ls.id);
  }

  // Progressive KR4 term order: simplest 2-word term first, 5-word advanced terms last!
  assert.equal(CourseData.ANATOMICAL_TERMS[0].latin, 'Medulla ossium');
  assert.ok(CourseData.ANATOMICAL_TERMS[0].rows.length <= CourseData.ANATOMICAL_TERMS[CourseData.ANATOMICAL_TERMS.length - 1].rows.length);

  // Every cumulative KR / Slide Practice exercise must link to a valid lessonId, carry honest sourceTag & diagnostic feedback
  for (const ex of CourseData.EXERCISES) {
    assert.ok(ex.lessonId && Lessons.LESSONS_BY_ID[ex.lessonId], `KR item ${ex.id} missing valid lessonId (${ex.lessonId})`);
    assert.ok(validSourceTags.has(ex.sourceTag), `KR item ${ex.id} invalid sourceTag (${ex.sourceTag})`);
    if (ex.kind === 'mcq') {
      for (const opt of ex.options) {
        if (opt.id !== ex.answer) {
          assert.ok(opt.wrongWhy && opt.wrongWhy.ru && opt.wrongWhy.en, `KR item ${ex.id} option ${opt.id} missing wrongWhy`);
        }
      }
    } else {
      assert.ok(Array.isArray(ex.mistakeHints) && ex.mistakeHints.length >= 1, `KR input ${ex.id} missing mistakeHints`);
    }
  }

  // Input diagnostic helper works cleanly
  const kr203 = CourseData.EXERCISES.find(e => e.id === 'kr2-03');
  const I18n = require(path.join(ROOT, 'js', 'i18n.js'));
  assert.ok(Course.findInputDiagnostic(kr203, 'foramen', 'ru', I18n).includes('Nom. sg.'));

  // State persistence & sanitization for Semesters 1 & 2 progress + swipeHintDismissed
  const san = LatinState.sanitizeState({
    courseSection: 'clinical',
    courseLessonId: '5.4',
    courseStepDone: { 'c-1.1-s1': true, 'c-4.3-s1-musc': true, 'm-5.4': true, 'bad-key': true },
    courseLessonMastered: { '1.1': true, '2.5': true, '5.4': true, '6.3': true, '9.9': true },
    courseMastered: { 'kr1-01': true, 'krc-01': true, 'prx-01': true, 'fake-99': true },
    courseErrors: { 'krc-03': true, 'prx-06': true },
    swipeHintDismissed: true
  });
  assert.equal(san.courseSection, 'clinical');
  assert.equal(san.courseLessonId, '5.4');
  assert.deepEqual(san.courseStepDone, { 'c-1.1-s1': true, 'c-4.3-s1-musc': true, 'm-5.4': true });
  assert.deepEqual(san.courseLessonMastered, { '1.1': true, '2.5': true, '5.4': true, '6.3': true });
  assert.deepEqual(san.courseMastered, { 'kr1-01': true, 'krc-01': true, 'prx-01': true });
  assert.deepEqual(san.courseErrors, { 'krc-03': true, 'prx-06': true });
  assert.equal(san.swipeHintDismissed, true);
});

test('Round 19: Adaptive Settings sheet, WAI-ARIA switches, isolated nav spring indicator & reduced motion', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css', 'design-system.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
  const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  // 1. All 3 modals use Adaptive Sheet architecture with drag grabber & ghost close button
  for (const id of ['stats-modal', 'settings-modal', 'feedback-modal']) {
    const idx = html.indexOf(`id="${id}"`);
    assert.ok(idx !== -1, `Missing modal ${id}`);
    const chunk = html.slice(idx, idx + 700);
    assert.match(chunk, /lm-sheet/, `${id} must use .lm-sheet adaptive sheet`);
    assert.match(chunk, /data-sheet-grabber/, `${id} must include mobile drag grabber`);
    assert.match(chunk, /lm-sheet-close-btn/, `${id} must use ghost close button`);
  }

  // 2. Zero raw unstyled checkboxes left in index.html — every checkbox carries role="switch" + lm-switch-input
  const checkboxes = [...html.matchAll(/<input\b[^>]*type="checkbox"[^>]*>/g)].map(m => m[0]);
  assert.ok(checkboxes.length >= 12, 'Expected Settings + Sidebar + Exam + Gaudeamus switches');
  for (const tag of checkboxes) {
    assert.match(tag, /role="switch"/, `Checkbox must expose role="switch": ${tag}`);
    assert.match(tag, /lm-switch-input/, `Checkbox must use custom switch styling: ${tag}`);
  }

  // 3. Settings segmented controls: 4-step audio rate radiogroup (zero dangling label-for), sliding language, sliding theme
  assert.match(html, /id="set-audio-rate-seg"[^>]*lm-seg-sliding/);
  assert.ok(!/<label[^>]*for="set-audio-rate"/.test(html), 'Speech rate title must not reference aria-hidden select');
  for (const r of ['0.72', '0.9', '1', '1.1']) {
    assert.match(html, new RegExp(`data-rate="${r.replace('.', '\\.')}"`));
  }
  assert.match(html, /id="set-lang-seg"[^>]*lm-seg-sliding/);
  assert.match(html, /id="set-theme-seg"[^>]*lm-seg-sliding/);
  assert.match(html, /id="set-theme-light"/);
  assert.match(html, /id="set-theme-dark"/);

  // 4. Top-nav spring pill + hover glide + isolated ResizeObserver + Android dvh fallback order + Dark course switch WCAG contrast
  assert.match(html, /id="nav-hover-indicator"/);
  assert.match(appJs, /navAnimatingUntil/);
  assert.match(appJs, /const navRo = new ResizeObserver/);
  assert.match(appJs, /const segRo = new ResizeObserver/);
  assert.match(appJs, /function bindSheetDragDismiss/);
  assert.match(appJs, /lostpointercapture/);
  assert.match(appJs, /window\.lmSyncSegThumb\s*=/);
  assert.match(css, /--ease-spring:/);
  assert.match(css, /\.lm-nav-indicator::after/);
  assert.match(css, /max-height:\s*90vh;\s*max-height:\s*90dvh;/);
  assert.match(css, /\[data-theme="dark"\]\s*\.lm-course-sem-btn\.is-active\s*\{[\s\S]*color:\s*#FFFFFF;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.lm-sheet/);
  assert.match(swJs, /lingua-medica-v25/);
});

test('Round 19B (v20): Quick-Jump Ctrl+K, Shortcuts sheet, Actionable Stats Hub, Equalizer, Unified Gaudeamus Switches & EN parity', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css', 'design-system.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');

  // 1. All 5 Adaptive Sheet modals have grabbers and ghost close buttons
  for (const id of ['stats-modal', 'settings-modal', 'feedback-modal', 'quick-jump-modal', 'shortcuts-modal']) {
    const idx = html.indexOf(`id="${id}"`);
    assert.ok(idx !== -1, `Missing modal ${id}`);
    const chunk = html.slice(idx, idx + 1200);
    assert.match(chunk, /lm-sheet/, `${id} must use .lm-sheet`);
    assert.match(chunk, /data-sheet-grabber/, `${id} must include mobile drag grabber`);
    assert.match(chunk, /lm-sheet-close-btn/, `${id} must include ghost close button`);
  }

  // 2. Global Quick-Jump ARIA combobox/listbox + Ctrl/Cmd+K + Shortcuts (?)
  assert.match(html, /id="quick-jump-input"[^>]*role="combobox"[^>]*aria-controls="quick-jump-list"/);
  assert.match(html, /id="quick-jump-list"[^>]*role="listbox"/);
  assert.match(appJs, /e\.code === 'KeyK'/);
  assert.match(appJs, /openQuickJumpModal/);
  assert.match(appJs, /openShortcutsModal/);
  assert.match(appJs, /aria-activedescendant/);

  // 3. Actionable Stats Hub with Course lessons + KR + clickable jump cards
  assert.match(appJs, /data-stats-jump="sem1"/);
  assert.match(appJs, /data-stats-jump="course"/);
  assert.match(appJs, /lm-stats-dualbar/);

  // 4. 3-bar GPU equalizer + active speaking card feedback + unified Gaudeamus WAI-ARIA switches (zero invalid aria-pressed on role="switch"!)
  assert.match(html, /id="tts-eq-bars" class="lm-eq-bars"/);
  assert.match(css, /@keyframes lm-eq-bounce\b/);
  assert.match(css, /\.lm-eq-bars\.is-paused span/);
  assert.match(appJs, /function setSpeakingAphorism\(/);
  assert.match(html, /id="gaud-loop-toggle"[^>]*role="switch"[^>]*aria-checked="false"/);
  assert.match(html, /id="gaud-autoscroll-toggle"[^>]*role="switch"[^>]*aria-checked="true"/);
  for (const m of html.matchAll(/<[^>]+role="switch"[^>]*>/g)) {
    assert.ok(!/aria-pressed=/.test(m[0]), `WAI-ARIA role="switch" must NOT carry aria-pressed: ${m[0]}`);
  }

  // 5. Context-aware empty states, EN parity, accurate 1.1-6.3 range, combobox tabindex="-1" & theme action fix
  assert.match(appJs, /data-empty-clear-search="1"/);
  assert.match(appJs, /function syncStageEmptyCard\(/);
  assert.match(appJs, /function getGaudTrackDisplay\(/);
  assert.match(appJs, /function renderGaudeamusLicenseInfo\(/);
  assert.match(appJs, /role="option" tabindex="-1"/);
  assert.match(appJs, /1\.1–6\.3/);
  assert.ok(!/1\.1–6\.5/.test(appJs), 'Course lesson range must be accurate (1.1–6.3, not 1.1–6.5)');
  assert.match(appJs, /applyTheme\(app\.theme === 'dark' \? 'light' : 'dark'\)/);
  assert.match(appJs, /Grade in Trainer \(Review \/ Mastered\)/);
  assert.match(appJs, /Grade in Exam \(Forgot \/ Hesitated \/ Mastered\)/);
  assert.match(appJs, /Irving S\. Gilmore Collection \/ Internet Archive \(irvinggilmore06\)/);
  assert.ok(!/UCSB Cylinder/i.test(appJs), '1902 recording attribution must cite Irving S. Gilmore Collection, not UCSB Cylinder');
  assert.match(appJs, /skipReturnFocus:\s*!keepFocusReturn/);
  assert.match(appJs, /Backup saved/);
});

test('Round 20 (v21): Touch tap-highlight hygiene, reversible disclosure family, anti-spoiler mask slots, persistent Course shell & self-hosted Literata + Golos Text', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css', 'design-system.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
  const courseJs = fs.readFileSync(path.join(ROOT, 'js', 'course.js'), 'utf8');
  const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  // 1. Self-hosted WOFF2 fonts exist on disk and are precached in sw.js
  for (const fname of [
    'golos-text-normal-cyrillic.woff2',
    'golos-text-normal-latin-ext.woff2',
    'golos-text-normal-latin.woff2',
    'literata-normal-cyrillic.woff2',
    'literata-normal-latin-ext.woff2',
    'literata-normal-latin.woff2'
  ]) {
    const p = path.join(ROOT, 'assets', 'fonts', fname);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 5000, `Missing font file ${fname}`);
    assert.ok(swJs.includes(fname), `sw.js must precache ${fname}`);
  }

  // 2. Android blue tap-highlight removed across interactive elements while preserving :focus-visible
  assert.match(css, /-webkit-tap-highlight-color:\s*transparent;/);
  assert.match(css, /:focus-visible\s*\{[\s\S]*outline:\s*2\.5px solid var\(--accent\)/);

  // 3. Unified disclosure control family with centered SVG chevrons & reversible animateCollapsible
  assert.match(css, /\.lm-chip-chev-svg\b/);
  assert.match(appJs, /function animateCollapsible\(/);
  assert.match(appJs, /function animateMaskSlot\(/);
  assert.match(appJs, /function bindSmoothDetails\(/);
  assert.match(appJs, /window\.lmMotion\s*=/);
  assert.match(html, /id="fc-chip-dict"[\s\S]*?lm-chip-chev-svg/);
  assert.match(html, /id="exam-chip-dict"[\s\S]*?lm-chip-chev-svg/);

  // 4. Persistent Course shell with animated sliding thumbs & in-place check/widget patching
  assert.match(courseJs, /id="course-body-shell"/);
  assert.match(courseJs, /id="course-subtabs"/);
  assert.match(courseJs, /function patchInlineCheckBox\(/);
  assert.match(courseJs, /function patchWidgetInPlace\(/);
  assert.match(courseJs, /function patchPracticeStage\(/);
  assert.match(css, /@keyframes lmMaskRevealIn\b/);
  assert.match(css, /@keyframes lmMaskVeilIn\b/);
  assert.match(css, /@keyframes lmCourseRight\b/);
});

test('Round 21–22 (v23): Editorial swipe/rating ledger, clean bottom toast, balanced Latin box, bespoke icons, Gaudeamus active/slider/underline polish & Literata diacritics', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css/design-system.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  const stateJs = fs.readFileSync(path.join(ROOT, 'js/state.js'), 'utf8');
  const iconsJs = fs.readFileSync(path.join(ROOT, 'js/icons.js'), 'utf8');
  const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  assert.ok(swJs.includes("CACHE_NAME = 'lingua-medica-v25'"), 'Service Worker must bump cache to lingua-medica-v25');

  // 1-2. Swipe cues & joined ledger rating bars (no ALL-CAPS stamps, no full-card wash)
  assert.match(css, /\.lm-swipe-stamp\s*\{[\s\S]*text-transform:\s*none;/, 'Swipe gesture pill must use refined sentence case, never ALL CAPS');
  assert.match(css, /\.lm-rate-grid\s*\{[\s\S]*gap:\s*0;[\s\S]*border:\s*1px solid var\(--border\);/, 'Exam 3-tier grading must use cohesive hairline ledger bar');
  assert.match(css, /\.lm-fc-primary-dock\s*\{[\s\S]*gap:\s*0;[\s\S]*border:\s*1px solid var\(--border\);/, 'Trainer primary dock must match Exam cohesive hairline ledger bar');

  // 3. No redundant semester/range/order/language toasts; bottom-safe toast positioning
  assert.ok(!appJs.includes('Все выражения (1–216)'), 'Redundant semester switch toast must be removed');
  assert.ok(!appJs.includes('Интерфейс переключён на русский'), 'Redundant language switch toast must be removed');
  assert.match(css, /\.lm-toast\s*\{[\s\S]*top:\s*auto;[\s\S]*bottom:\s*calc\(16px/, 'Toast must dock in bottom safe zone, never overlapping top semester switcher');

  // 4. Bespoke academic status icons & vertically balanced Latin reading box
  for (const name of ['mark-learned', 'mark-learned-on', 'mark-review', 'mark-flag', 'mark-flag-on']) {
    assert.ok(iconsJs.includes(`'${name}':`), `Missing bespoke academic icon ${name}`);
  }
  assert.match(css, /\.lm-latin-row\s*\{[\s\S]*align-items:\s*center;/, 'Latin reading row must vertically center text and audio actions');

  // 5. Gaudeamus toolbar before sticky player + zero crooked dot + zero pink box + calm warm parchment + paused state + custom 21st.dev scrubber + clean hairline word underlines
  const toolbarIdx = html.indexOf('class="lm-gaud-toolbar"');
  const playerIdx = html.indexOf('id="gaud-vocal-player"');
  assert.ok(toolbarIdx > 0 && playerIdx > toolbarIdx, 'Gaudeamus stanza toolbar must precede sticky vocal player in DOM to prevent overlap');
  assert.ok(!css.includes('.lm-gaud-line-top::before'), 'Crooked floating dot pseudo-element on .lm-gaud-line-top must be removed');
  assert.ok(!css.includes('lmGaudDotPulse'), 'Old pulsing dot keyframes must be removed');
  assert.match(css, /\.lm-gaud-line\.is-singing\s+\.lm-gaud-line-top\s*\{[\s\S]*var\(--surface-alt\)/, 'Gaudeamus active line must use calm warm neutral parchment, not heavy pink box');
  assert.match(css, /\.lm-gaud-line\.is-singing\.is-paused\s+\.lm-gaud-line-top\s*\{/, 'Gaudeamus active line must style paused state distinctly');
  assert.match(css, /\.lm-gaud-line\.is-singing\[data-play-mode="read"\]\s+\[data-gaud-read-line\]/, 'Gaudeamus reading mode must highlight speaker icon rather than vocal note icon');
  assert.match(css, /\.lm-range-input::-webkit-slider-runnable-track[\s\S]*--seek-pct/, 'Vocal scrubber must use custom optical track with --seek-pct fill');
  assert.match(css, /\.lm-range-input::-webkit-slider-thumb[\s\S]*margin-top:\s*-4px;/, 'Vocal scrubber thumb must mathematically center on 4px track');
  assert.match(css, /\.lm-word-btn\s*\{[\s\S]*text-decoration-style:\s*solid;[\s\S]*text-decoration-skip-ink:\s*auto;/, 'Interactive Gaudeamus words must use uniform solid hairline underline with skip-ink');
  assert.match(appJs, /function setScrubberFill\(/, 'app.js must sync --seek-pct on scrubber progress and input');
  assert.match(appJs, /cur\.setAttribute\('aria-current',\s*'true'\)/, 'Active Gaudeamus line must expose aria-current="true"');

  // 6. Literata diacritics calibration (line-height:1 invariant, zero mid-word break, diaeresis + caps) & RU transcription default ON without mobile hiding
  assert.match(css, /\.latin-macron-acute\s*\{[\s\S]*line-height:\s*1;/, 'Latin macron-acute wrapper must lock line-height:1 for cross-context stability');
  assert.match(css, /\.lm-diac-word\s*\{\s*white-space:\s*nowrap;\s*\}/, 'Words with inline-block macron-acute must never split mid-word');
  assert.match(css, /\.latin-macron-acute\.is-diaer::before/, 'Diaeresis+acute (poë́tĭca) must have dedicated vertical calibration');
  assert.ok(stateJs.includes('showRuTranscription: true'), 'Russian transcription must default to true');
  assert.ok(!/@media[^{]*max-width[^{]*\{[^}]*\.tr-line[^}]*display:\s*none/i.test(css), 'No mobile media query may hide .tr-line');

  // Preserve v22 touch & keyboard a11y gates
  assert.match(css, /\.lm-grade-btn:focus-visible,\s*\.lm-grade-flip:focus-visible\s*\{[\s\S]*outline-offset:\s*-2px;/, 'Trainer ledger buttons must use inset -2px focus-visible inside overflow:hidden dock');
  assert.match(css, /\.lm-audio-dock\s+\.lm-dock-btn\s*\{[\s\S]*min-width:\s*44px;\s*min-height:\s*44px;/, 'Mobile audio dock buttons must preserve >=44x44px touch targets');
  assert.match(css, /\.lm-toast-action\s*\{[\s\S]*min-height:\s*44px;/, 'Mobile toast action button must preserve >=44px touch height');
  assert.match(css, /body\.has-bottom-bar\.has-audio-dock\s+\.lm-toast\.is-top\s*\{[\s\S]*top:\s*calc\(14px/, 'Modal-open toast (.is-top) must rise into top scrim even when bottom bar and audio dock are active');
  assert.ok(appJs.includes("document.body.classList.add('has-audio-dock')"), 'Floating audio dock must toggle body.has-audio-dock for safe bottom spacing');
  assert.ok(appJs.includes('setActiveSingingHighlight(step ? step.singKey : null, \'read\')'), 'Gaudeamus stanza reading must pass explicit read mode');
  assert.ok(appJs.includes("!(stNow.activeKind === 'speech-mp3' && app.activeSingingMode === 'read')"), 'Idle vocal player UI refresh must preserve active Gaudeamus read-mode highlight');
  assert.match(css, /\.latin-macron-acute\.is-diaer\.is-cap::before\s*\{/, 'Uppercase diaeresis+acute must not be overridden by lowercase .is-diaer');
});

test('LatinSpeech playMp3Sequence handles early togglePause (AbortError & late resolve), buffering pauseForBackground, and external OS pause sync', async () => {
  const created = [];
  class DeferredPlayAudio {
    constructor(src) {
      this.src = src;
      this.paused = true;
      this.ended = false;
      this.currentTime = 0;
      this.duration = 40;
      this.readyState = 2;
      this._pending = null;
      created.push(this);
    }
    play() {
      return new Promise((resolve, reject) => {
        this._pending = { resolve, reject };
      });
    }
    pause() {
      this.paused = true;
      if (typeof this.onpause === 'function') this.onpause();
    }
    resolvePlay() {
      this.paused = false;
      if (this._pending) {
        const { resolve } = this._pending;
        this._pending = null;
        resolve();
      }
      if (typeof this.onplay === 'function') this.onplay();
    }
    rejectAbort() {
      if (this._pending) {
        const { reject } = this._pending;
        this._pending = null;
        const err = new Error('The play() request was interrupted by a call to pause().');
        err.name = 'AbortError';
        reject(err);
      }
    }
  }

  let hideCalls = 0;
  const pauseEvents = [];
  const stepEvents = [];
  const ctrl = LatinSpeech.createController({
    AudioCtor: DeferredPlayAudio,
    synth: { getVoices: () => [], cancel() {}, speak() {} },
    UtteranceCtor: class {},
    onHideBar: () => { hideCalls++; },
    onPauseState: (p) => pauseEvents.push(p),
    onVocalUpdate: () => {}
  });

  // Case 1: Early pause during playMp3Sequence followed by AbortError must NOT kill sequence or hide dock
  ctrl.playMp3Sequence([
    { src: './audio/gaud-read/s1-l1.mp3', label: '1.1', singKey: '1:1' },
    { src: './audio/gaud-read/s1-l2.mp3', label: '1.2', singKey: '1:2' }
  ], { onStep: (s) => stepEvents.push(s ? s.singKey : null) });
  const a1 = created[0];
  assert.equal(ctrl.togglePause(), true);
  a1.rejectAbort();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(ctrl.getState().activeKind, 'speech-mp3', 'AbortError after early pause must keep sequence active');
  assert.equal(ctrl.getState().isPaused, true);
  assert.equal(hideCalls, 0, 'AbortError after early pause must not hide audio dock');
  assert.equal(stepEvents[stepEvents.length - 1], '1:1');

  // Case 2: Early pause followed by late play() resolve must immediately re-pause audio
  ctrl.playMp3Sequence([{ src: './audio/gaud-read/s1-l1.mp3', label: '1.1', singKey: '1:1' }]);
  const a2 = created[created.length - 1];
  assert.equal(ctrl.togglePause(), true);
  a2.resolvePlay();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(a2.paused, true, 'Late play() resolve while isPaused=true must re-pause audio');
  assert.equal(ctrl.getState().isPaused, true);

  // Case 3: External OS/headset pause syncs internal isPaused cleanly
  ctrl.togglePause(); // resume
  a2.resolvePlay();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(ctrl.getState().isPaused, false);
  a2.pause(); // simulated OS/headset pause
  assert.equal(ctrl.getState().isPaused, true, 'External OS audio.onpause must sync isPaused=true');

  // Case 4: pauseForBackground during buffering vocal track pauses it cleanly
  ctrl.playGaudeamusVocal(GAUD_AUDIO.TRACKS.loc1917, { start: 0, end: 15, stanza: 1, suppressGlobalBar: true });
  const av = created[created.length - 1];
  assert.equal(av.paused, true, 'Vocal track still buffering before play() resolves');
  assert.equal(ctrl.pauseForBackground(), 'paused_vocal');
  assert.equal(ctrl.getState().isPaused, true);
  av.resolvePlay();
  await new Promise(r => setTimeout(r, 15));
  assert.equal(av.paused, true, 'Buffering vocal paused by pauseForBackground must not start playing on hidden tab');
  ctrl.stop();
});

test('Round 23 (v24): Synchronized disclosure button color/motion transitions without DOM replacement, :active color flash, or hover cascade conflicts', () => {
  const css = fs.readFileSync(path.join(ROOT, 'css/design-system.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  const iconsJs = fs.readFileSync(path.join(ROOT, 'js/icons.js'), 'utf8');
  const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  assert.ok(swJs.includes("CACHE_NAME = 'lingua-medica-v25'"), 'Service Worker must be at lingua-medica-v25');
  assert.ok(!/transition\s*:\s*all\b/i.test(css), 'CSS must never use transition: all');

  // Unified solid chip tokens & synchronized disclosure motion tokens
  assert.match(css, /--chip-bg:\s*#F6F3ED;/);
  assert.match(css, /--chip-open-hover-bg:\s*#F4DFE4;/);
  assert.match(css, /--chip-bg:\s*#1F232D;/);
  assert.match(css, /--chip-open-hover-bg:\s*#361D27;/);
  assert.match(css, /--dur-disclosure:\s*210ms;/);
  assert.match(css, /--ease-disclosure:\s*cubic-bezier\(0\.22,\s*1,\s*0\.36,\s*1\);/);

  // .lm-chip-pill uses solid --chip-bg and explicit synchronized transitions (no color-mix)
  const chipPillBlock = css.match(/\.lm-chip-pill\s*\{[^}]*\}/);
  assert.ok(chipPillBlock, '.lm-chip-pill rule must exist');
  assert.ok(!chipPillBlock[0].includes('color-mix('), '.lm-chip-pill must use solid hex token --chip-bg instead of color-mix');
  assert.match(chipPillBlock[0], /background-color\s+var\(--dur-disclosure\)\s+var\(--ease-disclosure\)/);
  assert.match(chipPillBlock[0], /border-color\s+var\(--dur-disclosure\)\s+var\(--ease-disclosure\)/);
  assert.match(chipPillBlock[0], /color\s+var\(--dur-disclosure\)\s+var\(--ease-disclosure\)/);

  // :active on disclosure chips must ONLY scale, never flash background/border color before toggle
  const chipActiveBlock = css.match(/\.lm-chip-toggle:active\s+\.lm-chip-pill,\s*\.lm-line-chip:active\s+\.lm-chip-pill\s*\{[^}]*\}/);
  assert.ok(chipActiveBlock, 'Unified :active rule for .lm-chip-toggle/.lm-line-chip must exist');
  assert.ok(!/background|border-color/i.test(chipActiveBlock[0]), 'Disclosure :active must not paint background/border before toggle');

  // Hover strictly gated to (hover: hover) and (pointer: fine), separated into :not(.is-open):hover, masked hover, and .is-open:hover
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\)\s*\{\s*\.lm-chip-toggle:not\(\.is-open\):not\(\.is-masked\):hover\s+\.lm-chip-pill/);
  assert.match(css, /\.lm-line-chip\.is-masked:not\(\.is-open\):hover\s+\.lm-chip-pill\s*\{[\s\S]*border-color:\s*var\(--border-input\);/);
  assert.match(css, /\.lm-chip-toggle\.is-open:hover\s+\.lm-chip-chev-svg[\s\S]*color:\s*var\(--accent-text\);/);
  assert.match(css, /\.lm-stage-mini-btn:not\(\.is-active\):not\(\[aria-expanded="true"\]\):not\(\.is-warn-mini\):hover/);
  assert.match(css, /\.lm-stage-mini-btn\.is-warn-mini:hover\s*\{[\s\S]*color:\s*var\(--warn\);/);
  assert.match(css, /\.lm-icon-btn\.is-active,\s*\.lm-icon-btn\[aria-expanded="true"\]\s*\{/);
  assert.match(css, /\.lm-icon-btn:active:not\(:disabled\)\s*\{\s*transform:\s*scale\(0\.975\);\s*\}/);
  const wordBtnBlock = css.match(/\.lm-word-btn\.is-selected\s*\{[^}]*\}/);
  assert.ok(wordBtnBlock && !/box-shadow/i.test(wordBtnBlock[0]), '.lm-word-btn.is-selected must animate via background-color without unanimated box-shadow');

  // Reduced motion explicitly covers disclosure pills/icons/chevrons/details
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.lm-chip-pill[\s\S]*\.lm-chip-chev-svg[\s\S]*transition:\s*none !important;/);

  // JS: no curIco.replaceWith in syncGaudeamusGlossBtnState; icon keeps safe data-ico and swaps childNodes only if changed
  assert.match(iconsJs, /hasOwnProperty\.call\(PATHS,\s*name\)/);
  assert.match(iconsJs, /data-ico="\$\{safeName\}"/);
  const syncGlossFn = appJs.slice(appJs.indexOf('function syncGaudeamusGlossBtnState'), appJs.indexOf('function closeGaudeamusGlossarySmooth'));
  assert.ok(!syncGlossFn.includes('replaceWith'), 'syncGaudeamusGlossBtnState must not replace the SVG node');
  assert.ok(syncGlossFn.includes("curIco.getAttribute('data-ico') !== wantIcon"), 'syncGaudeamusGlossBtnState must skip SVG mutation when icon name is unchanged');

  // JS: closeGaudeamusGlossarySmooth & glossToggle clear .is-selected, word buttons declare aria-expanded, and bindSmoothDetails uses .is-closing for symmetric chevron collapse
  assert.ok(appJs.includes('aria-expanded="${isSelected}"'), 'Gaudeamus interactive word buttons must declare aria-expanded');
  assert.ok((appJs.match(/\[data-gaud-word\]\.is-selected/g) || []).length >= 2, 'Both closeGaudeamusGlossarySmooth and glossToggle must clear .is-selected on words');
  assert.ok(appJs.includes("details.classList.add('is-closing')"), 'bindSmoothDetails must mark .is-closing at t=0 for synchronized chevron collapse');
  assert.match(css, /\.lm-details\[open\]:not\(\.is-closing\)\s*>\s*summary::before/);
});

test('Round 24 (v25): Circular switch thumb geometry, clean stripe-free smooth-exit toast, and zero blue tap-highlight on study cards', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css/design-system.css'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  assert.ok(swJs.includes("CACHE_NAME = 'lingua-medica-v25'"), 'Service Worker must bump cache to lingua-medica-v25');
  assert.ok(!/transition\s*:\s*all\b/i.test(css), 'CSS must never use transition: all');

  // 1. Switch thumb stays pure circle (18x18, border-radius: 50%), zero asymmetric width squish or translate3d(13px)
  const switchThumbBlock = css.match(/\.lm-switch-thumb\s*\{[^}]*\}/);
  assert.ok(switchThumbBlock, '.lm-switch-thumb rule must exist');
  assert.match(switchThumbBlock[0], /width:\s*18px;/);
  assert.match(switchThumbBlock[0], /height:\s*18px;/);
  assert.match(switchThumbBlock[0], /border-radius:\s*50%;/);
  assert.ok(!/\bwidth\s+\d+ms/.test(switchThumbBlock[0]), '.lm-switch-thumb must not transition layout width');
  assert.ok(!/\.lm-switch-thumb\s*\{\s*width:\s*21px/i.test(css), 'Asymmetric width: 21px on :active switch thumb must be removed');
  assert.ok(!/translate3d\(13px,\s*0,\s*0\)/.test(css), 'Asymmetric translate3d(13px, 0, 0) on checked :active switch thumb must be removed');

  // 2. Toast: zero left maroon stripe, uniform border, smooth exit lifecycle before DOM cleanup
  const toastBlock = css.match(/\.lm-toast\s*\{[^}]*\}/);
  const darkToastBlock = css.match(/\[data-theme="dark"\]\s*\.lm-toast\s*\{[^}]*\}/);
  assert.ok(toastBlock && !/border-left:/i.test(toastBlock[0]), 'Light toast must not have a left accent border stripe');
  assert.ok(darkToastBlock && !/border-left:/i.test(darkToastBlock[0]), 'Dark toast must not have a left accent border stripe');
  assert.ok(html.includes('<span class="lm-toast-action-pill"></span>'), 'Toast action button must use inner pill inside >=44px touch target');
  assert.match(css, /\.lm-toast\.is-exiting\s*\{/);
  assert.match(css, /\.lm-toast\.has-action\s+\.lm-toast-msg\s*\{\s*padding:\s*8px 0;\s*\}/);
  assert.match(css, /body\.has-resume-dock\s+\.lm-toast,[\s\S]*bottom:\s*84px;/, 'Desktop toast must lift to bottom:84px above #resume-bar');
  assert.match(css, /\.lm-hide-toggle:focus-visible,\s*\.lm-pop-switch:focus-visible\s*\{\s*outline:\s*none;\s*\}/, 'Button-based switches must draw a single focus-visible ring on .lm-switch-track');
  assert.ok(appJs.includes('function finalizeToastDom(instant)') && appJs.includes("ev.propertyName === 'opacity'"), 'Toast must wait for opacity transitionend before hiding action button/clearing DOM');
  assert.match(css, /\.lm-toast\.is-instant\s*\{\s*transition:\s*none !important;\s*\}/, 'Immediate toast hide must suppress transition to prevent empty ghost box fade');
  assert.ok(appJs.includes("el.classList.toggle('is-top', !!activeModalEl)"), 'Toast top/bottom position must lock at showToast() time via .is-top');
  assert.ok(appJs.includes('hideToast({ immediate: true })'), 'openModal and setTab must clear exiting toast immediately without vertical teleport');
  assert.ok(appJs.includes('el.inert = true') && appJs.includes('actBtn.tabIndex = -1'), 'Exiting toast must disable keyboard focusability during fade-out');

  // 3. Zero blue Android tap-highlight on interactive study card surfaces + palette-aligned pressed feedback
  const tapBlock = css.match(/button,\s*a,[\s\S]*?-webkit-tap-highlight-color:\s*transparent;/);
  assert.ok(tapBlock, 'Unified tap-highlight reset block must exist');
  for (const cls of ['.lm-flash-surface', '.lm-exam-surface', '.lm-card', '.lm-stage-card', '.lm-switch-row']) {
    assert.ok(tapBlock[0].includes(cls), `Tap-highlight reset must cover ${cls}`);
  }
  assert.match(css, /\.lm-flash-surface:not\(\.is-dragging\):not\(\.is-flying\):not\(:has\(button:active\)\):active/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.lm-switch-track,[\s\S]*\.lm-switch-thumb,[\s\S]*\.lm-flash-surface,/);

  // 4. Trainer grading ledger buttons must NOT show bottom colored inset underline bar
  for (const sel of [
    /\.lm-grade-btn\.is-current\.is-review\s*\{[^}]*\}/g,
    /\.lm-grade-btn\.is-current\.is-mastered\s*\{[^}]*\}/g
  ]) {
    const matches = css.match(sel) || [];
    assert.ok(matches.length >= 2, `Expected light + dark rules for ${sel}`);
    for (const blk of matches) {
      assert.ok(!/box-shadow\s*:\s*inset\s+0\s+-/i.test(blk), `Trainer grade button must not render bottom inset underline: ${blk}`);
      assert.ok(!/border-bottom/i.test(blk), `Trainer grade button must not render border-bottom underline: ${blk}`);
    }
  }
});
