(function (global) {
  'use strict';

  /**
   * Lingua Medica — Structured Progressive Course (Zero Knowledge -> FFM MSU Semesters 1 & 2)
   * Semester 1 (Modules 1–4, 18 Micro-Lessons): Verified against N. V. Troshkova Decks 1–8 (2024–2025),
   * G. Vs. Petrova textbook, and verified KR1–KR4 models.
   * Semester 2 (Modules 5–6, 7 Micro-Lessons) is registered cleanly by js/course-sem2.js from verified
   * N. V. Troshkova Sem 2 Decks 1–10, 12, 14–15 (2025). See docs/CURRICULUM_SOURCES.md.
   */

  const MODULES = [
    {
      id: 'phonetics',
      semester: 1,
      num: 1,
      krTarget: 'kr1',
      title: { ru: 'Фонетика, слоги и ударение', en: 'Phonetics, Syllables & Stress' },
      shortTitle: { ru: '1. Фонетика', en: '1. Phonetics' },
      subtitle: { ru: 'От нуля до безошибочного чтения и ударения (Занятие 1 · КР1)', en: 'From zero to confident reading & stress placement (Deck 1 · KR1)' },
      lessonIds: ['1.1', '1.2', '1.3', '1.4', '1.5']
    },
    {
      id: 'nouns',
      semester: 1,
      num: 2,
      krTarget: 'kr2',
      title: { ru: 'Существительные: словарь, основа, I–V скл. и греч. сущ.', en: 'Nouns: Dictionary Form, Stems, Decl. I–V & Greek Nouns' },
      shortTitle: { ru: '2. Существительные', en: '2. Nouns I–V' },
      subtitle: { ru: 'Словарная форма, 5 падежей, основа, 3 типа III скл., греч. сущ. и формат КР2 (Занятия 2–5)', en: 'Dictionary form, 5 cases, stem, 3 types of Decl. III, Greek nouns & KR2 (Decks 2–5)' },
      lessonIds: ['2.1', '2.2', '2.3', '2.4', '2.5']
    },
    {
      id: 'adjectives',
      semester: 1,
      num: 3,
      krTarget: 'kr3',
      title: { ru: 'Прилагательные, степени сравнения и согласование', en: 'Adjectives, Comparatives & Agreement' },
      shortTitle: { ru: '3. Прилагательные', en: '3. Adjectives' },
      subtitle: { ru: 'II–I–II скл., III гласное, III согласное (сравн. ст.), субстантивы и согласование (Занятия 6–7 · КР3)', en: 'Decl. II–I–II, III vowel, III consonant (comparatives), substantives & agreement (Decks 6–7 · KR3)' },
      lessonIds: ['3.1', '3.2', '3.3', '3.4']
    },
    {
      id: 'terms',
      semester: 1,
      num: 4,
      krTarget: 'kr4',
      title: { ru: 'Анатомический термин, мышцы, предлоги и КР4', en: 'Anatomical Terms, Muscles, Prepositions & KR4' },
      shortTitle: { ru: '4. Термины (КР4)', en: '4. Terms (KR4)' },
      subtitle: { ru: 'Порядок слов, предлоги и союзы (-que), наименование мышц, словообразование и КР4 (Занятия 7–8)', en: 'Word order, prepositions & conjunctions (-que), muscles, word-formation & KR4 (Decks 7–8)' },
      lessonIds: ['4.1', '4.2', '4.3', '4.4']
    }
  ];

  const LESSONS = [
    // =========================================================================
    // MODULE 1: PHONETICS, SYLLABLES, QUANTITY & STRESS (KR1)
    // =========================================================================
    {
      id: '1.1',
      module: 'phonetics',
      estMin: 4,
      requires: [],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 1.1 · Алфавит и 4 главные ловушки согласных', en: 'Lesson 1.1 · Alphabet & 4 Core Consonant Rules' },
      shortTitle: { ru: '1.1 Согласные', en: '1.1 Consonants' },
      objective: {
        ru: 'Научиться читать ключевые согласные и сочетания (c, s, ti, qu, l) в медицинской латыни без ошибок.',
        en: 'Read key consonants and clusters (c, s, ti, qu, l) accurately in Russian/Central European medical Latin.'
      },
      motivation: {
        ru: 'В российских медвузах латынь читают по медицинской традиции: если знать эти 4 правила, вы сразу правильно прочтёте большинство анатомических терминов на первом же занятии.',
        en: 'Russian medical schools follow the medical Latin pronunciation tradition. Mastering these 4 rules immediately unlocks most anatomical terms.'
      },
      glossary: [
        {
          term: { ru: 'Гласные буквы', en: 'Vowels' },
          def: { ru: 'Всего 6 букв: a, e, i, o, u, y. Остальные буквы латинского алфавита — согласные.', en: 'Exactly 6 letters: a, e, i, o, u, y. All other Latin letters are consonants.' }
        },
        {
          term: { ru: 'Медицинская традиция', en: 'Medical Latin tradition' },
          def: { ru: 'Норма чтения в российских и европейских медвузах (например, c перед e читается [ц], а не [к]).', en: 'Pronunciation norm used in Russian/Central European medical schools (e.g., c before e = [ts], not [k]).' }
        }
      ],
      steps: [
        {
          id: '1.1-s1',
          title: { ru: 'Правило 1: Буква C — когда [ц], а когда [к]', en: 'Rule 1: Letter C — when [ts] vs [k]' },
          rule: {
            ru: 'Смотрите на букву сразу после <strong>c</strong>:<br>• перед гласными <strong>e, i, y</strong> (а также сочетаниями <strong>ae, oe</strong> — разберём в уроке 1.2) буква <strong>c</strong> читается как <strong>[ц]</strong>;<br>• в остальных случаях (перед <strong>a, o, u</strong>, перед согласной и на конце слова) — как <strong>[к]</strong>.',
            en: 'Check the letter right after <strong>c</strong>:<br>• before <strong>e, i, y</strong> (and <strong>ae, oe</strong> — covered in 1.2), <strong>c</strong> is pronounced <strong>[ts]</strong>;<br>• everywhere else (before <strong>a, o, u</strong>, before a consonant, or word-finally), it is pronounced <strong>[k]</strong>.'
          },
          table: {
            headers: [{ ru: 'Позиция c', en: 'Position of c' }, { ru: 'Звук', en: 'Sound' }, { ru: 'Примеры', en: 'Examples' }],
            rows: [
              [{ ru: 'перед e, i, y, ae, oe', en: 'before e, i, y, ae, oe' }, '[ц] / [ts]', 'cervix [цэрвикс], cicatrix [цикатрикс]'],
              [{ ru: 'перед a, o, u, согл., в конце', en: 'before a, o, u, cons., final' }, '[к] / [k]', 'costa [коста], caput [капут], crista [криста]']
            ]
          },
          worked: [
            {
              label: { ru: 'cicatrix (рубец)', en: 'cicatrix (scar)' },
              steps: [
                { ru: '1-я буква c стоит перед i → читаем [ц]: ци-.', en: '1st c stands before i → read [ts]: tsi-.' },
                { ru: '2-я буква c стоит перед a → читаем [к]: -ка-.', en: '2nd c stands before a → read [k]: -ka-.' },
                { ru: 'Итог: [цикАтрикс] — обе позиции в одном слове.', en: 'Result: [tsikÁtriks] — both positions in one word.' }
              ]
            }
          ],
          audioIds: [8, 31],
          check: {
            id: 'c-1.1-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как читаются три буквы c в слове coccyx (копчик)?', en: 'How are the three c letters pronounced in coccyx?' },
            hint: { ru: 'Проверьте, что стоит после каждой c: после 1-й — буква o, после 2-й — буква c, после 3-й — буква y.', en: 'Check the letter after each c: after the 1st is o; after the 2nd is c; after the 3rd is y.' },
            options: [
              {
                id: 'a',
                label: { ru: 'Первая и вторая [к], третья перед y → [ц]: [кОкцикс]', en: '1st & 2nd [k], 3rd before y → [ts]: [kÓktsiks]' }
              },
              {
                id: 'b',
                label: { ru: 'Все буквы c читаются как [ц]: [цОццикс]', en: 'All c letters read [ts]: [tsÓtstsiks]' },
                wrongWhy: { ru: 'Перед o и перед согласной c буква c никогда не смягчается в [ц] — там всегда звучит твёрдое [к].', en: 'Before o and before consonant c, the letter c never softens to [ts] — it stays hard [k].' }
              },
              {
                id: 'c',
                label: { ru: 'Все буквы c читаются как [к]: [кОккикс]', en: 'All c letters read [k]: [kÓkkiks]' },
                wrongWhy: { ru: 'Вы не заметили гласную y после последней c: перед e, i, y буква c в медицинской латыни всегда читается как [ц].', en: 'You missed the vowel y right after the last c: before e, i, y, medical Latin c is always [ts].' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'co- (перед o → [к]), -c- (перед согласной c → [к]), -cy- (перед y → [ц]) → [кОкцикс].', en: 'co- (before o → [k]), -c- (before c → [k]), -cy- (before y → [ts]) → [kÓktsiks].' }
          }
        },
        {
          id: '1.1-s2',
          title: { ru: 'Правило 2: Буква S между гласными и слог ti перед гласной', en: 'Rule 2: Intervocalic S and ti + vowel' },
          rule: {
            ru: '• <strong>s между двумя гласными</strong> озвончается в <strong>[з]</strong> (<em>nasus</em> [нАзус]). В начале слова, рядом с согласной или при удвоении <strong>ss</strong> остаётся <strong>[с]</strong> (<em>fossa</em> [фОсса]).<br>• <strong>ti перед гласной</strong> читается <strong>[ци]</strong> (<em>operatio</em> [опэрАцио]). <strong>Исключение:</strong> после <strong>s, t, x</strong> (или под ударением) сохраняется <strong>[ти]</strong> (<em>ostium</em> [Остиум]).',
            en: '• <strong>s between two vowels</strong> voices to <strong>[z]</strong> (<em>nasus</em>). Initially, next to a consonant, or doubled <strong>ss</strong> it stays <strong>[s]</strong> (<em>fossa</em>).<br>• <strong>ti before a vowel</strong> reads <strong>[tsi]</strong> (<em>operatio</em>). <strong>Exception:</strong> after <strong>s, t, x</strong> (or when stressed) it stays <strong>[ti]</strong> (<em>ostium</em>).'
          },
          worked: [
            {
              label: { ru: 'initium, i n (начало) vs ostium, i n (устье)', en: 'initium, i n (beginning) vs ostium, i n (opening/ostium)' },
              steps: [
                { ru: 'В initium после ti стоит гласная u, а перед ti нет s/t/x → читаем [ци]: [инИциум].', en: 'In initium, ti precedes vowel u and is NOT after s/t/x → [tsi]: [inÍtsium].' },
                { ru: 'В ostium перед ti стоит буква s → срабатывает исключение → читаем [ти]: [Остиум].', en: 'In ostium, s stands right before ti → exception triggers → [ti]: [Óstium].' }
              ]
            }
          ],
          audioIds: [1, 27, 48],
          check: {
            id: 'c-1.1-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В каком слове сочетание ti читается как [ти], а НЕ [ци]?', en: 'In which word is ti pronounced [ti] rather than [tsi]?' },
            hint: { ru: 'Проверьте букву прямо перед ti: после s, t или x сохраняется [ти].', en: 'Check the letter right before ti: after s, t, or x it stays [ti].' },
            options: [
              {
                id: 'a',
                label: { ru: 'solutio (раствор)', en: 'solutio (solution)' },
                wrongWhy: { ru: 'Перед ti стоит гласная u (не s, t, x), а после ti — гласная o. Значит, здесь обычное правило: [солю́цио].', en: 'u precedes ti (not s, t, x) and vowel o follows it, so regular [tsi] applies: [solútsio].' }
              },
              {
                id: 'b',
                label: { ru: 'mixtio (смешение)', en: 'mixtio (mixture)' }
              },
              {
                id: 'c',
                label: { ru: 'articulatio (сустав)', en: 'articulatio (joint)' },
                wrongWhy: { ru: 'Перед ti стоит гласная a, после — гласная o. Исключение s/t/x здесь не действует → [артикуля́цио].', en: 'a precedes ti and o follows it. No s/t/x precedes ti, so it reads [tsi].' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'В слове mixtio перед ti стоит буква x → срабатывает исключение (после s, t, x) → читаем [мИкстио].', en: 'In mixtio, x stands right before ti → the s/t/x exception keeps it [ti]: [míkstio].' }
          }
        },
        {
          id: '1.1-s3',
          title: { ru: 'Правило 3: Сочетания qu, gu/su, мягкое l и буквы h, j, x', en: 'Rule 3: Clusters qu, gu/su, soft l & letters h, j, x' },
          rule: {
            ru: '• <strong>qu + гласная</strong> всегда читается <strong>[кв]</strong> (<em>aqua</em> [Аква]). Буква <em>u</em> здесь согласный звук [в], а не отдельный слог!<br>• <strong>gu</strong> (особенно <em>ngu</em>) и <strong>su + гласная</strong> читаются <strong>[гв]</strong> и <strong>[св]</strong> (<em>lingua</em> [лИнгва], <em>suavis</em> [свАвис]).<br>• Буква <strong>h</strong> читается с лёгким придыханием <strong>[г’]</strong> (<em>hortus</em> [г’Ортус], <em>homo</em> [г’Омо]).<br>• Буква <strong>j</strong> читается как русское <strong>[й]</strong> (<em>major</em> [мАйор], <em>jejunum</em> [йэйУнум]).<br>• Буква <strong>l</strong> в латыни всегда произносится мягко (как русское [ль]: <em>lamina</em> [л’Амина], <em>pulmo</em> [пУльмо]).<br>• Буква <strong>x</strong> даёт двойной согласный звук <strong>[кс]</strong> (<em>apex</em> [Апэкс]).',
            en: '• <strong>qu + vowel</strong> always reads <strong>[kv]</strong> (<em>aqua</em>). The <em>u</em> is consonantal [v], not a separate syllable!<br>• <strong>gu / ngu</strong> and <strong>su + vowel</strong> read <strong>[gv] / [sv]</strong> (<em>lingua</em>, <em>suavis</em>).<br>• <strong>h</strong> is a light aspirated breath <strong>[h]</strong> (<em>hortus</em>, <em>homo</em>).<br>• <strong>j</strong> reads as palatal <strong>[y]</strong> (<em>major</em>, <em>jejunum</em>).<br>• Medical Latin <strong>l</strong> is slightly palatalized/soft (<em>lamina</em>, <em>pulmo</em>).<br>• <strong>x</strong> represents two consonants <strong>[ks]</strong> (<em>apex</em>).'
          },
          worked: [
            {
              label: { ru: 'lingua (язык) · fossa (ямка)', en: 'lingua (tongue) · fossa (fossa)' },
              steps: [
                { ru: 'В lingua после ngu идёт гласная a → читаем [нгв], а l мягко: [лИнгва].', en: 'In lingua, vowel a follows ngu → read [ngv]: [língva].' },
                { ru: 'В fossa удвоенное ss между гласными НЕ озвончается → глухое [с]: [фОсса].', en: 'In fossa, doubled ss does NOT voice to [z] → voiceless [s]: [fóssa].' }
              ]
            }
          ],
          audioIds: [14, 7],
          check: {
            id: 'c-1.1-s3',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Выберите точное медицинское произношение слов liquor (жидкость) и sanguis (кровь):', en: 'Choose the accurate medical Latin reading of liquor (fluid) and sanguis (blood):' },
            hint: { ru: 'Проверьте сочетания qu + гласная и ngu + гласная, а также мягкое l.', en: 'Check qu + vowel, ngu + vowel, and soft l.' },
            options: [
              {
                id: 'a',
                label: { ru: '[л’Икуор] · [сАнгуис]', en: '[líkuor] · [sánguis]' },
                wrongWhy: { ru: 'В сочетаниях qu и ngu перед гласной буква u читается как согласный звук [в], а не гласный [у]!', en: 'In qu and ngu before a vowel, u is consonantal [v], never syllabic vowel [u]!' }
              },
              {
                id: 'b',
                label: { ru: '[л’Иквор] · [сАнгвис]', en: '[líkvor] · [sángvis]' }
              },
              {
                id: 'c',
                label: { ru: '[л’Иквор] · [сАнгвиз]', en: '[líkvor] · [sángviz]' },
                wrongWhy: { ru: 'Конечная s в sanguis не стоит между двумя гласными, поэтому она остаётся глухой [с], а не [з].', en: 'Final s in sanguis is not between two vowels, so it stays voiceless [s], not [z].' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'qu + гласная → [кв] с мягким l ([л’Иквор]); ngu + гласная → [нгв], конечное s глухое ([сАнгвис]).', en: 'qu + vowel → [kv] ([líkvor]); ngu + vowel → [ngv] with voiceless final s ([sángvis]).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-1.1',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 1.1: выберите строку, где ВСЕ три слова прочитаны верно (cervix · fossa · digestio):', en: 'Lesson 1.1 check: pick the row where ALL three words are read accurately (cervix · fossa · digestio):' },
        hint: { ru: 'Проверьте c перед e, удвоенное ss и ti после s.', en: 'Check c before e, doubled ss, and ti after s.' },
        options: [
          {
            id: 'a',
            label: { ru: '[кЭрвикс] · [фОза] · [дигЭстио]', en: '[kérviks] · [fóza] · [digéstio]' },
            wrongWhy: { ru: 'Ошибки в первых двух словах: c перед e читается [ц], а двойное ss всегда глухое [сс], а не [з].', en: 'Two errors: c before e is [ts], and doubled ss stays voiceless [ss], never [z].' }
          },
          {
            id: 'b',
            label: { ru: '[цЭрвикс] · [фОсса] · [дигЭсцио]', en: '[tsérviks] · [fóssa] · [digéstsio]' },
            wrongWhy: { ru: 'Почти верно! Но в digestio перед ti стоит буква s — это исключение, поэтому читаем [ти], а не [ци].', en: 'Almost! In digestio, s stands right before ti — the s/t/x exception keeps it [ti], not [tsi].' }
          },
          {
            id: 'c',
            label: { ru: '[цЭрвикс] · [фОсса] · [дигЭстио]', en: '[tsérviks] · [fóssa] · [digéstio]' }
          }
        ],
        answer: 'c',
        correctWhy: { ru: 'cervix (c перед e → [ц]), fossa (двойное ss → глухое [сс]), digestio (ti после s → исключение [ти]).', en: 'cervix (c before e → [ts]), fossa (double ss → [ss]), digestio (ti after s → [ti]).' }
      }
    },

    {
      id: '1.2',
      module: 'phonetics',
      estMin: 3,
      requires: ['1.1'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 1.2 · Дифтонги и греческие диграфы', en: 'Lesson 1.2 · Diphthongs & Greek Digraphs' },
      shortTitle: { ru: '1.2 Дифтонги', en: '1.2 Diphthongs' },
      objective: {
        ru: 'Различать дифтонги (ae, oe, au, eu) и греческие диграфы (ch, ph, th, rh) и знать, сколько звуков и слогов они дают.',
        en: 'Recognize diphthongs (ae, oe, au, eu) and Greek digraphs (ch, ph, th, rh) and know how many sounds/syllables they represent.'
      },
      motivation: {
        ru: 'Огромная часть анатомии и клиники (thorax, phalanx, brachium, caecus) содержит двубуквенные сочетания. Понимание того, что две буквы дают ОДИН звук, критично для правильного подсчёта слогов в КР1.',
        en: 'Anatomy is full of two-letter combinations (thorax, phalanx, brachium, caecus). Knowing when two letters equal ONE sound is essential for syllable counting in KR1.'
      },
      glossary: [
        {
          term: { ru: 'Дифтонг', en: 'Diphthong' },
          def: { ru: 'Две гласные буквы подряд, которые произносятся слитно и образуют ОДИН слог (ae, oe, au, eu).', en: 'Two adjacent vowels pronounced as a single unit forming ONE syllable (ae, oe, au, eu).' }
        },
        {
          term: { ru: 'Трема (¨)', en: 'Diaeresis / trema (¨)' },
          def: { ru: 'Две точки над второй гласной (aë, oë): они «разбивают» дифтонг на два отдельных слога (a-er, dys-pno-e).', en: 'Two dots over the second vowel (aë, oë) splitting a diphthong into two separate syllables (a-er).' }
        },
        {
          term: { ru: 'Диграф', en: 'Digraph' },
          def: { ru: 'Две согласные буквы подряд, обозначающие ОДИН согласный звук (ch, ph, th, rh).', en: 'Two consonant letters standing for ONE single consonant sound (ch, ph, th, rh).' }
        }
      ],
      steps: [
        {
          id: '1.2-s1',
          title: { ru: 'Правило 1: Четыре дифтонга (ae, oe, au, eu) и трема', en: 'Rule 1: Four Diphthongs (ae, oe, au, eu) & Trema' },
          rule: {
            ru: '• <strong>ae</strong> и <strong>oe</strong> сливаются в один гласный звук <strong>[э]</strong> (<em>vertebrae</em> [вЭртэбрэ], <em>oedema</em> [эдЭма]).<br>• <strong>au</strong> и <strong>eu</strong> произносятся слитно в один слог: <strong>[ау]</strong> и <strong>[эу]</strong> (<em>auris</em> [Аурис], <em>pleura</em> [плЭура]).<br>• Если над <em>e</em> стоят две точки (трема <strong>aë, oë</strong>), дифтонга НЕТ — читаем раздельно в два слога: <em>aër</em> [А-эр], <em>poëtica</em> [по-Этика].',
            en: '• <strong>ae</strong> and <strong>oe</strong> merge into one vowel <strong>[e]</strong> (<em>vertebrae</em>, <em>oedema</em>).<br>• <strong>au</strong> and <strong>eu</strong> stay one syllable: <strong>[au]</strong> and <strong>[eu]</strong> (<em>auris</em>, <em>pleura</em>).<br>• Two dots (trema <strong>aë, oë</strong>) split them into two separate syllables: <em>aër</em> [a-er], <em>poëtica</em> [po-é-ti-ka].'
          },
          worked: [
            {
              label: { ru: 'caecus (слепой) — связываем с Уроком 1.1!', en: 'caecus (blind) — linking back to Lesson 1.1!' },
              steps: [
                { ru: 'Видим дифтонг ae → это звук [э] (1 слог).', en: 'Diphthong ae → single sound [e] (1 syllable).' },
                { ru: 'Первая c стоит перед ae → по правилу 1.1 читается [ц]!', en: '1st c stands before ae → by Rule 1.1 reads [ts]!' },
                { ru: 'Вторая c стоит перед u → читается [к]. Итог: [цЭкус].', en: '2nd c stands before u → reads [k]. Result: [tsékus].' }
              ]
            }
          ],
          audioIds: [4, 16],
          check: {
            id: 'c-1.2-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Примените те же правила к новому слову: как читается coeliacus (чревный, как в truncus coeliacus)?', en: 'Apply the same rules to a new word: how is coeliacus (celiac, as in truncus coeliacus) pronounced?' },
            hint: { ru: 'Проверьте три места: c перед дифтонгом oe, сам дифтонг oe и c перед u.', en: 'Check three spots: c before diphthong oe, diphthong oe itself, and c before u.' },
            options: [
              {
                id: 'a',
                label: { ru: '[коэл’Иакус]', en: '[koelíakus]' },
                wrongWhy: { ru: 'Без тремы (¨) сочетание oe не читается раздельно [оэ] — оно сливается в [э], а стоящая перед ним c превращается в [ц].', en: 'Without a trema (¨), oe merges into [e] (not [o-e]), and c before oe becomes [ts].' }
              },
              {
                id: 'b',
                label: { ru: '[цэл’Иакус]', en: '[tselíakus]' }
              },
              {
                id: 'c',
                label: { ru: '[кэл’Иакус]', en: '[kelíakus]' },
                wrongWhy: { ru: 'Дифтонг oe вы прочли верно ([э]), но забыли правило 1.1: перед oe (как и перед e, i, y, ae) буква c читается [ц], а не [к].', en: 'You read oe right ([e]), but missed Rule 1.1: c before oe reads [ts], not [k].' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'Дифтонг oe = [э], c перед oe = [ц], c перед u = [к] → [цэл’Иакус].', en: 'Diphthong oe = [e], c before oe = [ts], c before u = [k] → [tselíakus].' }
          }
        },
        {
          id: '1.2-s2',
          title: { ru: 'Правило 2: Греческие диграфы (ch, ph, th, rh) и буквы y, z', en: 'Rule 2: Greek Digraphs (ch, ph, th, rh) & Letters y, z' },
          rule: {
            ru: 'В словах греческого происхождения две буквы с <strong>h</strong> дают <strong>один</strong> звук:<br>• <strong>ch → [х]</strong> (<em>brachium</em> [брАхиум], <em>chiasma</em> [хиАзма]);<br>• <strong>ph → [ф]</strong> (<em>phalanx</em> [фАлянкс]);<br>• <strong>th → [т]</strong> (<em>thorax</em> [тОракс]);<br>• <strong>rh → [р]</strong> (<em>rhinitis</em> [ринИтис]).<br>Греческая гласная <strong>y</strong> читается как <strong>[и]</strong> (<em>myologia</em>), а <strong>z</strong> — как <strong>[з]</strong> (<em>trapezoideum</em> [трапэзоИдэум]; в правилах долготы <strong>z</strong>, как и <strong>x</strong>, считается двойной согласной!).',
            en: 'In Greek-origin medical terms, consonant + <strong>h</strong> equals <strong>ONE</strong> sound:<br>• <strong>ch → [kh/h]</strong> (<em>brachium</em>, <em>chiasma</em>);<br>• <strong>ph → [f]</strong> (<em>phalanx</em>);<br>• <strong>th → [t]</strong> (<em>thorax</em>);<br>• <strong>rh → [r]</strong> (<em>rhinitis</em>).<br>Greek vowel <strong>y</strong> reads <strong>[i]</strong>, and <strong>z</strong> reads <strong>[z]</strong> (<em>trapezoideum</em>; in syllable-quantity rules, <strong>z</strong> counts as a double consonant just like <strong>x</strong>!).'
          },
          worked: [
            {
              label: { ru: 'chiasma (перекрёст) · thorax (грудная клетка)', en: 'chiasma (chiasm) · thorax (chest)' },
              steps: [
                { ru: 'chiasma: ch = один звук [х] ([хиАзма]); thorax: th = один звук [т], x = [кс] ([тОракс]).', en: 'chiasma: ch = single sound [kh] ([khiázma]); thorax: th = single sound [t], x = [ks] ([tóraks]).' },
                { ru: 'Запомните на будущее: диграфы ch, ph, th, rh считаются ОДНОЙ согласной, когда мы будем проверять долготу слога в Уроке 1.4!', en: 'Keep in mind for Lesson 1.4: digraphs ch, ph, th, rh count as ONE single consonant when checking syllable quantity!' }
              ]
            }
          ],
          audioIds: [10, 47, 81],
          check: {
            id: 'c-1.2-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Сколько согласных звуков обозначает сочетание ph в слове phalanx (фаланга) и как оно читается?', en: 'How many consonant sounds does ph represent in phalanx, and how is it pronounced?' },
            hint: { ru: 'ph — греческий диграф.', en: 'ph is a Greek digraph.' },
            options: [
              {
                id: 'a',
                label: { ru: 'Два звука [пх]: [пхАлянкс]', en: 'Two sounds [p-h]: [phálanks]' },
                wrongWhy: { ru: 'Диграфы с h не читаются по буквам: ph всегда сливается в один согласный звук [ф].', en: 'Greek digraphs are not read letter-by-letter: ph always merges into one sound [f].' }
              },
              {
                id: 'b',
                label: { ru: 'Один звук [ф]: [фАлянкс]', en: 'One sound [f]: [fálanks]' }
              },
              {
                id: 'c',
                label: { ru: 'Один звук [п]: [пАлянкс]', en: 'One sound [p]: [pálanks]' },
                wrongWhy: { ru: 'Опускать h нельзя: th = [т], rh = [р], а ph = [ф] (от греческой буквы φ — «фи»).', en: 'h changes p to [f] (Greek letter φ): th = [t], rh = [r], but ph = [f].' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'ph — греческий диграф, обозначающий ровно один согласный звук [ф]: phalanx [фАлянкс].', en: 'ph is a Greek digraph standing for exactly one consonant sound [f]: phalanx.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-1.2',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 1.2: как правильно читаются слова brachium (плечо) и thorax (грудная клетка)?', en: 'Lesson 1.2 check: how are brachium (arm) and thorax (chest) pronounced?' },
        hint: { ru: 'Вспомните значения греческих диграфов ch и th.', en: 'Recall the sounds of Greek digraphs ch and th.' },
        options: [
          {
            id: 'a',
            label: { ru: 'brachium [брАхиум] · thorax [тОракс]', en: 'brachium [brákhium] · thorax [tóraks]' }
          },
          {
            id: 'b',
            label: { ru: 'brachium [брАчиум] · thorax [тхОракс]', en: 'brachium [bráchium] · thorax [thóraks]' },
            wrongWhy: { ru: 'В медицинской латыни ch никогда не читается по-английски [ч] — это всегда [х]; а th даёт чистое [т] без [х].', en: 'Medical Latin ch is never English [ch] — it is always [kh]; th is plain [t].' }
          },
          {
            id: 'c',
            label: { ru: 'brachium [брАкиум] · thorax [сОракс]', en: 'brachium [brákium] · thorax [sóraks]' },
            wrongWhy: { ru: 'ch читается [х] (не [к]), а th читается [т] (не английское th / [с]).', en: 'ch reads [kh] (not [k]), and th reads [t] (not English [θ/s]).' }
          }
        ],
        answer: 'a',
        correctWhy: { ru: 'ch = [х] (brachium), th = [т] и x = [кс] (thorax).', en: 'ch = [kh] (brachium), th = [t] and x = [ks] (thorax).' }
      }
    },

    {
      id: '1.3',
      module: 'phonetics',
      estMin: 3,
      requires: ['1.1', '1.2'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 1.3 · Деление на слоги и счёт с конца (3 ← 2 ← 1)', en: 'Lesson 1.3 · Syllabification & Counting From the End' },
      shortTitle: { ru: '1.3 Слоги', en: '1.3 Syllables' },
      objective: {
        ru: 'Безошибочно считать количество слогов в слове, проводить слогораздел и находить 2-й слог с конца.',
        en: 'Count syllables accurately, split syllable boundaries, and locate the 2nd syllable from the end.'
      },
      motivation: {
        ru: 'В латинском языке ударение всегда отсчитывают СПРАВА НАЛЕВО (с конца слова). Если ошибиться на один слог (например, разбить ae или qu), ударение на КР1 сразу съедет не туда.',
        en: 'Latin stress is always counted RIGHT-TO-LEFT from the end of the word. Miscounting one syllable (e.g., splitting ae or qu) breaks stress placement in KR1.'
      },
      glossary: [
        {
          term: { ru: 'Предпоследний слог (paenultima)', en: 'Penultimate syllable (paenultima)' },
          def: { ru: 'Второй слог с конца слова (под номером 2 при счёте 3 ← 2 ← 1). Именно он решает судьбу ударения.', en: 'The 2nd syllable from the end (numbered 2 in 3 ← 2 ← 1). It decides where stress lands.' }
        },
        {
          term: { ru: 'Открытый / закрытый слог', en: 'Open / closed syllable' },
          def: { ru: 'Открытый слог заканчивается на гласный (li-ga-), закрытый — на согласный (-men-tum).', en: 'An open syllable ends in a vowel (li-ga-); a closed syllable ends in a consonant (-men-tum).' }
        }
      ],
      steps: [
        {
          id: '1.3-s1',
          title: { ru: 'Правило 1: Сколько гласных и дифтонгов — столько слогов', en: 'Rule 1: Count Vowels & Diphthongs (Watch out for qu!)' },
          rule: {
            ru: 'Каждый одиночный гласный (<em>a, e, i, o, u, y</em>) И каждый дифтонг (<em>ae, oe, au, eu</em>) образуют <strong>ровно 1 слог</strong>.<br><strong>Три ловушки:</strong><br>1. Дифтонг (<em>ae, oe, au, eu</em>) = <strong>1 слог</strong>, а не 2 (но с тремой <em>aër</em> = 2 слога: <em>a-er</em>).<br>2. Буква <em>u</em> в <strong>qu + гласная</strong> (<em>a-quae-duc-tus</em>) и <strong>ngu/su + гласная</strong> (<em>lin-gua</em>) — это согласный звук [в], она слога НЕ образует!<br>3. Согласный <strong>j</strong> между гласными распределяется на оба слога как <em>j-j</em>: <em>major</em> = <em>maj-jor</em> (поэтому слог перед <em>j</em> закрытый!).',
            en: 'Each single vowel (<em>a, e, i, o, u, y</em>) AND each diphthong (<em>ae, oe, au, eu</em>) forms <strong>exactly 1 syllable</strong>.<br><strong>Three traps:</strong><br>1. A diphthong (<em>ae, oe, au, eu</em>) = <strong>1 syllable</strong> (unless marked with trema: <em>aër</em> = <em>a-er</em>, 2 syllables).<br>2. The <em>u</em> in <strong>qu + vowel</strong> (<em>a-quae-duc-tus</em>) and <strong>ngu/su + vowel</strong> (<em>lin-gua</em>) is consonantal [v] and adds NO syllable!<br>3. Intervocalic <strong>j</strong> splits across two syllables as <em>j-j</em>: <em>major</em> = <em>maj-jor</em> (closing the preceding syllable!).'
          },
          worked: [
            {
              label: { ru: 'aquaeductus (водопровод) — 4 слога, а не 6!', en: 'aquaeductus (aqueduct) — 4 syllables, not 6!' },
              steps: [
                { ru: '1-й гласный a → слог a-.', en: '1st vowel a → syllable a-.' },
                { ru: 'qu — согласный [кв] (u не слог!), ae — дифтонг [э] (1 слог!) → слог -quae-.', en: 'qu is consonantal [kv] (u is not a syllable!), ae is one diphthong → syllable -quae-.' },
                { ru: 'u в duc → -duc-; u в tus → -tus. Итого: a-quae-duc-tus = 4 слога.', en: 'u in duc → -duc-; u in tus → -tus. Total: a-quae-duc-tus = 4 syllables.' }
              ]
            }
          ],
          check: {
            id: 'c-1.3-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Сколько слогов в форме squamosae (чешуйчатой, напр. partis squamosae)?', en: 'How many syllables are in squamosae (squamous, e.g. partis squamosae)?' },
            hint: { ru: 'Помните: u в qu перед гласной не образует слога, а дифтонг ae даёт один слог.', en: 'Remember: u in qu before a vowel is non-syllabic, and ae is a single diphthong.' },
            options: [
              { id: 'a', label: { ru: '3 слога: squa-mo-sae', en: '3 syllables: squa-mo-sae' } },
              {
                id: 'b',
                label: { ru: '4 слога: squa-mo-sa-e', en: '4 syllables: squa-mo-sa-e' },
                wrongWhy: { ru: 'Вы разбили дифтонг ae на два слога (-sa-e). Без тремы (¨) ae всегда остаётся одним слогом: -sae.', en: 'You split diphthong ae into two syllables (-sa-e). Without a trema (¨), ae is always one syllable: -sae.' }
              },
              {
                id: 'c',
                label: { ru: '5 слогов: squ-a-mo-sa-e', en: '5 syllables: squ-a-mo-sa-e' },
                wrongWhy: { ru: 'Вы посчитали u в qu за отдельный слог и разбили дифтонг ae. На деле squa — один слог и sae — один слог: squa-mo-sae (3 слога).', en: 'You counted u in qu as a syllable and split diphthong ae. Together squa-mo-sae has exactly 3 syllables.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'squa (1, qu=[кв] без слога) — mo (2) — sae (3, дифтонг ae = 1 слог) → ровно 3 слога.', en: 'squa (1, qu=[kv]) — mo (2) — sae (3, diphthong ae = 1 syllable) → exactly 3 syllables.' }
          }
        },
        {
          id: '1.3-s2',
          title: { ru: 'Правило 2: Где проходит граница между слогами и как считать с конца', en: 'Rule 2: Syllable Boundaries & Right-to-Left Numbering' },
          rule: {
            ru: '• <strong>1 согласная</strong> между гласными уходит к следующему слогу (<em>a-per-tu-ra</em>).<br>• <strong>2 согласные</strong> делятся между слогами (<em>li-ga-men-tum</em>, <em>mas-to-i-de-us</em>).<br>• <strong>Неразрывные пары</strong> (уходят целиком к следующему слогу): диграфы <em>ch, ph, th, rh</em>, сочетание <em>qu</em>, а также пары из <em>b, p, d, t, g, c</em> + <em>l</em> или <em>r</em> (<em>br, tr, cr, pl</em> — например <em>ver-te-bra</em>; в Уроке 1.4 мы назовём их <em>muta cum liquida</em>).<br>• После деления нумеруем слоги <strong>справа налево</strong>: последний = <strong>1</strong>, предпоследний = <strong>2</strong>, третий с конца = <strong>3</strong>.',
            en: '• <strong>1 consonant</strong> between vowels starts the next syllable (<em>a-per-tu-ra</em>).<br>• <strong>2 consonants</strong> split across syllables (<em>li-ga-men-tum</em>, <em>mas-to-i-de-us</em>).<br>• <strong>Indivisible units</strong> move together to the next syllable: digraphs <em>ch, ph, th, rh</em>, cluster <em>qu</em>, and pairs of <em>b, p, d, t, g, c</em> + <em>l</em> or <em>r</em> (<em>br, tr, cr, pl</em>, as in <em>ver-te-bra</em>; named <em>muta cum liquida</em> in Lesson 1.4).<br>• Then number syllables <strong>right-to-left</strong>: last = <strong>1</strong>, penultimate = <strong>2</strong>, antepenultimate = <strong>3</strong>.'
          },
          worked: [
            {
              label: { ru: 'ar-te-ri-a (артерия)', en: 'ar-te-ri-a (artery)' },
              steps: [
                { ru: 'Две согласные rt делятся: ar-te-. Между e и i одна r → уходит в -ri-. Между i и a нет согласной (ia НЕ дифтонг!) → -ri-a.', en: 'rt splits as ar-te-. Single r goes to -ri-. ia is NOT a diphthong → -ri-a.' },
                { ru: 'Нумеруем с конца: a (1) ← ri (2 — предпоследний!) ← te (3) ← ar (4).', en: 'Number from end: a (1) ← ri (2 — penultimate!) ← te (3) ← ar (4).' }
              ]
            }
          ],
          check: {
            id: 'c-1.3-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Какой слог является 2-м с конца (предпоследним) в слове mastoideus (mas-to-i-de-us)?', en: 'Which syllable is the 2nd from the end (penultimate) in mastoideus (mas-to-i-de-us)?' },
            hint: { ru: 'Посчитайте справа налево от последнего слога -us: 1 = us, 2 = ?', en: 'Count right-to-left starting from -us: 1 = us, 2 = ?' },
            options: [
              {
                id: 'a',
                label: { ru: 'слог -to-', en: 'syllable -to-' },
                wrongWhy: { ru: 'Вы посчитали слева направо (2-й с начала)! В латинском слоги для ударения ВСЕГДА считаются с КОНЦА слова.', en: 'You counted left-to-right (2nd from the start)! Latin syllables are ALWAYS numbered from the END.' }
              },
              {
                id: 'b',
                label: { ru: 'слог -i-', en: 'syllable -i-' },
                wrongWhy: { ru: 'Слог -i- — это 3-й с конца (1 = us, 2 = de, 3 = i). Предпоследний — именно 2-й с конца.', en: '-i- is the 3rd from the end (1 = us, 2 = de, 3 = i). The penultimate is the 2nd from the end.' }
              },
              {
                id: 'c',
                label: { ru: 'слог -de-', en: 'syllable -de-' }
              }
            ],
            answer: 'c',
            correctWhy: { ru: 'Считаем с конца: us (1) ← de (2 — предпоследний) ← i (3) ← to (4) ← mas (5).', en: 'Counting right-to-left: us (1) ← de (2 — penultimate) ← i (3) ← to (4) ← mas (5).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-1.3',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 1.3: как правильно разделить на слоги слово phalangis (фаланги) и какой слог 2-й с конца?', en: 'Lesson 1.3 check: how does phalangis split into syllables, and which is 2nd from the end?' },
        hint: { ru: 'Диграф ph не разрывается, а две согласные ng делятся между слогами.', en: 'Digraph ph stays together, while two consonants ng split across syllables.' },
        options: [
          {
            id: 'a',
            label: { ru: 'pha-lan-gis · 2-й с конца — -lan-', en: 'pha-lan-gis · 2nd from end is -lan-' }
          },
          {
            id: 'b',
            label: { ru: 'p-ha-lan-gis · 2-й с конца — -ha-', en: 'p-ha-lan-gis · 2nd from end is -ha-' },
            wrongWhy: { ru: 'Диграф ph — один звук [ф], его нельзя разрывать; кроме того, слоги считаются с конца, а не с начала.', en: 'Digraph ph is one sound [f] and never splits; also count from the end, not the start.' }
          },
          {
            id: 'c',
            label: { ru: 'pha-la-ngis · 2-й с конца — -gis', en: 'pha-la-ngis · 2nd from end is -gis' },
            wrongWhy: { ru: 'Сочетание ng не является неразрывным (делится как lan-gis), а -gis — это 1-й (последний) слог с конца, не 2-й.', en: 'ng splits between syllables (lan-gis), and -gis is the 1st (last) syllable, not the 2nd.' }
          }
        ],
        answer: 'a',
        correctWhy: { ru: 'ph — один звук, ng делится → pha (3) — lan (2) — gis (1). 2-й с конца — закрытый слог -lan-.', en: 'ph is one sound, ng splits → pha (3) — lan (2) — gis (1). The penultimate is closed syllable -lan-.' }
      }
    },

    {
      id: '1.4',
      module: 'phonetics',
      estMin: 5,
      requires: ['1.2', '1.3'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 1.4 · Долгота и краткость 2-го слога', en: 'Lesson 1.4 · Vowel Quantity of the Penultimate Syllable' },
      shortTitle: { ru: '1.4 Долгота', en: '1.4 Quantity' },
      objective: {
        ru: 'Определять, долгий или краткий 2-й слог с конца — сначала по соседним буквам (по положению), затем по суффиксам (по природе).',
        en: 'Determine whether the penultimate syllable is long or short — first by position (neighboring letters), then by nature (medical suffixes).'
      },
      motivation: {
        ru: 'В латинских словах из 3 и более слогов ВСЁ решает один вопрос: долгий ли 2-й слог с конца? Если вы научитесь проверять его за 3 секунды, ударение в КР1 станет чистой механикой.',
        en: 'In any 3+ syllable Latin word, stress hinges on ONE question: is the penultimate syllable long or short? Mastering this makes KR1 stress mechanical.'
      },
      glossary: [
        {
          term: { ru: 'Макрон (ā) и бреве (ă)', en: 'Macron (ā) & Breve (ă)' },
          def: { ru: 'Чёрточка сверху (ā) означает долгий гласный, дужка (ă) — краткий. Это знак долготы, НЕ ударения!', en: 'A straight bar (ā) marks a long vowel; a curved arc (ă) marks a short vowel. These mark quantity, NOT stress!' }
        },
        {
          term: { ru: 'Акут (á, é, í, ó, ú)', en: 'Acute accent (á, é, í, ó, ú)' },
          def: { ru: 'Косая чёрточка сверху — учебный знак ударения в примерах (подробный алгоритм ударения — в Уроке 1.5).', en: 'Slanted mark showing the stressed syllable in examples (full stress algorithm in Lesson 1.5).' }
        },
        {
          term: { ru: 'Долгота по положению', en: 'Quantity by position' },
          def: { ru: 'Долгота или краткость, которую видно прямо по соседним буквам в слове — ничего зазубривать не нужно.', en: 'Length or shortness visible directly from adjacent letters — no dictionary lookup needed.' }
        },
        {
          term: { ru: 'Muta cum liquida', en: 'Muta cum liquida' },
          def: { ru: 'Исключение из правила «2 согласных»: смычный согласный (b, p, d, t, g, c) + плавный (l или r) — например br, tr, cr, pl. Такая пара НЕ удлиняет предыдущий слог по положению, оставляя его открытым: решает природная долгота гласного (vér-tĕ-bra, но ci-cā́-trix)!', en: 'Exception to the "2 consonants" rule: stop (b, p, d, t, g, c) + liquid (l or r), e.g. br, tr, cr, pl. It does NOT lengthen the preceding syllable by position — natural vowel quantity decides (short vér-tĕ-bra, but naturally long ci-cā́-trix)!' }
        },
        {
          term: { ru: 'Долгота по природе', en: 'Quantity by nature' },
          def: { ru: 'Собственная долгота или краткость гласного в корне/суффиксе (проверяется по словарю или списку частых медицинских суффиксов).', en: 'Inherent length/shortness of a root or suffix vowel (checked via common medical suffixes or dictionary).' }
        }
      ],
      steps: [
        {
          id: '1.4-s1',
          title: { ru: 'Правило 1: Проверка по положению (видно глазами в слове)', en: 'Rule 1: Quantity by Position (Visible Right in the Spelling)' },
          rule: {
            ru: 'Смотрим на <strong>2-й слог с конца</strong>:<br><strong>ДОЛГИЙ по положению</strong>, если:<br>• после его гласного стоят <strong>2+ согласных</strong> (<em>li-ga-mén-tum</em>: <em>nt</em>; <em>pha-lán-gis</em>: <em>ng</em>) или двойная согласная <strong>x / z</strong> (помним: диграфы <em>ch, ph, th, rh</em> — это 1 согласная!). <strong>Исключение — muta cum liquida</strong> (<em>b, p, d, t, g, c + l, r</em>, напр. <em>br, tr, cr, pl</em>): такая пара <strong>НЕ удлиняет</strong> слог по положению, оставляя его открытым — поэтому решает природная долгота гласного (краткий остаётся кратким: <em>vér-tĕ-bra, cér-ĕ-brum</em>; а природно долгий остаётся долгим: <em>ci-cā́-trix, pal-pḗ-bra</em>)!<br>• в нём стоит <strong>дифтонг</strong> (<em>ae, oe, au, eu</em>).<br><strong>КРАТКИЙ по положению</strong>, если:<br>• его гласный стоит <strong>перед другим гласным</strong> (<em>ar-té-rĭ-a</em>: <em>i</em> перед <em>a</em>; <em>mas-to-ī́-dĕ-us</em>: <em>e</em> перед <em>u</em>) или перед <em>h</em>.',
            en: 'Inspect the <strong>2nd syllable from the end</strong>:<br><strong>LONG by position</strong> if:<br>• followed by <strong>2+ consonants</strong> (<em>li-ga-mén-tum</em>: <em>nt</em>; <em>pha-lán-gis</em>: <em>ng</em>) or double consonant <strong>x / z</strong> (remember: digraphs <em>ch, ph, th, rh</em> count as 1 consonant!). <strong>Exception — muta cum liquida</strong> (<em>b, p, d, t, g, c + l, r</em>, e.g. <em>br, tr, cr, pl</em>): it does <strong>NOT lengthen</strong> by position and leaves the syllable open, so natural vowel quantity decides (a short vowel stays short: <em>vér-tĕ-bra, cér-ĕ-brum</em>; a naturally long vowel stays long: <em>ci-cā́-trix, pal-pḗ-bra</em>)!<br>• it contains a <strong>diphthong</strong> (<em>ae, oe, au, eu</em>).<br><strong>SHORT by position</strong> if:<br>• its vowel stands <strong>before another vowel</strong> (<em>ar-té-rĭ-a</em>: <em>i</em> before <em>a</em>; <em>mas-to-ī́-dĕ-us</em>: <em>e</em> before <em>u</em>) or before <em>h</em>.'
          },
          worked: [
            {
              label: { ru: 'Сравниваем 3 слова: ligamentum · vertebra · arteria', en: 'Comparing 3 words: ligamentum · vertebra · arteria' },
              steps: [
                { ru: 'li-ga-men-tum: 2-й слог -men-, после e два согласных nt (не muta cum liquida) → ДОЛГИЙ по положению.', en: 'li-ga-men-tum: penultimate -men-, nt follows e (not muta cum liquida) → LONG by position.' },
                { ru: 'ver-te-bra: 2-й слог -tĕ-, после e стоит br (b + r = muta cum liquida!) → пара не удлиняет слог, и природно краткий -ĕ- остаётся КРАТКИМ.', en: 'ver-te-bra: penultimate -tĕ-, followed by br (b + r = muta cum liquida!) → does not lengthen, so naturally short -ĕ- stays SHORT.' },
                { ru: 'ar-te-ri-a: 2-й слог -ri-, гласная i прямо перед гласной a → КРАТКИЙ по положению.', en: 'ar-te-ri-a: penultimate -ri-, vowel i right before vowel a → SHORT by position.' }
              ]
            }
          ],
          check: {
            id: 'c-1.4-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В слове cerebrum (ce-rĕ-brum, большой мозг) гласный e природно краткий. Почему 2-й слог -rĕ- НЕ стал долгим перед двумя согласными br?', en: 'In cerebrum (ce-rĕ-brum, brain), vowel e is naturally short. Why did penultimate -rĕ- NOT lengthen before the two consonants br?' },
            hint: { ru: 'Разберите пару согласных b + r после гласной e.', en: 'Examine the consonant pair b + r right after e.' },
            options: [
              {
                id: 'a',
                label: { ru: 'Потому что e стоит перед другим гласным', en: 'Because e stands before another vowel' },
                wrongWhy: { ru: 'После e стоит согласная b, а не гласная. Правило «гласный перед гласным» работает в словах вроде arteria (i перед a).', en: 'Consonant b follows e, not a vowel. Vowel-before-vowel applies to words like arteria (i before a).' }
              },
              {
                id: 'b',
                label: { ru: 'Потому что br — muta cum liquida (b + r): оно не удлиняет слог по положению, и сохраняется природная краткость ĕ', en: 'Because br is muta cum liquida (b + r): it does not lengthen by position, so natural shortness of ĕ holds' }
              },
              {
                id: 'c',
                label: { ru: 'Потому что все трёхсложные слова имеют краткий 2-й слог', en: 'Because all 3-syllable words have a short penultimate' },
                wrongWhy: { ru: 'Это неверно: например, в phalangis (pha-lán-gis) 3 слога, но 2-й слог долгий из-за ng, а в ci-cā́-trix ā долог по природе.', en: 'Not true: phalangis (pha-lán-gis) has 3 syllables yet its penultimate is long before ng, and ci-cā́-trix has naturally long ā.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'b (смычный) + r (плавный) образуют muta cum liquida: оба согласных отходят к -brum, слог -rĕ- остаётся открытым и сохраняет природную краткость (cér-ĕ-brum).', en: 'b (stop) + r (liquid) = muta cum liquida: both move to -brum, leaving -rĕ- open to keep its naturally short vowel (cér-ĕ-brum).' }
          }
        },
        {
          id: '1.4-s2',
          title: { ru: 'Правило 2: Долгота по природе — 6 главных суффиксов медицины', en: 'Rule 2: Quantity by Nature — 6 High-Yield Medical Suffixes' },
          rule: {
            ru: 'Если после гласного 2-го слога стоит <strong>1 согласный</strong> (например <em>a-per-tu-ra</em> или <em>fi-bu-la</em>), по буквам долготу не видно — выручают суффиксы, которые встречаются в сотнях анатомических слов:',
            en: 'When only <strong>1 consonant</strong> follows the penultimate vowel (e.g., <em>a-per-tu-ra</em> or <em>fi-bu-la</em>), position cannot decide — these medical suffixes tell you immediately:'
          },
          table: {
            headers: [{ ru: 'Суффикс во 2-м слоге', en: 'Penultimate suffix' }, { ru: 'Долгота', en: 'Quantity' }, { ru: 'Анатомические примеры', en: 'Anatomical examples' }],
            rows: [
              ['-ūr- (-ūra)', { ru: 'ДОЛГИЙ (—)', en: 'LONG (—)' }, 'apertū́ra, incisū́ra, sutū́ra'],
              ['-āl-, -ār-, -īn-, -ōs-', { ru: 'ДОЛГИЙ (—)', en: 'LONG (—)' }, 'dorsā́lis, ulnā́ris, pelvī́nus, petrṓsus'],
              ['-īc- (в cervīcis)', { ru: 'ДОЛГИЙ (—)', en: 'LONG (—)' }, 'cervī́cis (шеи), radī́cis (корня)'],
              ['-ŭl-, -bŭl-, -cŭl-', { ru: 'КРАТКИЙ (˘)', en: 'SHORT (˘)' }, 'múscŭlus, fíbŭla, tubércŭlum'],
              ['-ĭt- (в -ĭtas)', { ru: 'КРАТКИЙ (˘)', en: 'SHORT (˘)' }, 'cávĭtas, tuberósĭtas'],
              ['-ĭc- (прил.), -ĭn- (-mĭnis)', { ru: 'КРАТКИЙ (˘)', en: 'SHORT (˘)' }, 'acústĭcus, forámĭnis']
            ]
          },
          worked: [
            {
              label: { ru: 'apertura vs fibula vs cavitas', en: 'apertura vs fibula vs cavitas' },
              steps: [
                { ru: 'a-per-tu-ra: во 2-м слоге суффикс -ūr- → ДОЛГИЙ по природе.', en: 'a-per-tu-ra: penultimate has suffix -ūr- → LONG by nature.' },
                { ru: 'fi-bu-la: суффикс -bŭl- → КРАТКИЙ по природе.', en: 'fi-bu-la: penultimate has suffix -bŭl- → SHORT by nature.' },
                { ru: 'ca-vi-tas: суффикс -ĭtas → КРАТКИЙ по природе.', en: 'ca-vi-tas: penultimate has -ĭtas → SHORT by nature.' }
              ]
            }
          ],
          check: {
            id: 'c-1.4-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В каком слове 2-й слог с конца ДОЛГИЙ по природе?', en: 'In which word is the penultimate syllable LONG by nature?' },
            hint: { ru: 'Сравните суффиксы: -ūr- (долгий) против -cŭl- и -ĭt- (краткие).', en: 'Compare suffixes: -ūr- (long) vs -cŭl- and -ĭt- (short).' },
            options: [
              {
                id: 'a',
                label: { ru: 'tuberculum (бугорок)', en: 'tuberculum (tubercle)' },
                wrongWhy: { ru: 'Уменьшительный суффикс -cŭl- всегда КРАТКИЙ (tu-bér-cŭ-lum).', en: 'The diminutive suffix -cŭl- is always SHORT (tu-bér-cŭ-lum).' }
              },
              {
                id: 'b',
                label: { ru: 'tuberositas (бугристость)', en: 'tuberositas (tuberosity)' },
                wrongWhy: { ru: 'Суффикс -ĭtas всегда имеет краткий i во 2-м слоге (tu-be-ró-sĭ-tas).', en: 'The suffix -ĭtas always has a short penultimate i (tu-be-ró-sĭ-tas).' }
              },
              {
                id: 'c',
                label: { ru: 'sutura (шов)', en: 'sutura (suture)' }
              }
            ],
            answer: 'c',
            correctWhy: { ru: 'Суффикс -ūr- (-ūra) всегда долог по природе → su-tū́-ra.', en: 'Suffix -ūr- (-ūra) is inherently long → su-tū́-ra.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-1.4',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 1.4: выберите слово, где 2-й слог с конца ДОЛГИЙ:', en: 'Lesson 1.4 check: pick the word whose penultimate syllable is LONG:' },
        hint: { ru: 'Проверьте каждый вариант: положение (2 согласных / гласный перед гласным) и суффиксы.', en: 'Test each word for position (2 consonants / vowel before vowel) and suffix quantity.' },
        options: [
          {
            id: 'a',
            label: { ru: 'arteria (ar-te-ri-a)', en: 'arteria (ar-te-ri-a)' },
            wrongWhy: { ru: 'В -ri-a гласный i стоит перед гласным a → 2-й слог КРАТКИЙ по положению.', en: 'In -ri-a, vowel i stands before vowel a → penultimate is SHORT by position.' }
          },
          {
            id: 'b',
            label: { ru: 'fibula (fi-bu-la)', en: 'fibula (fi-bu-la)' },
            wrongWhy: { ru: 'Суффикс -bŭl- всегда КРАТКИЙ по природе (fí-bŭ-la).', en: 'Suffix -bŭl- is always SHORT by nature (fí-bŭ-la).' }
          },
          {
            id: 'c',
            label: { ru: 'aquaeductus (a-quae-duc-tus)', en: 'aquaeductus (a-quae-duc-tus)' }
          }
        ],
        answer: 'c',
        correctWhy: { ru: 'В a-quae-dúc-tus после гласного u во 2-м слоге идут два согласных ct (не muta cum liquida) → 2-й слог ДОЛГИЙ по положению.', en: 'In a-quae-dúc-tus, two consonants ct follow penultimate u → LONG by position.' }
      }
    },

    {
      id: '1.5',
      module: 'phonetics',
      estMin: 5,
      requires: ['1.3', '1.4'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 1.5 · 3-шаговый алгоритм ударения и лаборатория КР1', en: 'Lesson 1.5 · 3-Step Stress Algorithm & KR1 Lab' },
      shortTitle: { ru: '1.5 Ударение', en: '1.5 Stress Lab' },
      objective: {
        ru: 'Применять полный 3-шаговый алгоритм постановки ударения к любому анатомическому термину и проверить себя в лаборатории.',
        en: 'Apply the complete 3-step stress algorithm to any anatomical word and self-test in the interactive lab.'
      },
      motivation: {
        ru: 'Финальный шаг Модуля 1: соединяем слоги (1.3) и долготу (1.4) в одно короткое правило — после этого вы полностью готовы к КР1.',
        en: 'Final step of Module 1: combine syllables (1.3) and quantity (1.4) into one crisp rule — after this you are ready for KR1.'
      },
      glossary: [
        {
          term: { ru: 'Акут (á, é, í, ó, ú)', en: 'Acute accent (á, é, í, ó, ú)' },
          def: { ru: 'Учебный знак ударения в слове. Не путайте с макроном (ā) — макрон обозначает долготу, а акут показывает, какой слог произносить громче.', en: 'Study mark showing stressed syllable. Do not confuse with macron (ā), which marks length.' }
        },
        {
          term: { ru: 'Закон предпоследнего слога', en: 'Penultimate Law' },
          def: { ru: 'В латинском слове ударение НИКОГДА не падает на последний (1-й) слог и НИКОГДА дальше 3-го с конца.', en: 'Latin stress NEVER falls on the last syllable (1st) and NEVER further back than the 3rd from the end.' }
        }
      ],
      steps: [
        {
          id: '1.5-s1',
          title: { ru: 'Единый алгоритм ударения за 3 шага', en: 'The 3-Step Stress Algorithm' },
          rule: {
            ru: '<strong>Шаг 1.</strong> Разделите слово на слоги и посчитайте их с конца (<em>3 ← 2 ← 1</em>).<br><strong>Шаг 2.</strong> Если в слове <strong>2 слога</strong> — ударение <strong>всегда на 2-й с конца</strong> (<em>cós-ta</em>, <em>nér-vus</em>, <em>cá-put</em>).<br><strong>Шаг 3.</strong> Если слогов <strong>3 и больше</strong> — проверьте долготу <strong>2-го слога</strong>:<br>• 2-й слог <strong>ДОЛГИЙ</strong> → ударение на <strong>2-й</strong> (<em>li-ga-mén-tum</em>, <em>a-per-tū́-ra</em>);<br>• 2-й слог <strong>КРАТКИЙ</strong> → ударение переходит на <strong>3-й</strong> (<em>vér-tĕ-bra</em>, <em>tu-be-ró-sĭ-tas</em>, <em>mas-to-ī́-dĕ-us</em>).',
            en: '<strong>Step 1.</strong> Split into syllables and number from the end (<em>3 ← 2 ← 1</em>).<br><strong>Step 2.</strong> If the word has <strong>2 syllables</strong> → stress is <strong>always on the 2nd from end</strong> (<em>cós-ta</em>, <em>nér-vus</em>).<br><strong>Step 3.</strong> If <strong>3+ syllables</strong> → check the <strong>2nd syllable</strong>:<br>• 2nd is <strong>LONG</strong> → stress the <strong>2nd</strong> (<em>li-ga-mén-tum</em>, <em>a-per-tū́-ra</em>);<br>• 2nd is <strong>SHORT</strong> → stress shifts to the <strong>3rd</strong> (<em>vér-tĕ-bra</em>, <em>tu-be-ró-sĭ-tas</em>, <em>mas-to-ī́-dĕ-us</em>).'
          },
          worked: [
            {
              label: { ru: 'tuberositas (бугристость) — 5 слогов!', en: 'tuberositas (tuberosity) — 5 syllables!' },
              steps: [
                { ru: 'Шаг 1: tu (5) — be (4) — ro (3) — si (2) — tas (1).', en: 'Step 1: tu (5) — be (4) — ro (3) — si (2) — tas (1).' },
                { ru: 'Шаг 2: слогов больше 2 → проверяем 2-й слог -si-.', en: 'Step 2: 5 syllables → inspect penultimate -si-.' },
                { ru: 'Шаг 3: суффикс -ĭtas краткий (урок 1.4) → ударение на 3-й слог: tu-be-ró-sĭ-tas (и никогда на 4-й!).', en: 'Step 3: suffix -ĭtas is short (Lesson 1.4) → stress moves to the 3rd from end: tu-be-ró-sĭ-tas (never 4th!).' }
              ]
            }
          ],
          audioIds: [18, 146],
          widget: 'syllable_lab',
          check: {
            id: 'c-1.5-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Поставьте ударение в слове mastoideus (mas-to-i-de-us, сосцевидный) по 3-шаговому алгоритму:', en: 'Place the stress on mastoideus (mas-to-i-de-us) using the 3-step algorithm:' },
            hint: { ru: '2-й слог с конца -de- стоит перед гласным u → он краткий! Куда уходит ударение?', en: 'Penultimate -de- stands before vowel u → it is short! Where does stress shift?' },
            options: [
              {
                id: 'a',
                label: { ru: 'mas-to-i-dé-us (на 2-й слог)', en: 'mas-to-i-dé-us (on 2nd from end)' },
                wrongWhy: { ru: 'Во 2-м слоге e стоит перед гласным u — по правилу 1.4 гласный перед гласным КРАТКИЙ, значит ударение на него не падает.', en: 'In the 2nd syllable, e precedes vowel u — by Rule 1.4 vowel-before-vowel is SHORT, so it cannot take stress.' }
              },
              {
                id: 'b',
                label: { ru: 'mas-to-ī́-dĕ-us (на 3-й слог -i-)', en: 'mas-to-ī́-dĕ-us (on 3rd from end -i-)' }
              },
              {
                id: 'c',
                label: { ru: 'mas-tó-i-de-us (на 4-й слог -to-)', en: 'mas-tó-i-de-us (on 4th from end -to-)' },
                wrongWhy: { ru: 'Нарушен закон предпоследнего слога: в латинском ударение НИКОГДА не ставится дальше 3-го слога с конца!', en: 'Violates the Penultimate Law: Latin stress NEVER moves further back than the 3rd syllable from the end!' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'mas (5) — to (4) — i (3) — de (2, краток перед u) — us (1) → ударение падает на 3-й слог: mas-to-ī́-dĕ-us.', en: 'mas (5) — to (4) — i (3) — de (2, short before u) — us (1) → stress lands on the 3rd from end: mas-to-ī́-dĕ-us.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-1.5',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог Модуля 1 (самостоятельно): напишите УДАРНЫЙ слог слова ligamentum (li-ga-men-tum):', en: 'Module 1 check (independent): type the STRESSED syllable of ligamentum (li-ga-men-tum):' },
        hint: { ru: 'Посмотрите на согласные после гласной во 2-м слоге с конца (-men-).', en: 'Check the consonants after the vowel in the penultimate syllable (-men-).' },
        accepted: ['men'],
        displayAnswer: 'mén (li-ga-mén-tum)',
        mistakeHints: [
          { match: 'ga', why: { ru: 'Вы перенесли ударение на 3-й слог (-ga-), но во 2-м слоге -men- после e стоят два согласных nt → 2-й слог ДОЛГИЙ и забирает ударение!', en: 'You put stress on the 3rd syllable (-ga-), but penultimate -men- is followed by two consonants nt → it is LONG and takes the stress!' } },
          { match: 'tum', why: { ru: 'В латинском ударение НИКОГДА не падает на последний слог (-tum). Проверьте 2-й слог с конца.', en: 'Latin stress NEVER falls on the last syllable (-tum). Check the 2nd syllable from the end.' } },
          { match: 'li', why: { ru: 'Слог li — это 4-й с конца! В латинском ударение бывает только на 2-м или 3-м слоге с конца.', en: 'li is 4th from the end! Latin stress can only fall on the 2nd or 3rd syllable from the end.' } }
        ],
        correctWhy: { ru: 'li (4) — ga (3) — mén (2, долгий из-за nt) — tum (1) → ударный слог mén.', en: 'li (4) — ga (3) — mén (2, long before nt) — tum (1) → stressed syllable is mén.' }
      }
    },

    // =========================================================================
    // MODULE 2: NOUNS — DICTIONARY FORM, CASES, STEMS & DECLENSIONS I–V (KR2)
    // =========================================================================
    {
      id: '2.1',
      module: 'nouns',
      estMin: 4,
      requires: ['1.1', '1.5'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 2.1 · Словарная форма существительного, род и 5 падежей', en: 'Lesson 2.1 · Noun Dictionary Form, Gender & 5 Cases' },
      shortTitle: { ru: '2.1 Словарь и падежи', en: '2.1 Dict. & Cases' },
      objective: {
        ru: 'Понимать каждую из 3 частей словарной формы существительного, расшифровывать сокращённую запись и знать роль 5 падежей в анатомии.',
        en: 'Read all 3 parts of a Latin noun dictionary entry, expand abbreviations, and know the role of the 5 medical Latin cases.'
      },
      motivation: {
        ru: 'В латинском словаре существительное никогда не дают одним словом — всегда в 3 частях. Без них невозможно ни понять род, ни поставить термин в нужный падеж на КР2–КР4.',
        en: 'Latin nouns are never learned as a single word — always in 3 parts. Without all three, you cannot know gender, declension, or case forms in KR2–KR4.'
      },
      glossary: [
        {
          term: { ru: 'Словарная форма (3 части)', en: 'Dictionary form (3 parts)' },
          def: { ru: '1) Именительный падеж ед. ч. (Nom. sg.), 2) окончание или форма родительного падежа ед. ч. (Gen. sg.), 3) род: m (муж.), f (жен.), n (ср.).', en: '1) Nominative singular (Nom. sg.), 2) Genitive singular ending/form (Gen. sg.), 3) Gender: m (masc.), f (fem.), n (neuter).' }
        },
        {
          term: { ru: 'Число: sg. и pl.', en: 'Number: sg. & pl.' },
          def: { ru: 'sg. (Singularis) — единственное число (кость); pl. (Pluralis) — множественное число (кости).', en: 'sg. (Singularis) = singular (bone); pl. (Pluralis) = plural (bones).' }
        },
        {
          term: { ru: '5 падежей медицинской латыни', en: '5 Cases of Medical Latin' },
          def: { ru: 'Nom. (кто? что?), Gen. (кого? чего?), Dat. (кому? чему?), Acc. (кого? что? куда?), Abl. (кем? чем? где? откуда?).', en: 'Nom. (subject/head), Gen. (of what?), Dat. (to/for), Acc. (object/direction), Abl. (by/with/location).' }
        }
      ],
      steps: [
        {
          id: '2.1-s1',
          title: { ru: 'Правило 1: Как читать сокращённую словарную форму', en: 'Rule 1: How to Expand Abbreviated Dictionary Forms' },
          rule: {
            ru: 'В учебниках и на контрольных 2-ю часть (<strong>Gen. sg.</strong>) пишут кратко — только изменяемый конец слова. Чтобы получить полную форму Gen. sg., мы подставляем эту часть вместо конца первого слова:',
            en: 'Textbooks abbreviate the 2nd part (<strong>Gen. sg.</strong>) to just its changing end. To read the full Gen. sg., replace the matching end of the 1st word:'
          },
          table: {
            headers: [{ ru: 'Запись в словаре', en: 'Dictionary entry' }, { ru: 'Полный Nom. sg. + Gen. sg.', en: 'Full Nom. sg. + Gen. sg.' }, { ru: 'Род и значение', en: 'Gender & meaning' }],
            rows: [
              ['vertebra, ae f', 'vertebra → vertebrae', { ru: 'жен. (f) · позвонок', en: 'fem. (f) · vertebra' }],
              ['nervus, i m', 'nervus → nervi', { ru: 'муж. (m) · нерв', en: 'masc. (m) · nerve' }],
              ['caput, ĭtis n', 'caput → capĭtis', { ru: 'ср. (n) · голова, головка', en: 'neut. (n) · head' }],
              ['foramen, ĭnis n', 'foramen → foramĭnis', { ru: 'ср. (n) · отверстие', en: 'neut. (n) · foramen' }]
            ]
          },
          worked: [
            {
              label: { ru: 'caput, ĭtis n (голова, головка)', en: 'caput, ĭtis n (head)' },
              steps: [
                { ru: '1-я часть: caput — Nom. sg. («голова, головка»).', en: '1st part: caput — Nom. sg. ("head").' },
                { ru: '2-я часть: ĭtis — в Gen. sg. концовка -ut меняется на -ĭtis → получаем полную форму capĭtis («головки»).', en: '2nd part: ĭtis — in Gen. sg., -ut changes to -ĭtis → full form capĭtis ("of the head").' },
                { ru: '3-я часть: n — Neutrum (средний род). Обратите внимание: в русском «голова» женского рода, а в латыни caput — СРЕДНЕГО! Род всегда учим по словарю.', en: '3rd part: n — Neuter gender. Notice Latin gender does NOT always match Russian gender — always learn it from the dictionary!' }
              ]
            }
          ],
          check: {
            id: 'c-2.1-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Дана словарная запись: tuberositas, ātis f (бугристость). Что означает каждая её часть?', en: 'Given tuberositas, ātis f (tuberosity), what does each part mean?' },
            hint: { ru: 'Вспомните порядок 3 частей: 1) Nom. sg., 2) Gen. sg., 3) род.', en: 'Recall the 3-part order: 1) Nom. sg., 2) Gen. sg., 3) gender.' },
            options: [
              {
                id: 'a',
                label: { ru: 'Nom. sg. tuberositas · Gen. sg. tuberositātis · женский род (f)', en: 'Nom. sg. tuberositas · Gen. sg. tuberositātis · feminine (f)' }
              },
              {
                id: 'b',
                label: { ru: 'Ед. ч. tuberositas · мн. ч. tuberositātis · мужской род', en: 'Singular tuberositas · plural tuberositātis · masculine' },
                wrongWhy: { ru: 'Вторая часть в словаре — это НЕ множественное число, а родительный падеж ед. ч. (Gen. sg.). А буква f означает femininum (женский род).', en: 'The 2nd part is NOT the plural — it is Genitive singular (Gen. sg.). And f stands for feminine.' }
              },
              {
                id: 'c',
                label: { ru: 'Nom. sg. tuberositas · Gen. sg. tuberositasātis · средний род', en: 'Nom. sg. tuberositas · Gen. sg. tuberositasātis · neuter' },
                wrongWhy: { ru: 'Окончание -ātis заменяет -as в конце слова (tuberositātis), а буква f обозначает женский род, не средний (средний — n).', en: '-ātis replaces final -as (tuberositātis), and f means feminine, not neuter (neuter is n).' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Любая словарная запись существительного читается одинаково: Nom. sg. (tuberositas), Gen. sg. (tuberositātis), род (f — женский).', en: 'Every noun entry follows the same order: Nom. sg. (tuberositas), Gen. sg. (tuberositātis), gender (f = feminine).' }
          }
        },
        {
          id: '2.1-s2',
          title: { ru: 'Правило 2: Зачем в анатомии чаще всего нужны Nom. и Gen.', en: 'Rule 2: Why Nom. and Gen. Carry 90% of Anatomy' },
          rule: {
            ru: 'Из 5 падежей (<em>Nom., Gen., Dat., Acc., Abl.</em>) два главных в анатомической терминологии:<br>• <strong>Nominativus (Nom., кто? что?)</strong> — <strong>главное слово</strong> термина (стоит первым): <em><strong>Caput</strong> costae</em> — «<strong>головка</strong> ребра».<br>• <strong>Genitivus (Gen., кого? чего?)</strong> — <strong>зависимое существительное</strong> («чего?»): <em>Caput <strong>costae</strong></em> — «головка <strong>ребра</strong>».<br>• <strong>Accusativus (Acc.)</strong> и <strong>Ablativus (Abl.)</strong> нужны прежде всего после предлогов (пройдём в Модуле 4).',
            en: 'Out of the 5 cases (<em>Nom., Gen., Dat., Acc., Abl.</em>), two dominate anatomical terms:<br>• <strong>Nominative (Nom.)</strong> — the <strong>head noun</strong> (comes first): <em><strong>Caput</strong> costae</em> ("<strong>head</strong> of rib").<br>• <strong>Genitive (Gen., "of what?")</strong> — the <strong>dependent noun</strong>: <em>Caput <strong>costae</strong></em> ("head <strong>of the rib</strong>").<br>• <strong>Accusative (Acc.)</strong> and <strong>Ablative (Abl.)</strong> are used primarily after prepositions (covered in Module 4).'
          },
          worked: [
            {
              label: { ru: '«Верхушка головки ребра»', en: '"Apex of the head of a rib"' },
              steps: [
                { ru: 'Главное слово (что?) — «верхушка» → ставим в Nom. sg.', en: 'Head noun (what?) — "apex" → put in Nom. sg.' },
                { ru: 'Верхушка (чего?) — «головки» → ставим в Gen. sg.', en: 'Apex (of what?) — "of the head" → put in Gen. sg.' },
                { ru: 'Головки (чего?) — «ребра» → тоже ставим в Gen. sg.', en: 'Head (of what?) — "of the rib" → also Gen. sg.' }
              ]
            }
          ],
          check: {
            id: 'c-2.1-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В термине «тело позвонка» (corpus, ŏris n — тело; vertebra, ae f — позвонок) в каких падежах стоят оба слова?', en: 'In the term "body of vertebra" (corpus, ŏris n = body; vertebra, ae f = vertebra), what case is each word in?' },
            hint: { ru: 'Задайте вопрос: ЧТО? (тело) → Nom.; ЧЕГО? (позвонка) → Gen.', en: 'Ask: WHAT? (body) → Nom.; OF WHAT? (of vertebra) → Gen.' },
            options: [
              {
                id: 'a',
                label: { ru: 'Оба в Nominativus: corpus vertebra', en: 'Both in Nominative: corpus vertebra' },
                wrongWhy: { ru: 'Если оставить оба в Nom., получится «тело позвонок» без связи. Зависимое слово «чего?» требует Gen. sg. (vertebrae).', en: 'Two Nominatives have no grammatical link ("body vertebra"). "Of vertebra" requires Gen. sg. (vertebrae).' }
              },
              {
                id: 'b',
                label: { ru: 'corpus в Nom. sg., vertebrae в Gen. sg.', en: 'corpus in Nom. sg., vertebrae in Gen. sg.' }
              },
              {
                id: 'c',
                label: { ru: 'corporis в Gen. sg., vertebra в Nom. sg.', en: 'corporis in Gen. sg., vertebra in Nom. sg.' },
                wrongWhy: { ru: 'Так получится «позвонок тела» — вы перепутали главное слово и зависимое. Главное слово («тело») стоит в Nom. sg.', en: 'That reverses the meaning to "vertebra of the body"! The head noun ("body") takes Nom. sg.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'Главное слово «тело» → Nom. sg. corpus; зависимое «позвонка (чего?)» → Gen. sg. vertebrae → corpus vertebrae.', en: 'Head noun "body" → Nom. sg. corpus; dependent "of vertebra" → Gen. sg. vertebrae → corpus vertebrae.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-2.1',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 2.1: у слова foramen, ĭnis n какая форма является Gen. sg. («отверстия») и какого оно рода?', en: 'Lesson 2.1 check: for foramen, ĭnis n, what is the full Gen. sg. form and gender?' },
        hint: { ru: 'Замените концовку -en на -ĭnis; буква n = Neutrum.', en: 'Replace final -en with -ĭnis; n = neuter.' },
        options: [
          {
            id: 'a',
            label: { ru: 'foramĭnis · средний род (n)', en: 'foramĭnis · neuter (n)' }
          },
          {
            id: 'b',
            label: { ru: 'foramenis · мужской род (m)', en: 'foramenis · masculine (m)' },
            wrongWhy: { ru: 'В -ĭnis гласный e чередуется с i (foramĭnis, не foramenis), а буква n в словаре означает средний род (Neutrum).', en: 'Final -en shifts to -ĭnis (foramĭnis), and n marks neuter gender, not masculine.' }
          },
          {
            id: 'c',
            label: { ru: 'foramĭna · женский род (f)', en: 'foramĭna · feminine (f)' },
            wrongWhy: { ru: 'Вторая часть в словаре — это ĭnis (Gen. sg. foramĭnis), а n означает средний род (Neutrum).', en: 'The dictionary Gen. sg. ending is -ĭnis (foramĭnis), and n means neuter.' }
          }
        ],
        answer: 'a',
        correctWhy: { ru: 'foramen, ĭnis n расшифровывается как Nom. sg. foramen, Gen. sg. foramĭnis, род n (средний).', en: 'foramen, ĭnis n expands to Nom. sg. foramen, Gen. sg. foramĭnis, gender n (neuter).' }
      }
    },

    {
      id: '2.2',
      module: 'nouns',
      estMin: 5,
      requires: ['2.1'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 2.2 · Определение склонения (I–V) и поиск основы', en: 'Lesson 2.2 · Declension ID (I–V) & Finding the Stem' },
      shortTitle: { ru: '2.2 Скл. и основа', en: '2.2 Decl. & Stem' },
      objective: {
        ru: 'Безошибочно определять номер склонения (I–V) по Gen. sg. и находить практическую основу любого существительного.',
        en: 'Identify declensions I–V strictly from Gen. sg. and extract the practical stem of any noun without errors.'
      },
      motivation: {
        ru: 'Это два самых частых действия на КР2, КР3 и КР4 (выделение основы и определение склонения). Один этот урок снимает 80% типичных ошибок с окончаниями.',
        en: 'These are the two most frequent operations in KR2, KR3, and KR4 (stem extraction and declension ID). Mastering this single lesson eliminates most ending mistakes.'
      },
      glossary: [
        {
          term: { ru: 'Склонение (I–V)', en: 'Declension (I–V)' },
          def: { ru: 'Одна из 5 групп существительных, у каждой из которых свой фиксированный набор падежных окончаний.', en: 'One of 5 noun families, each with its own fixed set of case endings.' }
        },
        {
          term: { ru: 'Практическая основа', en: 'Practical stem' },
          def: { ru: 'Неизменяемая часть слова, к которой мы приклеиваем все падежные окончания (ед. и мн. числа).', en: 'The unchanging base of a word to which all singular and plural case endings attach.' }
        }
      ],
      steps: [
        {
          id: '2.2-s1',
          title: { ru: 'Правило 1: Склонение определяется СТРОГО по окончанию Gen. sg.', en: 'Rule 1: Determine Declension STRICTLY by Gen. sg.' },
          rule: {
            ru: 'Никогда не угадывайте склонение по первому слову (<em>Nom. sg.</em>)! Всегда смотрите на окончание <strong>2-й части (Gen. sg.)</strong>:<br><strong>-ae → I · -i → II · -is → III · -us → IV · -ei → V</strong>.',
            en: 'Never guess declension from the 1st word (<em>Nom. sg.</em>)! Always inspect the ending of <strong>Gen. sg.</strong>:<br><strong>-ae → I · -i → II · -is → III · -us → IV · -ei → V</strong>.'
          },
          table: {
            headers: [{ ru: 'Скл.', en: 'Decl.' }, { ru: 'Маячок Gen. sg.', en: 'Gen. sg. signal' }, { ru: 'Пример (вкл. ловушку -us!)', en: 'Example (watch the -us trap!)' }],
            rows: [
              ['I', '-ae', 'vertebra, ae f · area, ae f'],
              ['II', '-i', 'bulbus, i m · ligamentum, i n'],
              ['III', '-is', 'corpus, ŏris n · caput, ĭtis n · chiasma, ătis n'],
              ['IV', '-us', 'arcus, us m · aquaeductus, us m'],
              ['V', '-ei', 'facies, ei f (поверхность)']
            ]
          },
          worked: [
            {
              label: { ru: 'Ловушка -us: bulbus · corpus · arcus', en: 'The -us trap: bulbus · corpus · arcus' },
              steps: [
                { ru: 'Все три слова в Nom. sg. оканчиваются на -us — по первому слову их не отличить!', en: 'All three end in -us in Nom. sg. — Nom. sg. alone cannot tell them apart!' },
                { ru: 'Смотрим на Gen. sg.: bulbi (-i → II скл.), corporis (-is → III скл.), arcus (-us → IV скл.).', en: 'Check Gen. sg.: bulbi (-i → II), corporis (-is → III), arcus (-us → IV).' }
              ]
            }
          ],
          check: {
            id: 'c-2.2-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Определите склонения трёх новых слов на -us: sulcus, i m (борозда) · tempus, ŏris n (висок) · sinus, us m (пазуха):', en: 'Identify the declensions of three new -us nouns: sulcus, i m · tempus, ŏris n · sinus, us m:' },
            hint: { ru: 'Смотрите только на окончания Gen. sg.: -i, -is, -us.', en: 'Look strictly at Gen. sg. endings: -i, -is, -us.' },
            options: [
              { id: 'a', label: { ru: 'II · III · IV', en: 'II · III · IV' } },
              {
                id: 'b',
                label: { ru: 'II · II · II (все на -us)', en: 'II · II · II (all end in -us)' },
                wrongWhy: { ru: 'Окончание -us в Nom. sg. встречается сразу в ТРЁХ склонениях (II, III и IV). Определять склонение нужно только по Gen. sg.!', en: 'Nom. sg. -us occurs across THREE declensions (II, III, IV). Always check Gen. sg.!' }
              },
              {
                id: 'c',
                label: { ru: 'II · IV · III', en: 'II · IV · III' },
                wrongWhy: { ru: 'Вы поменяли местами III и IV: -is — это III склонение (tempŏris), а -us в Gen. sg. — IV склонение (sinus).', en: 'You swapped III and IV: -is is Decl. III (tempŏris), and Gen. sg. -us is Decl. IV (sinus).' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'sulci (-i → II), tempŏris (-is → III), sinus (-us → IV).', en: 'sulci (-i → II), tempŏris (-is → III), sinus (-us → IV).' }
          }
        },
        {
          id: '2.2-s2',
          title: { ru: 'Правило 2: Практическая основа = Gen. sg. минус окончание', en: 'Rule 2: Practical Stem = Gen. sg. Minus Its Ending' },
          rule: {
            ru: 'Чтобы найти практическую основу, <strong>отбросьте окончание от полной формы Gen. sg.</strong> (а НЕ от Nom. sg.!).<br><strong>Важная греческая модель:</strong> медицинские существительные на <strong>-ma</strong> (<em>chiasma, systema, diaphragma</em>) — это <strong>всегда средний род (n) III склонения на -matis</strong> (основа оканчивается на <strong>-mat-</strong>, а НЕ I скл.!).',
            en: 'To extract the practical stem, <strong>drop the ending from the full Gen. sg.</strong> (NEVER from Nom. sg.!).<br><strong>Key Greek pattern:</strong> medical nouns in <strong>-ma</strong> (<em>chiasma, systema, diaphragma</em>) are <strong>ALWAYS neuter Decl. III in -matis</strong> (stem ends in <strong>-mat-</strong>, NOT Decl. I!).'
          },
          worked: [
            {
              label: { ru: '4 показательных примера поиска основы', en: '4 Key Examples of Stem Extraction' },
              steps: [
                { ru: 'area, areae (I) → убираем -ae → основа are-.', en: 'area, areae (I) → drop -ae → stem are-.' },
                { ru: 'apex, apicis (III) → убираем -is → основа apic- (видите чередование e→i? По Nom. sg. его не узнать!).', en: 'apex, apicis (III) → drop -is → stem apic- (notice e→i shift, invisible in Nom. sg.!).' },
                { ru: 'caput, capitis (III) → убираем -is → основа capit- (НЕ caput-!).', en: 'caput, capitis (III) → drop -is → stem capit- (NOT caput-!).' },
                { ru: 'chiasma, chiasmatis n (III) → убираем -is → основа chiasmat- (НЕ chiasm-!).', en: 'chiasma, chiasmatis n (III) → drop -is → stem chiasmat- (NOT chiasm-!).' }
              ]
            }
          ],
          check: {
            id: 'c-2.2-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Какова практическая основа и склонение греческого термина systēma, systemătis n (система)?', en: 'What are the practical stem and declension of Greek systēma, systemătis n (system)?' },
            hint: { ru: 'Отбросьте окончание Gen. sg. -is от systemătis.', en: 'Drop the Gen. sg. ending -is from systemătis.' },
            options: [
              {
                id: 'a',
                label: { ru: 'I скл. · основа system-', en: 'Decl. I · stem system-' },
                wrongWhy: { ru: 'Слова на -ma греческого происхождения выглядят как I склонение, но их Gen. sg. оканчивается на -is (systemătis), а не -ae → это III склонение!', en: 'Greek -ma nouns look like Decl. I, but their Gen. sg. ends in -is (systemătis), not -ae → Decl. III!' }
              },
              {
                id: 'b',
                label: { ru: 'III скл. · основа systemat-', en: 'Decl. III · stem systemat-' }
              },
              {
                id: 'c',
                label: { ru: 'III скл. · основа systema-', en: 'Decl. III · stem systema-' },
                wrongWhy: { ru: 'Вы взяли основу от Nom. sg. (systema), потеряв согласную t! Отбросьте -is от Gen. sg. systemat-is → systemat-.', en: 'You took the stem from Nom. sg., losing the t! Drop -is from Gen. sg. systemat-is → systemat-.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'Gen. sg. systemătis (-is → III скл.); отбрасываем -is → практическая основа systemat-.', en: 'Gen. sg. systemătis (-is → Decl. III); drop -is → practical stem systemat-.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-2.2',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 2.2 (самостоятельный ввод): запишите практическую основу существительного foramen, foramĭnis n (без дефиса):', en: 'Lesson 2.2 check (type independently): write the practical stem of foramen, foramĭnis n (without hyphen):' },
        hint: { ru: 'Отбросьте окончание -is от Gen. sg. foraminis.', en: 'Drop -is from Gen. sg. foraminis.' },
        accepted: ['foramin'],
        displayAnswer: 'foramin-',
        mistakeHints: [
          { match: 'foramen', why: { ru: 'Вы ввели форму Nom. sg. (foramen)! Основа ВСЕГДА берётся от Gen. sg. (foraminis) без окончания -is → foramin.', en: 'You typed Nom. sg. (foramen)! Always take the stem from Gen. sg. (foraminis) minus -is → foramin.' } },
          { match: 'foraminis', why: { ru: 'Вы оставили окончание -is. Отбросьте -is от foraminis, чтобы осталась чистая основа: foramin.', en: 'You kept the -is ending. Drop -is from foraminis to leave the bare stem: foramin.' } }
        ],
        correctWhy: { ru: 'foraminis − is = foramin-. Именно к этой основе добавляются окончания (foramina, foraminum).', en: 'foraminis − is = foramin-. All case endings attach to this stem.' }
      }
    },

    {
      id: '2.3',
      module: 'nouns',
      estMin: 4,
      requires: ['2.2'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 2.3 · Склонения I, II, IV, V и правило среднего рода', en: 'Lesson 2.3 · Declensions I, II, IV, V & the Neuter Rule' },
      shortTitle: { ru: '2.3 Скл. I, II, IV, V', en: '2.3 Decl. I, II, IV, V' },
      objective: {
        ru: 'Уверенно образовывать Nom. pl., Gen. sg. и Gen. pl. в склонениях I, II, IV, V и применять универсальное правило среднего рода.',
        en: 'Form Nom. pl., Gen. sg., and Gen. pl. in Declensions I, II, IV, V and apply the universal Neuter Rule.'
      },
      motivation: {
        ru: 'Четыре из пяти склонений (I, II, IV, V) совершенно регулярны и не делятся на подтипы. Освоив их сейчас, мы освободим всё внимание для III склонения в уроке 2.4.',
        en: 'Four of the five declensions (I, II, IV, V) are completely regular with no subtypes. Mastering them now clears the deck for Declension III in Lesson 2.4.'
      },
      glossary: [
        {
          term: { ru: 'Правило среднего рода (Neutrum)', en: 'The Neuter Rule' },
          def: { ru: 'Действует во ВСЕХ склонениях латыни: 1) Acc. всегда равен Nom. (и в sg., и в pl.); 2) во мн. ч. Nom. pl. и Acc. pl. всегда оканчиваются на -a!', en: 'Holds across ALL Latin declensions: (1) Acc. always equals Nom. (sg. & pl.); (2) Nom. pl. & Acc. pl. always end in -a!' }
        }
      ],
      steps: [
        {
          id: '2.3-s1',
          title: { ru: 'Правило 1: I и II склонения — главные окончания в анатомии', en: 'Rule 1: Declensions I & II — The Core Anatomical Endings' },
          rule: {
            ru: '• <strong>I склонение (почти все f):</strong> sg. <em>-a / -ae</em> · pl. <strong>-ae</strong> (Nom.) / <strong>-arum</strong> (Gen.). Пример: <em>costa</em> → <em>costae</em> (ребра / рёбра), <em>costarum</em> (рёбер).<br>• <strong>II склонение:</strong><br>  — муж. р. (m, на <em>-us/-er</em>): sg. <em>-us / -i</em> · pl. <strong>-i</strong> / <strong>-orum</strong> (<em>nervus → nervi, nervorum</em>);<br>  — ср. р. (n, на <em>-um</em>): sg. <em>-um / -i</em> · pl. <strong>-a</strong> / <strong>-orum</strong> (по правилу среднего рода: <em>ligamentum → ligamenta, ligamentorum</em>).',
            en: '• <strong>Declension I (mostly f):</strong> sg. <em>-a / -ae</em> · pl. <strong>-ae</strong> (Nom.) / <strong>-arum</strong> (Gen.). Example: <em>costa → costae, costarum</em>.<br>• <strong>Declension II:</strong><br>  — masc. (<em>-us/-er</em>): sg. <em>-us / -i</em> · pl. <strong>-i</strong> / <strong>-orum</strong> (<em>nervus → nervi, nervorum</em>);<br>  — neuter (<em>-um</em>): sg. <em>-um / -i</em> · pl. <strong>-a</strong> / <strong>-orum</strong> (by the Neuter Rule: <em>ligamentum → ligamenta, ligamentorum</em>).'
          },
          worked: [
            {
              label: { ru: 'Поставить vestibulum, i n (преддверие) в Gen. sg. и Nom. pl.', en: 'Put vestibulum, i n (vestibule) into Gen. sg. and Nom. pl.' },
              steps: [
                { ru: 'Gen. sg. -i → II склонение, род n (средний), основа vestibul-.', en: 'Gen. sg. -i → Decl. II, neuter (n), stem vestibul-.' },
                { ru: 'Gen. sg.: основа + -i → vestibuli («преддверия»).', en: 'Gen. sg.: stem + -i → vestibuli ("of vestibule").' },
                { ru: 'Nom. pl. (средний род!): основа + -a → vestibula («преддверия», мн. ч. — НЕ vestibuli!).', en: 'Nom. pl. (neuter!): stem + -a → vestibula (NOT vestibuli!).' }
              ]
            }
          ],
          check: {
            id: 'c-2.3-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Выберите верный Nom. pl. («связки») от ligamentum, i n:', en: 'Choose the correct Nom. pl. ("ligaments") of ligamentum, i n:' },
            hint: { ru: 'Род средний (n) — примените правило среднего рода!', en: 'Gender is neuter (n) — apply the Neuter Rule!' },
            options: [
              {
                id: 'a',
                label: { ru: 'ligamenti', en: 'ligamenti' },
                wrongWhy: { ru: '-i — это окончание Nom. pl. мужского рода (как nervi), а в среднем роде -i даёт Gen. sg. («связки», ед. ч.). Для Nom. pl. ср. рода нужно -a!', en: '-i is masculine Nom. pl. (like nervi), whereas in neuter -i is Gen. sg. Neuter Nom. pl. always takes -a!' }
              },
              { id: 'b', label: { ru: 'ligamenta', en: 'ligamenta' } },
              {
                id: 'c',
                label: { ru: 'ligamentae', en: 'ligamentae' },
                wrongWhy: { ru: '-ae — окончание I склонения (как costae), а ligamentum, i n относится ко II склонению.', en: '-ae is Declension I (like costae), while ligamentum, i n belongs to Declension II.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'Основа ligament- (II скл., n) + окончание среднего рода Nom. pl. -a → ligamenta.', en: 'Stem ligament- (Decl. II, n) + neuter Nom. pl. ending -a → ligamenta.' }
          }
        },
        {
          id: '2.3-s2',
          title: { ru: 'Правило 2: IV и V склонения + совпадение (омонимия) форм на -us', en: 'Rule 2: Declensions IV & V + Identical -us Forms in Decl. IV' },
          rule: {
            ru: '• <strong>IV склонение:</strong> муж. р. на <em>-us</em> (<em>arcus, us m; aquaeductus, us m; meatus, us m</em>) и ср. р. на <em>-u</em> (<em>cornu, us n</em> — рог; <em>genu, us n</em> — колено).<br><strong>Важная тонкость IV скл. (совпадение форм по написанию — омонимия):</strong> окончание <strong>-us</strong> совпадает сразу в <strong>Nom. sg., Gen. sg., Nom. pl. и Acc. pl.</strong> (<em>arcus</em> = «дуга», «дуги» и «дуги мн. ч.»)! В термине падеж узнаётся по позиции и смыслу (<em>Apertura <strong>aquaeductus</strong></em> → стоит после главного слова → Gen. sg. «водопровода»). В <em>Gen. pl.</em> окончание <strong>-uum</strong>, в ср. р. <em>Nom. pl.</em> — <strong>-ua</strong> (<em>cornua</em>).<br>• <strong>V склонение (f на -es, Gen. -ei):</strong> <em>facies, ei f</em> (поверхность) → <em>Nom. pl. facies, Gen. pl. facierum</em>.',
            en: '• <strong>Declension IV:</strong> masc. in <em>-us</em> (<em>arcus, aquaeductus, meatus</em>) and neuter in <em>-u</em> (<em>cornu</em> horn, <em>genu</em> knee).<br><strong>Key IV-declension overlap (identical spellings):</strong> <strong>-us</strong> is identical in <strong>Nom. sg., Gen. sg., Nom. pl., and Acc. pl.</strong>! Position reveals the case (in <em>Apertura <strong>aquaeductus</strong></em>, it follows the head noun → Gen. sg. "of aqueduct"). <em>Gen. pl.</em> is <strong>-uum</strong>; neuter <em>Nom. pl.</em> is <strong>-ua</strong> (<em>cornua</em>).<br>• <strong>Declension V (f in -es, Gen. -ei):</strong> <em>facies, ei f</em> (surface) → <em>Nom. pl. facies, Gen. pl. facierum</em>.'
          },
          widget: 'decl_main_table',
          worked: [
            {
              label: { ru: 'Apertura aquaeductus vestibuli (апертура водопровода преддверия)', en: 'Apertura aquaeductus vestibuli (aperture of vestibular aqueduct)' },
              steps: [
                { ru: 'Apertura (I скл., f) — 1-е слово → Nom. sg. f («апертура»).', en: 'Apertura (Decl. I, f) — 1st word → Nom. sg. f ("aperture").' },
                { ru: 'aquaeductus (IV скл., m) — стоит после главного слова, отвечает на «чего?» → Gen. sg. m (хотя выглядит так же, как Nom. sg.!).', en: 'aquaeductus (Decl. IV, m) — follows head noun ("of what?") → Gen. sg. m (same spelling as Nom. sg.!).' },
                { ru: 'vestibuli (II скл., n) — «чего?» → Gen. sg. n («преддверия»).', en: 'vestibuli (Decl. II, n) — "of what?" → Gen. sg. n ("of vestibule").' }
              ]
            }
          ],
          check: {
            id: 'c-2.3-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В новом термине Pediculus arcus vertebrae (ножка дуги позвонка; arcus, us m) в каком падеже стоит arcus?', en: 'In a fresh term Pediculus arcus vertebrae (pedicle of vertebral arch; arcus, us m), what case is arcus in?' },
            hint: { ru: 'В IV склонении Gen. sg. тоже оканчивается на -us; проверьте смысл «ножка (чего?) дуги».', en: 'In Decl. IV, Gen. sg. also ends in -us; check the meaning "pedicle (of what?) of arch".' },
            options: [
              {
                id: 'a',
                label: { ru: 'Nom. sg. m (главное слово)', en: 'Nom. sg. m (head noun)' },
                wrongWhy: { ru: 'Главное слово термина стоит первым — это Pediculus. В IV склонении -us бывает и в Gen. sg., а здесь слово отвечает на вопрос «чего?».', en: 'The head noun is Pediculus (first word). In Decl. IV, -us is also Gen. sg., and here it answers "of what?".' }
              },
              { id: 'b', label: { ru: 'Gen. sg. m (IV склонение)', en: 'Gen. sg. m (Declension IV)' } },
              {
                id: 'c',
                label: { ru: 'Acc. sg. m (II склонение)', en: 'Acc. sg. m (Declension II)' },
                wrongWhy: { ru: 'У слова arcus, us m в Gen. sg. окончание -us → это IV склонение, а Acc. sg. в IV скл. оканчивается на -um (arcum).', en: 'arcus, us m has Gen. sg. -us → Decl. IV, and Acc. sg. in Decl. IV ends in -um (arcum).' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'arcus, us m — IV скл., где Gen. sg. оканчивается на -us; по позиции после Pediculus это Gen. sg. m («дуги»).', en: 'arcus, us m is Decl. IV, whose Gen. sg. is -us; following Pediculus it is Gen. sg. m.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-2.3',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 2.3: поставьте существительное fibula, ae f (малоберцовая кость) в Gen. sg. («малоберцовой кости»):', en: 'Lesson 2.3 check: put fibula, ae f (fibula) into Gen. sg. ("of the fibula"):' },
        hint: { ru: 'I склонение: основа fibul- + окончание Gen. sg. -ae.', en: 'Declension I: stem fibul- + Gen. sg. ending -ae.' },
        accepted: ['fibulae'],
        displayAnswer: 'fibulae',
        mistakeHints: [
          { match: 'fibuli', why: { ru: '-i — это окончание II склонения, а у fibula, ae f склонение I → окончание Gen. sg. -ae (fibulae).', en: '-i is Declension II, whereas fibula, ae f is Declension I → Gen. sg. ending -ae (fibulae).' } },
          { match: 'fibula', why: { ru: 'fibula — это исходная форма Nom. sg. Для родительного падежа I скл. замените -a на -ae → fibulae.', en: 'fibula is Nom. sg. For Declension I Gen. sg., change -a to -ae → fibulae.' } }
        ],
        correctWhy: { ru: 'fibula, ae f (I скл.) → основа fibul- + -ae → fibulae.', en: 'fibula, ae f (Decl. I) → stem fibul- + -ae → fibulae.' }
      }
    },

    {
      id: '2.4',
      module: 'nouns',
      estMin: 6,
      requires: ['1.3', '2.2', '2.3'],
      sourceTag: 'recovered_kr_model',
      title: { ru: 'Урок 2.4 · III склонение (3 подтипа), os/vas и цепочки КР2', en: 'Lesson 2.4 · Declension III (3 Subtypes), os/vas & KR2 Chains' },
      shortTitle: { ru: '2.4 III скл. и КР2', en: '2.4 Decl. III & KR2' },
      objective: {
        ru: 'Различать 3 подтипа III склонения за 5 секунд, знать ровно 3 различающиеся клетки, исключения os/vas и собирать цепочки КР2.',
        en: 'Identify all 3 Declension III subtypes in 5 seconds, master the exact 3 differing endings, os/vas exceptions, and KR2 noun chains.'
      },
      motivation: {
        ru: 'III склонение — центральная тема КР2 (половина анатомических слов: caput, foramen, corpus, dens, os, phalanx, canalis). Но учить 30 разных окончаний не нужно — подтипы отличаются всего в ТРЁХ клетках!',
        en: 'Declension III is the heart of KR2 (caput, foramen, corpus, dens, os, phalanx, canalis). Yet the 3 subtypes differ in ONLY THREE case cells!'
      },
      glossary: [
        {
          term: { ru: 'Равносложное / неравносложное слово', en: 'Parisyllabic / Imparisyllabic' },
          def: { ru: 'Сравниваем число слогов (Урок 1.3!) в Nom. sg. и Gen. sg.: ca-na-lis [3] = ca-na-lis [3] (равносложное); dens [1] → den-tis [2] (неравносложное).', en: 'Compare syllable count (Lesson 1.3!) in Nom. sg. vs Gen. sg.: ca-na-lis [3] = ca-na-lis [3] (parisyllabic); dens [1] → den-tis [2] (imparisyllabic).' }
        },
        {
          term: { ru: 'Гетероклит (vas, vasis n)', en: 'Heteroclite (vas, vasis n)' },
          def: { ru: 'Слово-исключение, которое в ед. ч. и во мн. ч. идёт по разным склонениям: vas, vasis n в sg. — III скл., а во pl. — II скл. (vasa, vasorum, vasis)!', en: 'An irregular noun switching declensions between singular and plural: vas, vasis n is Decl. III in sg., but Decl. II in pl. (vasa, vasorum, vasis)!' }
        }
      ],
      steps: [
        {
          id: '2.4-s1',
          title: { ru: 'Правило 1: Дерево решений — как за 5 секунд узнать подтип III склонения', en: 'Rule 1: Decision Tree — Identify Declension III Subtypes in 5 Seconds' },
          rule: {
            ru: 'Проверяйте существительное III склонения (<em>Gen. sg. -is</em>) строго сверху вниз:<br><strong>1. Гласный тип:</strong> из латинских существительных — <strong>средний род (n)</strong> на <strong>-e, -al, -ar</strong> (<em>rete</em> сеть, <em>animal</em>, <em>calcar</em> шпора), а также греческие слова на <em>-is, -is f</em> и исключения <em>febris, sitis</em> (разберём в Уроке 2.5; в Модуле 3 сюда добавятся прилагательные II группы).<br><strong>2. Смешанный тип:</strong> если подходит ХОТЯ БЫ ОДИН из двух признаков:<br>  • (а) <strong>равносложные m/f на -is или -es</strong> (<em>canalis, is m</em>; <em>pubes, is f</em>; <em>Achilles, is m</em>);<br>  • (б) <strong>неравносложные</strong>, у которых основа оканчивается на <strong>2+ согласных</strong> перед <em>-is</em> (<em>dens → de<strong>nt</strong>-is</em>; <em>phalanx → phala<strong>ng</strong>-is</em>; <em>os → o<strong>ss</strong>-is</em>).<br><strong>3. Согласный тип:</strong> ВСЕ остальные существительные III скл. — неравносложные с <strong>1 согласной</strong> на конце основы (<em>capu<strong>t</strong>→capi<strong>t</strong>-is</em>, <em>forami<strong>n</strong>-is</em>, <em>corpo<strong>r</strong>-is</em>, <em>cavitā<strong>t</strong>-is</em>, <em>chiasma<strong>t</strong>-is</em>).',
            en: 'Test any Declension III noun (<em>Gen. sg. -is</em>) strictly top-to-bottom:<br><strong>1. Vowel subtype:</strong> among Latin nouns, <strong>neuter (n)</strong> in <strong>-e, -al, -ar</strong> (<em>rete</em>, <em>animal</em>, <em>calcar</em>), plus Greek <em>-is, -is f</em> nouns and exceptions like <em>febris, sitis</em> (Lesson 2.5; Group II adjectives join in Module 3).<br><strong>2. Mixed subtype:</strong> matches EITHER rule:<br>  • (a) <strong>parisyllabic m/f in -is or -es</strong> (<em>canalis, is m</em>; <em>pubes, is f</em>; <em>Achilles, is m</em>);<br>  • (b) <strong>imparisyllabic</strong> whose stem ends in <strong>2+ consonants</strong> before <em>-is</em> (<em>dens → de<strong>nt</strong>-is</em>; <em>phalanx → phala<strong>ng</strong>-is</em>; <em>os → o<strong>ss</strong>-is</em>).<br><strong>3. Consonant subtype:</strong> ALL other Decl. III nouns — imparisyllabic with <strong>1 consonant</strong> at stem end (<em>capi<strong>t</strong>-is</em>, <em>forami<strong>n</strong>-is</em>, <em>corpo<strong>r</strong>-is</em>, <em>cavitā<strong>t</strong>-is</em>, <em>chiasma<strong>t</strong>-is</em>).'
          },
          worked: [
            {
              label: { ru: 'Проверяем 3 слова: dens · canalis · cavitas', en: 'Testing 3 nouns: dens · canalis · cavitas' },
              steps: [
                { ru: 'dens, dentis m: не ср. р. на -e/-al/-ar → не гласный; перед -is две согласные nt → III СМЕШАННЫЙ!', en: 'dens, dentis m: not neuter -e/-al/-ar → not vowel; 2 consonants nt before -is → III MIXED!' },
                { ru: 'canalis, canalis m: 3 слога = 3 слога (равносложное на -is) → III СМЕШАННЫЙ!', en: 'canalis, canalis m: 3 = 3 syllables (parisyllabic -is) → III MIXED!' },
                { ru: 'cavitas, cavitatis f: 3 → 4 слога (неравносложное), перед -is одна согласная t → III СОГЛАСНЫЙ!', en: 'cavitas, cavitatis f: 3 → 4 syllables (imparisyllabic), 1 consonant t before -is → III CONSONANT!' }
              ]
            }
          ],
          check: {
            id: 'c-2.4-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Определите подтип III склонения для слов dens, dentis m и phalanx, phalangis f:', en: 'Identify the Declension III subtype for dens, dentis m and phalanx, phalangis f:' },
            hint: { ru: 'Посчитайте число согласных прямо перед окончанием -is (de-nt-is, phala-ng-is).', en: 'Count the consonants right before -is (de-nt-is, phala-ng-is).' },
            options: [
              {
                id: 'a',
                label: { ru: 'III согласный (1 согласная на конце основы)', en: 'III consonant (1 consonant at stem end)' },
                wrongWhy: { ru: 'Посмотрите на основы: dent- (две согласные n+t) и phalang- (две согласные n+g). При ≥2 согласных перед -is слово переходит в III смешанный!', en: 'Inspect the stems: dent- (n+t = 2 consonants) and phalang- (n+g = 2 consonants). With ≥2 consonants before -is, it is III mixed!' }
              },
              { id: 'b', label: { ru: 'III смешанный (2 согласные перед -is: nt, ng)', en: 'III mixed (2 consonants before -is: nt, ng)' } },
              {
                id: 'c',
                label: { ru: 'III гласный', en: 'III vowel' },
                wrongWhy: { ru: 'К III гласному из существительных относятся ср. род (n) на -e, -al, -ar, греч. -is, -is f и редкие исключения вроде febris/sitis. dens (m) и phalanx (f) — не они.', en: 'III vowel covers neuter -e, -al, -ar nouns, Greek -is, -is f, and rare exceptions like febris/sitis. dens (m) and phalanx (f) do not qualify.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'У обоих слов основа оканчивается на 2 согласные (nt, ng) → III смешанный тип (Gen. pl. dentium, phalangium).', en: 'Both stems end in 2 consonants (nt, ng) → III mixed subtype (Gen. pl. dentium, phalangium).' }
          }
        },
        {
          id: '2.4-s2',
          title: { ru: 'Правило 2: Ровно 3 клетки отличий + исключения os и vas', en: 'Rule 2: Exactly 3 Differing Endings + os & vas Exceptions' },
          rule: {
            ru: 'В остальных падежах все 3 подтипа III склонения совпадают (<em>Gen. sg. -is, Dat. sg. -i, Nom. pl. m/f -es, Dat./Abl. pl. -ibus</em>). Отличаются <strong>ТОЛЬКО 3 клетки</strong>:<br>• <strong>os, ossis n (кость):</strong> основа <em>oss-</em> (2 согласные!) → <em>Gen. pl.</em> <strong>ossium</strong> (III смеш.), но <em>Nom. pl.</em> <strong>ossa</strong>! Не путать с <em>ōs, ōris n</em> (рот — III согл.)!<br>• <strong>vas, vasis n (сосуд — гетероклит):</strong> в sg. III скл., а <strong>во pl. — II скл.: vasa, vasōrum, vasis</strong>!',
            en: 'In all other cases the 3 subtypes are identical (<em>Gen. sg. -is, Dat. sg. -i, Nom. pl. m/f -es, Dat./Abl. pl. -ibus</em>). <strong>ONLY 3 cells differ</strong>:<br>• <strong>os, ossis n (bone):</strong> stem <em>oss-</em> (double s!) → <em>Gen. pl.</em> <strong>ossium</strong> (III mixed), while <em>Nom. pl.</em> is <strong>ossa</strong>! Distinct from <em>ōs, ōris n</em> (mouth, III cons.)!<br>• <strong>vas, vasis n (vessel — heteroclite):</strong> Decl. III in sg., but <strong>Decl. II in pl.: vasa, vasōrum, vasis</strong>!'
          },
          table: {
            headers: [{ ru: 'Падеж (3 отличия!)', en: 'Case (the 3 differences!)' }, { ru: 'III согласный', en: 'III consonant' }, { ru: 'III смешанный', en: 'III mixed' }, { ru: 'III гласный', en: 'III vowel' }],
            rows: [
              ['Abl. sg.', '-e', '-e', '-i'],
              ['Nom. / Acc. pl. (n)', '-a (foramina)', '-a (ossa)', '-ia (retia)'],
              ['Gen. pl.', '-um (capitum)', '-ium (dentium, ossium)', '-ium (retium)']
            ]
          },
          widget: 'decl_third_table',
          worked: [
            {
              label: { ru: 'Medulla ossium (костный мозг — букв. мозг костей)', en: 'Medulla ossium (bone marrow — lit. marrow of bones)' },
              steps: [
                { ru: 'Medulla, ae f (I скл.) — главное слово → Nom. sg. f.', en: 'Medulla, ae f (Decl. I) — head noun → Nom. sg. f.' },
                { ru: '«костей» = Gen. pl. от os, ossis n: основа oss- (2 согласные ss → III смешанный) + окончание Gen. pl. -ium → ossium!', en: '"of bones" = Gen. pl. of os, ossis n: stem oss- (double s → III mixed) + Gen. pl. -ium → ossium!' }
              ]
            }
          ],
          check: {
            id: 'c-2.4-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как будет «сосудов» (Gen. pl.) от существительного vas, vasis n?', en: 'What is "of vessels" (Gen. pl.) of vas, vasis n?' },
            hint: { ru: 'Вспомните: vas, vasis n — гетероклит, во множественном числе переходит во II склонение!', en: 'Remember: vas, vasis n is a heteroclite — it switches to Declension II in the plural!' },
            options: [
              {
                id: 'a',
                label: { ru: 'vasum', en: 'vasum' },
                wrongWhy: { ru: 'Вы просклоняли vas во мн. ч. по III согласному (-um). Но vas, vasis n — гетероклит: во мн. ч. оно идёт по II склонению (vasa, vasōrum, vasis)!', en: 'You used III consonant (-um), but vas, vasis n switches to Declension II in the plural (vasa, vasōrum, vasis)!' }
              },
              {
                id: 'b',
                label: { ru: 'vasium', en: 'vasium' },
                wrongWhy: { ru: '-ium — окончание III смешанного/гласного. Во множественном числе vas, vasis n идёт по II склонению → -orum!', en: '-ium is III mixed/vowel. In the plural, vas, vasis n follows Declension II → -orum!' }
              },
              { id: 'c', label: { ru: 'vasorum', en: 'vasorum' } }
            ],
            answer: 'c',
            correctWhy: { ru: 'vas, vasis n: в ед. ч. III скл. (vas, vasis), а во мн. ч. II скл. (Nom. pl. vasa, Gen. pl. vasōrum, Dat./Abl. pl. vasis).', en: 'vas, vasis n: Decl. III in sg., Decl. II in pl. (vasa, vasōrum, vasis).' }
          }
        },
        {
          id: '2.4-s3',
          title: { ru: 'Правило 3: Цепочки существительных КР2 + тренажёр 18 словарных форм', en: 'Rule 3: KR2 Noun Chains + 18 Core Dictionary Forms' },
          rule: {
            ru: 'В КР2 строятся цепочки из 2–3 существительных: <strong>1-е слово стоит в Nom. (sg. или pl.)</strong>, а каждое следующее «чего?» — в <strong>Gen. (sg. или pl.)</strong>. Ниже закреплена таблица-самопроверка всех 18 базовых существительных курса.',
            en: 'KR2 builds 2–3 noun chains: the <strong>1st noun takes Nom. (sg. or pl.)</strong>, and each dependent "of what?" noun takes <strong>Gen. (sg. or pl.)</strong>. Use the 18-noun self-test below to lock in all dictionary forms.'
          },
          worked: [
            {
              label: { ru: 'Cavitates dentis (полости зуба) · Apex capitis fibulae (верхушка головки малоберцовой кости)', en: 'Cavitates dentis (tooth cavities) · Apex capitis fibulae (apex of head of fibula)' },
              steps: [
                { ru: 'Cavitates (cavitas, ātis f, III согл. → Nom. pl. f на -es) + dentis (dens, dentis m, III смеш. → Gen. sg. m на -is).', en: 'Cavitates (cavitas, ātis f, III cons. → Nom. pl. f -es) + dentis (dens, dentis m, III mixed → Gen. sg. m -is).' },
                { ru: 'Apex (apex, ĭcis m, Nom. sg.) + capitis (caput, ĭtis n, Gen. sg.) + fibulae (fibula, ae f, Gen. sg.).', en: 'Apex (apex, ĭcis m, Nom. sg.) + capitis (caput, ĭtis n, Gen. sg.) + fibulae (fibula, ae f, Gen. sg.).' }
              ]
            }
          ],
          widget: 'noun_lexicon',
          check: {
            id: 'c-2.4-s3',
            kind: 'input',
            scaffold: 'guided',
            prompt: { ru: 'Соберите форму Gen. pl. для термина Medulla ___ («костный мозг» — мозг костей; os, ossis n):', en: 'Type the Gen. pl. form for Medulla ___ ("bone marrow" — marrow of bones; os, ossis n):' },
            hint: { ru: 'Основа oss- оканчивается на 2 согласные → III смешанный тип, Gen. pl. -ium.', en: 'Stem oss- ends in 2 consonants → III mixed subtype, Gen. pl. -ium.' },
            accepted: ['ossium'],
            displayAnswer: 'ossium',
            mistakeHints: [
              { match: 'ossum', why: { ru: 'Вы поставили -um (III согласный), но в основе oss- ДВЕ согласные s → это III смешанный тип, значит нужно -ium (ossium)!', en: 'You used -um (III consonant), but stem oss- ends in TWO consonants → III mixed takes -ium (ossium)!' } },
              { match: 'ossa', why: { ru: 'ossa — это Nom. pl. («кости»). Здесь нужен Gen. pl. («костей») → ossium.', en: 'ossa is Nom. pl. ("bones"). Here we need Gen. pl. ("of bones") → ossium.' } },
              { match: 'ossis', why: { ru: 'ossis — это Gen. sg. («кости», ед. ч.). В термине «мозг костей» (мн. ч.) нужен Gen. pl. → ossium.', en: 'ossis is Gen. sg. ("of a bone"). "Marrow of bones" uses Gen. pl. → ossium.' } }
            ],
            correctWhy: { ru: 'os, ossis n → основа oss- (2 согл. → III смеш.) + -ium → Medulla ossium.', en: 'os, ossis n → stem oss- (2 cons. → III mixed) + -ium → Medulla ossium.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-2.4',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 2.4: заполните 2-е слово в цепочке «Верхушка головки малоберцовой кости» — Apex ___ fibulae (caput, ĭtis n):', en: 'Lesson 2.4 check: fill in the 2nd word in "Apex of head of fibula" — Apex ___ fibulae (caput, ĭtis n):' },
        hint: { ru: 'Возьмите основу от Gen. sg. caput, ĭtis n и поставьте в Gen. sg.', en: 'Form Gen. sg. of caput, ĭtis n.' },
        accepted: ['capitis'],
        displayAnswer: 'capitis',
        mistakeHints: [
          { match: 'caputis', why: { ru: 'Вы прибавили -is к Nom. sg. (caput)! В словаре указано caput, ĭtis — в Gen. sg. гласная u меняется на i → capitis.', en: 'You added -is to Nom. sg. (caput)! The dictionary gives caput, ĭtis → Gen. sg. is capitis.' } },
          { match: 'caput', why: { ru: 'caput — это Nom. sg. («головка»). После Apex нужен родительный падеж («чего?» — головки) → capitis.', en: 'caput is Nom. sg. After Apex you need Gen. sg. ("of the head") → capitis.' } }
        ],
        correctWhy: { ru: 'caput, ĭtis n → Gen. sg. capitis → Apex capitis fibulae.', en: 'caput, ĭtis n → Gen. sg. capitis → Apex capitis fibulae.' }
      }
    },

    {
      id: '2.5',
      module: 'nouns',
      estMin: 5,
      requires: ['2.2', '2.3', '2.4'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 2.5 · Греческие существительные в анатомии и формат КР № 2', en: 'Lesson 2.5 · Greek Nouns in Anatomy & Official KR2 Format' },
      shortTitle: { ru: '2.5 Греч. сущ. и КР2', en: '2.5 Greek Nouns & KR2' },
      objective: {
        ru: 'Узнавать 4 модели греческих существительных (-on, -ma, -e/-es, -is/-is) и уверенно выполнять все 3 задания КР № 2 по формату ФФМ МГУ.',
        en: 'Identify the 4 Greek noun models (-on, -ma, -e/-es, -is/-is) and complete all 3 tasks of the official FFM MSU KR2 format.'
      },
      motivation: {
        ru: 'В анатомии и клинике десятки ключевых слов — греческие (encephalon, systema, diaphragma, raphe, sepsis, syndesmosis). Они прямо проверяются в Занятиях 4–5 и в таблице с пропусками на КР № 2!',
        en: 'Dozens of core anatomical and clinical nouns are Greek (encephalon, systema, diaphragma, raphe, sepsis, syndesmosis) and appear directly in FFM MSU Decks 4–5 and KR2.'
      },
      glossary: [
        {
          term: { ru: 'I греческое склонение (-e, -es f)', en: 'Greek Declension I (-e, -es f)' },
          def: { ru: 'Греческие существительные женского рода на -e (raphe — шов, chole — желчь, Aloë): в единственном числе сохраняют греческие окончания (-e, -es, -en, -e), а во множественном склоняются как обычное I латинское (-ae, -ārum, -as, -is).', en: 'Greek feminine nouns in -e (raphe, chole, Aloë): keep Greek endings in singular (-e, -es, -en, -e), then follow standard Latin Decl. I in plural (-ae, -ārum, -as, -is).' }
        },
        {
          term: { ru: 'Греческие сущ. III гласного (-is, -is f)', en: 'Greek III-vowel nouns (-is, -is f)' },
          def: { ru: 'Слова на -is, -is f (sepsis, dosis, syndesmosis, diagnosis): в курсе ФФМ МГУ относятся к III гласному типу — Acc. sg. на -im (sepsim), Abl. sg. на -i (sepsi), Gen. pl. на -ium (sepsium)!', en: 'Nouns in -is, -is f (sepsis, dosis, syndesmosis, diagnosis): classified in FFM MSU as III vowel — Acc. sg. -im (sepsim), Abl. sg. -i (sepsi), Gen. pl. -ium (sepsium)!' }
        }
      ],
      steps: [
        {
          id: '2.5-s1',
          title: { ru: 'Правило 1: Четыре греческие модели существительных (Занятие 4)', en: 'Rule 1: Four Greek Noun Models (Deck 4)' },
          rule: {
            ru: 'В анатомической и клинической латыни встречаются <strong>4 главные греческие модели</strong>:<br>1. <strong>-on, -i n (II скл.):</strong> <em>skeleton, encephalon, ganglion, basion</em> — в Nom./Acc. sg. <strong>-on</strong>, остальные падежи как II скл. ср. рода (<em>Nom./Acc. pl. -a: ganglia, encephala</em>).<br>2. <strong>-ma, -mătis n (III согласное!):</strong> <em>systēma, diaphragma, symptōma, chiasma</em> — ловушка: похожи на I скл. на -a, но это <strong>III скл. ср. рода</strong>! Основа <em>systemăt-</em>, <em>Nom. pl. systemăta</em>, <em>Gen. pl. systemătum</em>.<br>3. <strong>-e, -es f (I греч.):</strong> <em>raphe, es f</em> (шов): ед. ч. <em>N. raphe, G. raphes, D. raphae, Acc. raphen, Abl. raphe</em>; мн. ч. <em>N. raphae, G. raphārum, D./Abl. raphis, Acc. raphas</em>.<br>4. <strong>-is, -is f (III гласное!):</strong> <em>sepsis, dosis, narcosis, syndesmosis</em>: <em>Acc. sg. <strong>-im</strong></em> (<em>sepsim</em>), <em>Abl. sg. <strong>-i</strong></em> (<em>sepsi</em>), <em>Gen. pl. <strong>-ium</strong></em> (<em>sepsium</em>).',
            en: 'Four core Greek noun models appear throughout anatomy and clinical Latin:<br>1. <strong>-on, -i n (Decl. II):</strong> <em>skeleton, encephalon, ganglion, basion</em> — Nom./Acc. sg. <strong>-on</strong>; other cases follow Decl. II neuter (<em>Nom./Acc. pl. -a: ganglia</em>).<br>2. <strong>-ma, -mătis n (III consonant!):</strong> <em>systēma, diaphragma, symptōma, chiasma</em> — trap: they end in -a, yet are <strong>Decl. III neuter</strong>! Stem <em>systemăt-</em>, <em>Nom. pl. systemăta</em>, <em>Gen. pl. systemătum</em>.<br>3. <strong>-e, -es f (Greek Decl. I):</strong> <em>raphe, es f</em>: sg. <em>N. raphe, G. raphes, D. raphae, Acc. raphen, Abl. raphe</em>; pl. <em>N. raphae, G. raphārum, D./Abl. raphis, Acc. raphas</em>.<br>4. <strong>-is, -is f (III vowel!):</strong> <em>sepsis, dosis, syndesmosis</em>: <em>Acc. sg. <strong>-im</strong></em>, <em>Abl. sg. <strong>-i</strong></em>, <em>Gen. pl. <strong>-ium</strong></em>.'
          },
          table: {
            headers: [{ ru: 'Модель', en: 'Model' }, { ru: 'Скл. и род', en: 'Decl. & Gender' }, { ru: 'Особые формы', en: 'Key Forms' }, { ru: 'Примеры', en: 'Examples' }],
            rows: [
              ['-on, -i', 'II n', 'Nom./Acc. sg. -on; pl. -a, -ōrum', 'encephalon, ganglion, basion'],
              ['-ma, -mătis', 'III согл. n', 'Gen. sg. -mătis; Nom. pl. -măta; Gen. pl. -mătum', 'systēma, diaphragma, chiasma'],
              ['-e, -es', 'I греч. f', 'sg. -e, -es, -ae, -en, -e; pl. -ae, -ārum, -is, -as', 'raphe (шов), chole (желчь)'],
              ['-is, -is', 'III гласн. f', 'Acc. sg. -im; Abl. sg. -i; Gen. pl. -ium', 'sepsis, dosis, syndesmosis']
            ]
          },
          worked: [
            {
              label: { ru: 'Классическая пара из КР № 2: sutura, ae f (лат.) vs raphe, es f (греч.) = «шов»', en: 'Classic KR2 pair: sutura, ae f (Latin) vs raphe, es f (Greek) = "suture/seam"' },
              steps: [
                { ru: 'sutura, ae f — латинское I скл. (Gen. sg. suturae, основа sutur-) — костный шов черепа.', en: 'sutura, ae f — Latin Decl. I (Gen. sg. suturae, stem sutur-) — cranial suture.' },
                { ru: 'raphe, es f — I греческое скл. (Gen. sg. raphes, Acc. sg. raphen, основа raph-) — шов мягких тканей (например, raphe palati).', en: 'raphe, es f — Greek Decl. I (Gen. sg. raphes, Acc. sg. raphen, stem raph-) — soft-tissue raphe.' }
              ]
            }
          ],
          check: {
            id: 'c-2.5-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Укажите склонение, род и форму Nom. pl. греческого существительного diaphragma, ătis n (диафрагма):', en: 'Identify declension, gender, and Nom. pl. of Greek noun diaphragma, ătis n (diaphragm):' },
            hint: { ru: 'Не дайте конечному -a обмануть вас: смотрите на Gen. sg. -ătis и род n!', en: 'Do not let final -a fool you: check Gen. sg. -ătis and gender n!' },
            options: [
              {
                id: 'a',
                label: { ru: 'I скл. f → diaphragmae', en: 'Decl. I f → diaphragmae' },
                wrongWhy: { ru: 'Окончание -a в Nom. sg. сбивает с толку, но Gen. sg. — -ătis (окончание -is → III склонение!) и род средний (n).', en: 'Final -a is a classic trap! Gen. sg. ends in -is (Decl. III!) and gender is neuter (n).' }
              },
              { id: 'b', label: { ru: 'III согласное n → diaphragmăta (основа diaphragmat-)', en: 'III consonant n → diaphragmăta (stem diaphragmat-)' } },
              {
                id: 'c',
                label: { ru: 'III гласное n → diaphragmatia', en: 'III vowel n → diaphragmatia' },
                wrongWhy: { ru: 'В III гласном среднем роде стоят только слова на -e, -al, -ar. Слова на -ma, -mătis n имеют 1 согласную t на конце основы → III согласное (-a, -um)!', en: 'Neuter III vowel only covers -e, -al, -ar. Nouns in -ma, -mătis n end in single consonant t → III consonant (-a, -um)!' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'Греческие слова на -ma, -mătis n (systēma, diaphragma, symptōma) — всегда III согласное, ср. род: Nom. pl. diaphragmăta, Gen. pl. diaphragmătum.', en: 'Greek -ma, -mătis n nouns are always III consonant neuter: Nom. pl. diaphragmăta, Gen. pl. diaphragmătum.' }
          }
        },
        {
          id: '2.5-s2',
          title: { ru: 'Правило 2: Структура КР № 2 ФФМ МГУ (Занятие 5) и исключения III скл.', en: 'Rule 2: Official FFM MSU KR2 Format (Deck 5) & Decl. III Exceptions' },
          rule: {
            ru: 'На <strong>Контрольной работе № 2 «Имя существительное»</strong> проверяются ровно 3 навыка:<br>1. <strong>Краткая словарная запись</strong> 5 русских анатомических слов (<em>ворсинка → villus, i m; сустав → articulatio, ōnis f</em>).<br>2. <strong>Таблица с пропусками</strong> (<em>Nom. sg. · Gen. sg. · род · скл. · основа · перевод</em>) — часто сопоставляются синонимы разных склонений (<em>sutura I vs raphe I греч.; cavum II vs cavitas III</em>).<br>3. <strong>Полное склонение 2 существительных по 5 падежам в sg. и pl.</strong> с указанием основы, склонения и типа III скл. (образец Занятия 5: <em>basion, i n</em> [II] и <em>atlas, ntis m</em> [III смеш., 2 согл. <em>nt</em>!]).<br><strong>Важные исключения III скл. (Занятие 5):</strong><br>• по <em>согласному</em> типу (<em>Gen. pl. -um</em>) склоняются <em>pater, patris m; mater, matris f</em> (хотя в основе 2 согласные <em>tr</em>!) и <em>canis, is m/f; juvenis, is m/f</em> (хотя они равносложные на <em>-is</em>!);<br>• по <em>гласному</em> типу (<em>Acc. -im, Abl. -i, Gen. pl. -ium</em>) — греческие на <em>-is, -is f</em> (<em>sepsis, dosis</em>) и <em>febris, sitis, turris</em>.',
            en: 'Official <strong>KR2 "The Noun"</strong> tests exactly 3 skills:<br>1. <strong>Dictionary forms</strong> of 5 anatomical nouns (e.g., <em>villus, i m; articulatio, ōnis f</em>).<br>2. <strong>Fill-in-the-blanks table</strong> (<em>Nom. sg. · Gen. sg. · gender · decl. · stem · translation</em>), often contrasting synonyms from different declensions (<em>sutura I vs raphe Greek I; cavum II vs cavitas III</em>).<br>3. <strong>Full 5-case sg./pl. declension</strong> of 2 nouns with stem & III subtype (Deck 5 model: <em>basion, i n</em> [II] and <em>atlas, ntis m</em> [III mixed, 2 consonants <em>nt</em>!]).<br><strong>Key Decl. III exceptions (Deck 5):</strong><br>• <em>pater, patris m; mater, matris f</em> (despite 2 stem consonants <em>tr</em>!) and <em>canis, is; juvenis, is</em> (despite being parisyllabic <em>-is</em>!) → III consonant (<em>Gen. pl. -um</em>);<br>• Greek <em>-is, -is f</em> (<em>sepsis, dosis</em>) and <em>febris, sitis, turris</em> → III vowel (<em>Acc. -im, Abl. -i, Gen. pl. -ium</em>).'
          },
          worked: [
            {
              label: { ru: 'Разбор исключения: mater, matris f (оболочка) vs dens, dentis m', en: 'Exception contrast: mater, matris f (meninx) vs dens, dentis m' },
              steps: [
                { ru: 'dens, dentis m → основа dent- (2 согласные nt) → обычное правило: III смешанное (Gen. pl. dentium).', en: 'dens, dentis m → stem dent- (2 consonants nt) → regular rule: III mixed (Gen. pl. dentium).' },
                { ru: 'mater, matris f → в основе matr- тоже 2 согласные tr, НО это классическое исключение: идёт по III согласному (Gen. pl. matrum)!', en: 'mater, matris f → stem matr- also has 2 consonants tr, YET it is a classical exception → III consonant (Gen. pl. matrum)!' }
              ]
            }
          ],
          check: {
            id: 'c-2.5-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Задание 3 из образца КР № 2: к какому типу III склонения относится atlas, atlantis m и как будет Gen. pl.?', en: 'KR2 Task 3 model: what Decl. III subtype is atlas, atlantis m and what is its Gen. pl.?' },
            hint: { ru: 'Отбросьте -is от atlantis → посмотрите, сколько согласных на конце основы atlant-!', en: 'Drop -is from atlantis → count the final consonants in stem atlant-!' },
            options: [
              {
                id: 'a',
                label: { ru: 'III согласное → atlantum', en: 'III consonant → atlantum' },
                wrongWhy: { ru: 'Вы не посчитали согласные на конце основы atlant-: там ДВЕ согласные (n + t), значит это III смешанный тип!', en: 'Count the stem-final consonants in atlant-: TWO consonants (n + t) → III mixed subtype!' }
              },
              { id: 'b', label: { ru: 'III смешанное (2 согласные nt в основе atlant-) → atlantium', en: 'III mixed (2 consonants nt in stem atlant-) → atlantium' } },
              {
                id: 'c',
                label: { ru: 'III гласное → atlantium (Abl. sg. atlanti)', en: 'III vowel → atlantium (Abl. sg. atlanti)' },
                wrongWhy: { ru: 'В III гласном Abl. sg. на -i, а у неравносложных слов мужского рода с основой на 2 согласные (atlant-) — III смешанное (Abl. sg. atlante, Gen. pl. atlantium)!', en: 'Masculine imparisyllabics with 2 stem consonants (atlant-) are III mixed (Abl. sg. atlante, Gen. pl. atlantium), not III vowel!' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'atlas, atlantis m → основа atlant- (2 согл. nt) → III смешанное: Abl. sg. atlante, Nom. pl. atlantes, Gen. pl. atlantium.', en: 'atlas, atlantis m → stem atlant- (2 cons. nt) → III mixed: Abl. sg. atlante, Gen. pl. atlantium.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-2.5',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 2.5 (КР № 2): запишите форму Acc. sg. греческого существительного sepsis, is f (III гласный тип):', en: 'Lesson 2.5 check (KR2): type Acc. sg. of Greek noun sepsis, is f (III vowel subtype):' },
        hint: { ru: 'У греческих существительных на -is, -is f (III гласный тип) Acc. sg. имеет особое окончание -im.', en: 'Greek nouns in -is, -is f (III vowel) take special Acc. sg. ending -im.' },
        accepted: ['sepsim'],
        displayAnswer: 'sepsim',
        mistakeHints: [
          { match: 'sepsem', why: { ru: 'Вы поставили -em (как в III согл./смеш.), но греческие слова на -is, -is f (sepsis, dosis, syndesmosis) идут по III гласному → Acc. sg. на -im (sepsim)!', en: 'You used -em (III cons./mixed), but Greek -is, -is f nouns (sepsis, dosis) follow III vowel → Acc. sg. -im (sepsim)!' } },
          { match: 'sepsis', why: { ru: 'sepsis — это Nom. и Gen. sg. В Acc. sg. у III гласного типа женского рода ставится -im → sepsim.', en: 'sepsis is Nom./Gen. sg. III vowel feminine takes Acc. sg. -im → sepsim.' } }
        ],
        correctWhy: { ru: 'sepsis, is f (III гласное): Nom. sepsis, Gen. sepsis, Acc. sepsim, Abl. sepsi, Gen. pl. sepsium.', en: 'sepsis, is f (III vowel): Nom. sepsis, Gen. sepsis, Acc. sepsim, Abl. sepsi, Gen. pl. sepsium.' }
      }
    },

    // =========================================================================
    // MODULE 3: ADJECTIVES, COMPARATIVES & AGREEMENT (KR3)
    // =========================================================================
    {
      id: '3.1',
      module: 'adjectives',
      estMin: 4,
      requires: ['2.1', '2.2', '2.3', '2.4'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 3.1 · Прилагательные 1-й группы и главный принцип согласования', en: 'Lesson 3.1 · Group I Adjectives & Core Agreement Principle' },
      shortTitle: { ru: '3.1 I группа', en: '3.1 Group I' },
      objective: {
        ru: 'Читать словарную форму прилагательных 1-й группы (-us, -a, -um / -er, -a, -um) и согласовывать их с существительным ЛЮБОГО склонения.',
        en: 'Read Group I adjective dictionary entries (-us, -a, -um / -er, -a, -um) and agree them with nouns of ANY declension.'
      },
      motivation: {
        ru: 'Анатомические термины почти всегда уточняют форму и положение (круглый, слепой, наружный, слуховой). Хорошая новость: прилагательные 1-й группы НЕ требуют новых таблиц — они склоняются по уже знакомым I и II склонениям!',
        en: 'Anatomical terms constantly specify shape and position (round, blind, external, acoustic). Good news: Group I adjectives need NO new tables — they use Declensions I & II you already know!'
      },
      glossary: [
        {
          term: { ru: 'Прилагательное 1-й группы', en: 'Group I adjective' },
          def: { ru: 'Прилагательное с тремя родовыми окончаниями -us (или -er) для m, -a для f, -um для n. Мужской и средний род идут по II склонению, женский — по I.', en: 'An adjective with 3 gender endings: -us/-er (m), -a (f), -um (n). Masculine & neuter follow Decl. II; feminine follows Decl. I.' }
        },
        {
          term: { ru: 'Согласование', en: 'Grammatical agreement' },
          def: { ru: 'Прилагательное принимает тот же РОД, ЧИСЛО и ПАДЕЖ, что и существительное — но склоняется по СВОЕМУ склонению (окончания часто не совпадают внешне!).', en: 'An adjective matches its noun in GENDER, NUMBER, and CASE — while declining in its OWN declension (endings often do NOT look identical!).' }
        }
      ],
      steps: [
        {
          id: '3.1-s1',
          title: { ru: 'Правило 1: Как читать 1-ю группу и находить её основу', en: 'Rule 1: Reading Group I Entries & Extracting the Stem' },
          rule: {
            ru: 'В словаре даются три формы — для <strong>m, f, n</strong>: <em>rotundus, a, um</em> (круглый), <em>caecus, a, um</em> (слепой), <em>dexter, tra, trum</em> (правый).<br>• <strong>Основа</strong> всегда равна форме женского рода без <em>-a</em>: <em>rotunda → <strong>rotund-</strong></em>; <em>dextra → <strong>dextr-</strong></em> (видно, выпадает ли гласная <em>e</em>!).<br>• Чтобы поставить прилагательное к существительному: смотрим <strong>род существительного в словаре</strong> и выбираем нужную из 3 форм.',
            en: 'Dictionaries list 3 gender forms (<strong>m, f, n</strong>): <em>rotundus, a, um</em> (round), <em>caecus, a, um</em> (blind), <em>dexter, tra, trum</em> (right).<br>• The <strong>stem</strong> is always the feminine form minus <em>-a</em>: <em>rotunda → <strong>rotund-</strong></em>; <em>dextra → <strong>dextr-</strong></em>.<br>• To agree with a noun: check the <strong>noun’s dictionary gender</strong> and pick the matching form.'
          },
          worked: [
            {
              label: { ru: 'Согласуем rotundus, a, um с 3 разными существительными', en: 'Agreeing rotundus, a, um with 3 different nouns' },
              steps: [
                { ru: 'foramen, ĭnis n (ср. р.) → выбираем форму на -um → foramen rotundum (круглое отверстие).', en: 'foramen, ĭnis n (neuter) → pick -um → foramen rotundum.' },
                { ru: 'ligamentum, i n (ср. р.) → ligamentum rotundum (круглая связка — в русском «связка» ж. р., но в латыни ligamentum ср. рода!).', en: 'ligamentum, i n (neuter) → ligamentum rotundum (always follow Latin gender, not Russian!).' },
                { ru: 'musculus, i m (муж. р.) → musculus rotundus (круглая мышца).', en: 'musculus, i m (masc.) → musculus rotundus.' }
              ]
            }
          ],
          check: {
            id: 'c-3.1-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как правильно перевести «слепое отверстие» (foramen, ĭnis n + caecus, a, um)?', en: 'Choose the correct Latin for "blind foramen" (foramen, ĭnis n + caecus, a, um):' },
            hint: { ru: 'Посмотрите на род слова foramen в словаре (n) и выберите форму среднего рода у caecus, a, um.', en: 'Check the gender of foramen (n) and pick the neuter form of caecus, a, um.' },
            options: [
              {
                id: 'a',
                label: { ru: 'foramen caecus', en: 'foramen caecus' },
                wrongWhy: { ru: '-us — это мужской род (m), а foramen, ĭnis n — среднего рода (n). Возьмите 3-ю форму (-um).', en: '-us is masculine (m), whereas foramen, ĭnis n is neuter (n). Pick the 3rd form (-um).' }
              },
              {
                id: 'b',
                label: { ru: 'foramen caeca', en: 'foramen caeca' },
                wrongWhy: { ru: '-a — это женский род ед. ч. (или ср. род мн. ч.). Для foramen в ед. ч. ср. рода нужна форма на -um.', en: '-a is feminine sg. (or neuter pl.). For singular neuter foramen, use -um.' }
              },
              { id: 'c', label: { ru: 'foramen caecum', en: 'foramen caecum' } }
            ],
            answer: 'c',
            correctWhy: { ru: 'foramen, ĭnis n (Nom. sg. n) + caecus, a, um в форме среднего рода (-um) → foramen caecum.', en: 'foramen, ĭnis n (Nom. sg. n) + neuter form -um → foramen caecum.' }
          }
        },
        {
          id: '3.1-s2',
          title: { ru: 'Правило 2: Существительное и прилагательное могут быть РАЗНЫХ склонений!', en: 'Rule 2: Noun & Adjective Can Belong to DIFFERENT Declensions!' },
          rule: {
            ru: 'Самая частая ошибка новичков — пытаться «приклеить» к прилагательному то же окончание, что у существительного. <strong>Запомните:</strong><br>• Существительное диктует <strong>род, число и падеж</strong>.<br>• Прилагательное берёт окончание из <strong>СВОЕГО</strong> склонения!<br>Пример: <em>meatus, us m</em> (<strong>IV скл.</strong>, муж. р.) + <em>acusticus, a, um</em> (I гр. → для муж. р. <strong>II скл.</strong>). В Nom. sg.: <em>meatus acusticus</em>; а в <strong>Gen. sg.</strong>: <em>meatus</em> (IV скл. -us) + <em>acustici</em> (II скл. -i)!',
            en: 'Beginners often try to copy the noun’s ending onto the adjective. <strong>Remember:</strong><br>• The noun dictates <strong>gender, number, and case</strong>.<br>• The adjective takes the ending from its <strong>OWN</strong> declension!<br>Example: <em>meatus, us m</em> (<strong>Decl. IV</strong>, m) + <em>acusticus, a, um</em> (Group I → <strong>Decl. II</strong> for m). Nom. sg.: <em>meatus acusticus</em>; <strong>Gen. sg.</strong>: <em>meatus</em> (IV -us) + <em>acustici</em> (II -i)!'
          },
          worked: [
            {
              label: { ru: 'Meatus acusticus externus (наружный слуховой проход) в Nom. sg. и Gen. sg.', en: 'Meatus acusticus externus (external acoustic meatus) in Nom. sg. & Gen. sg.' },
              steps: [
                { ru: 'meatus, us m — мужской род, IV склонение. Значит, оба прилагательных I группы (acusticus, externus) пойдут по II склонению муж. рода.', en: 'meatus, us m is masculine Decl. IV, so both Group I adjectives follow masculine Decl. II.' },
                { ru: 'Nom. sg.: meatus (IV) + acusticus (II m) + externus (II m).', en: 'Nom. sg.: meatus (IV) + acusticus (II m) + externus (II m).' },
                { ru: 'Gen. sg.: meatus (IV скл. -us!) + acustici (II скл. -i!) + externi (II скл. -i!). Окончания разные, но падеж один — Gen. sg. m!', en: 'Gen. sg.: meatus (IV -us!) + acustici (II -i!) + externi (II -i!). Different endings, same Gen. sg. m!' }
              ]
            }
          ],
          check: {
            id: 'c-3.1-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Поставьте новую пару «скуловая дуга» (arcus, us m + zygomaticus, a, um) в Gen. sg. («скуловой дуги»):', en: 'Put a fresh pair "zygomatic arch" (arcus, us m + zygomaticus, a, um) into Gen. sg. ("of the zygomatic arch"):' },
            hint: { ru: 'arcus остаётся в IV скл. (Gen. sg. -us), а прилагательное I группы zygomaticus берёт Gen. sg. муж. р. II скл. (-i).', en: 'arcus uses Decl. IV Gen. sg. (-us), while Group I masculine zygomaticus uses Decl. II Gen. sg. (-i).' },
            options: [
              {
                id: 'a',
                label: { ru: 'arci zygomatici', en: 'arci zygomatici' },
                wrongWhy: { ru: 'Вы просклоняли arcus по II склонению (-i), но в словаре дано arcus, us m — это IV склонение (Gen. sg. arcus)!', en: 'You declined arcus as Decl. II (-i), but arcus, us m is Decl. IV (Gen. sg. arcus)!' }
              },
              { id: 'b', label: { ru: 'arcus zygomatici', en: 'arcus zygomatici' } },
              {
                id: 'c',
                label: { ru: 'arcus zygomaticus', en: 'arcus zygomaticus' },
                wrongWhy: { ru: 'Прилагательное zygomaticus осталось в Nom. sg.! Оно относится ко II склонению муж. рода, где Gen. sg. оканчивается на -i (zygomatici).', en: 'zygomaticus stayed in Nom. sg.! As a Decl. II masculine adjective, its Gen. sg. ends in -i (zygomatici).' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'arcus (IV скл. Gen. sg. -us) + zygomatici (II скл. Gen. sg. m -i) — разные склонения, единый Gen. sg. m.', en: 'arcus (Decl. IV Gen. sg. -us) + zygomatici (Decl. II Gen. sg. m -i).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-3.1',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 3.1: выберите верный Nom. pl. («круглые отверстия») для foramen, ĭnis n (III согл.) + rotundus, a, um (I гр.):', en: 'Lesson 3.1 check: choose the correct Nom. pl. ("round foramina") for foramen, ĭnis n (III cons.) + rotundus, a, um (Gr. I):' },
        hint: { ru: 'Оба слова среднего рода: проверьте основы и окончание Nom. pl. среднего рода.', en: 'Both are neuter: check each stem and the neuter Nom. pl. ending.' },
        options: [
          { id: 'a', label: { ru: 'foramina rotunda', en: 'foramina rotunda' } },
          {
            id: 'b',
            label: { ru: 'foramina rotundi', en: 'foramina rotundi' },
            wrongWhy: { ru: '-i — это Nom. pl. мужского рода (II m), а foramen — СРЕДНЕГО рода (n). В среднем роде II скл. Nom. pl. оканчивается на -a (rotunda).', en: '-i is masculine Nom. pl. (II m), while foramen is NEUTER (n). Decl. II neuter Nom. pl. ends in -a (rotunda).' }
          },
          {
            id: 'c',
            label: { ru: 'foramenes rotunda', en: 'foramenes rotunda' },
            wrongWhy: { ru: 'Окончание -es бывает только у m/f в III склонении, и вы взяли Nom. sg. вместо основы foramin-. Для ср. рода III согл. Nom. pl. = foramina.', en: '-es is only for m/f in Decl. III, and the stem is foramin-. Neuter III cons. Nom. pl. is foramina.' }
          }
        ],
        answer: 'a',
        correctWhy: { ru: 'foramin- (III согл. n) + -a → foramina; rotund- (II n) + -a → rotunda.', en: 'foramin- (III cons. n) + -a → foramina; rotund- (II n) + -a → rotunda.' }
      }
    },

    {
      id: '3.2',
      module: 'adjectives',
      estMin: 5,
      requires: ['2.4', '3.1'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 3.2 · Прилагательные 2-й группы (III гласный тип)', en: 'Lesson 3.2 · Group II Adjectives (Decl. III Vowel Subtype)' },
      shortTitle: { ru: '3.2 II группа', en: '3.2 Group II' },
      objective: {
        ru: 'Узнавать прилагательные 2-й группы (3, 2 и 1 окончание), находить их основу и уверенно ставить их в -es (m/f) и -ia (n) во множественном числе.',
        en: 'Identify Group II adjectives (3, 2, or 1 ending), extract their stem, and form -es (m/f) and -ia (n) plurals cleanly.'
      },
      motivation: {
        ru: 'Половина анатомических прилагательных (lateralis, distalis, lumbalis, ulnaris, sacralis, triceps) относится ко 2-й группе. Они все без исключения склоняются по III гласному типу из Урока 2.4!',
        en: 'Half of anatomical adjectives (lateralis, distalis, lumbalis, ulnaris, sacralis, triceps) belong to Group II — and EVERY one of them follows the III vowel subtype from Lesson 2.4!'
      },
      glossary: [
        {
          term: { ru: 'Прилагательные 2-й группы', en: 'Group II adjectives' },
          def: { ru: 'Прилагательные III склонения. Все прилагательные 2-й группы в положительной (обычной, без сравнения) степени идут по III ГЛАСНОМУ типу: Abl. sg. -i, Nom./Acc. pl. n -ia (m/f -es), Gen. pl. -ium.', en: 'Declension III adjectives. All Group II adjectives in the positive (base, non-comparative) degree follow III VOWEL: Abl. sg. -i, Nom./Acc. pl. n -ia (m/f -es), Gen. pl. -ium.' }
        }
      ],
      steps: [
        {
          id: '3.2-s1',
          title: { ru: 'Правило 1: Три подгруппы по словарной записи (2, 1 и 3 окончания)', en: 'Rule 1: Three Dictionary Patterns (2, 1, and 3 Endings)' },
          rule: {
            ru: '• <strong>2 окончания (самые частые — 90% анатомии!):</strong> <strong>-is</strong> (общая для m и f) и <strong>-e</strong> (для n): <em>lateralis, e</em>; <em>distalis, e</em>; <em>ulnaris, e</em>; <em>sacralis, e</em>.<br>  Основа = без <em>-is</em> (<em>lateral-</em>). <strong>Важно:</strong> <em>Nom. sg. m/f</em> и <em>Gen. sg. (всех 3 родов!)</em> выглядят одинаково — <strong>-is</strong>!<br>• <strong>1 окончание:</strong> одна форма для m, f и n, поэтому в словаре после запятой дают <strong>Gen. sg.</strong>: <em>triceps, tricipĭtis</em> (трёхглавый → основа <strong>tricipit-</strong>), <em>simplex, simplicis</em> (простой → основа <strong>simplic-</strong>).<br>• <strong>3 окончания (редкие):</strong> <em>-er (m), -is (f), -e (n)</em>, например <em>acer, acris, acre</em> (острый → основа <strong>acr-</strong>).',
            en: '• <strong>2 endings (90% of anatomy!):</strong> <strong>-is</strong> (for both m & f) and <strong>-e</strong> (for n): <em>lateralis, e</em>; <em>distalis, e</em>; <em>ulnaris, e</em>; <em>sacralis, e</em>.<br>  Stem = drop <em>-is</em> (<em>lateral-</em>). <strong>Note:</strong> <em>Nom. sg. m/f</em> and <em>Gen. sg. (all 3 genders!)</em> share the exact same ending <strong>-is</strong>!<br>• <strong>1 ending:</strong> one form for m/f/n, so dictionaries give <strong>Gen. sg.</strong>: <em>triceps, tricipĭtis</em> (stem <strong>tricipit-</strong>), <em>simplex, simplicis</em> (stem <strong>simplic-</strong>).<br>• <strong>3 endings (rare):</strong> <em>-er (m), -is (f), -e (n)</em>, e.g. <em>acer, acris, acre</em> (stem <strong>acr-</strong>).'
          },
          widget: 'adj_lexicon',
          worked: [
            {
              label: { ru: 'triceps, tricipĭtis (трёхглавый) · distalis, e (дистальный)', en: 'triceps, tricipĭtis (three-headed) · distalis, e (distal)' },
              steps: [
                { ru: 'triceps — 1 окончание: в словаре после запятой Gen. sg. tricipĭtis. Отбрасываем -is → основа tricipit- (как у caput → capit-!).', en: 'triceps has 1 ending: dictionary gives Gen. sg. tricipĭtis. Drop -is → stem tricipit-.' },
                { ru: 'distalis, e — 2 окончания: основа distal-. Для ж. р. phalangis (Gen. sg. f) форма Gen. sg. = distal- + -is = distalis.', en: 'distalis, e has 2 endings: stem distal-. Agreeing with phalangis (Gen. sg. f) → distal- + -is = distalis.' }
              ]
            }
          ],
          check: {
            id: 'c-3.2-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Какова словарная форма и практическая основа прилагательного triceps (трёхглавый)?', en: 'What are the dictionary form and stem of triceps (three-headed)?' },
            hint: { ru: 'У прилагательных с 1 окончанием после запятой даётся Gen. sg. (вспомните чередование как в caput, capitis).', en: '1-ending adjectives list Gen. sg. after the comma (compare caput, capitis).' },
            options: [
              {
                id: 'a',
                label: { ru: 'triceps, a, um · основа tricep-', en: 'triceps, a, um · stem tricep-' },
                wrongWhy: { ru: 'triceps не относится к I группе (-us, -a, -um)! Это прилагательное II группы с 1 окончанием (III гласн.).', en: 'triceps is NOT Group I (-us, -a, -um)! It is a 1-ending Group II adjective.' }
              },
              { id: 'b', label: { ru: 'triceps, tricipitis · основа tricipit-', en: 'triceps, tricipitis · stem tricipit-' } },
              {
                id: 'c',
                label: { ru: 'triceps, tricepis · основа tricep-', en: 'triceps, tricepis · stem tricep-' },
                wrongWhy: { ru: 'Корень -ceps восходит к caput, capitis → в Gen. sg. основа меняется на tricipit- (musculi tricipitis brachii).', en: 'The root -ceps comes from caput, capitis → Gen. sg. is tricipitis, stem tricipit-.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'triceps, tricipitis (как biceps, bicipitis) → отбрасываем -is → основа tricipit-.', en: 'triceps, tricipitis (like biceps, bicipitis) → drop -is → stem tricipit-.' }
          }
        },
        {
          id: '3.2-s2',
          title: { ru: 'Правило 2: Главный контраст мн. ч. — m/f на -es, а средний род на -ia!', en: 'Rule 2: Key Plural Endings — m/f in -es, Neuter in -ia!' },
          rule: {
            ru: 'Поскольку прилагательные II группы идут по <strong>III гласному типу</strong>:<br>• <strong>m и f</strong> в <em>Nom. pl.</em> получают <strong>-es</strong> (<em>nervi <strong>ulnares</strong></em>, <em>regiones <strong>lumbales</strong></em>);<br>• <strong>средний род (n)</strong> в <em>Nom./Acc. pl.</em> получает <strong>-ia</strong> (<em>foramina <strong>sacralia</strong></em> — сравните с I группой <em>foramina <strong>pelvina</strong></em> на <strong>-a</strong>!);<br>• <strong>Gen. pl.</strong> всех трёх родов — <strong>-ium</strong> (<em>nervorum ulnarium</em>).',
            en: 'Because Group II adjectives follow <strong>III vowel</strong>:<br>• <strong>m and f</strong> take <strong>-es</strong> in <em>Nom. pl.</em> (<em>nervi <strong>ulnares</strong></em>, <em>regiones <strong>lumbales</strong></em>);<br>• <strong>neuter (n)</strong> takes <strong>-ia</strong> in <em>Nom./Acc. pl.</em> (<em>foramina <strong>sacralia</strong></em> — contrast Group I <em>foramina <strong>pelvina</strong></em> in <strong>-a</strong>!);<br>• <strong>Gen. pl.</strong> for all genders is <strong>-ium</strong> (<em>nervorum ulnarium</em>).'
          },
          worked: [
            {
              label: { ru: '«Локтевые нервы» (Nom. pl.): nervus, i m + ulnaris, e', en: '"Ulnar nerves" (Nom. pl.): nervus, i m + ulnaris, e' },
              steps: [
                { ru: 'nervus, i m (II скл., m) в Nom. pl. → nerv- + -i = nervi.', en: 'nervus, i m (Decl. II, m) Nom. pl. → nerv- + -i = nervi.' },
                { ru: 'ulnaris, e (II гр., III гласн., m) в Nom. pl. → ulnar- + -es = ulnares (НИКОГДА не ulnari!).', en: 'ulnaris, e (Gr. II, III vowel, m) Nom. pl. → ulnar- + -es = ulnares (NEVER ulnari!).' },
                { ru: 'Итог: nervi ulnares — классический пример разных склонений при полном согласовании!', en: 'Result: nervi ulnares — classic example of different declensions in exact agreement!' }
              ]
            }
          ],
          check: {
            id: 'c-3.2-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как будет «крестцовые отверстия» (Nom. pl.) от foramen, ĭnis n (III согл.) + sacralis, e (II гр., III гласн.)?', en: 'How do you write "sacral foramina" (Nom. pl.) from foramen, ĭnis n (III cons.) + sacralis, e (Gr. II, III vowel)?' },
            hint: { ru: 'foramen идёт по III согл. (-a), а прилагательное II группы sacralis — по III гласному (-ia)!', en: 'foramen is III cons. (-a), while Group II adjective sacralis is III vowel (-ia)!' },
            options: [
              {
                id: 'a',
                label: { ru: 'foramina sacrala', en: 'foramina sacrala' },
                wrongWhy: { ru: 'Окончание -a бывает у ср. рода II скл. (I группа, как pelvina) и III согл., а прилагательное II группы sacralis, e идёт по III ГЛАСНОМУ → нужно -ia!', en: '-a is Decl. II / III cons. neuter, but Group II sacralis, e declines as III VOWEL → it takes -ia!' }
              },
              { id: 'b', label: { ru: 'foramina sacralia', en: 'foramina sacralia' } },
              {
                id: 'c',
                label: { ru: 'foramina sacrales', en: 'foramina sacrales' },
                wrongWhy: { ru: '-es — это Nom. pl. только для мужского и женского рода (m/f). У foramen средний род (n), поэтому III гласный даёт -ia.', en: '-es is only for m/f Nom. pl. Since foramen is neuter (n), III vowel takes -ia.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'foramina (III согл. n → -a) + sacralia (прил. II гр., III гласн. n → -ia) → foramina sacralia.', en: 'foramina (III cons. n → -a) + sacralia (Gr. II, III vowel n → -ia) → foramina sacralia.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-3.2',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 3.2 (самостоятельно): согласуйте в Nom. pl. «локтевые нервы» (nervus, i m + ulnaris, e):', en: 'Lesson 3.2 check (independent): write Nom. pl. "ulnar nerves" (nervus, i m + ulnaris, e):' },
        hint: { ru: 'nervus (II m → -i) + ulnaris (III гласн. m → -es).', en: 'nervus (Decl. II m → -i) + ulnaris (III vowel m → -es).' },
        accepted: ['nervi ulnares'],
        displayAnswer: 'nervi ulnares',
        mistakeHints: [
          { match: 'nervi ulnari', why: { ru: 'Вы скопировали -i от nervi! Прилагательное ulnaris, e относится ко II группе (III гласн.), где Nom. pl. m оканчивается на -es → nervi ulnares.', en: 'You copied -i from nervi! ulnaris, e is Group II (III vowel), where Nom. pl. m ends in -es → nervi ulnares.' } },
          { match: 'nervus ulnaris', why: { ru: 'Вы оставили единственное число (Nom. sg.)! Поставьте оба слова во мн. ч. Nom. pl.: nervi ulnares.', en: 'That is singular (Nom. sg.)! Put both words into Nom. pl.: nervi ulnares.' } }
        ],
        correctWhy: { ru: 'nervi (II m Nom. pl.) + ulnares (III гласн. m Nom. pl.) → nervi ulnares.', en: 'nervi (Decl. II m Nom. pl.) + ulnares (III vowel m Nom. pl.) → nervi ulnares.' }
      }
    },

    {
      id: '3.3',
      module: 'adjectives',
      estMin: 5,
      requires: ['3.1', '3.2'],
      sourceTag: 'recovered_kr_model',
      title: { ru: 'Урок 3.3 · Склонение словосочетания по всем падежам (КР3)', en: 'Lesson 3.3 · Declining Noun + Adjective Phrases (KR3)' },
      shortTitle: { ru: '3.3 Склонение пар', en: '3.3 Phrase Decl.' },
      objective: {
        ru: 'Применять 4-шаговый алгоритм для безошибочного склонения любого словосочетания «существительное + прилагательное» в sg. и pl.',
        en: 'Use the 4-step algorithm to decline any noun + adjective phrase accurately across singular and plural cases.'
      },
      motivation: {
        ru: 'Одно из ключевых заданий КР3 — просклонять целиком пару вроде «os trapezoideum» (трапециевидная кость) в ед. и мн. числе, где оба слова идут по РАЗНЫМ склонениям.',
        en: 'A flagship KR3 task is declining a full phrase like "os trapezoideum" (trapezoid bone) across singular & plural when the two words follow DIFFERENT declensions.'
      },
      glossary: [],
      steps: [
        {
          id: '3.3-s1',
          title: { ru: '4-шаговый алгоритм склонения пары (на примере os trapezoideum)', en: '4-Step Phrase Declension Algorithm (Worked: os trapezoideum)' },
          rule: {
            ru: '<strong>Шаг 1.</strong> У существительного запишите <strong>род, склонение (и подтип III) и основу</strong>.<br><strong>Шаг 2.</strong> У прилагательного запишите <strong>группу (I или II), склонение для этого рода и основу</strong>.<br><strong>Шаг 3.</strong> К каждой основе присоединяйте окончание из <strong>её собственной</strong> таблицы склонений.<br><strong>Шаг 4.</strong> Отдельно проверьте 2 опасные клетки: <strong>Nom. pl.</strong> (ср. род <em>-a / -ia</em>) и <strong>Gen. pl.</strong> (<em>-um / -ium / -orum / -arum</em>).',
            en: '<strong>Step 1.</strong> Identify the noun’s <strong>gender, declension (+ III subtype), and stem</strong>.<br><strong>Step 2.</strong> Identify the adjective’s <strong>group (I or II), declension for that gender, and stem</strong>.<br><strong>Step 3.</strong> Attach endings to each stem from its <strong>OWN</strong> declension table.<br><strong>Step 4.</strong> Double-check the two traps: <strong>Nom. pl.</strong> (neuter <em>-a / -ia</em>) and <strong>Gen. pl.</strong> (<em>-um / -ium / -orum / -arum</em>).'
          },
          worked: [
            {
              label: { ru: 'os trapezoideum (трапециевидная кость) — разбор опасных форм', en: 'os trapezoideum (trapezoid bone) — tackling the tricky forms' },
              steps: [
                { ru: 'Шаг 1: os, ossis n → средний род (n), III СМЕШАННЫЙ (2 согл. ss), основа oss-.', en: 'Step 1: os, ossis n → neuter (n), III MIXED (double ss), stem oss-.' },
                { ru: 'Шаг 2: trapezoideus, a, um → I группа, для среднего рода идёт по II скл. (n), основа trapezoide-.', en: 'Step 2: trapezoideus, a, um → Group I, neuter follows Decl. II (n), stem trapezoide-.' },
                { ru: 'Шаг 3–4 (Nom. pl.): oss- + -a (III смеш. n) = ossa; trapezoide- + -a (II n) = trapezoidea → ossa trapezoidea.', en: 'Steps 3–4 (Nom. pl.): oss- + -a = ossa; trapezoide- + -a = trapezoidea → ossa trapezoidea.' },
                { ru: 'Шаг 3–4 (Gen. pl.): oss- + -ium (III смеш.!) = ossium; trapezoide- + -orum (II n) = trapezoideorum → ossium trapezoideorum!', en: 'Steps 3–4 (Gen. pl.): oss- + -ium (III mixed!) = ossium; trapezoide- + -orum (II n) = trapezoideorum → ossium trapezoideorum!' }
              ]
            }
          ],
          widget: 'os_trapezoideum',
          check: {
            id: 'c-3.3-s1',
            kind: 'input',
            scaffold: 'guided',
            prompt: { ru: 'Примените 4-шаговый алгоритм к новой паре: поставьте «резцовый зуб» (dens, dentis m + incisivus, a, um) в Gen. pl. («резцовых зубов»):', en: 'Apply the 4-step algorithm to a fresh pair: put "incisor tooth" (dens, dentis m + incisivus, a, um) into Gen. pl. ("of incisor teeth"):' },
            hint: { ru: 'dens, dentis m → 2 согласные nt в основе (III смеш., Gen. pl. -ium); incisivus, a, um → I гр. II скл. m (Gen. pl. -orum).', en: 'dens, dentis m → 2 consonants nt in stem (III mixed, Gen. pl. -ium); incisivus, a, um → Gr. I Decl. II m (Gen. pl. -orum).' },
            accepted: ['dentium incisivorum'],
            displayAnswer: 'dentium incisivorum',
            mistakeHints: [
              { match: 'dentum incisivorum', why: { ru: 'Первое слово почти верно, но в основе dent- ДВЕ согласные (n+t) → это III смешанный тип, поэтому в Gen. pl. нужно -ium (dentium), а не -um!', en: 'Almost! Stem dent- ends in TWO consonants (n+t) → III mixed requires -ium (dentium), not -um!' } },
              { match: 'dentium incisivum', why: { ru: 'Второе слово incisivus, a, um — I группа (II скл.), где Gen. pl. оканчивается на -orum (incisivorum), а не -um.', en: 'incisivus, a, um is Group I (Decl. II), whose Gen. pl. ends in -orum (incisivorum).' } },
              { match: 'dentis incisivi', why: { ru: 'Вы написали Gen. sg. (ед. ч.). Здесь требуется Gen. pl. (мн. ч.) → dentium incisivorum.', en: 'That is Gen. sg. (singular). Put both words into Gen. pl. → dentium incisivorum.' } }
            ],
            correctWhy: { ru: 'dent- (III смеш. Gen. pl. -ium) + incisiv- (II m Gen. pl. -orum) → dentium incisivorum.', en: 'dent- (III mixed Gen. pl. -ium) + incisiv- (Decl. II m Gen. pl. -orum) → dentium incisivorum.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-3.3',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 3.3 (без подсказки): согласуйте в Nom. pl. «поясничные области» (regio, ōnis f + lumbalis, e):', en: 'Lesson 3.3 check (independent): write Nom. pl. "lumbar regions" (regio, ōnis f + lumbalis, e):' },
        hint: { ru: 'Обе основы (region- и lumbal-) в Nom. pl. женского рода III склонения берут -es.', en: 'Both stems (region- and lumbal-) take -es in Decl. III feminine Nom. pl.' },
        accepted: ['regiones lumbales'],
        displayAnswer: 'regiones lumbales',
        mistakeHints: [
          { match: 'regionae lumbalae', why: { ru: '-ae — это I склонение! И regio, ōnis f (III согл.), и lumbalis, e (III гласн.) относятся к III склонению, где Nom. pl. f = -es → regiones lumbales.', en: '-ae is Decl. I! Both regio, ōnis f and lumbalis, e are Decl. III, where feminine Nom. pl. is -es → regiones lumbales.' } },
          { match: 'regio lumbalis', why: { ru: 'Вы оставили единственное число (Nom. sg.). Нужен Nom. pl. → regiones lumbales.', en: 'That is singular (Nom. sg.). Put both into Nom. pl. → regiones lumbales.' } }
        ],
        correctWhy: { ru: 'regio, ōnis f (основа region- + -es) + lumbalis, e (основа lumbal- + -es) → regiones lumbales.', en: 'regio, ōnis f (region- + -es) + lumbalis, e (lumbal- + -es) → regiones lumbales.' }
      }
    },

    {
      id: '3.4',
      module: 'adjectives',
      estMin: 4,
      requires: ['2.4', '3.2', '3.3'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 3.4 · Степени сравнения в анатомии (ловушка КР3 и КР4!)', en: 'Lesson 3.4 · Comparative & Superlative Adjectives (KR3/KR4 Trap!)' },
      shortTitle: { ru: '3.4 Степени сравн.', en: '3.4 Comparatives' },
      objective: {
        ru: 'Знать 6 базовых анатомических прилагательных сравнительной степени и НЕ путать их тип склонения (III согласный!) с положительной II группой.',
        en: 'Master the 6 core anatomical comparative adjectives and avoid confusing their declension (III consonant!) with positive Group II.'
      },
      motivation: {
        ru: 'Слова anterior, posterior, superior, inferior, major, minor встречаются почти в каждом билете КР3 и КР4. 7 из 10 студентов ошибочно относят их к III гласному — этот урок полностью защитит вас от этой ловушки.',
        en: 'anterior, posterior, superior, inferior, major, minor appear on almost every KR3/KR4 sheet. Most students mistakenly decline them as III vowel — this lesson prevents that trap.'
      },
      glossary: [
        {
          term: { ru: 'Сравнительная степень (Comparativus)', en: 'Comparative degree' },
          def: { ru: 'В анатомии обозначает взаимное расположение или размер: передний (anterior), задний (posterior), верхний (superior), нижний (inferior), большой (major), малый (minor).', en: 'In anatomy expresses relative position/size: anterior, posterior, superior, inferior, major (greater), minor (lesser).' }
        },
        {
          term: { ru: 'Превосходная степень (Superlativus)', en: 'Superlative degree' },
          def: { ru: 'Высшая степень признака (maximus — наибольший, minimus — наименьший, supremus — наивысший, latissimus — широчайший). Все они склоняются как обычная I группа (-us, -a, -um)!', en: 'Highest degree (maximus, minimus, supremus, latissimus). All decline as ordinary Group I (-us, -a, -um)!' }
        }
      ],
      steps: [
        {
          id: '3.4-s1',
          title: { ru: 'Правило 1: Сравнительная степень, превосходная степень и субстантивы (Занятия 6–7)', en: 'Rule 1: Comparatives, Superlatives & Substantives (Decks 6–7)' },
          rule: {
            ru: 'В терминологии курса Н. В. Трошковой прилагательные делятся на 3 группы склонения: <strong>II–I–II скл.</strong> (<em>albus, a, um</em>), <strong>III гласное</strong> (<em>costalis, e; simplex, icis</em>, а также причастия настоящего времени на <em>-ns, -ntis</em> вроде <em>efferens, ntis; communicans, ntis</em> — склоняются как прилагательные II группы с 1 окончанием) и <strong>III согласное</strong> — именно сюда относится <strong>сравнительная степень</strong>!<br>У сравнительной степени <strong>2 родовые формы</strong> в Nom. sg.: <strong>-ior</strong> (m/f: <em>anterior, major, minor</em>) и <strong>-ius</strong> (n: <em>anterius, majus, minus</em>). <strong>Gen. sg.</strong> (и основа!) для ВСЕХ трёх родов образуется от <strong>-ior-</strong> + <strong>-is</strong> (<em>majōris, anteriōris</em>).<br><strong>Превосходная степень</strong> (<em>maximus, minimus, supremus, longissimus, latissimus</em>) и <strong>субстантивы</strong> (прилагательные, ставшие названиями органов: <em>caecum, rectum, duodenum, jejunum</em> — II скл. n; <em>cornea, sclera, mucosa</em> — I скл. f) склоняются по обычным правилам (а словосочетания <em>pia / dura mater</em> — это существительное <em>mater, matris f</em> + прилагательное I группы).',
            en: 'In FFM MSU Decks 6–7, adjectives fall into 3 declension classes: <strong>II–I–II</strong> (<em>albus, a, um</em>), <strong>III vowel</strong> (<em>costalis, e; simplex, icis</em>, plus present participles in <em>-ns, -ntis</em> like <em>efferens, ntis; communicans, ntis</em>, which decline like 1-ending Group II adjectives), and <strong>III consonant</strong> — which holds all <strong>comparatives</strong>!<br>Comparatives have <strong>2 gender forms</strong> in Nom. sg.: <strong>-ior</strong> (m/f) and <strong>-ius</strong> (n), while <strong>Gen. sg.</strong> for ALL 3 genders uses <strong>-ior- + -is</strong> (<em>majōris, anteriōris</em>).<br><strong>Superlatives</strong> (<em>maximus, minimus, supremus, longissimus, latissimus</em>) and <strong>substantivized adjectives</strong> (adjectives acting as organ nouns: <em>caecum, rectum, duodenum, jejunum</em> — Decl. II n; <em>cornea, sclera, mucosa</em> — Decl. I f) follow standard declensions (note: <em>pia / dura mater</em> is noun <em>mater, matris f</em> + Group I adjective).'
          },
          table: {
            headers: [{ ru: 'Словарная форма (m/f, n)', en: 'Dictionary form (m/f, n)' }, { ru: 'Gen. sg. (основа)', en: 'Gen. sg. (stem)' }, { ru: 'Значение', en: 'Meaning' }],
            rows: [
              ['anterior, ius', 'anteriōris (anterior-)', { ru: 'передний', en: 'anterior' }],
              ['posterior, ius', 'posteriōris (posterior-)', { ru: 'задний', en: 'posterior' }],
              ['superior, ius', 'superiōris (superior-)', { ru: 'верхний', en: 'superior' }],
              ['inferior, ius', 'inferiōris (inferior-)', { ru: 'нижний', en: 'inferior' }],
              ['major, majus', 'majōris (major-)', { ru: 'большой', en: 'greater, major' }],
              ['minor, minus', 'minōris (minor-)', { ru: 'малый', en: 'lesser, minor' }]
            ]
          },
          worked: [
            {
              label: { ru: 'tuberculum majus (большой бугорок) в Nom. sg. и Gen. sg.', en: 'tuberculum majus (greater tubercle) in Nom. sg. & Gen. sg.' },
              steps: [
                { ru: 'tuberculum, i n — средний род (n), II скл. В Nom. sg. сравнительная степень берёт форму на -ius → tuberculum majus.', en: 'tuberculum, i n is neuter (n) Decl. II. In Nom. sg., comparative takes -ius → tuberculum majus.' },
                { ru: 'В Gen. sg. основа для ВСЕХ трёх родов — major- (с буквой r!) + -is → tuberculi majoris (НЕ majusis!).', en: 'In Gen. sg., the stem for ALL genders is major- (with r!) + -is → tuberculi majoris (NEVER majusis!).' }
              ]
            }
          ],
          check: {
            id: 'c-3.4-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как правильно согласовать «большое отверстие» (foramen, ĭnis n + major, majus) в Nom. sg. и Gen. sg.?', en: 'Agree "greater foramen" (foramen, ĭnis n + major, majus) in Nom. sg. and Gen. sg.:' },
            hint: { ru: 'В Nom. sg. средний род на -ius (majus), а в Gen. sg. основа для всех родов — major-!', en: 'Neuter Nom. sg. ends in -ius (majus), while Gen. sg. uses stem major- for ALL genders!' },
            options: [
              {
                id: 'a',
                label: { ru: 'Nom. sg. foramen major · Gen. sg. foraminis majoris', en: 'Nom. sg. foramen major · Gen. sg. foraminis majoris' },
                wrongWhy: { ru: 'major — форма мужского и женского рода (m/f). Для среднего рода foramen в Nom. sg. нужна форма majus!', en: 'major is m/f. For neuter foramen in Nom. sg., use majus!' }
              },
              { id: 'b', label: { ru: 'Nom. sg. foramen majus · Gen. sg. foraminis majoris', en: 'Nom. sg. foramen majus · Gen. sg. foraminis majoris' } },
              {
                id: 'c',
                label: { ru: 'Nom. sg. foramen majus · Gen. sg. foraminis majusis', en: 'Nom. sg. foramen majus · Gen. sg. foraminis majusis' },
                wrongWhy: { ru: 'В Gen. sg. форма majus НЕ сохраняет -s: для всех родов основа сравнительной степени оканчивается на -r (major- + -is = majoris).', en: 'Gen. sg. NEVER builds on majus: the stem for all genders ends in -r (major- + -is = majoris).' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'В Nom. sg. ср. рода — majus, в Gen. sg. от основы major- — majoris → foramen majus / foraminis majoris.', en: 'Neuter Nom. sg. is majus; Gen. sg. from stem major- is majoris.' }
          }
        },
        {
          id: '3.4-s2',
          title: { ru: 'Правило 2: КРИТИЧЕСКАЯ ЛОВУШКА — III СОГЛАСНЫЙ тип (НЕ гласный!)', en: 'Rule 2: CRITICAL TRAP — III CONSONANT Subtype (NOT Vowel!)' },
          rule: {
            ru: 'Запомните главный контраст III склонения:<br>• Прилагательные II группы положительной степени (<em>sacralis, e</em>) → <strong>III ГЛАСНЫЙ</strong> (<em>Abl. sg. -i, Nom. pl. n -ia, Gen. pl. -ium</em>).<br>• Сравнительная степень (<em>anterior, ius; major, majus</em>) → <strong>ВСЕГДА III СОГЛАСНЫЙ</strong>: <em>Abl. sg.</em> <strong>-e</strong> (<em>majore</em>), <em>Nom./Acc. pl. n</em> <strong>-a</strong> (<em>foramina <strong>majora</strong></em>, НЕ majoria!), <em>Gen. pl.</em> <strong>-um</strong> (<em>majorum</em>)!',
            en: 'Lock in the sharpest contrast in Declension III:<br>• Positive Group II adjectives (<em>sacralis, e</em>) → <strong>III VOWEL</strong> (<em>Abl. sg. -i, Nom. pl. n -ia, Gen. pl. -ium</em>).<br>• Comparative adjectives (<em>anterior, ius; major, majus</em>) → <strong>ALWAYS III CONSONANT</strong>: <em>Abl. sg.</em> <strong>-e</strong> (<em>majore</em>), <em>Nom./Acc. pl. n</em> <strong>-a</strong> (<em>foramina <strong>majora</strong></em>, NOT majoria!), <em>Gen. pl.</em> <strong>-um</strong> (<em>majorum</em>)!'
          },
          worked: [
            {
              label: { ru: 'Сравните Nom. pl. n: foramina sacralia vs foramina majora', en: 'Compare Nom. pl. n: foramina sacralia vs foramina majora' },
              steps: [
                { ru: 'sacralis, e — положительная степень II группы → III гласный → -ia (sacralia).', en: 'sacralis, e is positive Group II → III vowel → -ia (sacralia).' },
                { ru: 'major, majus — сравнительная степень → III СОГЛАСНЫЙ → -a (majora)!', en: 'major, majus is comparative → III CONSONANT → -a (majora)!' }
              ]
            }
          ],
          check: {
            id: 'c-3.4-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Выберите верную форму Nom. pl. для новой пары «малые бугорки» (tuberculum, i n + minor, minus):', en: 'Choose the correct Nom. pl. for a fresh pair "lesser tubercles" (tuberculum, i n + minor, minus):' },
            hint: { ru: 'Сравнительная степень идёт по III СОГЛАСНОМУ типу (Nom. pl. n = -a)!', en: 'Comparatives decline as III CONSONANT (Nom. pl. n = -a)!' },
            options: [
              {
                id: 'a',
                label: { ru: 'tubercula minoria', en: 'tubercula minoria' },
                wrongWhy: { ru: 'Классическая ловушка КР3! Окончание -ia — это III гласный (как sacralia), а сравнительная степень ВСЕГДА идёт по III согласному → minora!', en: 'Classic KR3 trap! -ia is III vowel (like sacralia), whereas comparatives ALWAYS follow III consonant → minora!' }
              },
              { id: 'b', label: { ru: 'tubercula minora', en: 'tubercula minora' } },
              {
                id: 'c',
                label: { ru: 'tubercula minores', en: 'tubercula minores' },
                wrongWhy: { ru: '-es — это окончание Nom. pl. для мужского и женского рода (m/f), а tuberculum — среднего рода (n) → нужно -a (minora).', en: '-es is m/f Nom. pl., while tuberculum is neuter (n) → use -a (minora).' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'tubercula (II n → -a) + minora (сравн. степень → III согл. n → -a).', en: 'tubercula (Decl. II n → -a) + minora (comparative → III cons. n → -a).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-3.4',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог Модуля 3: поставьте «большой каменистый нерв» (nervus, i m + petrosus, a, um + major, majus) в Gen. sg. (3 слова):', en: 'Module 3 check: put "greater petrosal nerve" (nervus, i m + petrosus, a, um + major, majus) into Gen. sg. (3 words):' },
        hint: { ru: 'nervus (II m → -i) + petrosus (I гр. II m → -i) + major (III согл. → -is от основы major-).', en: 'nervus (II m → -i) + petrosus (Gr. I II m → -i) + major (III cons. → -is on stem major-).' },
        accepted: ['nervi petrosi majoris'],
        displayAnswer: 'nervi petrosi majoris',
        mistakeHints: [
          { match: 'nervi petrosi majori', why: { ru: 'Вы скопировали -i на major! Но major, majus — III склонение (Gen. sg. -is) → nervi petrosi majoris.', en: 'You copied -i onto major! major, majus is Decl. III (Gen. sg. -is) → nervi petrosi majoris.' } },
          { match: 'nervus petrosus major', why: { ru: 'Вы написали Nom. sg. Поставьте все 3 слова в Gen. sg.: nervi petrosi majoris.', en: 'That is Nom. sg. Put all 3 words into Gen. sg.: nervi petrosi majoris.' } }
        ],
        correctWhy: { ru: 'nervi (II m Gen. sg.) + petrosi (II m Gen. sg.) + majoris (III согл. Gen. sg.) — это ровно тот блок, который войдёт в термин КР4 в Модуле 4!', en: 'nervi (II m) + petrosi (II m) + majoris (III cons.) — the exact Genitive block used in KR4 in Module 4!' }
      }
    },

    // =========================================================================
    // MODULE 4: MULTI-WORD ANATOMICAL TERMS, PREPOSITIONS & KR4 6-COLUMN FORMAT
    // =========================================================================
    {
      id: '4.1',
      module: 'terms',
      estMin: 5,
      requires: ['2.4', '3.3', '3.4'],
      sourceTag: 'verified_norm',
      title: { ru: 'Урок 4.1 · Порядок слов, два вида определений (A vs S₂) и приложение', en: 'Lesson 4.1 · Term Word Order, Agreed (A) vs Genitive (S₂) Attributes' },
      shortTitle: { ru: '4.1 Роли S и A', en: '4.1 S & A Roles' },
      objective: {
        ru: 'Различать согласованное определение (A) и несогласованное (S₂ в Gen.), понимать латинский порядок слов и определять, к какому существительному относится прилагательное.',
        en: 'Distinguish agreed adjectives (A) from non-agreed Genitive nouns (S₂), read Latin anatomical word order, and trace which noun an adjective modifies.'
      },
      motivation: {
        ru: 'Теперь вы знаете всё о словах по отдельности — пора научиться читать их связи в настоящем многословном термине и строить схемы зависимостей S/A для КР4.',
        en: 'Now that you know nouns and adjectives individually, let’s connect them into full multi-word anatomical terms and S/A dependency trees for KR4.'
      },
      glossary: [
        {
          term: { ru: 'S1 (Главное существительное)', en: 'S1 (Head noun — Substantivum 1)' },
          def: { ru: 'Ядро термина в Nominativus («что?»): стоит в латинском термине ПЕРВЫМ.', en: 'The head noun in Nominative ("what?"): always stands FIRST in a Latin anatomical term.' }
        },
        {
          term: { ru: 'S2, S3 (Несогласованное определение)', en: 'S2, S3 (Non-agreed Genitive attribute)' },
          def: { ru: 'Зависимое существительное в Genitivus («кого? чего?»). Оно НЕ подстраивается под род главного слова.', en: 'A dependent noun in Genitive ("of what?"). It keeps its own gender and does NOT agree with S1.' }
        },
        {
          term: { ru: 'A (Согласованное определение)', en: 'A (Agreed attribute — Adjectivum)' },
          def: { ru: 'Прилагательное («какой?»), которое согласуется в роде, числе и падеже с КОНКРЕТНЫМ существительным (S1, S2 или S3), к которому относится по смыслу.', en: 'An adjective that agrees in gender, number, and case with the SPECIFIC noun (S1, S2, or S3) it modifies.' }
        },
        {
          term: { ru: 'Приложение (S_app / A прилож.)', en: 'Apposition (S_app)' },
          def: { ru: 'Существительное-уточнение рядом с главным существительным в том же падеже и числе (например, «мышцы-вращатели»: Musculi rotatores, где rotator, ōris m — сущ. III согл.).', en: 'A noun renaming/qualifying another noun in the same case & number (e.g., Musculi rotatores — rotator, ōris m is a Decl. III cons. noun).' }
        }
      ],
      steps: [
        {
          id: '4.1-s1',
          title: { ru: 'Правило 1: Порядок слов и контраст A vs S₂', en: 'Rule 1: Latin Anatomical Word Order & A vs S₂ Contrast' },
          rule: {
            ru: 'В русском прилагательные стоят ДО существительного, а в латыни — <strong>ПОСЛЕ</strong> того существительного, к которому относятся!<br>Сравните:<br>• <em>musculus <strong>longus</strong></em> (<strong>S1 + A</strong>): «длинный» — согласованное прилагательное.<br>• <em>musculus <strong>colli</strong></em> (<strong>S1 + S2</strong>): «шеи» — несогласованное существительное в Gen. sg.<br>• Если у <strong>S2</strong> есть своё прилагательное, оно стоит сразу после S2 и согласуется именно с <strong>S2</strong> (в Gen.!), а НЕ с S1!',
            en: 'Unlike Russian/English, Latin places adjectives <strong>AFTER</strong> the noun they modify!<br>Compare:<br>• <em>musculus <strong>longus</strong></em> (<strong>S1 + A</strong>): agreed adjective.<br>• <em>musculus <strong>colli</strong></em> (<strong>S1 + S2</strong>): non-agreed Genitive noun ("of the neck").<br>• When <strong>S2</strong> has its own adjective, that adjective follows S2 and agrees with <strong>S2</strong> (in Gen.!), NOT with S1!'
          },
          worked: [
            {
              label: { ru: 'Tuberositas phalangis distalis (Бугристость дистальной фаланги)', en: 'Tuberositas phalangis distalis (Tuberosity of the distal phalanx)' },
              steps: [
                { ru: 'Главное слово (S1): Tuberositas (Nom. sg. f — «бугристость»).', en: 'Head noun (S1): Tuberositas (Nom. sg. f — "tuberosity").' },
                { ru: 'Бугристость (чего?) → S2: phalangis (Gen. sg. f — «фаланги»).', en: 'Tuberosity (of what?) → S2: phalangis (Gen. sg. f — "of phalanx").' },
                { ru: 'Задаём смысловой вопрос к distalis: «дистальной» — бугристости или ФАЛАНГИ? Фаланги! Значит, стрелка идёт от S2 (phalangis) → A (distalis), и distalis стоит в Gen. sg. f!', en: 'Ask by meaning: is "distal" modifying tuberosity or PHALANX? Phalanx! So the arrow goes S2 (phalangis) → A (distalis), and distalis is Gen. sg. f!' }
              ]
            }
          ],
          check: {
            id: 'c-4.1-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В новом термине Sulcus nervi radialis (борозда лучевого нерва) к какому слову относится radialis и в каком падеже оно стоит?', en: 'In a fresh term Sulcus nervi radialis (groove for the radial nerve), which noun does radialis modify and what case is it in?' },
            hint: { ru: 'Переведите термин: «борозда лучевого нерва» — лучевая борозда или лучевой НЕРВ?', en: 'Translate: "groove of the radial nerve" — is the groove or the NERVE radial?' },
            options: [
              {
                id: 'a',
                label: { ru: 'Относится к S1 (Sulcus), стоит в Nom. sg. m', en: 'Modifies S1 (Sulcus), Nom. sg. m' },
                wrongWhy: { ru: 'По смыслу это борозда именно ЛУЧЕВОГО нерва (не лучевая борозда). И в латыни radialis стоит сразу после nervi, согласуясь с ним в Gen. sg. m.', en: 'By meaning it is the groove of the RADIAL nerve, and radialis sits right after nervi, agreeing in Gen. sg. m.' }
              },
              { id: 'b', label: { ru: 'Относится к S2 (nervi), стоит в Gen. sg. m', en: 'Modifies S2 (nervi), Gen. sg. m' } },
              {
                id: 'c',
                label: { ru: 'Это несогласованное существительное S3', en: 'It is a non-agreed noun S3' },
                wrongWhy: { ru: 'radialis, e — прилагательное II группы (согласованное определение A), а не существительное.', en: 'radialis, e is a Group II adjective (agreed attribute A), not a noun.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'Схема S1 (Sulcus) → S2 (nervi) → A (radialis). У прилагательных на -is, -e формы Nom. sg. и Gen. sg. совпадают внешне, поэтому падеж доказывается связью с nervi!', en: 'Tree: S1 (Sulcus) → S2 (nervi) → A (radialis). Because -is is identical in Nom. sg. and Gen. sg., the dependency proves it is Gen. sg. m!' }
          }
        },
        {
          id: '4.1-s2',
          title: { ru: 'Правило 2: Длинная цепочка, однородные члены с союзом et и приложение', en: 'Rule 2: Multi-Level Chains, Coordination (et) & Apposition' },
          rule: {
            ru: '• В длинной цепочке (<strong>S1 → S2 → S3</strong>) прилагательные в конце относятся к тому существительному, с которым совпадают по смыслу и падежу.<br>• Союз <strong>et</strong> («и») — <strong>несклоняемый</strong> (основа не выделяется — ставится прочерк «—»). Он соединяет <strong>однородные</strong> определения (например, два несогласованных <em>cervicis et thoracis</em> или два согласованных <em>pelvina et dorsalia</em>).<br>• В термине <em>Musculi <strong>rotatores</strong> cervicis et thoracis</em> слово <em>rotatores</em> — существительное-<strong>приложение</strong> (<em>rotator, ōris m</em>, III согл., Nom. pl. m).',
            en: '• In a multi-level chain (<strong>S1 → S2 → S3</strong>), adjectives attach to the noun they match in meaning and case.<br>• The conjunction <strong>et</strong> ("and") is <strong>invariable</strong> (no stem — marked "—") and joins <strong>coordinated</strong> modifiers (e.g., two Genitives <em>cervicis et thoracis</em> or two adjectives <em>pelvina et dorsalia</em>).<br>• In <em>Musculi <strong>rotatores</strong> cervicis et thoracis</em>, <em>rotatores</em> is an <strong>apposition noun</strong> (<em>rotator, ōris m</em>, III cons., Nom. pl. m).'
          },
          worked: [
            {
              label: { ru: 'Hiatus canalis nervi petrosi majoris (Расщелина канала большого каменистого нерва)', en: 'Hiatus canalis nervi petrosi majoris (Hiatus of the canal for the greater petrosal nerve)' },
              steps: [
                { ru: 'S1: Hiatus (Nom. sg. m, IV скл.) — «расщелина».', en: 'S1: Hiatus (Nom. sg. m, Decl. IV) — "hiatus".' },
                { ru: 'S2: canalis (Gen. sg. m, III смеш.!) — «канала» (зависит от S1).', en: 'S2: canalis (Gen. sg. m, III mixed!) — "of canal" (depends on S1).' },
                { ru: 'S3: nervi (Gen. sg. m, II скл.) — «нерва» (зависит от S2).', en: 'S3: nervi (Gen. sg. m, Decl. II) — "of nerve" (depends on S2).' },
                { ru: 'A1 + A2: petrosi majoris («большого каменистого») — оба зависят от S3 (nervi) и согласованы с ним в Gen. sg. m (именно эту тройку вы собрали в Уроке 3.4!).', en: 'A1 + A2: petrosi majoris ("greater petrosal") — both depend on S3 (nervi) in Gen. sg. m (the exact trio you built in Lesson 3.4!).' }
              ]
            }
          ],
          check: {
            id: 'c-4.1-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В термине Musculi rotatores cervicis et thoracis какова роль слов cervicis et thoracis?', en: 'In Musculi rotatores cervicis et thoracis, what is the grammatical role of cervicis et thoracis?' },
            hint: { ru: 'Оба слова — существительные в Gen. sg., соединённые союзом et («мышцы-вращатели шеи и груди»).', en: 'Both are nouns in Gen. sg. joined by et ("rotator muscles of neck and thorax").' },
            options: [
              {
                id: 'a',
                label: { ru: 'Согласованные прилагательные A1 и A2', en: 'Agreed adjectives A1 and A2' },
                wrongWhy: { ru: 'cervix, īcis f (шея) и thorax, ācis m (грудь) — это СУЩЕСТВИТЕЛЬНЫЕ, а не прилагательные. В Gen. sg. они выступают несогласованными определениями (S2).', en: 'cervix, īcis f and thorax, ācis m are NOUNS, not adjectives. In Gen. sg. they are non-agreed attributes (S2).' }
              },
              { id: 'b', label: { ru: 'Однородные несогласованные определения (S2a + et + S2b в Gen. sg.)', en: 'Coordinated non-agreed attributes (S2a + et + S2b in Gen. sg.)' } },
              {
                id: 'c',
                label: { ru: 'Главные слова в Nom. pl.', en: 'Head nouns in Nom. pl.' },
                wrongWhy: { ru: 'Главное слово термина — Musculi (Nom. pl. m). Окончание -is у cervicis и thoracis — это Gen. sg. III склонения.', en: 'The head noun is Musculi (Nom. pl. m). The -is ending on cervicis and thoracis is Decl. III Gen. sg.' }
              }
            ],
            answer: 'b',
            correctWhy: { ru: 'cervicis (Gen. sg. f) и thoracis (Gen. sg. m), соединённые союзом et, являются однородными несогласованными определениями (S2a, S2b) при S1 Musculi.', en: 'cervicis (Gen. sg. f) and thoracis (Gen. sg. m) joined by et are coordinated non-agreed Gen. sg. attributes (S2a, S2b).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-4.1',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 4.1: в термине Hiatus canalis nervi petrosi majoris к какому слову ведут стрелки от A1 (petrosi) и A2 (majoris)?', en: 'Lesson 4.1 check: in Hiatus canalis nervi petrosi majoris, which noun do arrows point to for A1 (petrosi) and A2 (majoris)?' },
        hint: { ru: 'Переведите фразу и определите, что именно является «большим каменистым».', en: 'Translate the phrase and check which structure is "greater petrosal".' },
        options: [
          {
            id: 'a',
            label: { ru: 'Оба зависят от S1 (Hiatus)', en: 'Both depend on S1 (Hiatus)' },
            wrongWhy: { ru: 'Hiatus стоит в Nom. sg., а petrosi и majoris — в Gen. sg. Кроме того, по смыслу «большой каменистый» — это именно нерв (nervi).', en: 'Hiatus is Nom. sg., whereas petrosi and majoris are Gen. sg., modifying the nerve (nervi).' }
          },
          {
            id: 'b',
            label: { ru: 'petrosi от S2 (canalis), а majoris от S3 (nervi)', en: 'petrosi modifies S2 (canalis), majoris modifies S3 (nervi)' },
            wrongWhy: { ru: 'По смыслу оба прилагательных описывают нерв («канал большого каменистого нерва»), поэтому обе стрелки идут от S3 (nervi).', en: 'Both adjectives describe the nerve ("canal of the greater petrosal nerve"), so both arrows originate from S3 (nervi).' }
          },
          { id: 'c', label: { ru: 'Оба зависят от S3 (nervi) в Gen. sg. m', en: 'Both depend on S3 (nervi) in Gen. sg. m' } }
        ],
        answer: 'c',
        correctWhy: { ru: 'S1 (Hiatus) → S2 (canalis) → S3 (nervi) → A1 (petrosi) и A2 (majoris), оба в Gen. sg. m.', en: 'S1 (Hiatus) → S2 (canalis) → S3 (nervi) → A1 (petrosi) & A2 (majoris), both Gen. sg. m.' }
      }
    },

    {
      id: '4.2',
      module: 'terms',
      estMin: 5,
      requires: ['2.3', '2.4', '4.1'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 4.2 · Предлоги (Acc., Abl., Gen.) и союзы (et, -que)', en: 'Lesson 4.2 · Prepositions (Acc., Abl., Gen.) & Conjunctions (et, -que)' },
      shortTitle: { ru: '4.2 Предлоги и союзы', en: '4.2 Prep. & Conj.' },
      objective: {
        ru: 'Безошибочно определять падеж после предлогов (+ Acc., + Abl., двойные in/sub и постпозитивные causā/gratiā + Gen.) и читать союзную частицу -que.',
        en: 'Identify exact case government after prepositions (+ Acc., + Abl., dual in/sub, postpositive causā/gratiā + Gen.) and parse enclitic -que.'
      },
      motivation: {
        ru: 'Занятие 8 ФФМ МГУ целиком посвящено предлогам и союзам в анатомии (Aditus ad antrum, rami communicantes cum nervo, glandulae sine ductibus, m. levator labii superioris alaeque nasi) и в афоризмах (honōris causā, exempli gratiā).',
        en: 'FFM MSU Deck 8 covers anatomical prepositions and conjunctions (Aditus ad antrum, glandulae sine ductibus, m. levator labii superioris alaeque nasi) plus aphorisms (honōris causā, exempli gratiā).'
      },
      glossary: [
        {
          term: { ru: 'Предложное управление (Praepositio)', en: 'Prepositional case government' },
          def: { ru: 'Жёсткое правило: каждый предлог требует поставить следующее за ним существительное (и его прилагательные) в строго заданный падеж — Acc. или Abl. (а постпозитивные causā/gratiā — в Gen.).', en: 'Every preposition forces its noun phrase into a strict case — Acc. or Abl. (and postpositive causā/gratiā take Gen.).' }
        },
        {
          term: { ru: 'Энклитика -que (Conjunctio)', en: 'Enclitic conjunction -que' },
          def: { ru: 'Союз «и», который пишется СЛИТНО в конце второго соединяемого слова: alaeque = et alae («и крыла»). Переводится перед этим словом!', en: 'Conjunction "and" attached to the END of the second linked word: alaeque = et alae ("and of the wing").' }
        }
      ],
      steps: [
        {
          id: '4.2-s1',
          title: { ru: 'Правило 1: Управление предлогов и постпозитивные causā / gratiā', en: 'Rule 1: Preposition Case Government & Postpositive causā / gratiā' },
          rule: {
            ru: 'Запомните <strong>4 точные группы предлогов</strong> (Занятие 8):<br>1. <strong>Только + Acc.:</strong> <em>ad</em> (к, до), <em>ante / post</em> (перед / после), <em>per</em> (через), <em>contra</em> (против), <em>inter</em> (между), <em>extra / intra / infra / supra / trans / circum</em>.<br>2. <strong>Только + Abl.:</strong> <em>cum</em> (с), <strong><em>sine</em> (без — СТРОГО Abl.!</strong> <em>glandulae sine ductibus</em>), <em>ab/a</em> (от), <em>ex/e</em> (из), <em>de</em> (с, о), <em>pro</em> (для, перед).<br>3. <strong>Двойного управления (<em>in, sub</em>):</strong> «куда?» → <strong>+ Acc.</strong> (<em>in cavitatem, sub cutem</em>); «где?» → <strong>+ Abl.</strong> (<em>in vitro, sub lingua</em>).<br>4. <strong>Постпозитивные + Gen.</strong> (ставятся ПОСЛЕ слова!): <em>causā</em> и <em>gratiā</em> («ради, для»): <em>honōris causā</em>, <em>exempli gratiā</em>.<br><strong>Союзы:</strong> <em>et / ac / atque / -que</em> («и»), <em>sed / tamen</em> («но, однако»), <em>aut / vel / seu / sive</em> («или», <em>seu</em> — при синонимах).',
            en: 'Memorize the <strong>4 exact preposition groups</strong> (Deck 8):<br>1. <strong>+ Acc. only:</strong> <em>ad, ante, post, per, contra, inter, extra, intra, infra, supra, trans, circum</em>.<br>2. <strong>+ Abl. only:</strong> <em>cum</em> (with), <strong><em>sine</em> (without — STRICTLY Abl.!</strong> <em>glandulae sine ductibus</em>), <em>ab/a, ex/e, de, pro</em>.<br>3. <strong>Dual (<em>in, sub</em>):</strong> "where to?" → <strong>+ Acc.</strong> (<em>in cavitatem</em>); "where?" → <strong>+ Abl.</strong> (<em>in vitro</em>).<br>4. <strong>Postpositive + Gen.</strong> (placed AFTER the noun!): <em>causā</em> and <em>gratiā</em> ("for the sake of"): <em>honōris causā</em>, <em>exempli gratiā</em>.<br><strong>Conjunctions:</strong> <em>et / ac / atque / -que</em> ("and"), <em>sed / tamen</em> ("but"), <em>aut / vel / seu / sive</em> ("or").'
          },
          widget: 'prepositions',
          worked: [
            {
              label: { ru: 'Aditus ad antrum mastoideum (Вход в сосцевидную пещеру)', en: 'Aditus ad antrum mastoideum (Aditus to the mastoid antrum)' },
              steps: [
                { ru: 'Aditus (aditus, us m, IV скл.) — главное слово S1 → Nom. sg. m.', en: 'Aditus (aditus, us m, Decl. IV) — head noun S1 → Nom. sg. m.' },
                { ru: 'ad — предлог, который ВСЕГДА требует Accusativus!', en: 'ad is a preposition that ALWAYS governs Accusative!' },
                { ru: 'antrum, i n (II скл., средний род) → по правилу среднего рода (Урок 2.3!) Acc. sg. = Nom. sg. → antrum (это Acc. sg. n, НЕ Nom.!).', en: 'antrum, i n (Decl. II, neuter) → by the Neuter Rule (Lesson 2.3!), Acc. sg. = Nom. sg. → antrum (Acc. sg. n, NOT Nom.!).' },
                { ru: 'mastoideum согласуется с antrum → тоже Acc. sg. n!', en: 'mastoideum agrees with antrum → also Acc. sg. n!' }
              ]
            }
          ],
          check: {
            id: 'c-4.2-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В новом выражении per cavum nasi («через полость носа»; cavum, i n) в каком падеже стоит cavum и почему?', en: 'In a fresh phrase per cavum nasi ("through the nasal cavity"; cavum, i n), what case is cavum in and why?' },
            hint: { ru: 'Посмотрите на предлог per перед cavum и вспомните правило среднего рода Acc. = Nom.', en: 'Look at preposition per before cavum and recall the Neuter Rule Acc. = Nom.' },
            options: [
              { id: 'a', label: { ru: 'Acc. sg. n (предлог per всегда требует Accusativus)', en: 'Acc. sg. n (preposition per always governs Accusative)' } },
              {
                id: 'b',
                label: { ru: 'Nom. sg. n (потому что оканчивается на -um)', en: 'Nom. sg. n (because it ends in -um)' },
                wrongWhy: { ru: 'Окончание -um в среднем роде совпадает в Nom. и Acc., но предлог per НИКОГДА не употребляется с Nom. — строго Acc.!', en: 'Neuter -um looks identical in Nom. and Acc., but preposition per NEVER takes Nom. — strictly Acc.!' }
              },
              {
                id: 'c',
                label: { ru: 'Abl. sg. n', en: 'Abl. sg. n' },
                wrongWhy: { ru: 'Во-первых, per управляет Acc. (не Abl.), во-вторых, Abl. sg. II скл. оканчивается на -o (cavo).', en: 'per governs Acc. (not Abl.), and Decl. II Abl. sg. ends in -o (cavo).' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Предлог per строго требует Accusativus → cavum стоит в Acc. sg. n (по правилу среднего рода совпадает с Nom. sg.).', en: 'Preposition per strictly requires Accusative → cavum is Acc. sg. n (matching Nom. sg. by the Neuter Rule).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-4.2',
        kind: 'mcq',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 4.2: выберите строку, где ВСЕ три конструкции разобраны верно (in vitro · honōris causā · alaeque):', en: 'Lesson 4.2 check: choose the row where ALL three constructions are parsed accurately (in vitro · honōris causā · alaeque):' },
        hint: { ru: 'Проверьте двойной предлог in («где?»), постпозитивный causā и энклитику -que.', en: 'Check dual preposition in ("where?"), postpositive causā, and enclitic -que.' },
        options: [
          { id: 'a', label: { ru: 'in vitro (Abl. «где?») · honōris causā (постпозитивный + Gen.) · alaeque (= et alae, «и крыла»)', en: 'in vitro (Abl. "where?") · honōris causā (postpositive + Gen.) · alaeque (= et alae, "and of the wing")' } },
          {
            id: 'b',
            label: { ru: 'in vitro (Acc. «куда?») · honōris causā (Abl.) · alaeque (множественное число от ala)', en: 'in vitro (Acc. "where to?") · honōris causā (Abl.) · alaeque (plural of ala)' },
            wrongWhy: { ru: 'Ошибки во всех трёх пунктах: «в пробирке» (где?) требует Abl. (-o в vitro), causā ставится ПОСЛЕ Gen. (honōris), а -que — это союз «и» (et alae)!', en: 'Three errors: "in glass" (where?) takes Abl. (-o in vitro), causā follows Gen. (honōris), and -que is the enclitic conjunction "and" (et alae)!' }
          },
          {
            id: 'c',
            label: { ru: 'in vitro (Abl.) · honōris causā (Acc.) · alaeque (предлог -que + Gen.)', en: 'in vitro (Abl.) · honōris causā (Acc.) · alaeque (preposition -que + Gen.)' },
            wrongWhy: { ru: 'in vitro верно (Abl.), но causā всегда управляет Gen. (honōris), а -que — это союз «и», а не предлог!', en: 'in vitro is right (Abl.), but causā governs Gen. (honōris), and -que is a conjunction ("and"), not a preposition!' }
          }
        ],
        answer: 'a',
        correctWhy: { ru: 'in + Abl. отвечает на «где?» (in vitro), causā/gratiā стоят ПОСЛЕ Gen. (honōris causā), а энклитика -que означает союз «и» перед словом (alaeque = et alae).', en: 'in + Abl. answers "where?" (in vitro), causā/gratiā follow Gen. (honōris causā), and enclitic -que means "and" before the word (alaeque = et alae).' }
      }
    },

    {
      id: '4.3',
      module: 'terms',
      estMin: 5,
      requires: ['2.4', '3.3', '4.1', '4.2'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 4.3 · Наименования мышц (m./mm.) и словообразование анатомии', en: 'Lesson 4.3 · Muscle Naming (m./mm.) & Anatomical Word-Formation' },
      shortTitle: { ru: '4.3 Мышцы и морфемы', en: '4.3 Muscles & Affixes' },
      objective: {
        ru: 'Различать 2 модели наименования мышц (с прилагательным и по функции на -or, -ōris m), строить их схему и узнавать базовые анатомические приставки и суффиксы.',
        en: 'Master the 2 Latin muscle-naming models (adjective vs agent noun in -or, -ōris m), build their dependency schemas, and recognize core anatomical prefixes/suffixes.'
      },
      motivation: {
        ru: 'Мышцы составляют отдельный блок Занятия 7 и подготовки к КР № 4 (m. abductor pollicis brevis, m. depressor anguli oris, m. levator labii superioris alaeque nasi). Понимание двух моделей и базовых суффиксов экономит часы зубрёжки!',
        en: 'Muscles are a dedicated FFM MSU Deck 7 & KR4 block (m. abductor pollicis brevis, m. depressor anguli oris). Mastering the 2 models and core affixes eliminates rote memorization!'
      },
      glossary: [
        {
          term: { ru: 'Отглагольное существительное на -or, -ōris m', en: 'Verbal agent noun in -or, -ōris m' },
          def: { ru: 'Название мышцы по её действию (приложение к musculus, i m): flexor (сгибатель), extensor (разгибатель), abductor (отводящая), adductor (приводящая), levator (поднимающая), depressor (опускающая), tensor (напрягающая), rotator (вращатель). Все — III согласное m!', en: 'Action noun in apposition to musculus, i m: flexor, extensor, abductor, adductor, levator, depressor, tensor, rotator. All are Decl. III consonant masculine!' }
        },
        {
          term: { ru: 'Уменьшительные суффиксы (-ul-, -cul-, -ol-, -ell-)', en: 'Diminutive suffixes (-ul-, -cul-, -ol-, -ell-)' },
          def: { ru: 'Образуют уменьшительное название и СОХРАНЯЮТ род исходного слова: fossa f → fossŭla f (ямочка), canalis m → canalicŭlus m (каналец), corpus n → corpuscŭlum n (тельце).', en: 'Form diminutives while KEEPING the base noun gender: fossa f → fossŭla f, canalis m → canalicŭlus m, corpus n → corpuscŭlum n.' }
        }
      ],
      steps: [
        {
          id: '4.3-s1',
          title: { ru: 'Правило 1: Две модели наименования мышц (Занятие 7)', en: 'Rule 1: Two Models of Muscle Naming (Deck 7)' },
          rule: {
            ru: 'Главное слово <strong>musculus, i m</strong> (сокр. <em>m.</em>, мн. ч. <em>mm.</em>) стоит на 1-м месте в Nom. Дальше возможны <strong>2 модели</strong>:<br><strong>Модель 1 (с прилагательным):</strong> <em>Musculus (N.) + Прил. (N. m) (+ объект в Gen.)</em> — например: <em>m. articularis genus</em> (суставная мышца колена), <em>m. auricularis superior</em>.<br><strong>Модель 2 (по функции — приложение):</strong> <em>Musculus (N.) ↔ Сущ. функции на -or, -ōris m (N.) + объект (Gen.) + Прил. (N. m к мышце или Gen. к объекту!)</em>.<br><strong>Схема:</strong> <code>S1 (musculus) ↔ S1 (extensor) → A1 (radialis, longus) / ↓ S2 (carpi)</code>.<br><em>Внимание к точному переводу:</em> <em>flexor</em> = <strong>сгибатель</strong>, <em>extensor</em> = <strong>разгибатель</strong> (<em>m. extensor carpi radialis longus</em> = длинный лучевой разгибатель запястья!).',
            en: 'Head noun <strong>musculus, i m</strong> (abbr. <em>m.</em>, pl. <em>mm.</em>) stands first in Nom., followed by <strong>2 models</strong>:<br><strong>Model 1 (with adjective):</strong> <em>Musculus (N.) + Adj. (N. m) (+ object Gen.)</em> — e.g., <em>m. articularis genus</em>.<br><strong>Model 2 (by function — apposition):</strong> <em>Musculus (N.) ↔ Agent noun in -or, -ōris m (N.) + object (Gen.) + Adj. (N. m agreeing with muscle OR Gen. agreeing with object!)</em>.<br><strong>Schema:</strong> <code>S1 (musculus) ↔ S1 (extensor) → A1 (radialis, longus) / ↓ S2 (carpi)</code>.<br><em>Accuracy check:</em> <em>flexor</em> = flexor, <em>extensor</em> = extensor (never confuse them!).'
          },
          worked: [
            {
              label: { ru: 'm. levator labii superioris alaeque nasi (мышца, поднимающая верхнюю губу и крыло носа)', en: 'm. levator labii superioris alaeque nasi (levator muscle of upper lip & ala of nose)' },
              steps: [
                { ru: 'm. (musculus, i m, Nom. sg. m) ↔ levator (levator, ōris m, III согл., Nom. sg. m — приложение!).', en: 'm. (musculus, Nom. sg. m) ↔ levator (levator, ōris m, III cons., Nom. sg. m — apposition!).' },
                { ru: '«чего?» → labii superioris (Gen. sg. n: губы верхней) + alaeque = et alae (Gen. sg. f: и крыла) + nasi (Gen. sg. m: носа).', en: '"of what?" → labii superioris (Gen. sg. n) + alaeque = et alae (Gen. sg. f) + nasi (Gen. sg. m).' }
              ]
            }
          ],
          check: {
            id: 'c-4.3-s1-musc',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В термине «короткая мышца, отводящая большой палец кисти» (m. abductor pollicis brevis) в каком падеже и почему стоит brevis?', en: 'In m. abductor pollicis brevis ("short abductor muscle of thumb"), what case is brevis in and why?' },
            hint: { ru: 'Подумайте по смыслу: короткая «мышца» (m. abductor, Nom. sg. m) или короткий «палец» (pollicis, Gen. sg. m)?', en: 'Check the meaning: is the MUSCLE short (Nom. sg. m) or the THUMB short (Gen. sg. m)?' },
            options: [
              { id: 'a', label: { ru: 'Nom. sg. m — согласовано с m. abductor (короткая именно мышца!)', en: 'Nom. sg. m — agrees with m. abductor (the muscle itself is short!)' } },
              {
                id: 'b',
                label: { ru: 'Gen. sg. m — согласовано с pollicis', en: 'Gen. sg. m — agrees with pollicis' },
                wrongWhy: { ru: 'Если бы brevis относилось к pollicis, смысл был бы «отводящая короткий палец». Прилагательное характеризует саму мышцу → Nom. sg. m (brevis)!', en: 'Agreeing with pollicis would mean "abductor of the short thumb". The adjective modifies the muscle itself → Nom. sg. m!' }
              },
              {
                id: 'c',
                label: { ru: 'Nom. pl. m — множественное число', en: 'Nom. pl. m — plural' },
                wrongWhy: { ru: 'Nom. pl. m от brevis, e оканчивается на -es (breves), а здесь речь об одной мышце (m. abductor, Nom. sg. m).', en: 'Nom. pl. m of brevis, e is breves; here we have a single muscle (m. abductor, Nom. sg. m).' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'В m. abductor pollicis brevis: musculus ↔ abductor → brevis (все в Nom. sg. m), а pollicis зависит от abductor (Gen. sg. m).', en: 'musculus ↔ abductor → brevis (all Nom. sg. m), while pollicis depends on abductor (Gen. sg. m).' }
          }
        },
        {
          id: '4.3-s2',
          title: { ru: 'Правило 2: Ключевые приставки и суффиксы анатомии (Петрова Р. 2.5)', en: 'Rule 2: Core Anatomical Prefixes & Suffixes (Petrova Ch. 2.5)' },
          rule: {
            ru: 'Знание латинских и греческих приставок и суффиксов помогает мгновенно переводить незнакомые анатомические термины без словаря:',
            en: 'Knowing core Latin and Greek prefixes/suffixes lets you decode unfamiliar anatomical terms at a glance:'
          },
          table: {
            headers: [{ ru: 'Морфема', en: 'Morpheme' }, { ru: 'Значение', en: 'Meaning' }, { ru: 'Примеры', en: 'Examples' }],
            rows: [
              ['sub- / infra- / hypo-', { ru: 'под, ниже', en: 'under, below' }, 'sublingualis, infraorbitalis, hypoglossus'],
              ['supra- / super- / epi-', { ru: 'над, поверх', en: 'above, upon' }, 'supraspinatus, supercilium, epicondylus'],
              ['inter- / intra- / extra-', { ru: 'между / внутри / вне', en: 'between / inside / outside' }, 'intercostalis, intraocularis, extracapsularis'],
              ['peri- / circum-', { ru: 'вокруг, оболочка', en: 'around, envelope' }, 'periosteum, pericardium, circumflexus'],
              ['-ōsus, a, um', { ru: 'обилие признака', en: 'full of, rich in' }, 'squamōsus (чешуйчатый), adipōsus (жировой)'],
              ['-ideus / -formis', { ru: 'сходство, -видный', en: 'resembling, -shaped' }, 'sigmoideus, piriformis (грушевидный)'],
              ['-ul- / -cul- / -ol- / -ell-', { ru: 'уменьшительный (род сохраняется)', en: 'diminutive (keeps gender)' }, 'fossŭla f, canalicŭlus m, corpuscŭlum n, lamella f']
            ]
          },
          worked: [
            {
              label: { ru: 'Разбираем термины по морфемам: sublingualis · corpusculum', en: 'Decoding terms by morphemes: sublingualis · corpusculum' },
              steps: [
                { ru: 'sublingualis = sub- («под») + lingu- (язык) + -ālis (прил. II гр.) → «подъязычный».', en: 'sublingualis = sub- ("under") + lingu- (tongue) + -ālis (Gr. II adj.) → "sublingual".' },
                { ru: 'corpusculum = corpus, ŏris n («тело», ср. род!) + уменьш. суффикс -cul- → «тельце», сохраняет средний род (corpuscŭlum, i n)!', en: 'corpusculum = corpus, ŏris n ("body", neuter!) + diminutive -cul- → "corpuscle", keeping neuter gender (corpuscŭlum, i n)!' }
              ]
            }
          ],
          check: {
            id: 'c-4.3-s2-affix',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как переводятся термины periosteum и canaliculus по их приставкам/суффиксам?', en: 'Decode periosteum and canaliculus using their prefix/suffix:' },
            hint: { ru: 'peri- = вокруг (оболочка) + oste- = кость; canalis = канал + -cul- = уменьшительный.', en: 'peri- = around + oste- = bone; canalis = canal + -cul- = diminutive.' },
            options: [
              { id: 'a', label: { ru: 'надкостница (оболочка вокруг кости) и каналец (маленький канал, m)', en: 'periosteum (membrane around bone) and canaliculus (small canal, m)' } },
              {
                id: 'b',
                label: { ru: 'внутрикостный канал и большой канал', en: 'intraosseous canal and large canal' },
                wrongWhy: { ru: '«внутри» — это intra- или endo- (а не peri-), а суффикс -cul- означает уменьшение («каналец»), не увеличение.', en: '"inside" is intra-/endo- (not peri-), and -cul- is diminutive ("little canal"), not augmentative.' }
              },
              {
                id: 'c',
                label: { ru: 'подкостный слой и каналец женского рода', en: 'subosseous layer and feminine canaliculus' },
                wrongWhy: { ru: '«под» — это sub-/infra-/hypo- (не peri-), а уменьшительный суффикс СОХРАНЯЕТ мужской род canalis, is m → canaliculus, i m!', en: '"under" is sub-/infra-/hypo-, and diminutives KEEP the base gender: canalis m → canaliculus, i m!' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'peri- (вокруг) + osteon (кость) → periosteum (надкостница); canalis m + -cul- → canaliculus, i m (каналец).', en: 'peri- (around) + osteon (bone) → periosteum; canalis m + -cul- → canaliculus, i m.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-4.3',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 4.3: допишите пропущенную форму в названии мышцы «мышца, отводящая большой палец стопы» — m. abductor ___ (hallux, ūcis m):', en: 'Lesson 4.3 check: fill in the missing form in "abductor muscle of great toe" — m. abductor ___ (hallux, ūcis m):' },
        hint: { ru: 'Объект действия после abductor стоит в Gen. sg. («чего?»). Основа halluc- + -is.', en: 'The object after abductor takes Gen. sg. ("of what?"): stem halluc- + -is.' },
        accepted: ['hallucis'],
        displayAnswer: 'hallucis',
        mistakeHints: [
          { match: 'hallux', why: { ru: 'hallux — Nom. sg. Объект действия после отглагольного существительного abductor всегда стоит в Gen. sg. → hallucis!', en: 'hallux is Nom. sg. The object after abductor always takes Gen. sg. → hallucis!' } },
          { match: 'pollicis', why: { ru: 'pollex, ĭcis m — большой палец КИСТИ, а для СТОПЫ используется hallux, ūcis m → hallucis!', en: 'pollex is the thumb (hand), while the great toe (foot) is hallux, ūcis m → hallucis!' } }
        ],
        correctWhy: { ru: 'm. abductor hallucis (hallux, ūcis m → Gen. sg. hallucis). Не путайте с pollex, ĭcis m (большой палец кисти)!', en: 'm. abductor hallucis (hallux, ūcis m → Gen. sg. hallucis). Do not confuse with pollex (thumb)!' }
      }
    },

    {
      id: '4.4',
      module: 'terms',
      estMin: 6,
      requires: ['4.1', '4.2', '4.3'],
      sourceTag: 'verified_ffm_kr',
      title: { ru: 'Урок 4.4 · Полный разбор КР № 4 и прогрессивные схемы S/A', en: 'Lesson 4.4 · Full KR4 Parsing & Progressive S/A Trees' },
      shortTitle: { ru: '4.4 Формат КР4', en: '4.4 KR4 Format' },
      objective: {
        ru: 'Заполнять все колонки полного грамматического разбора (слово · перевод · словарь · основа · скл./тип III · падеж/число/род · схема S/A) и переводить контрольные фразы из подготовки к КР № 4.',
        en: 'Complete every column of full anatomical term analysis (word · translation · dictionary · stem · decl./III type · case/num/gen · S/A tree) and translate verified KR4 prep terms.'
      },
      motivation: {
        ru: 'Финальный синтез 1-го семестра (Занятие 7 + Занятие 2 сем. 2 «Подготовка к КР по анатомии»): от простых 2-словных терминов до полных 5-словных конструкций КР4.',
        en: 'Final Semester 1 synthesis (Deck 7 + Sem 2 Deck 2 "Anatomy KR4 Prep"): progress from 2-word terms to full 5-word KR4 structures.'
      },
      glossary: [],
      steps: [
        {
          id: '4.4-s1',
          title: { ru: 'Чеклист 6 шагов полного разбора КР4 + практикум 8 терминов', en: '6-Step KR4 Parsing Checklist + 8 Progressive Worked Terms' },
          rule: {
            ru: 'Проверяйте каждое слово термина строго по таблице разбора ФФМ МГУ:<br><strong>1. Термин и роль</strong> (<em>S1/С1, S2/С2, A/П, praep., conj.</em>) + <strong>перевод</strong><br><strong>2. Словарная форма</strong> (<em>Nom., Gen., род</em> у сущ. · родовые формы / Gen. у прил.)<br><strong>3. Практическая основа</strong> (<em>Gen. sg.</em> без окончания; у предлогов/союзов — «—»)<br><strong>4. Склонение и тип III</strong> (у сущ. I–V + согл./смеш./гласн.; у прил. II–I–II / III гл. / сравн. ст. → <strong>III согл.</strong>!)<br><strong>5. Падеж · число · род</strong> (сверяем со связями и предлогами!)<br><strong>6. Схема зависимостей S/A</strong> (стрелки от главного слова к зависимым).<br><em>Начните с простого термина №1 («Medulla ossium») и двигайтесь до №8, затем включите «Самопроверка (2–5)»!</em>',
            en: 'Analyze each word across the FFM MSU term table:<br><strong>1. Word, role & translation</strong> (<em>S1, S2, A, prep., conj.</em>)<br><strong>2. Dictionary form</strong> (<em>Nom., Gen., gender</em> for nouns · gender forms / Gen. for adjectives)<br><strong>3. Practical stem</strong> (<em>Gen. sg.</em> minus ending; "—" for prepositions/conjunctions)<br><strong>4. Declension & III subtype</strong> (I–V + cons./mixed/vowel; watch the comparative → <strong>III cons.</strong> trap!)<br><strong>5. Case · number · gender</strong> (verify against head noun & prepositions!)<br><strong>6. S/A Dependency Diagram</strong> (arrows from head to modifiers).<br><em>Start at Term #1 ("Medulla ossium") and progress to #8, then toggle "Self-test (2–5)"!</em>'
          },
          widget: 'kr4_terms',
          check: {
            id: 'c-4.4-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Проверьте колонку склонений (+ тип III) для термина Hiatus canalis nervi petrosi majoris:', en: 'Verify the declension + III subtype column for Hiatus canalis nervi petrosi majoris:' },
            hint: { ru: 'Проверьте два ключевых слова: canalis (равносложное на -is) и majoris (сравнительная степень!).', en: 'Check the two key traps: canalis (parisyllabic -is) and majoris (comparative!).' },
            options: [
              { id: 'a', label: { ru: 'IV · III смеш. · II · II–I–II (II m) · III согл. (сравн.)', en: 'IV · III mixed · II · II–I–II (II m) · III cons. (comp.)' } },
              {
                id: 'b',
                label: { ru: 'II · III согл. · II · II–I–II · III гласн.', en: 'II · III cons. · II · II–I–II · III vowel' },
                wrongWhy: { ru: 'Сразу три ловушки: hiatus, us m — IV скл. (не II), canalis, is m — равносложное III смеш. (не согл.), major, majus — сравн. степень III СОГЛАСНОГО (не гласного)!', en: 'Three traps caught you: hiatus, us m is IV (not II), canalis is parisyllabic III mixed (not cons.), and comparative major is III CONSONANT (not vowel)!' }
              },
              {
                id: 'c',
                label: { ru: 'IV · III гласн. · II · III гл. · III смеш.', en: 'IV · III vowel · II · III vowel · III mixed' },
                wrongWhy: { ru: 'canalis, is m — латинское равносложное м. рода → III смешанное (в III гласном из сущ. только ср. род на -e/-al/-ar, греч. на -is, -is f и исключения вроде febris/sitis), petrosus — II–I–II, major — III согласное.', en: 'canalis, is m is a Latin masculine parisyllabic → III mixed (III vowel covers neuter -e/-al/-ar, Greek -is/-is f, and exceptions like febris/sitis); petrosus is II–I–II, major is III consonant.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'hiatus (IV), canalis (III смеш., равносложное -is), nervus (II), petrosus (II–I–II → II m), major (сравн. ст. → III согл.).', en: 'hiatus (IV), canalis (III mixed), nervus (II), petrosus (II–I–II → II m), major (comparative → III cons.).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-4.4',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Финал I семестра (подготовка к КР4): запишите практическую основу существительного cervix, cervīcis f (без дефиса):', en: 'Semester 1 finale (KR4 prep): type the practical stem of cervix, cervīcis f (without hyphen):' },
        hint: { ru: 'Отбросьте окончание -is от Gen. sg. cervicis.', en: 'Drop -is from Gen. sg. cervicis.' },
        accepted: ['cervic'],
        displayAnswer: 'cervīc-',
        mistakeHints: [
          { match: 'cervix', why: { ru: 'Вы ввели Nom. sg. (cervix)! Для основы всегда берите Gen. sg. (cervicis) без окончания -is → cervic.', en: 'You typed Nom. sg. (cervix)! Always drop -is from Gen. sg. (cervicis) → cervic.' } },
          { match: 'cervicis', why: { ru: 'Уберите окончание -is, чтобы осталась только основа: cervic.', en: 'Remove the -is ending to leave just the stem: cervic.' } }
        ],
        correctWhy: { ru: 'cervīcis − is = cervīc- (III согласное склонение, 1 согласная c перед -is). Вы готовы к КР1–КР4 и переходу во II семестр!', en: 'cervīcis − is = cervīc- (Decl. III consonant, 1 consonant c before -is). Ready for KR1–KR4 and Semester 2!' }
      }
    }
  ];

  const LESSONS_BY_ID = {};
  LESSONS.forEach(ls => { LESSONS_BY_ID[ls.id] = ls; });

  const MODULES_BY_ID = {};
  MODULES.forEach(m => { MODULES_BY_ID[m.id] = m; });

  function registerModule(mod, lessons) {
    if (!mod || !mod.id || MODULES_BY_ID[mod.id]) return;
    MODULES.push(mod);
    MODULES_BY_ID[mod.id] = mod;
    (lessons || []).forEach(ls => {
      if (!ls || !ls.id || LESSONS_BY_ID[ls.id]) return;
      LESSONS.push(ls);
      LESSONS_BY_ID[ls.id] = ls;
    });
  }

  const api = {
    MODULES,
    MODULES_BY_ID,
    LESSONS,
    LESSONS_BY_ID,
    registerModule
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.LatinCourseLessons = api;
})(typeof window !== 'undefined' ? window : globalThis);

