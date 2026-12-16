(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LatinSpeech = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const AUDIO_VER = 'v4';

  function formatId3(id) {
    return String(id).padStart(3, '0');
  }

  function getAphorismAudioPath(id) {
    return `./audio/la/${formatId3(id)}.mp3?${AUDIO_VER}`;
  }

  function getGaudeamusReadPath(stanzaNo, lineNo) {
    return `./audio/gaud-read/s${stanzaNo}-l${lineNo}.mp3?${AUDIO_VER}`;
  }

  function pickRuVoice(voices) {
    const list = Array.isArray(voices) ? voices : [];
    const ruVoices = list.filter(v => v && /^ru([-_]|$)/i.test(String(v.lang || '')));
    if (!ruVoices.length) return null;
    return (
      ruVoices.find(v => /google|milena|svetlana|dmitry|irina|natural|neural|online/i.test(v.name || '')) ||
      ruVoices[0]
    );
  }

  function prepareRuPhoneticSpeech(tr) {
    return String(tr || '').replace(/\u0301/g, '').toLowerCase().trim();
  }

  /**
   * Unified single-source audio engine for Lingua Medica:
   * - Plays studio pre-rendered medical Latin MP3s (Silero v3_1 RU warm male voice 'aidar'
   *   with explicit '+' stress and warm mastering) for all 216 aphorisms and 35 Gaudeamus lines.
   * - Plays real Public Domain archival vocal recordings for Gaudeamus with exact
   *   [start, end] range playback, looping, seeking, and live line tracking.
   * - Uses system ru-RU speechSynthesis ONLY for Russian translations and as an honest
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
    let vocalRange = null; // { trackId, start, end, loop, stanza, lineNo }
    const vocalAudioCache = Object.create(null);

    function refreshVoices() {
      if (!synth || typeof synth.getVoices !== 'function') {
        voices = [];
        return voices;
      }
      voices = synth.getVoices() || [];
      return voices;
    }

    function stopAllAudioOnly() {
      if (activeAudio) {
        try {
          activeAudio.onended = null;
          activeAudio.onerror = null;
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
      try {
        audio.playbackRate = Math.max(0.5, Math.min(1.5, Number(rate) || 1.0));
        if ('preservesPitch' in audio) audio.preservesPitch = true;
      } catch (e) {}

      activeAudio = audio;
      activeAudioKind = 'speech-mp3';
      isPaused = false;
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
        const p = audio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => triggerFallbackOnce(false));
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
      const playNext = () => {
        if (myToken !== token) return;
        if (idx >= list.length) {
          activeAudio = null;
          activeAudioKind = null;
          onHideBar();
          if (opts && typeof opts.onStep === 'function') opts.onStep(null);
          return;
        }
        const step = list[idx++];
        const audio = new AudioCtor(step.src);
        try {
          audio.playbackRate = Math.max(0.5, Math.min(1.5, Number(rate) || 1.0));
          if ('preservesPitch' in audio) audio.preservesPitch = true;
        } catch (e) {}
        activeAudio = audio;
        activeAudioKind = 'speech-mp3';
        isPaused = false;
        onShowBar(step.label || baseLabel);
        onPauseState(false);
        if (opts && typeof opts.onStep === 'function') opts.onStep(step);

        audio.onended = () => {
          if (myToken !== token) return;
          playNext();
        };
        audio.onerror = () => {
          if (myToken !== token) return;
          activeAudio = null;
          activeAudioKind = null;
          onHideBar();
          if (opts && typeof opts.onStep === 'function') opts.onStep(null);
          onNotice('Не удалось загрузить один из аудиофрагментов.');
        };
        try {
          const p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (myToken !== token) return;
              activeAudio = null;
              activeAudioKind = null;
              onHideBar();
              if (opts && typeof opts.onStep === 'function') opts.onStep(null);
            });
          }
        } catch (e) {
          activeAudio = null;
          activeAudioKind = null;
          onHideBar();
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
      u.rate = Math.max(0.6, Math.min(1.3, Number(rate) || 0.95));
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
      if (!item) return { ok: false, reason: 'NO_ITEM' };
      const baseRate = slow ? 0.72 : (getRate() || 1.0);
      const mask = !!(opts && opts.maskLabel);
      const textTitle = mask ? `#${item.id} · Латинское произношение` : item.plain;
      const label = (slow ? 'Медленно: ' : '') + textTitle;
      return playMp3File(getAphorismAudioPath(item.id), {
        rate: baseRate,
        label,
        fallbackRuText: prepareRuPhoneticSpeech(item.tr)
      });
    }

    function playGaudeamusLineRead(stanzaNo, lineObj, slow, opts) {
      if (!lineObj) return { ok: false, reason: 'NO_LINE' };
      const baseRate = slow ? 0.75 : (getRate() || 1.0);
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
        start: startSec,
        end: endSec,
        loop,
        stanza: rangeOpts && rangeOpts.stanza ? rangeOpts.stanza : null,
        lineNo: rangeOpts && rangeOpts.lineNo ? rangeOpts.lineNo : null
      };
      isPaused = false;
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
          if (Math.abs((audio.currentTime || 0) - startSec) > 0.15) {
            audio.currentTime = startSec;
          }
        } catch (e) {}
        try {
          const p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (myToken !== token) return;
              onNotice('Нажмите «Воспроизвести» ещё раз, если браузер ограничил автозапуск.');
            });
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
        const t = audio.currentTime || 0;
        if (vocalRange.end !== null && t >= vocalRange.end) {
          if (vocalRange.loop) {
            try { audio.currentTime = vocalRange.start; } catch (e) {}
            return;
          }
          audio.pause();
          activeAudio = null;
          activeAudioKind = null;
          const finishedStanza = vocalRange.stanza;
          vocalRange = null;
          onHideBar();
          onVocalUpdate({
            active: false,
            playing: false,
            trackId: trackMeta.id,
            time: endSec || t,
            duration: audio.duration || trackMeta.duration || 0,
            stanza: finishedStanza,
            lineNo: null
          });
          return;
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
        if (vocalRange && vocalRange.loop) {
          try {
            audio.currentTime = vocalRange.start;
            const rp = audio.play();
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
          if (vocalRange.loop) {
            vocalRange.loop = false;
            onLoopReset();
          }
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
        if (!activeAudio.paused) {
          try { activeAudio.pause(); } catch (e) {}
          isPaused = true;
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
        if (activeAudio.paused) {
          try {
            const p = activeAudio.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (e) {}
          isPaused = false;
        } else {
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
      playGaudeamusLineRead,
      playMp3File,
      playMp3Sequence,
      playGaudeamusVocal,
      seekVocal,
      setVocalLoop,
      pauseForBackground,
      speakRu: (text, label) => speakSystemRu(text, label || 'Перевод (RU)', 0.95, false),
      togglePause,
      repeat,
      getState
    };
  }

  return {
    getAphorismAudioPath,
    getGaudeamusReadPath,
    pickRuVoice,
    prepareRuPhoneticSpeech,
    createController
  };
}));
