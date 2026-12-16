(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GAUDEAMUS_AUDIO = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Verified Public Domain archival vocal recordings of "Gaudeamus igitur"
   * with acoustically refined & auditively verified line-by-line timestamps.
   *
   * Stanza 6 ("Vivat et res publica") intentionally has vocalAvailable: false
   * because no verified open-licensed (PD/CC) vocal recording of stanza 6
   * was available without anti-bot restrictions; spoken normative audio is
   * provided instead, with zero fabricated timestamps.
   */
  const TRACKS = {
    loc1917: {
      id: 'loc1917',
      src: './audio/gaudeamus-1917.mp3',
      duration: 186.11,
      title: 'Gaudeamus igitur (1917) — куплеты 1, 2, 3, 7',
      performer: 'Arthur Herschmann (баритон) и King’s Orchestra (дир. Edward T. King)',
      recorded: '15 февраля 1917 (Columbia A2226 / matrix 47360)',
      archive: 'Библиотека Конгресса США (National Jukebox) / Internet Archive (loc-jukebox-21451-gaudeamus-igitur)',
      archiveUrl: 'https://archive.org/details/loc-jukebox-21451-gaudeamus-igitur',
      license: 'Public Domain Mark 1.0 (17 U.S.C. § 1401)',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      stanzas: [1, 2, 3, 7]
    },
    leonhardt1902: {
      id: 'leonhardt1902',
      src: './audio/gaudeamus-1902-s45.mp3',
      duration: 77.30,
      title: 'Gaudeamus igitur (1902) — куплеты 4 и 5',
      performer: 'Robert Leonhardt (баритон) с фортепиано',
      recorded: '1902 (Gramophone 42037, matrix 2759 B; фрагмент куплетов 4–5)',
      archive: 'Коллекция Irving S. Gilmore / Internet Archive (irvinggilmore06)',
      archiveUrl: 'https://archive.org/details/irvinggilmore06',
      license: 'Public Domain Mark 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      stanzas: [4, 5]
    }
  };

  // Exact timeline per stanza.
  // Each segment maps directly to a lineNo and marks whether it is a (bis) repeat.
  const STANZAS = {
    1: {
      vocalAvailable: true,
      trackId: 'loc1917',
      start: 7.97,
      end: 45.02,
      segments: [
        { lineNo: 1, start: 7.97, end: 11.78, bis: false },
        { lineNo: 2, start: 11.78, end: 15.52, bis: false },
        { lineNo: 1, start: 15.52, end: 19.11, bis: true },
        { lineNo: 2, start: 19.11, end: 22.80, bis: true },
        { lineNo: 3, start: 22.80, end: 26.80, bis: false },
        { lineNo: 4, start: 26.80, end: 30.66, bis: false },
        { lineNo: 5, start: 30.66, end: 37.09, bis: false },
        { lineNo: 5, start: 37.09, end: 45.02, bis: true }
      ]
    },
    2: {
      vocalAvailable: true,
      trackId: 'loc1917',
      start: 50.08,
      end: 88.92,
      variantNotice: 'В записи 1917 г. строки 3–5 поются в традиционном варианте: «Vadite ad superos, transite ad inferos, ubi iam fuere».',
      segments: [
        { lineNo: 1, start: 50.08, end: 54.12, bis: false },
        { lineNo: 2, start: 54.12, end: 57.80, bis: false },
        { lineNo: 1, start: 57.80, end: 61.58, bis: true },
        { lineNo: 2, start: 61.58, end: 65.45, bis: true },
        { lineNo: 3, start: 65.45, end: 69.50, bis: false },
        { lineNo: 4, start: 69.50, end: 73.28, bis: false },
        { lineNo: 5, start: 73.28, end: 80.28, bis: false },
        { lineNo: 5, start: 80.28, end: 88.92, bis: true }
      ]
    },
    3: {
      vocalAvailable: true,
      trackId: 'loc1917',
      start: 93.88,
      end: 132.79,
      segments: [
        { lineNo: 1, start: 93.88, end: 97.61, bis: false },
        { lineNo: 2, start: 97.61, end: 101.53, bis: false },
        { lineNo: 1, start: 101.53, end: 105.30, bis: true },
        { lineNo: 2, start: 105.30, end: 109.17, bis: true },
        { lineNo: 3, start: 109.17, end: 112.95, bis: false },
        { lineNo: 4, start: 112.95, end: 117.17, bis: false },
        { lineNo: 5, start: 117.17, end: 124.47, bis: false },
        { lineNo: 5, start: 124.47, end: 132.79, bis: true }
      ]
    },
    4: {
      vocalAvailable: true,
      trackId: 'leonhardt1902',
      start: 0.81,
      end: 36.31,
      segments: [
        { lineNo: 1, start: 0.81, end: 4.71, bis: false },
        { lineNo: 2, start: 4.71, end: 8.52, bis: false },
        { lineNo: 1, start: 8.52, end: 12.21, bis: true },
        { lineNo: 2, start: 12.21, end: 15.91, bis: true },
        { lineNo: 3, start: 15.91, end: 19.71, bis: false },
        { lineNo: 4, start: 19.71, end: 23.52, bis: false },
        { lineNo: 5, start: 23.52, end: 29.39, bis: false },
        { lineNo: 5, start: 29.39, end: 36.31, bis: true }
      ]
    },
    5: {
      vocalAvailable: true,
      trackId: 'leonhardt1902',
      start: 36.95,
      end: 75.94,
      segments: [
        { lineNo: 1, start: 36.95, end: 40.78, bis: false },
        { lineNo: 2, start: 40.78, end: 44.62, bis: false },
        { lineNo: 1, start: 44.62, end: 48.40, bis: true },
        { lineNo: 2, start: 48.40, end: 52.31, bis: true },
        { lineNo: 3, start: 52.31, end: 56.08, bis: false },
        { lineNo: 4, start: 56.08, end: 59.85, bis: false },
        { lineNo: 5, start: 59.85, end: 66.60, bis: false },
        { lineNo: 5, start: 66.60, end: 75.94, bis: true }
      ]
    },
    6: {
      vocalAvailable: false,
      trackId: null,
      start: null,
      end: null,
      unavailableReason: 'Проверенная вокальная запись 6-го куплета под свободной лицензией (PD/CC) недоступна; используйте режим «Прочитать» для нормативного произношения.',
      segments: []
    },
    7: {
      vocalAvailable: true,
      trackId: 'loc1917',
      start: 138.01,
      end: 180.01,
      variantNotice: 'В записи 1917 г. в строке 2 звучит традиционный вариант «pereant osores» вместо «pereant dolores».',
      segments: [
        { lineNo: 1, start: 138.01, end: 142.09, bis: false },
        { lineNo: 2, start: 142.09, end: 145.65, bis: false },
        { lineNo: 1, start: 145.65, end: 149.59, bis: true },
        { lineNo: 2, start: 149.59, end: 153.66, bis: true },
        { lineNo: 3, start: 153.66, end: 157.71, bis: false },
        { lineNo: 4, start: 157.71, end: 161.75, bis: false },
        { lineNo: 5, start: 161.75, end: 169.18, bis: false },
        { lineNo: 5, start: 169.18, end: 180.01, bis: true }
      ]
    }
  };

  function getLineVocalRange(stanzaNo, lineNo, includeBisPair) {
    const st = STANZAS[stanzaNo];
    if (!st || !st.vocalAvailable) return null;
    const matches = st.segments.filter(s => s.lineNo === lineNo);
    if (!matches.length) return null;
    // For lines 1-2 (sung as a pair twice) or line 5 (sung twice):
    // Default returns the primary first singing; if includeBisPair && lineNo === 5, plays both repeats seamlessly.
    if (includeBisPair && lineNo === 5 && matches.length >= 2) {
      return { trackId: st.trackId, start: matches[0].start, end: matches[matches.length - 1].end, bis: true };
    }
    return { trackId: st.trackId, start: matches[0].start, end: matches[0].end, bis: false };
  }

  function findActiveSegment(trackId, timeSec) {
    for (const [sKey, st] of Object.entries(STANZAS)) {
      if (!st.vocalAvailable || st.trackId !== trackId) continue;
      for (const seg of st.segments) {
        if (timeSec >= seg.start - 0.05 && timeSec < seg.end) {
          return { stanza: Number(sKey), lineNo: seg.lineNo, bis: seg.bis, start: seg.start, end: seg.end };
        }
      }
    }
    return null;
  }

  return {
    TRACKS,
    STANZAS,
    getLineVocalRange,
    findActiveSegment
  };
}));
