(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LatinSpeech = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const AUDIO_VER = 'v7';

  function formatId3(id) {
    return String(id).padStart(3, '0');
  }

  function getAphorismAudioPath(id) {
    return `./audio/la/${formatId3(id)}.mp3?${AUDIO_VER}`;
  }

  function getRuAudioPath(id) {
    return `./audio/ru/${formatId3(id)}.mp3?${AUDIO_VER}`;
  }

  function getGaudeamusReadPath(stanzaNo, lineNo) {
    return `./audio/gaud-read/s${stanzaNo}-l${lineNo}.mp3?${AUDIO_VER}`;
  }

  function pickRuVoice(voices) {
    const list = Array.isArray(voices) ? voices : [];
    const ruVoices = list.filter(v => v && /^ru([-_]|$)/i.test(String(v.lang || '')));
    if (!ruVoices.length) return null;
    return (
      ruVoices.find(v => /dmitry|pavel|yuri|maxim|aleksandr|sergey|oleg|дмитрий|павел|юрий|максим|александр|сергей|олег|\bmale\b/i.test(v.name || '')) ||
      ruVoices.find(v => /google|natural|neural|online|milena|svetlana|irina/i.test(v.name || '')) ||
      ruVoices[0]
    );
  }

  function prepareRuPhoneticSpeech(tr) {
    return String(tr || '').replace(/\u0301/g, '').toLowerCase().trim();
  }

  /**
   * Unified single-source audio engine for Lingua Medica:
   * - Plays studio pre-rendered 48 kHz male teacher MP3s (Silero v5_6_ru calm, lively male voice 'eugene',
   *   zero-clipping -18 dBFS RMS / -1.5 dBTP mastering) for:
   *   * all 216 Medical Latin aphorisms (128 kbps, 82% / 76% on short function words, explicit '+' stress),
   *   * all 35 Gaudeamus normative reading lines (128 kbps),
   *   * all 216 Russian translations (96 kbps, natural lively 96% pace).
   * - Retains optional slow mode (0.8× on cards and configurable rate in Settings) with pitch preservation.
   * - Plays real open-licensed vocal recordings for Gaudeamus (untouched originals) with exact
   *   [start, end] range playback, precision boundary stop guard, looping, seeking, and live line tracking.
   * - Uses system ru-RU speechSynthesis (preferring male Russian voices) strictly as an honest
   *   offline fallback (never falling back to en-*, de-*, or it-* voices).
   * - Strictly guarantees zero audio overlap: starting any source stops all others.
   */
  function createController(deps) {
    const synth = deps && deps.synth !== undefined
      ? deps.synth
      : (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);
    const UtteranceCtor = deps && deps.UtteranceCtor !== undefined
      ? deps.UtteranceCtor
      : (typeof SpeechSynthesisUtterance !== 'undefined' ? SpeechSynthesisUtterance : null);
    const AudioCtor = deps && deps.AudioCtor !== undefined
      ? deps.AudioCtor
      : (typeof Audio !== 'undefined' ? Audio : null);
    const getRate = (deps && deps.getRate) || (() => 1.0);
    const onShowBar = (deps && deps.onShowBar) || (() => {});
    const onHideBar = (deps && deps.onHideBar) || (() => {});
    const onPauseState = (deps && deps.onPauseState) || (() => {});
    const onVocalUpdate = (deps && deps.onVocalUpdate) || (() => {});
    const onLoopReset = (deps && deps.onLoopReset) || (() => {});
    const onNotice = (deps && deps.onNotice) || (() => {});

    let voices = [];
    let token = 0;
    let isPaused = false;
    let lastReplayFn = null;
    let activeAudio = null;
    let activeAudioKind = null; // 'speech-mp3' | 'vocal' | 'tts' | null
    let vocalRange = null; // { trackId, trackMeta, start, end, loop, stanza, lineNo }
    let vocalGuardTimer = null;
    let vocalGuardRaf = null;
    let preloadedNextAudio = null;
    const vocalAudioCache = Object.create(null);

    function applyAudioRate(audio, rate) {
      const clamped = Math.max(0.5, Math.min(1.5, Number(rate) || 1.0));
      try {
        audio.defaultPlaybackRate = clamped;
        audio.playbackRate = clamped;
        if ('preservesPitch' in audio) audio.preservesPitch = true;
        if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;
        if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = true;
      } catch (e) {}
    }

    function clearVocalGuard() {
      if (vocalGuardTimer !== null) {
        clearTimeout(vocalGuardTimer);
        vocalGuardTimer = null;
      }
      if (vocalGuardRaf !== null) {
        try {
          if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(vocalGuardRaf);
        } catch (e) {}
        vocalGuardRaf = null;
      }
    }

    function clearPreloadedNext() {
      if (preloadedNextAudio) {
        try {
          preloadedNextAudio.onended = null;
          preloadedNextAudio.onerror = null;
          preloadedNextAudio.pause();
        } catch (e) {}
        preloadedNextAudio = null;
      }
    }

    function finishOrLoopVocalBoundary(audio, myToken) {
      if (myToken !== token || !vocalRange || audio !== activeAudio) {
        clearVocalGuard();
        return true;
      }
      if (vocalRange.end === null) return false;
      const t = audio.currentTime || 0;
      if (t < vocalRange.end - 0.012) return false;

      if (vocalRange.loop) {
        clearVocalGuard();
        if (vocalRange.end - vocalRange.start <= 0.05) {
          try {
            audio.onpause = null;
            audio.onplay = null;
            audio.pause();
          } catch (e) {}
          activeAudio = null;
          activeAudioKind = null;
          vocalRange = null;
          isPaused = false;
          onHideBar();
          return true;
        }
        try { audio.currentTime = vocalRange.start; } catch (e) {}
        const tm = vocalRange.trackMeta;
        onVocalUpdate({
          active: true,
          playing: !audio.paused,
          trackId: vocalRange.trackId,
          time: vocalRange.start,
          duration: audio.duration || (tm && tm.duration) || 0,
          rangeStart: vocalRange.start,
          rangeEnd: vocalRange.end,
          stanza: vocalRange.stanza,
          lineNo: vocalRange.lineNo
        });
        // Always schedule next guard asynchronously so failed/async currentTime seek never recurses synchronously!
        const loopDelay = Math.max(60, Math.min(110, ((vocalRange.end - vocalRange.start) * 1000) - 90));
        vocalGuardTimer = setTimeout(() => {
          vocalGuardTimer = null;
          if (myToken === token && vocalRange && audio === activeAudio && !audio.paused) {
            scheduleVocalGuard(audio, myToken);
          }
        }, loopDelay);
        return true;
      }

      clearVocalGuard();
      try {
        audio.onpause = null;
        audio.onplay = null;
        audio.pause();
      } catch (e) {}
      const finishedRange = vocalRange;
      const tm = finishedRange.trackMeta;
      activeAudio = null;
      activeAudioKind = null;
      vocalRange = null;
      isPaused = false;
      onHideBar();
      onVocalUpdate({
        active: false,
        playing: false,
        trackId: finishedRange.trackId,
        time: finishedRange.end !== null ? finishedRange.end : t,
        duration: audio.duration || (tm && tm.duration) || 0,
        stanza: finishedRange.stanza,
        lineNo: null
      });
      return true;
    }

    function scheduleVocalGuard(audio, myToken) {
      clearVocalGuard();
      if (myToken !== token || !vocalRange || vocalRange.end === null || audio !== activeAudio || audio.paused) {
        return;
      }
      const remainingMs = (vocalRange.end - (audio.currentTime || 0)) * 1000;
      if (remainingMs <= 12) {
        finishOrLoopVocalBoundary(audio, myToken);
        return;
      }
      const tick = () => {
        vocalGuardTimer = null;
        vocalGuardRaf = null;
        if (myToken !== token || !vocalRange || audio !== activeAudio || audio.paused) return;
        if (!finishOrLoopVocalBoundary(audio, myToken)) {
          scheduleVocalGuard(audio, myToken);
        }
      };
      if (remainingMs > 140) {
        vocalGuardTimer = setTimeout(tick, Math.min(remainingMs - 90, 110));
      } else if (typeof requestAnimationFrame === 'function' && (typeof document === 'undefined' || !document.hidden)) {
        vocalGuardRaf = requestAnimationFrame(tick);
      } else {
        vocalGuardTimer = setTimeout(tick, 12);
      }
    }

    function refreshVoices() {
      if (!synth || typeof synth.getVoices !== 'function') {
        voices = [];
        return voices;
      }
      voices = synth.getVoices() || [];
      return voices;
    }

    function attachExternalPauseSync(audio, myToken) {
      audio.onplay = () => {
        if (myToken !== token || activeAudio !== audio) return;
        if (audio._lmPlayPending) return;
        if (isPaused) {
          isPaused = false;
          onPauseState(false);
          if (activeAudioKind === 'vocal' && vocalRange) {
            if (vocalRange.end !== null) scheduleVocalGuard(audio, myToken);
            onVocalUpdate({
              active: true,
              playing: true,
              trackId: vocalRange.trackId,
              time: audio.currentTime || 0,
              duration: audio.duration || 0,
              rangeStart: vocalRange.start,
              rangeEnd: vocalRange.end,
              stanza: vocalRange.stanza,
              lineNo: vocalRange.lineNo
            });
          }
        }
      };
      audio.onpause = () => {
        if (myToken !== token || activeAudio !== audio || audio.ended) return;
        if (!isPaused) {
          clearVocalGuard();
          isPaused = true;
          onPauseState(true);
          if (activeAudioKind === 'vocal' && vocalRange) {
            onVocalUpdate({
              active: true,
              playing: false,
              trackId: vocalRange.trackId,
              time: audio.currentTime || 0,
              duration: audio.duration || 0,
              rangeStart: vocalRange.start,
              rangeEnd: vocalRange.end,
              stanza: vocalRange.stanza,
              lineNo: vocalRange.lineNo
            });
          }
        }
      };
    }

    function stopAllAudioOnly() {
      clearVocalGuard();
      clearPreloadedNext();
      if (activeAudio) {
        try {
          activeAudio.onended = null;
          activeAudio.onerror = null;
          activeAudio.onpause = null;
          activeAudio.onplay = null;
          activeAudio.ontimeupdate = null;
          activeAudio.onloadedmetadata = null;
          activeAudio.pause();
        } catch (e) {}
        activeAudio = null;
      }
      if (synth && typeof synth.cancel === 'function') {
        try { synth.cancel(); } catch (e) {}
      }
      activeAudioKind = null;
      vocalRange = null;
      isPaused = false;
      onPauseState(false);
    }

    function stop() {
      token++;
      stopAllAudioOnly();
      onHideBar();
      onVocalUpdate({ active: false, playing: false, trackId: null, time: 0, duration: 0, stanza: null, lineNo: null });
    }

    function playMp3File(src, opts) {
      const rate = (opts && opts.rate) || getRate() || 1.0;
      const label = (opts && opts.label) || 'Произношение';
      const fallbackRuText = opts && opts.fallbackRuText;
      const suppressGlobalBar = !!(opts && opts.suppressGlobalBar);

      token++;
      const myToken = token;
      stopAllAudioOnly();

      lastReplayFn = () => playMp3File(src, opts);

      if (!AudioCtor) {
        if (fallbackRuText) return speakSystemRu(fallbackRuText, label, rate, true);
        onNotice('Воспроизведение аудио недоступно в этом окружении.');
        return { ok: false, reason: 'NO_AUDIO_API' };
      }

      const audio = new AudioCtor(src);
      audio.preload = 'auto';
      applyAudioRate(audio, rate);

      activeAudio = audio;
      activeAudioKind = 'speech-mp3';
      isPaused = false;
      attachExternalPauseSync(audio, myToken);
      if (suppressGlobalBar) onHideBar();
      else onShowBar(label);
      onPauseState(false);

      // Register Media Session metadata for lock-screen controls on mobile
      try {
        if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
          if (typeof MediaMetadata !== 'undefined') {
            navigator.mediaSession.metadata = new MediaMetadata({
              title: label,
              artist: 'Lingua Medica',
              album: (opts && opts.album) || 'Медицинская латынь'
            });
          }
          navigator.mediaSession.setActionHandler('play', () => { if (isPaused) togglePause(); });
          navigator.mediaSession.setActionHandler('pause', () => { if (!isPaused) togglePause(); });
          navigator.mediaSession.setActionHandler('seekto', null);
        }
      } catch (e) {}

      let fallbackUsed = false;
      const triggerFallbackOnce = (fromError) => {
        if (myToken !== token || fallbackUsed) return;
        fallbackUsed = true;
        try {
          audio.onended = null;
          audio.onerror = null;
          audio.onpause = null;
          audio.onplay = null;
          audio.pause();
        } catch (e) {}
        activeAudio = null;
        activeAudioKind = null;
        if (fallbackRuText) {
          if (fromError) onNotice('Аудиофайл недоступен — используется системный синтезатор.');
          speakSystemRu(fallbackRuText, label + ' (синтез)', rate, true);
        } else {
          onHideBar();
          onNotice(fromError ? 'Не удалось загрузить аудиофайл. Проверьте подключение.' : 'Браузер приостановил воспроизведение. Нажмите ещё раз.');
        }
      };

      audio.onended = () => {
        if (myToken !== token) return;
        activeAudio = null;
        activeAudioKind = null;
        isPaused = false;
        onHideBar();
      };

      audio.onerror = () => triggerFallbackOnce(true);

      try {
        audio._lmPlayPending = true;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            audio._lmPlayPending = false;
            if (myToken === token && isPaused) {
              try { audio.pause(); } catch (e) {}
            }
          }).catch((err) => {
            audio._lmPlayPending = false;
            if (myToken !== token || isPaused || (err && err.name === 'AbortError')) return;
            triggerFallbackOnce(false);
          });
        } else {
          audio._lmPlayPending = false;
        }
      } catch (e) {
        triggerFallbackOnce(true);
        return { ok: false, reason: 'PLAY_ERROR' };
      }
      return { ok: true, mode: 'mp3', src };
    }

    function playMp3Sequence(items, opts) {
      const list = Array.isArray(items) ? items : [];
      if (!list.length) return { ok: false, reason: 'EMPTY' };
      const rate = (opts && opts.rate) || getRate() || 1.0;
      const baseLabel = (opts && opts.label) || 'Чтение куплета';

      token++;
      const myToken = token;
      stopAllAudioOnly();
      lastReplayFn = () => playMp3Sequence(items, opts);

      if (!AudioCtor) {
        onNotice('Воспроизведение аудио недоступно.');
        return { ok: false, reason: 'NO_AUDIO_API' };
      }

      let idx = 0;
      const preloadStep = (nextIdx) => {
        clearPreloadedNext();
        if (nextIdx >= list.length || myToken !== token) return;
        try {
          const nextEl = new AudioCtor(list[nextIdx].src);
          nextEl.preload = 'auto';
          applyAudioRate(nextEl, rate);
          if (typeof nextEl.load === 'function') nextEl.load();
          preloadedNextAudio = nextEl;
        } catch (e) {}
      };
      const playNext = () => {
        if (myToken !== token) return;
        if (idx >= list.length) {
          clearPreloadedNext();
          activeAudio = null;
          activeAudioKind = null;
          onHideBar();
          if (opts && typeof opts.onStep === 'function') opts.onStep(null);
          return;
        }
        const curIdx = idx++;
        const step = list[curIdx];
        let audio;
        if (preloadedNextAudio && preloadedNextAudio.src && String(preloadedNextAudio.src).endsWith(step.src.replace(/^\.\//, ''))) {
          audio = preloadedNextAudio;
          preloadedNextAudio = null;
        } else {
          clearPreloadedNext();
          audio = new AudioCtor(step.src);
          audio.preload = 'auto';
        }
        applyAudioRate(audio, rate);
        activeAudio = audio;
        activeAudioKind = 'speech-mp3';
        isPaused = false;
        attachExternalPauseSync(audio, myToken);
        onShowBar(step.label || baseLabel);
        onPauseState(false);
        if (opts && typeof opts.onStep === 'function') opts.onStep(step);
        preloadStep(idx);

        audio.onended = () => {
          if (myToken !== token) return;
          playNext();
        };
        audio.onerror = () => {
          if (myToken !== token) return;
          clearPreloadedNext();
          activeAudio = null;
          activeAudioKind = null;
          onHideBar();
          if (opts && typeof opts.onStep === 'function') opts.onStep(null);
          onNotice('Не удалось загрузить один из аудиофрагментов.');
        };
        try {
          audio._lmPlayPending = true;
          const p = audio.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              audio._lmPlayPending = false;
              if (myToken === token && isPaused) {
                try { audio.pause(); } catch (e) {}
              }
            }).catch((err) => {
              audio._lmPlayPending = false;
              if (myToken !== token || isPaused || (err && err.name === 'AbortError')) return;
              clearPreloadedNext();
              activeAudio = null;
              activeAudioKind = null;
              onHideBar();
              if (opts && typeof opts.onStep === 'function') opts.onStep(null);
            });
          } else {
            audio._lmPlayPending = false;
          }
        } catch (e) {
          clearPreloadedNext();
          activeAudio = null;
          activeAudioKind = null;
          onHideBar();
          if (opts && typeof opts.onStep === 'function') opts.onStep(null);
        }
      };

      playNext();
      return { ok: true, mode: 'mp3-seq', count: list.length };
    }

    function speakSystemRu(text, label, rate, isInternalFallback) {
      if (!isInternalFallback) {
        token++;
        stopAllAudioOnly();
        lastReplayFn = () => speakSystemRu(text, label, rate, false);
      }
      const myToken = token;
      if (!synth || !UtteranceCtor) {
        onHideBar();
        onNotice('В браузере отсутствует системный синтезатор речи для перевода.');
        return { ok: false, reason: 'NO_SPEECH_API' };
      }
      const vList = voices.length ? voices : refreshVoices();
      const ruVoice = pickRuVoice(vList);
      if (!ruVoice && vList.length > 0) {
        onHideBar();
        onNotice('Русский системный голос не установлен в ОС.');
        return { ok: false, reason: 'NO_RU_VOICE' };
      }

      const u = new UtteranceCtor(String(text || '').trim());
      u.lang = 'ru-RU';
      if (ruVoice) u.voice = ruVoice;
      const baseRuRate = Number(rate) || 1.0;
      u.rate = Math.max(0.75, Math.min(1.2, Number((baseRuRate * 0.98).toFixed(2))));
      activeAudioKind = 'tts';
      isPaused = false;
      onShowBar(label || 'Перевод (RU)');
      onPauseState(false);

      u.onend = () => {
        if (myToken !== token) return;
        activeAudioKind = null;
        isPaused = false;
        onHideBar();
      };
      u.onerror = () => {
        if (myToken !== token) return;
        activeAudioKind = null;
        isPaused = false;
        onHideBar();
      };
      try {
        synth.speak(u);
      } catch (e) {
        onHideBar();
        return { ok: false, reason: 'SPEAK_ERROR' };
      }
      return { ok: true, mode: 'tts' };
    }

    function playAphorism(item, slow, opts) {
      if (!item || item.id == null) return { ok: false, reason: 'NO_ITEM' };
      const prefRate = getRate() || 1.0;
      const baseRate = slow ? Math.min(0.8, prefRate) : prefRate;
      const mask = !!(opts && opts.maskLabel);
      const textTitle = mask ? `#${item.id} · Латинское произношение` : item.plain;
      const label = (slow ? 'Медленно: ' : '') + textTitle;
      return playMp3File(getAphorismAudioPath(item.id), {
        rate: baseRate,
        label,
        fallbackRuText: prepareRuPhoneticSpeech(item.tr)
      });
    }

    function playRuTranslation(item, slow, opts) {
      if (!item || item.id == null) return { ok: false, reason: 'NO_ITEM' };
      const prefRate = getRate() || 1.0;
      const baseRate = slow ? Math.min(0.8, prefRate) : prefRate;
      const label = (opts && opts.label) || ((slow ? 'Медленно: ' : '') + `#${item.id} · Перевод`);
      return playMp3File(getRuAudioPath(item.id), {
        rate: baseRate,
        label,
        album: 'Перевод (RU)',
        fallbackRuText: item.ru
      });
    }

    function playGaudeamusLineRead(stanzaNo, lineObj, slow, opts) {
      if (!lineObj) return { ok: false, reason: 'NO_LINE' };
      const prefRate = getRate() || 1.0;
      const baseRate = slow ? Math.min(0.8, prefRate) : prefRate;
      const mask = !!(opts && opts.maskLabel);
      const label = mask
        ? `Чтение: Куплет ${stanzaNo}, строка ${lineObj.lineNo}`
        : `Чтение ${stanzaNo}.${lineObj.lineNo}: ${lineObj.latin}`;
      return playMp3File(getGaudeamusReadPath(stanzaNo, lineObj.lineNo), {
        rate: baseRate,
        label,
        fallbackRuText: prepareRuPhoneticSpeech(lineObj.normativeTr || lineObj.tr)
      });
    }

    function playGaudeamusVocal(trackMeta, rangeOpts) {
      if (!trackMeta || !trackMeta.src) return { ok: false, reason: 'NO_TRACK' };
      token++;
      const myToken = token;
      stopAllAudioOnly();

      const startSec = rangeOpts && typeof rangeOpts.start === 'number' ? Math.max(0, rangeOpts.start) : 0;
      const endSec = rangeOpts && typeof rangeOpts.end === 'number' ? rangeOpts.end : null;
      const loop = !!(rangeOpts && rangeOpts.loop);
      const suppressGlobalBar = !!(rangeOpts && rangeOpts.suppressGlobalBar);
      const label = (rangeOpts && rangeOpts.label) || trackMeta.title || 'Gaudeamus (вокал)';

      lastReplayFn = () => playGaudeamusVocal(trackMeta, rangeOpts);

      if (!AudioCtor) {
        onNotice('Воспроизведение аудио недоступно.');
        return { ok: false, reason: 'NO_AUDIO_API' };
      }

      let audio = vocalAudioCache[trackMeta.id];
      if (!audio || audio._lmSrc !== trackMeta.src) {
        audio = new AudioCtor(trackMeta.src);
        audio._lmSrc = trackMeta.src;
        audio.preload = 'auto';
        vocalAudioCache[trackMeta.id] = audio;
      }
      activeAudio = audio;
      activeAudioKind = 'vocal';
      vocalRange = {
        trackId: trackMeta.id,
        trackMeta,
        start: startSec,
        end: endSec,
        loop,
        stanza: rangeOpts && rangeOpts.stanza ? rangeOpts.stanza : null,
        lineNo: rangeOpts && rangeOpts.lineNo ? rangeOpts.lineNo : null
      };
      isPaused = false;
      attachExternalPauseSync(audio, myToken);
      if (suppressGlobalBar) onHideBar();
      else onShowBar(label);
      onPauseState(false);

      // Register Media Session metadata for lock-screen controls on mobile
      try {
        if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
          if (typeof MediaMetadata !== 'undefined') {
            navigator.mediaSession.metadata = new MediaMetadata({
              title: label,
              artist: trackMeta.performer || 'Lingua Medica',
              album: 'Gaudeamus igitur'
            });
          }
          navigator.mediaSession.setActionHandler('play', () => { if (isPaused) togglePause(); });
          navigator.mediaSession.setActionHandler('pause', () => { if (!isPaused) togglePause(); });
          navigator.mediaSession.setActionHandler('seekto', (d) => {
            if (d && typeof d.seekTime === 'number') seekVocal(d.seekTime);
          });
        }
      } catch (e) {}

      let startedVocal = false;
      const seekAndPlay = () => {
        if (myToken !== token || startedVocal) return;
        startedVocal = true;
        try {
          if (Math.abs((audio.currentTime || 0) - startSec) > 0.02) {
            audio.currentTime = startSec;
          }
        } catch (e) {}
        try {
          audio._lmPlayPending = true;
          const p = audio.play();
          scheduleVocalGuard(audio, myToken);
          if (p && typeof p.then === 'function') {
            p.then(() => {
              audio._lmPlayPending = false;
              if (myToken !== token || activeAudio !== audio) return;
              if (isPaused) {
                try { audio.pause(); } catch (e) {}
                clearVocalGuard();
                return;
              }
              if (vocalRange && !audio.paused) {
                scheduleVocalGuard(audio, myToken);
              }
            }).catch((err) => {
              audio._lmPlayPending = false;
              if (myToken !== token || isPaused || (err && err.name === 'AbortError')) return;
              clearVocalGuard();
              onNotice('Нажмите «Воспроизвести» ещё раз, если браузер ограничил автозапуск.');
            });
          } else {
            audio._lmPlayPending = false;
          }
        } catch (e) {}
      };

      audio.onloadedmetadata = () => {
        if (myToken !== token) return;
        if (startSec > 0 && !startedVocal) {
          try { audio.currentTime = startSec; } catch (e) {}
        }
        seekAndPlay();
        onVocalUpdate({
          active: true,
          playing: !audio.paused,
          trackId: trackMeta.id,
          time: audio.currentTime || startSec,
          duration: audio.duration || trackMeta.duration || 0,
          rangeStart: startSec,
          rangeEnd: endSec,
          stanza: vocalRange ? vocalRange.stanza : null,
          lineNo: vocalRange ? vocalRange.lineNo : null
        });
      };

      audio.ontimeupdate = () => {
        if (myToken !== token || !vocalRange) return;
        if (finishOrLoopVocalBoundary(audio, myToken)) return;
        const t = audio.currentTime || 0;
        if (vocalRange.end !== null && !audio.paused && vocalGuardTimer === null && vocalGuardRaf === null) {
          scheduleVocalGuard(audio, myToken);
        }
        onVocalUpdate({
          active: true,
          playing: !audio.paused,
          trackId: trackMeta.id,
          time: t,
          duration: audio.duration || trackMeta.duration || 0,
          rangeStart: vocalRange.start,
          rangeEnd: vocalRange.end,
          stanza: vocalRange.stanza,
          lineNo: vocalRange.lineNo
        });
      };

      audio.onended = () => {
        if (myToken !== token) return;
        clearVocalGuard();
        if (vocalRange && vocalRange.loop) {
          try {
            audio.currentTime = vocalRange.start;
            const rp = audio.play();
            scheduleVocalGuard(audio, myToken);
            if (rp && typeof rp.catch === 'function') rp.catch(() => {});
            return;
          } catch (e) {}
        }
        activeAudio = null;
        activeAudioKind = null;
        vocalRange = null;
        onHideBar();
        onVocalUpdate({ active: false, playing: false, trackId: trackMeta.id, time: 0, duration: trackMeta.duration || 0, stanza: null, lineNo: null });
      };

      audio.onerror = () => {
        if (myToken !== token) return;
        clearVocalGuard();
        delete vocalAudioCache[trackMeta.id];
        activeAudio = null;
        activeAudioKind = null;
        vocalRange = null;
        onHideBar();
        onNotice('Не удалось загрузить вокальную запись гимна. Проверьте подключение.');
        onVocalUpdate({ active: false, playing: false, trackId: null, time: 0, duration: 0, stanza: null, lineNo: null });
      };

      // If metadata is already ready (or fake test Audio without readyState), start immediately;
      // otherwise wait for onloadedmetadata when startSec > 0 so 0:00 does not flash audibly.
      if (startSec <= 0 || typeof audio.readyState !== 'number' || audio.readyState >= 1) {
        seekAndPlay();
      } else {
        try { if (typeof audio.load === 'function') audio.load(); } catch (e) {}
      }
      return { ok: true, mode: 'vocal', trackId: trackMeta.id, start: startSec, end: endSec };
    }

    function seekVocal(timeSec, fallbackTrackMeta, fallbackOpts) {
      if (!activeAudio || activeAudioKind !== 'vocal') {
        if (fallbackTrackMeta && fallbackTrackMeta.src) {
          return playGaudeamusVocal(fallbackTrackMeta, Object.assign({
            start: Math.max(0, Number(timeSec) || 0),
            end: null,
            loop: false,
            suppressGlobalBar: true
          }, fallbackOpts || {}));
        }
        return false;
      }
      const dur = activeAudio.duration || 0;
      const clamped = Math.max(0, dur ? Math.min(dur, timeSec) : timeSec);
      try {
        activeAudio.currentTime = clamped;
        if (vocalRange && vocalRange.end !== null && (clamped < vocalRange.start || clamped > vocalRange.end)) {
          vocalRange.start = 0;
          vocalRange.end = null;
          clearVocalGuard();
          if (vocalRange.loop) {
            vocalRange.loop = false;
            onLoopReset();
          }
        } else if (vocalRange && vocalRange.end !== null && !activeAudio.paused) {
          scheduleVocalGuard(activeAudio, token);
        }
        if (vocalRange) {
          onVocalUpdate({
            active: true,
            playing: !activeAudio.paused,
            trackId: vocalRange.trackId,
            time: clamped,
            duration: dur,
            rangeStart: vocalRange.start,
            rangeEnd: vocalRange.end,
            stanza: vocalRange.stanza,
            lineNo: vocalRange.lineNo
          });
        }
        return true;
      } catch (e) {
        return false;
      }
    }

    function pauseForBackground() {
      if (activeAudio && activeAudioKind === 'vocal') {
        clearVocalGuard();
        if (!isPaused || !activeAudio.paused) {
          isPaused = true;
          try { activeAudio.pause(); } catch (e) {}
          onPauseState(true);
          if (vocalRange) {
            onVocalUpdate({
              active: true,
              playing: false,
              trackId: vocalRange.trackId,
              time: activeAudio.currentTime || 0,
              duration: activeAudio.duration || 0,
              rangeStart: vocalRange.start,
              rangeEnd: vocalRange.end,
              stanza: vocalRange.stanza,
              lineNo: vocalRange.lineNo
            });
          }
        }
        return 'paused_vocal';
      }
      if (activeAudioKind) stop();
      return 'stopped';
    }

    function setVocalLoop(loopBool) {
      if (vocalRange) vocalRange.loop = !!loopBool;
    }

    function togglePause() {
      if (activeAudio && (activeAudioKind === 'speech-mp3' || activeAudioKind === 'vocal')) {
        if (isPaused) {
          const resumeToken = token;
          const resumedAudio = activeAudio;
          isPaused = false;
          try {
            resumedAudio._lmPlayPending = true;
            const p = resumedAudio.play();
            if (activeAudioKind === 'vocal' && vocalRange && vocalRange.end !== null) {
              scheduleVocalGuard(resumedAudio, resumeToken);
            }
            if (p && typeof p.then === 'function') {
              p.then(() => {
                resumedAudio._lmPlayPending = false;
                if (resumeToken !== token || activeAudio !== resumedAudio) return;
                if (isPaused) {
                  try { resumedAudio.pause(); } catch (e) {}
                  clearVocalGuard();
                  return;
                }
                if (activeAudioKind === 'vocal' && vocalRange && vocalRange.end !== null && !resumedAudio.paused) {
                  scheduleVocalGuard(resumedAudio, resumeToken);
                }
              }).catch((err) => {
                resumedAudio._lmPlayPending = false;
                if (resumeToken !== token || activeAudio !== resumedAudio) return;
                if (isPaused && err && err.name === 'AbortError') return;
                clearVocalGuard();
                isPaused = true;
                onPauseState(true);
                if (activeAudioKind === 'vocal' && vocalRange) {
                  onVocalUpdate({
                    active: true,
                    playing: false,
                    trackId: vocalRange.trackId,
                    time: resumedAudio.currentTime || 0,
                    duration: resumedAudio.duration || 0,
                    rangeStart: vocalRange.start,
                    rangeEnd: vocalRange.end,
                    stanza: vocalRange.stanza,
                    lineNo: vocalRange.lineNo
                  });
                }
              });
            } else {
              resumedAudio._lmPlayPending = false;
            }
          } catch (e) {
            clearVocalGuard();
            isPaused = true;
          }
        } else {
          clearVocalGuard();
          try { activeAudio.pause(); } catch (e) {}
          isPaused = true;
        }
        onPauseState(isPaused);
        if (activeAudioKind === 'vocal' && vocalRange) {
          onVocalUpdate({
            active: true,
            playing: !isPaused,
            trackId: vocalRange.trackId,
            time: activeAudio.currentTime || 0,
            duration: activeAudio.duration || 0,
            rangeStart: vocalRange.start,
            rangeEnd: vocalRange.end,
            stanza: vocalRange.stanza,
            lineNo: vocalRange.lineNo
          });
        }
        return isPaused;
      }
      if (activeAudioKind === 'tts' && synth) {
        if (isPaused || synth.paused) {
          try { synth.resume(); } catch (e) {}
          isPaused = false;
        } else {
          try { synth.pause(); } catch (e) {}
          isPaused = true;
        }
        onPauseState(isPaused);
        return isPaused;
      }
      return false;
    }

    function repeat() {
      if (typeof lastReplayFn === 'function') lastReplayFn();
    }

    function getState() {
      return {
        activeKind: activeAudioKind,
        isPaused,
        vocalTrackId: vocalRange ? vocalRange.trackId : null,
        time: activeAudio ? (activeAudio.currentTime || 0) : 0
      };
    }

    return {
      refreshVoices,
      stop,
      playAphorism,
      playRuTranslation,
      playGaudeamusLineRead,
      playMp3File,
      playMp3Sequence,
      playGaudeamusVocal,
      seekVocal,
      setVocalLoop,
      pauseForBackground,
      speakRu: (text, label, opts) => {
        if (opts && opts.itemId) {
          return playRuTranslation({ id: opts.itemId, ru: text }, !!opts.slow, { label });
        }
        return speakSystemRu(text, label || 'Перевод (RU)', getRate() || 1.0, false);
      },
      togglePause,
      repeat,
      getState
    };
  }

  return {
    getAphorismAudioPath,
    getRuAudioPath,
    getGaudeamusReadPath,
    pickRuVoice,
    prepareRuPhoneticSpeech,
    createController
  };
}));
