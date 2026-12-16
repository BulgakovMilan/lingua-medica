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
   * with acoustically refined & auditively verified line-by-line timestamps
   * (including explicit (bis) repeats).
   *
   * Each track carries its own complete stanza/line timeline so switching
   * recordings never silently substitutes another track.
   *
   * Stanza 6 ("Vivat et res publica") currently has no directly accessible
   * open-licensed (PD/CC) vocal recording without anti-bot restrictions;
   * normative spoken audio is provided instead, with zero fabricated timestamps.
   */
  const DEFAULT_TRACK_ID = 'loc1917';
  const TRACK_ORDER = ['loc1917', 'caltech2024', 'leonhardt1902'];

  const TRACKS = {
    loc1917: {
      id: 'loc1917',
      src: './audio/gaudeamus-1917.mp3',
      duration: 186.11,
      year: '1917 г.',
      shortLabel: 'Баритон и оркестр (1917)',
      coverageLabel: 'купл. 1–3, 7',
      title: 'Gaudeamus igitur (1917) — куплеты 1, 2, 3, 7',
      performer: 'Arthur Herschmann (баритон) и King’s Orchestra (дир. Edward T. King)',
      recorded: '15 февраля 1917 (Columbia A2226 / matrix 47360)',
      archive: 'Библиотека Конгресса США (National Jukebox) / Internet Archive (loc-jukebox-21451-gaudeamus-igitur)',
      archiveUrl: 'https://archive.org/details/loc-jukebox-21451-gaudeamus-igitur',
      license: 'Public Domain Mark 1.0 (17 U.S.C. § 1401)',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      stanzas: [1, 2, 3, 7],
      timeline: {
        1: {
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
        7: {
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
      }
    },
    caltech2024: {
      id: 'caltech2024',
      src: './audio/gaudeamus-caltech-2024.mp3',
      duration: 329.56,
      year: '2024 г.',
      shortLabel: 'Хор, медь и орган (2024)',
      coverageLabel: 'купл. 1, 2, 4',
      title: 'Gaudeamus igitur (2024) — куплеты 1, 2, 4 (+ финал Alma Mater)',
      performer: 'Caltech Convocation Brass, Percussion, Organ & Caltech Glee Club (аранж. Leslie Joseph Deutsch)',
      recorded: '2024 (Caltech Commencement 2024, IMSLP #1007037; 5:30, в финале 4:12–5:18 звучит концертный куплет Alma Mater floreat)',
      archive: 'IMSLP / Petrucci Music Library (Gaudeamus Igitur, Leslie Joseph Deutsch — #1007037)',
      archiveUrl: 'https://imslp.org/wiki/Gaudeamus_Igitur_(Deutsch,_Leslie_Joseph)',
      license: 'Creative Commons Zero 1.0 (CC0 1.0)',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      stanzas: [1, 2, 4],
      timeline: {
        1: {
          start: 23.90,
          end: 64.20,
          segments: [
            { lineNo: 1, start: 23.90, end: 28.50, bis: false },
            { lineNo: 2, start: 28.50, end: 33.40, bis: false },
            { lineNo: 1, start: 33.40, end: 38.20, bis: true },
            { lineNo: 2, start: 38.20, end: 43.20, bis: true },
            { lineNo: 3, start: 43.20, end: 48.00, bis: false },
            { lineNo: 4, start: 48.00, end: 52.80, bis: false },
            { lineNo: 5, start: 52.80, end: 57.80, bis: false },
            { lineNo: 5, start: 57.80, end: 64.20, bis: true }
          ]
        },
        2: {
          start: 79.90,
          end: 136.00,
          variantNotice: 'В записи 2024 г. строки 3–4 поются в традиционном варианте «Vadite ad superos, transite in inferos» (классическое произношение v → [ў]).',
          segments: [
            { lineNo: 1, start: 79.90, end: 86.20, bis: false },
            { lineNo: 2, start: 87.30, end: 93.40, bis: false },
            { lineNo: 1, start: 94.20, end: 101.20, bis: true },
            { lineNo: 2, start: 101.50, end: 108.60, bis: true },
            { lineNo: 3, start: 108.80, end: 115.60, bis: false },
            { lineNo: 4, start: 115.60, end: 122.40, bis: false },
            { lineNo: 5, start: 122.40, end: 129.60, bis: false },
            { lineNo: 5, start: 129.60, end: 136.00, bis: true }
          ]
        },
        4: {
          start: 160.20,
          end: 234.80,
          segments: [
            { lineNo: 1, start: 160.20, end: 169.40, bis: false },
            { lineNo: 2, start: 169.50, end: 178.65, bis: false },
            { lineNo: 1, start: 178.75, end: 187.75, bis: true },
            { lineNo: 2, start: 187.85, end: 196.85, bis: true },
            { lineNo: 3, start: 196.95, end: 205.95, bis: false },
            { lineNo: 4, start: 206.05, end: 215.15, bis: false },
            { lineNo: 5, start: 215.25, end: 224.20, bis: false },
            { lineNo: 5, start: 224.20, end: 234.80, bis: true }
          ]
        }
      }
    },
    leonhardt1902: {
      id: 'leonhardt1902',
      src: './audio/gaudeamus-1902.mp3',
      duration: 117.52,
      year: '1902 г.',
      shortLabel: 'Баритон и фортепиано (1902)',
      coverageLabel: 'купл. 1, 4, 5',
      title: 'Gaudeamus igitur (1902) — куплеты 1, 4, 5',
      performer: 'Robert Leonhardt (баритон) с фортепиано',
      recorded: '1902 (Gramophone 42037, matrix 2759 B; полная запись куплетов 1, 4, 5)',
      archive: 'Коллекция Irving S. Gilmore / Internet Archive (irvinggilmore06)',
      archiveUrl: 'https://archive.org/details/irvinggilmore06',
      license: 'Public Domain Mark 1.0',
      licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
      stanzas: [1, 4, 5],
      timeline: {
        1: {
          start: 0.55,
          end: 37.30,
          segments: [
            { lineNo: 1, start: 0.55, end: 4.50, bis: false },
            { lineNo: 2, start: 4.50, end: 8.50, bis: false },
            { lineNo: 1, start: 8.50, end: 12.25, bis: true },
            { lineNo: 2, start: 12.25, end: 15.90, bis: true },
            { lineNo: 3, start: 15.90, end: 19.70, bis: false },
            { lineNo: 4, start: 19.70, end: 23.60, bis: false },
            { lineNo: 5, start: 23.60, end: 29.80, bis: false },
            { lineNo: 5, start: 29.80, end: 37.30, bis: true }
          ]
        },
        4: {
          start: 37.49,
          end: 72.99,
          segments: [
            { lineNo: 1, start: 37.49, end: 41.39, bis: false },
            { lineNo: 2, start: 41.39, end: 45.20, bis: false },
            { lineNo: 1, start: 45.20, end: 48.89, bis: true },
            { lineNo: 2, start: 48.89, end: 52.59, bis: true },
            { lineNo: 3, start: 52.59, end: 56.39, bis: false },
            { lineNo: 4, start: 56.39, end: 60.20, bis: false },
            { lineNo: 5, start: 60.20, end: 66.07, bis: false },
            { lineNo: 5, start: 66.07, end: 72.99, bis: true }
          ]
        },
        5: {
          start: 73.63,
          end: 112.62,
          segments: [
            { lineNo: 1, start: 73.63, end: 77.46, bis: false },
            { lineNo: 2, start: 77.46, end: 81.30, bis: false },
            { lineNo: 1, start: 81.30, end: 85.08, bis: true },
            { lineNo: 2, start: 85.08, end: 88.99, bis: true },
            { lineNo: 3, start: 88.99, end: 92.76, bis: false },
            { lineNo: 4, start: 92.76, end: 96.53, bis: false },
            { lineNo: 5, start: 96.53, end: 103.28, bis: false },
            { lineNo: 5, start: 103.28, end: 112.62, bis: true }
          ]
        }
      }
    }
  };

  function resolveTrackId(trackId) {
    return (trackId && TRACKS[trackId]) ? trackId : DEFAULT_TRACK_ID;
  }

  function getAlternativeTracksForStanza(stanzaNo, excludeTrackId) {
    const out = [];
    for (const tid of TRACK_ORDER) {
      if (tid === excludeTrackId) continue;
      const tr = TRACKS[tid];
      if (tr && tr.timeline && tr.timeline[stanzaNo]) out.push(tid);
    }
    return out;
  }

  function getStanzaInfo(stanzaNo, trackId) {
    const tid = resolveTrackId(trackId);
    const tr = TRACKS[tid];
    const entry = tr && tr.timeline ? tr.timeline[stanzaNo] : null;
    if (entry) {
      return {
        vocalAvailable: true,
        trackId: tid,
        start: entry.start,
        end: entry.end,
        variantNotice: entry.variantNotice || null,
        segments: entry.segments,
        alternatives: getAlternativeTracksForStanza(stanzaNo, tid)
      };
    }
    const alternatives = getAlternativeTracksForStanza(stanzaNo, tid);
    return {
      vocalAvailable: false,
      trackId: tid,
      start: null,
      end: null,
      variantNotice: null,
      segments: [],
      alternatives,
      unavailableReason: alternatives.length
        ? `В выбранной записи (${tr.year}) этого куплета нет — он доступен в ${alternatives.length > 1 ? 'записях ' + alternatives.map(a => TRACKS[a].year).join(', ') : 'записи ' + TRACKS[alternatives[0]].year}`
        : 'Свободной вокальной записи 6-го куплета (PD/CC) пока нет — доступно нормативное учебное чтение.'
    };
  }

  // Backward-compatible summary map (primary track per covered stanza across verified archive)
  const STANZAS = {};
  for (let s = 1; s <= 7; s++) {
    const primary = getStanzaInfo(s, DEFAULT_TRACK_ID);
    if (primary.vocalAvailable) {
      STANZAS[s] = primary;
    } else if (primary.alternatives.length) {
      STANZAS[s] = getStanzaInfo(s, primary.alternatives[0]);
    } else {
      STANZAS[s] = primary;
    }
  }

  function getLineVocalRange(stanzaNo, lineNo, includeBisPair, trackId) {
    const st = trackId ? getStanzaInfo(stanzaNo, trackId) : STANZAS[stanzaNo];
    if (!st || !st.vocalAvailable) return null;
    const matches = st.segments.filter(s => s.lineNo === lineNo);
    if (!matches.length) return null;
    if (includeBisPair && lineNo === 5 && matches.length >= 2) {
      return { trackId: st.trackId, start: matches[0].start, end: matches[matches.length - 1].end, bis: true };
    }
    return { trackId: st.trackId, start: matches[0].start, end: matches[0].end, bis: false };
  }

  function findActiveSegment(trackId, timeSec) {
    const tr = TRACKS[trackId];
    if (!tr || !tr.timeline) return null;
    for (const [sKey, entry] of Object.entries(tr.timeline)) {
      for (const seg of entry.segments) {
        if (timeSec >= seg.start - 0.05 && timeSec < seg.end) {
          return { stanza: Number(sKey), lineNo: seg.lineNo, bis: seg.bis, start: seg.start, end: seg.end };
        }
      }
    }
    return null;
  }

  return {
    DEFAULT_TRACK_ID,
    TRACK_ORDER,
    TRACKS,
    STANZAS,
    getStanzaInfo,
    getAlternativeTracksForStanza,
    getLineVocalRange,
    findActiveSegment
  };
}));
