(function (global) {
  'use strict';

  /**
   * Lingua Medica — Semester 2 Confirmed FFM MSU Curriculum Modules (Modules 5 & 6)
   * Built strictly from verified 2025 N. V. Troshkova FFM MSU presentations:
   * - Module 5 (clinical): Sem 2 Decks 1–8 + verified Clinical KR format (Deck 8) + cited PKT (Smirnova)
   * - Module 6 (chem_rx): Sem 2 Decks 9–10, 12, 14–15 + cited Petrova Ch. 3 & Ch. 5
   * Evidence gap transparency: Sem 2 Decks 11 & 13 are absent from the source archive, and no
   * official Chem/Rx exam ticket was present — Chem/Rx assessments are explicitly marked as
   * slide-based practice rather than conjectured KR formats. See docs/CURRICULUM_SOURCES.md.
   */

  const MOD_CLINICAL = {
    id: 'clinical',
    semester: 2,
    num: 5,
    krTarget: 'kr_clin',
    title: { ru: 'Клиническая терминология и латинский глагол', en: 'Clinical Terminology & the Latin Verb' },
    shortTitle: { ru: '5. Клиника и глагол', en: '5. Clinical & Verbs' },
    subtitle: { ru: 'Глагол (Indicativus, Imperativus, Conjunctivus), греч. суффиксы, ТЭ, приставки, синонимы и КР по клинике (Сем. 2, Занятия 1–8)', en: 'Latin verb (Indicative, Imperative, Subjunctive), Greek suffixes, combining elements, prefixes, doublets & Clinical KR (Sem 2, Decks 1–8)' },
    lessonIds: ['5.1', '5.2', '5.3', '5.4']
  };

  const LESSONS_CLINICAL = [
    // =========================================================================
    // LESSON 5.1: LATIN CLINICAL TERMS & THE VERB (INDICATIVUS, IMPERATIVUS)
    // =========================================================================
    {
      id: '5.1',
      module: 'clinical',
      estMin: 6,
      requires: ['4.4'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 5.1 · Латинские клинические термины и глагол (Indicativus, Imperativus)', en: 'Lesson 5.1 · Latin Clinical Terms & the Verb (Indicative, Imperative)' },
      shortTitle: { ru: '5.1 Клиника и глагол', en: '5.1 Clinical & Verb' },
      objective: {
        ru: 'Понимать структуру клинической терминологии, читать 4 словарные формы глагола, определять спряжение (I–IV) и образовывать формы настоящего времени и повелительного наклонения.',
        en: 'Understand clinical term structure, read the 4 principal parts of Latin verbs, identify conjugations I–IV, and form Present Indicative and Imperative.'
      },
      motivation: {
        ru: 'Второй семестр ФФМ МГУ (Занятие 1) открывается клинической терминологией и глаголом: без него невозможно прочитать формулы рецепта (Recipe, Misce, Da, Signa), клинические афоризмы (Noli nocere) и гимн Gaudeamus.',
        en: 'FFM MSU Semester 2 (Deck 1) introduces clinical terms alongside verbs — essential for prescriptions (Recipe, Misce, Da, Signa), clinical maxims (Noli nocere), and Gaudeamus.'
      },
      glossary: [
        {
          term: { ru: 'Спряжение (Conjugatio I–IV)', en: 'Conjugation (I–IV)' },
          def: { ru: 'Тип изменения глагола; определяется по гласной перед окончанием -re в неопределённой форме (Infinitivus): I — -āre, II — -ēre, III — -ĕre, IV — -īre.', en: 'Verb inflection class determined by the stem vowel before -re in the Infinitive: I -āre, II -ēre, III -ĕre, IV -īre.' }
        },
        {
          term: { ru: '4 словарные формы глагола', en: '4 principal parts of a verb' },
          def: { ru: '1) Praesens 1 sg. («делаю»), 2) Perfectum 1 sg. («сделал»), 3) Supinum («чтобы сделать» → даёт причастия -us, a, um), 4) Infinitivus («делать» → даёт основу инфекта и спряжение).', en: '1) Present 1 sg., 2) Perfect 1 sg., 3) Supine (builds perfect passive participle -us, a, um), 4) Infinitive (gives present stem & conjugation).' }
        },
        {
          term: { ru: 'Основа инфекта', en: 'Present (infectum) stem' },
          def: { ru: 'Часть инфинитива без окончания -re (в III спр. без -ĕre): amāre → amā-, docēre → docē-, legĕre → leg-, audīre → audī-.', en: 'Infinitive minus -re (minus -ĕre in Conj. III): amāre → amā-, docēre → docē-, legĕre → leg-, audīre → audī-.' }
        },
        {
          term: { ru: 'Наклонения (Indicativus, Imperativus, Conjunctivus)', en: 'Moods (Indicative, Imperative, Subjunctive)' },
          def: { ru: 'Indicativus — изъявительное (факт: «лечит, лечится»); Imperativus — повелительное (приказ: «возьми!, смешай!»); Conjunctivus — сослагательное («пусть будет выдано!», подробно в Уроке 5.2).', en: 'Indicative states a fact ("cures / is cured"); Imperative gives a direct command ("take!, mix!"); Subjunctive expresses a wish or polite command ("let it be given!", Lesson 5.2).' }
        },
        {
          term: { ru: 'Терминоэлемент (ТЭ)', en: 'Combining element (TE)' },
          def: { ru: 'Греческий корень, приставка или конечный компонент с устойчивым медицинским смыслом (подробнее в Уроке 5.3).', en: 'A recurring Greek root, prefix, or final component with a fixed clinical meaning (taught in depth in Lesson 5.3).' }
        }
      ],
      steps: [
        {
          id: '5.1-s1',
          title: { ru: 'Правило 1: Четыре спряжения, Praesens Indicativi и глагол sum, esse', en: 'Rule 1: Four Conjugations, Present Indicative & sum, esse' },
          rule: {
            ru: 'Клинические термины бывают трёх типов (Занятие 1): латинские слова и словосочетания (<em>status praesens, functio laesa, exitus letalis</em>), крылатые выражения и сложные греческие слова из терминоэлементов (ТЭ).<br>У латинского глагола <strong>4 спряжения</strong>. К основе инфекта прибавляются личные окончания:<br>• <strong>Activum (действ. залог):</strong> <em>-o, -(i)s, -(i)t, -(i)mus, -(i)tis, -(u)nt</em> (соединительная <em>-i-</em> в III спр., <em>-u-</em> в 3 pl. III–IV спр.).<br>• <strong>Passivum (страд. залог):</strong> <em>-or, -(e)ris, -(i)tur, -(i)mur, -(i)mini, -(u)ntur</em> (<em>sanātur</em> = его исцеляют / исцеляется; <em>doceor</em> = меня обучают).<br>• Неправильный глагол «быть» <strong>sum, fui, —, esse</strong>: <em>sum, es, est, sumus, estis, sunt</em>.',
            en: 'Clinical terms fall into 3 layers (Deck 1): Latin words/phrases (<em>status praesens, functio laesa, exitus letalis</em>), maxims, and Greek compounds built from combining elements (TEs).<br>Latin verbs have <strong>4 conjugations</strong>. Attach personal endings to the infectum stem:<br>• <strong>Active:</strong> <em>-o, -(i)s, -(i)t, -(i)mus, -(i)tis, -(u)nt</em> (connecting <em>-i-</em> in III, <em>-u-</em> in 3 pl. III–IV).<br>• <strong>Passive:</strong> <em>-or, -(e)ris, -(i)tur, -(i)mur, -(i)mini, -(u)ntur</em> (<em>sanātur</em> = is healed; <em>doceor</em> = I am taught).<br>• Irregular <strong>sum, fui, —, esse</strong> ("to be"): <em>sum, es, est, sumus, estis, sunt</em>.'
          },
          table: {
            headers: [{ ru: 'Спр.', en: 'Conj.' }, { ru: 'Образец (4 формы)', en: 'Model (4 principal parts)' }, { ru: 'Основа инфекта', en: 'Infectum stem' }, { ru: '3 sg. Act. / Pass.', en: '3 sg. Act. / Pass.' }],
            rows: [
              ['I (-āre)', 'amo, amāvi, amātum, amāre', 'amā-', 'amat / amātur'],
              ['II (-ēre)', 'doceo, docui, doctum, docēre', 'docē-', 'docet / docētur'],
              ['III (-ĕre)', 'lego, legi, lectum, legĕre', 'leg-', 'legit / legĭtur'],
              ['IV (-īre)', 'audio, audīvi, audītum, audīre', 'audī-', 'audit / audītur']
            ]
          },
          worked: [
            {
              label: { ru: 'Образец: sano, sanāvi, sanātum, sanāre (исцелять) → 3 sg. Pass.', en: 'Model: sano, sanāvi, sanātum, sanāre (to heal) → 3 sg. Pass.' },
              steps: [
                { ru: 'Смотрим на 4-ю форму (Infinitivus): sanāre оканчивается на -āre → I спряжение.', en: 'Check the 4th part (Infinitive): sanāre ends in -āre → Conjugation I.' },
                { ru: 'Отбрасываем -re → основа инфекта sanā-.', en: 'Drop -re → infectum stem sanā-.' },
                { ru: 'Добавляем окончание 3 sg. Passivi -tur → sanātur («исцеляется / его исцеляют»).', en: 'Attach 3 sg. Passive -tur → sanātur ("is healed").' }
              ]
            }
          ],
          check: {
            id: 'c-5.1-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Определите спряжение и форму 3-го лица ед. ч. пассива («излечивается») для curo, curāvi, curātum, curāre:', en: 'Identify the conjugation and 3rd sg. Passive ("is cured") of curo, curāvi, curātum, curāre:' },
            hint: { ru: 'Посмотрите на окончание инфинитива curāre (-āre) и прибавьте окончание 3 sg. Pass. -tur.', en: 'Check the infinitive ending curāre (-āre) and add 3 sg. Passive -tur.' },
            options: [
              { id: 'a', label: { ru: 'I спряжение → curātur', en: 'Conjugation I → curātur' } },
              {
                id: 'b',
                label: { ru: 'II спряжение → curētur', en: 'Conjugation II → curētur' },
                wrongWhy: { ru: 'Инфинитив оканчивается на -āre (I спряжение!), а не на -ēre. Кроме того, curētur — это сослагательное наклонение (Conjunctivus), а не изъявительное.', en: 'The infinitive ends in -āre (Conj. I), not -ēre; curētur is Subjunctive, not Indicative.' }
              },
              {
                id: 'c',
                label: { ru: 'I спряжение → curat', en: 'Conjugation I → curat' },
                wrongWhy: { ru: 'Спряжение определено верно, но curat — это действительный залог («он лечит»). Для пассива («излечивается») нужно -tur → curātur!', en: 'Right conjugation, but curat is Active ("he cures"). Passive ("is cured") requires -tur → curātur!' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'curāre → I спр., основа curā- + -tur = curātur (как в афоризме «Bene dignoscitur — bene curātur»).', en: 'curāre → Conj. I, stem curā- + -tur = curātur ("Bene dignoscitur — bene curātur").' }
          }
        },
        {
          id: '5.1-s2',
          title: { ru: 'Правило 2: Повелительное наклонение (Imperativus) и запрещение noli / nolīte', en: 'Rule 2: Imperative Mood & Prohibition (noli / nolīte + Inf.)' },
          rule: {
            ru: 'Повелительное наклонение (<strong>Modus Imperativus</strong>) — основа команд рецепта (<em>Recĭpe! Misce! Da! Signa!</em>):<br>• <strong>2-е лицо ед. ч. (сделай!):</strong> в I, II, IV спр. = чистая основа инфекта (<em>amā! docē! audī!</em>); в III спр. = основа + <strong>-ĕ</strong> (<em>legĕ! recĭpe!</em>).<br>• <strong>2-е лицо мн. ч. (сделайте!):</strong> в I, II, IV спр. = основа + <strong>-te</strong> (<em>amāte! docēte! audīte!</em>); в III спр. = основа + <strong>-ĭte</strong> (<em>legĭte!</em>).<br>• <strong>4 знаменитых исключения в 2 sg. (отбрасывают -e):</strong> <em>dic!</em> (говори), <em>duc!</em> (веди), <em>fac!</em> (делай), <em>fer!</em> (неси).<br>• <strong>Запрещение («не делай / не делайте!»):</strong> <strong>noli / nolīte + Infinitivus</strong> → <em>Noli nocēre!</em> (Не навреди!), <em>Nolīte nocēre!</em> (Не навредите!).',
            en: '<strong>Imperative mood</strong> powers prescription commands (<em>Recĭpe! Misce! Da! Signa!</em>):<br>• <strong>2 sg.:</strong> Conj. I, II, IV = bare infectum stem (<em>amā! docē! audī!</em>); Conj. III = stem + <strong>-ĕ</strong> (<em>legĕ! recĭpe!</em>).<br>• <strong>2 pl.:</strong> Conj. I, II, IV = stem + <strong>-te</strong>; Conj. III = stem + <strong>-ĭte</strong> (<em>legĭte!</em>).<br>• <strong>4 irregular 2 sg. forms:</strong> <em>dic! duc! fac! fer!</em><br>• <strong>Prohibition ("do not...!"):</strong> <strong>noli / nolīte + Infinitive</strong> → <em>Noli nocēre!</em> ("Do no harm!").'
          },
          worked: [
            {
              label: { ru: 'Рецептурный глагол recipio, recēpi, receptum, recipĕre (брать)', en: 'Prescription verb recipio, recēpi, receptum, recipĕre (to take)' },
              steps: [
                { ru: 'Инфинитив recipĕre оканчивается на краткое -ĕre → III спряжение, основа recip-.', en: 'Infinitive recipĕre ends in short -ĕre → Conj. III, stem recip-.' },
                { ru: 'Imperativus 2 sg.: основа + -ĕ → Recĭpe! («Возьми:» — первое слово каждого рецепта!).', en: 'Imperative 2 sg.: stem + -ĕ → Recĭpe! ("Take:" — opening every prescription!).' }
              ]
            }
          ],
          audioIds: [120, 68],
          check: {
            id: 'c-5.1-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как перевести на латинский запрещение «Не ошибайтесь!» (множ. число; erro, errāvi, errātum, errāre)?', en: 'Translate the plural prohibition "Do not err!" (erro, errāvi, errātum, errāre):' },
            hint: { ru: 'Для запрещения используется noli (ед. ч.) или nolīte (мн. ч.) + неопределённая форма (Infinitivus).', en: 'Prohibitions use noli (sg.) or nolīte (pl.) + Infinitive.' },
            options: [
              { id: 'a', label: { ru: 'Nolīte errāre!', en: 'Nolīte errāre!' } },
              {
                id: 'b',
                label: { ru: 'Non errāte!', en: 'Non errāte!' },
                wrongWhy: { ru: 'В классической латыни запрещение НЕ строится через «non + Imperativus». Всегда используйте вспомогательный глагол noli / nolīte + Infinitivus!', en: 'Classical Latin does NOT form prohibitions with "non + Imperative". Always use noli / nolīte + Infinitive!' }
              },
              {
                id: 'c',
                label: { ru: 'Noli errāre!', en: 'Noli errāre!' },
                wrongWhy: { ru: 'Noli — это обращение на «ты» (ед. ч., «Не ошибайся!»). Для множественного числа («Не ошибайтесь!») нужно nolīte → Nolīte errāre!', en: 'Noli is singular ("Do not err"). For plural, use nolīte → Nolīte errāre!' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Запрещение во мн. ч.: nolīte + Infinitivus errāre → Nolīte errāre! (по той же модели строится и Nolīte nocēre!).', en: 'Plural prohibition: nolīte + Infinitive errāre → Nolīte errāre! (same model as Nolīte nocēre!).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-5.1',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 5.1: запишите форму Imperativus 2 sg. («Сделай!») от глагола-исключения facio, feci, factum, facĕre:', en: 'Lesson 5.1 check: type the irregular 2 sg. Imperative ("Do / Make!") of facio, feci, factum, facĕre:' },
        hint: { ru: 'Вспомните четвёрку исключений: dic, duc, ..., fer (как в афоризме «___ simile»).', en: 'Recall the 4 irregular imperatives: dic, duc, ..., fer ("___ simile").' },
        accepted: ['fac'],
        displayAnswer: 'fac',
        mistakeHints: [
          { match: 'face', why: { ru: 'facĕre входит в четвёрку исключений (dic, duc, fac, fer), которые отбрасывают конечное -e в 2 sg. → fac!', en: 'facĕre is one of the 4 irregulars (dic, duc, fac, fer) that drop final -e in 2 sg. → fac!' } }
        ],
        correctWhy: { ru: 'facĕre → fac! (мн. ч. facĭte!). Знакомый афоризм: «Fac simĭle» — «Делай подобное».', en: 'facĕre → fac! (pl. facĭte!), as in "Fac simĭle".' }
      }
    },

    // =========================================================================
    // LESSON 5.2: CONJUNCTIVUS & GREEK CLINICAL SUFFIXES (-itis, -osis, -oma)
    // =========================================================================
    {
      id: '5.2',
      module: 'clinical',
      estMin: 5,
      requires: ['5.1'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 5.2 · Сослагательное наклонение (Conjunctivus) и греческие суффиксы', en: 'Lesson 5.2 · Subjunctive Mood (Conjunctivus) & Greek Clinical Suffixes' },
      shortTitle: { ru: '5.2 Conjunctivus и суффиксы', en: '5.2 Subjunctive & Suffixes' },
      objective: {
        ru: 'Образовывать Praesens Conjunctivi Activi/Passivi (в рецептах и гимне) и безошибочно различать клинические суффиксы -ītis, -ōsis, -ōma, -ismus.',
        en: 'Form Present Subjunctive Active/Passive (prescriptions & Gaudeamus) and distinguish clinical suffixes -ītis, -ōsis, -ōma, -ismus.'
      },
      motivation: {
        ru: 'В Занятиях 2–3 семестра 2 встречаются сразу две ключевые опоры врача: вежливое повеление в рецептах (Detur! Signetur! Misceatur!) и главные диагностические суффиксы (-itis = воспаление, -ōsis = процесс, -ōma = опухоль).',
        en: 'Sem 2 Decks 2–3 combine two pillars of medical Latin: prescription Subjunctives (Detur! Signetur! Misceatur!) and core diagnostic suffixes (-itis, -ōsis, -ōma).'
      },
      glossary: [
        {
          term: { ru: 'Modus Conjunctivus', en: 'Subjunctive mood (Conjunctivus)' },
          def: { ru: 'Сослагательное наклонение («пусть…», «давайте…», с союзом ut — «чтобы…»). В рецептах заменяет резкий приказ мягким «Пусть будет выдано» (Detur).', en: 'Subjunctive mood ("let...", "may...", with ut "so that..."). Used in prescriptions for polite passive commands (Detur = "Let it be given").' }
        },
        {
          term: { ru: 'Клинический суффикс', en: 'Clinical suffix' },
          def: { ru: 'Конечный суффикс греческого происхождения, сразу задающий тип патологии (воспаление, хронический процесс или опухоль) и точное склонение термина.', en: 'Greek-origin suffix instantly signaling both pathology class (inflammation, chronic/degenerative process, tumor) and declension.' }
        }
      ],
      steps: [
        {
          id: '5.2-s1',
          title: { ru: 'Правило 1: Praesens Conjunctivi Activi и Passivi (правило «e ↔ a»)', en: 'Rule 1: Present Subjunctive Active & Passive ("e ↔ a" rule)' },
          rule: {
            ru: 'Чтобы образовать <strong>Praesens Conjunctivi</strong> от основы инфекта:<br>• В <strong>I спряжении</strong> гласная основы <em>-ā-</em> заменяется на суффикс <strong>-ē-</strong> (<em>amāre → amēmus, signāre → signētur, dare → dētur</em>).<br>• Во <strong>II, III и IV спряжениях</strong> добавляется суффикс <strong>-ā-</strong> (<em>gaudēre → gaudeāmus, vivĕre → vivat, miscēre → misceātur, audīre → audiant</em>).<br>• Личные окончания: <strong>Activi</strong> <em>-m, -s, -t, -mus, -tis, <strong>-nt</strong></em> (NB: именно <em>-nt</em>, а не <em>-ntur</em>!); <strong>Passivi</strong> <em>-r, -ris, -tur, -mur, -mĭni, -ntur</em>.<br>• Глагол <strong>esse</strong> в Conjunctivus: <em>sim, sis, sit, sīmus, sītis, sint</em> (<em>Semper sint in flore!</em>).',
            en: 'To form <strong>Present Subjunctive</strong> from the infectum stem:<br>• <strong>Conj. I:</strong> replace stem <em>-ā-</em> with <strong>-ē-</strong> (<em>amāre → amēmus, signāre → signētur, dare → dētur</em>).<br>• <strong>Conj. II, III, IV:</strong> insert <strong>-ā-</strong> (<em>gaudēre → gaudeāmus, vivĕre → vivat, miscēre → misceātur</em>).<br>• Personal endings: <strong>Active</strong> <em>-m, -s, -t, -mus, -tis, <strong>-nt</strong></em>; <strong>Passive</strong> <em>-r, -ris, -tur, -mur, -mĭni, -ntur</em>.<br>• Verb <strong>esse</strong>: <em>sim, sis, sit, sīmus, sītis, sint</em>.'
          },
          worked: [
            {
              label: { ru: 'Образец M. D. S.: Misceātur. Dētur. Signētur.', en: 'Model M. D. S.: Misceātur. Dētur. Signētur.' },
              steps: [
                { ru: 'misceo, miscēre (II спр.) → основа miscē- + суффикс -ā- + -tur → Misceātur («Пусть будет смешано»).', en: 'misceo, miscēre (Conj. II) → stem miscē- + -ā- + -tur → Misceātur ("Let it be mixed").' },
                { ru: 'do, dare (I спр.) и signo, signāre (I спр.) → гласная -a- меняется на -ē- + -tur → Dētur. Signētur.', en: 'do, dare (Conj. I) & signo, signāre (Conj. I) → shift -a- to -ē- + -tur → Dētur. Signētur.' }
              ]
            }
          ],
          check: {
            id: 'c-5.2-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Примените правило «e ↔ a» к новой паре рецептурных команд «Пусть будет простерилизовано! Пусть будет повторено!» (steriliso, āre I · repĕto, ĕre III):', en: 'Apply the "e ↔ a" rule to "Let it be sterilized! Let it be repeated!" (steriliso, āre I · repĕto, ĕre III):' },
            hint: { ru: 'I спряжение (steriliso) меняет a → ē; III спряжение (repĕto) добавляет -ā- + пассивное -tur.', en: 'Conj. I (steriliso) shifts a → ē; Conj. III (repĕto) adds -ā- + passive -tur.' },
            options: [
              { id: 'a', label: { ru: 'Sterilisētur! Repetātur!', en: 'Sterilisētur! Repetātur!' } },
              {
                id: 'b',
                label: { ru: 'Sterilisātur! Repetētur!', en: 'Sterilisātur! Repetētur!' },
                wrongWhy: { ru: 'Суффиксы перепутаны: I спр. (steriliso) требует -ē- (Sterilisātur — это обычный Indicativus!), а III спр. (repĕto) в Conjunctivus берёт -ā- → Repetātur!', en: 'Suffixes swapped: Conj. I shifts a → ē (Sterilisātur is Indicative!), while Conj. III takes -ā- → Repetātur!' }
              },
              {
                id: 'c',
                label: { ru: 'Sterilisa! Repĕte!', en: 'Sterilisa! Repĕte!' },
                wrongWhy: { ru: 'Это повелительное наклонение (Imperativus: «Простерилизуй! Повтори!»), а в вопросе нужен пассивный Conjunctivus («Пусть будет...»).', en: 'Those are Imperative active ("Sterilize! Repeat!"), not passive Subjunctive ("Let it be...").' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'steriliso (I спр.) → a → ē + -tur = Sterilisētur!; repĕto (III спр.) → основа repet- + -ā- + -tur = Repetātur! (реальные рецептурные пометки).', en: 'steriliso (Conj. I) → Sterilisētur!; repĕto (Conj. III) → Repetātur! (standard prescription Subjunctives).' }
          }
        },
        {
          id: '5.2-s2',
          title: { ru: 'Правило 2: Главные греческие клинические суффиксы (Занятие 2 · ПКТ Занятие 4)', en: 'Rule 2: Core Greek Clinical Suffixes (Sem 2 Deck 2 · PKT Lesson 4)' },
          rule: {
            ru: 'Четыре продуктивнейших греческих суффикса мгновенно подсказывают И смысл диагноза, И его склонение:',
            en: 'Four highly productive Greek suffixes immediately reveal BOTH diagnostic meaning AND declension:'
          },
          table: {
            headers: [{ ru: 'Суффикс и скл.', en: 'Suffix & Decl.' }, { ru: 'Значение', en: 'Meaning' }, { ru: 'Примеры', en: 'Examples' }],
            rows: [
              ['-ītis, itĭdis f (III согл.)', { ru: 'воспаление органа/ткани', en: 'inflammation of organ/tissue' }, 'gastrītis, nephrītis, myosītis, appendicītis'],
              ['-ōsis, is f (III гласн.)', { ru: 'невоспалительный / хронический дегенеративный процесс, состояние', en: 'non-inflammatory / chronic degenerative process' }, 'nephrōsis, hepatōsis, arthrōsis, sclerōsis'],
              ['-ōma, ătis n (III согл.)', { ru: 'опухоль, новообразование', en: 'tumor, neoplasm' }, 'osteōma, myōma, carcinōma, melanōma'],
              ['-ismus, i m (II)', { ru: 'отравление, синдром, состояние', en: 'poisoning, syndrome, condition' }, 'botulismus, daltonismus, hypersplenismus']
            ]
          },
          worked: [
            {
              label: { ru: 'Разбор триады от одного корня: nephrītis · nephrōsis · nephrōma', en: 'One-root triad: nephrītis · nephrōsis · nephrōma' },
              steps: [
                { ru: 'Корень nephr- = почка. Меняем только конечный суффикс.', en: 'Root nephr- = kidney. Only the final suffix changes.' },
                { ru: 'nephrītis, itĭdis f (III согл.) = воспаление почки; nephrōsis, is f (III гласн.) = невоспалительное поражение; nephrōma, ătis n (III согл.) = опухоль почки.', en: 'nephrītis, itĭdis f (III cons.) = inflammation; nephrōsis, is f (III vowel) = degenerative disease; nephrōma, ătis n (III cons.) = tumor.' }
              ]
            }
          ],
          check: {
            id: 'c-5.2-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Перенесите алгоритм на корень hepat- (печень): укажите точные значения и роды для hepatītis, hepatōsis и hepatōma:', en: 'Apply the same pattern to hepat- (liver): match meanings & genders for hepatītis, hepatōsis, and hepatōma:' },
            hint: { ru: '-ītis (f) = воспаление, -ōsis (f) = невоспалительный процесс, -ōma (n) = опухоль.', en: '-ītis (f) = inflammation, -ōsis (f) = non-inflammatory process, -ōma (n) = tumor.' },
            options: [
              { id: 'a', label: { ru: 'hepatītis (f) — воспаление печени · hepatōsis (f) — дистрофический/невоспалительный процесс · hepatōma (n) — опухоль печени', en: 'hepatītis (f) — liver inflammation · hepatōsis (f) — non-inflammatory liver disease · hepatōma (n) — liver tumor' } },
              {
                id: 'b',
                label: { ru: 'hepatītis (m) — опухоль · hepatōsis (f) — воспаление · hepatōma (f) — хронический процесс', en: 'hepatītis (m) — tumor · hepatōsis (f) — inflammation · hepatōma (f) — chronic process' },
                wrongWhy: { ru: 'Значения и роды перепутаны: -ītis (f) = воспаление, -ōsis (f) = невоспалительный процесс, -ōma, ătis (n!) = опухоль.', en: 'Meanings and genders swapped: -ītis (f) = inflammation, -ōsis (f) = non-inflammatory process, -ōma, ătis (n!) = tumor.' }
              },
              {
                id: 'c',
                label: { ru: 'Все три термина относятся к I склонению женского рода', en: 'All three belong to Declension I feminine' },
                wrongWhy: { ru: 'Ни один из этих суффиксов не относится к I скл.! Все три идут по III скл.: -ītis, itĭdis f (III согл.), -ōsis, is f (III гласн.), -ōma, ătis n (III согл.)!', en: 'None of these are Decl. I! All three are Decl. III: -ītis, itĭdis f (III cons.), -ōsis, is f (III vowel), -ōma, ătis n (III cons.)!' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'hepatītis, itĭdis f (воспаление), hepatōsis, is f (невоспалительный процесс), hepatōma, ătis n (опухоль) — однокорневая клиническая триада.', en: 'hepatītis, itĭdis f (inflammation), hepatōsis, is f (degenerative process), hepatōma, ătis n (tumor).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-5.2',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 5.2: образуйте латинский термин (Nom. sg.) со значением «воспаление кожи» (однокорневое слово: греч. корень dermat- «кожа» + суффикс воспаления):', en: 'Lesson 5.2 check: form the single-root Latin term (Nom. sg.) for "inflammation of the skin" (Greek root dermat- "skin" + inflammation suffix):' },
        hint: { ru: 'Присоедините суффикс воспаления -ītis прямо к корню dermat- (без соединительной гласной).', en: 'Attach the inflammation suffix -ītis directly to the root dermat-.' },
        accepted: ['dermatitis'],
        displayAnswer: 'dermatītis (dermatītis, itĭdis f)',
        mistakeHints: [
          { match: 'dermatosis', why: { ru: '-ōsis обозначает невоспалительный процесс (дерматоз), а «воспаление» передаётся суффиксом -ītis → dermatītis!', en: '-ōsis means a non-inflammatory condition; "inflammation" requires -ītis → dermatītis!' } },
          { match: 'dermatoma', why: { ru: '-ōma — это опухоль, а для воспаления кожи нужен суффикс -ītis → dermatītis.', en: '-ōma means tumor; inflammation requires -ītis → dermatītis.' } },
          { match: 'dermitis', why: { ru: 'В слове используется полная греческая основа dermat- (от derma, ătis n) → dermatītis!', en: 'Use the full Greek stem dermat- (from derma, ătis n) → dermatītis!' } }
        ],
        correctWhy: { ru: 'dermat- (кожа) + -ītis (воспаление) → dermatītis, itĭdis f (III согл.). Словосложение двух корней через -o- разберём в следующем Уроке 5.3!', en: 'dermat- (skin) + -ītis (inflammation) → dermatītis, itĭdis f (III cons.). Multi-root compounding with -o- follows in Lesson 5.3!' }
      }
    },

    // =========================================================================
    // LESSON 5.3: GREEK COMBINING ELEMENTS (TE) & GREEK PREFIXES
    // =========================================================================
    {
      id: '5.3',
      module: 'clinical',
      estMin: 6,
      requires: ['5.2'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 5.3 · Греческие терминоэлементы (словосложение) и греческие приставки', en: 'Lesson 5.3 · Greek Combining Elements (TE) & Clinical Prefixes' },
      shortTitle: { ru: '5.3 Греческие ТЭ и приставки', en: '5.3 Greek TE & Prefixes' },
      objective: {
        ru: 'Собирать и расшифровывать сложные клинические термины из греческих корней, соединительной гласной -o-, конечных ТЭ и приставок.',
        en: 'Build and decode compound clinical terms from Greek roots, connecting vowel -o-, final combining elements, and Greek prefixes.'
      },
      motivation: {
        ru: 'Занятия 3–5 семестра 2 (ПКТ Занятия 5–7) учат языковому «конструктору врача»: зная ~25 ключевых корней, приставок и конечных ТЭ, вы расшифруете сотни диагнозов и операций вроде gastroduodenoplastica или haemangiosarcoma.',
        en: 'Sem 2 Decks 3–5 teach the clinician’s building-block system: ~25 core roots, prefixes, and final elements unlock hundreds of diagnoses and surgical procedures.'
      },
      glossary: [
        {
          term: { ru: 'Терминоэлемент (ТЭ)', en: 'Combining element (TE)' },
          def: { ru: 'Регулярно повторяющийся греческий корень, приставка или конечный компонент с устойчивым медицинским значением (например, nephr- «почка», -ectomia «удаление»).', en: 'Recurring Greek root, prefix, or final element with a fixed medical meaning (e.g., nephr- "kidney", -ectomia "excision").' }
        },
        {
          term: { ru: 'Соединительная гласная -o-', en: 'Connecting vowel -o-' },
          def: { ru: 'Связывает греческие корни перед согласным (oste-o-malacia, gastr-o-scopia), но обычно выпадает перед гласным следующего ТЭ (gastr-ectomia, neur-algia).', en: 'Links Greek roots before a consonant (oste-o-malacia, gastr-o-scopia), usually dropped before a vowel (gastr-ectomia, neur-algia).' }
        }
      ],
      steps: [
        {
          id: '5.3-s1',
          title: { ru: 'Правило 1: Словосложение и главные конечные ТЭ (Занятие 3 · ПКТ 5–6)', en: 'Rule 1: Compounding & Core Final Combining Elements (Deck 3)' },
          rule: {
            ru: 'Сложный клинический термин читают и переводят <strong>с конца к началу</strong>: сначала переводится <strong>конечный ТЭ</strong> (процесс/операция/исследование), затем — <strong>начальные корни</strong> (орган/ткань). Перед согласным ставится <strong>-o-</strong>, перед гласным -o- выпадает (<em>neur-algia</em>, но <em>cardio-pathia</em>).',
            en: 'Read and translate compound clinical terms <strong>back-to-front</strong>: translate the <strong>final TE</strong> (process/surgery/exam) first, then the preceding <strong>roots</strong> (organ/tissue). Use <strong>-o-</strong> before a consonant, drop it before a vowel (<em>neur-algia</em> vs <em>cardio-pathia</em>).'
          },
          table: {
            headers: [{ ru: 'Конечный ТЭ (скл.)', en: 'Final TE (Decl.)' }, { ru: 'Значение', en: 'Meaning' }, { ru: 'Пример', en: 'Example' }],
            rows: [
              ['-algia, ae f / -pathia, ae f', { ru: 'боль / заболевание', en: 'pain / disease' }, 'neuralgia, myopathia'],
              ['-graphia (ae f) / -gramma (ătis n)', { ru: 'запись (процесс) / снимок (результат)', en: 'recording (process) / record (result)' }, 'encephalographia / encephalogramma'],
              ['-scopia, ae f / -metria, ae f', { ru: 'инструм. осмотр / измерение', en: 'visual exam / measurement' }, 'gastroscopia, pelvimetria'],
              ['-tomia / -ectomia / -stomia / -plastica (ae f)', { ru: 'рассечение / удаление / свищ / пластика', en: 'incision / excision / stoma / repair' }, 'arthrotomia, adenectomia, colostomia'],
              ['-rrhagia / -rrhoea / -rrhaphia (ae f)', { ru: 'кровотечение / истечение / зашивание', en: 'hemorrhage / flow / suturing' }, 'haemorrhagia, diarrhoea, myorrhaphia'],
              ['-stasis / -lysis / -ptosis (is f)', { ru: 'застой / разрушение / опущение', en: 'stasis / breakdown / prolapse' }, 'cholestasis, haemolysis, coloptosis'],
              ['-aemia / -uria / -megalia / -penia (ae f)', { ru: 'в крови / в моче / увеличение / нехватка', en: 'in blood / in urine / enlargement / deficiency' }, 'anaemia, pyuria, splenomegalia, leucopenia']
            ]
          },
          worked: [
            {
              label: { ru: 'Читаем с конца: gastroscopia vs gastrectomia (gastr- «желудок»)', en: 'Back-to-front decoding: gastroscopia vs gastrectomia (gastr- "stomach")' },
              steps: [
                { ru: 'gastr-o-scopia: перед согласной s ставится соединительная -o-; переводим с конца → «инструментальный осмотр (-scopia) желудка (gastr-)».', en: 'gastr-o-scopia: consonant s requires connecting -o-; decode back-to-front → "visual exam (-scopia) of stomach (gastr-)".' },
                { ru: 'gastr-ectomia: следующий элемент начинается с гласной e → -o- выпадает! Переводим с конца → «хирургическое удаление (-ectomia) желудка».', en: 'gastr-ectomia: vowel e drops -o-; decode back-to-front → "surgical excision (-ectomia) of stomach".' }
              ]
            }
          ],
          check: {
            id: 'c-5.3-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Различайте хирургические ТЭ на новых корнях: что означает nephrectomia (nephr- почка) и чем она отличается от tracheotomia (trache- трахея)?', en: 'Distinguish surgical TEs on fresh roots: what does nephrectomia (nephr- kidney) mean vs tracheotomia (trache- trachea)?' },
            hint: { ru: '-tomia = рассечение (разрез), -ectomia = полное удаление/иссечение (ec- «из» + tomia!).', en: '-tomia = cutting open (incision), -ectomia = cutting OUT (excision).' },
            options: [
              { id: 'a', label: { ru: 'nephrectomia — удаление почки (-ectomia), tracheotomia — рассечение трахеи (-tomia)', en: 'nephrectomia — excision of kidney (-ectomia), tracheotomia — incision of trachea (-tomia)' } },
              {
                id: 'b',
                label: { ru: 'nephrectomia — наложение свища на почку, tracheotomia — удаление трахеи', en: 'nephrectomia — creating a kidney stoma, tracheotomia — excision of trachea' },
                wrongWhy: { ru: 'Наложение свища — это -stomia (например, tracheostomia), удаление — -ectomia, а -tomia — именно рассечение/вскрытие.', en: 'Creating a stoma is -stomia, excision is -ectomia, and -tomia is incision/cutting open.' }
              },
              {
                id: 'c',
                label: { ru: 'Оба термина означают пластическую операцию', en: 'Both mean plastic reconstruction' },
                wrongWhy: { ru: 'Пластическая операция обозначается ТЭ -plastica, а -ectomia и -tomia — это удаление и рассечение.', en: 'Plastic reconstruction is -plastica; -ectomia and -tomia mean excision and incision.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: '-tomia = рассечение, -ectomia = удаление, -stomia = свищ/соустье, -plastica = пластика, -rrhaphia = зашивание.', en: '-tomia = incision, -ectomia = excision, -stomia = stoma, -plastica = repair, -rrhaphia = suture.' }
          }
        },
        {
          id: '5.3-s2',
          title: { ru: 'Правило 2: Греческие приставки в клинике (Занятия 4–5 · ПКТ 6–7)', en: 'Rule 2: Greek Clinical Prefixes (Sem 2 Decks 4–5 · PKT 6–7)' },
          rule: {
            ru: 'Греческие приставки стоят в самом начале термина и меняют степень, функцию или локализацию патологии. Важно различать пары с похожим звучанием (<strong>hyper- / hypo-</strong>, <strong>a-/an- / dys-</strong>, <strong>endo- / peri- / para-</strong>):',
            en: 'Greek prefixes attach at the front of a term and modify degree, function, or location. Watch near-homophones (<strong>hyper- / hypo-</strong>, <strong>a-/an- / dys-</strong>, <strong>endo- / peri- / para-</strong>):'
          },
          table: {
            headers: [{ ru: 'Приставка', en: 'Prefix' }, { ru: 'Значение', en: 'Meaning' }, { ru: 'Примеры из слайдов', en: 'Deck Examples' }],
            rows: [
              ['a- (перед согл.) / an- (перед гл.)', { ru: 'отсутствие, отрицание', en: 'absence, lack of' }, 'atonia, amnesia, anaemia, anopsia'],
              ['dys-', { ru: 'нарушение, расстройство функции', en: 'impaired / disordered function' }, 'dyspnoë (одышка), dyspepsia, dysosmia'],
              ['hyper- / hypo- (hyp-)', { ru: 'повышение, избыток / понижение, недостаток', en: 'excess, high / deficiency, low' }, 'hypertensio, hypotrophia, hypoxĭa, hypuria'],
              ['syn- / sym- (перед b, p, ph, m)', { ru: 'соединение, сращение, вместе', en: 'together, fusion' }, 'symphysis, symblepharon, syndactylia'],
              ['endo- / peri- / para- / epi-', { ru: 'внутри / вокруг (оболочка) / около / над', en: 'inside / around / beside / upon' }, 'endocarditis, pericardium, parotis, epicrisis'],
              ['meta- / dia- / ana- / cata-', { ru: 'перемещение, смена / сквозь / вверх / вниз', en: 'change, shift / through / up / down' }, 'metastasis, diagnosis, dialysis, catamnesis']
            ]
          },
          worked: [
            {
              label: { ru: 'Сравнение приставок: hypertonia · hypotonia · atonia (ton- «тонус»)', en: 'Prefix contrast: hypertonia · hypotonia · atonia (ton- "tone")' },
              steps: [
                { ru: 'hyper- + ton-ia → повышенный тонус/давление; hypo- + ton-ia → пониженный тонус.', en: 'hyper- + ton-ia → increased tone; hypo- + ton-ia → decreased tone.' },
                { ru: 'a- (перед согласной t) + ton-ia → отсутствие тонуса (перед гласной было бы an-, как в an-aemia).', en: 'a- (before consonant t) + ton-ia → absence of tone (before a vowel use an-, as in an-aemia).' }
              ]
            }
          ],
          check: {
            id: 'c-5.3-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Расшифруйте новую тройку терминов по приставкам (phag- глотание, -uria мочеотделение, glyc- сахар, -aemia кровь): dysphagia, anuria и hypoglycaemia:', en: 'Decode these three fresh terms from their prefixes (phag- swallowing, -uria urine, glyc- sugar, -aemia blood): dysphagia, anuria, and hypoglycaemia:' },
            hint: { ru: 'dys- = расстройство, an- = отсутствие (перед гласной u!), hypo- = понижение.', en: 'dys- = disorder, an- = absence (before vowel u!), hypo- = low/deficiency.' },
            options: [
              { id: 'a', label: { ru: 'нарушение глотания · отсутствие мочеотделения · пониженный уровень сахара в крови', en: 'impaired swallowing · absence of urine output · low blood sugar' } },
              {
                id: 'b',
                label: { ru: 'усиленное глотание · избыток мочи · повышенный сахар в крови', en: 'excess swallowing · excess urine · high blood sugar' },
                wrongWhy: { ru: 'Повышение/избыток передаётся приставкой hyper- (например, hyperglycaemia — повышенный сахар), а не dys-, an-, hypo-!', en: 'Excess/high is hyper- (hyperglycaemia = high blood sugar), not dys-, an-, or hypo-!' }
              },
              {
                id: 'c',
                label: { ru: 'полное отсутствие глотания · кровь в моче · заражение крови', en: 'total inability to swallow · blood in urine · blood infection' },
                wrongWhy: { ru: 'dys- означает именно РАССТРОЙСТВО функции (полное отсутствие — aphagia), а an- перед -uria — отсутствие мочи (кровь в моче — haematuria).', en: 'dys- means DISORDERED function (total absence is aphagia), and an- + -uria is absence of urine (blood in urine is haematuria).' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'dys- + phag-ia (нарушение глотания), an- + -uria (отсутствие мочи), hypo- + glyc- + -aemia (пониженный сахар в крови).', en: 'dys- + phag-ia (impaired swallowing), an- + -uria (absence of urine), hypo- + glyc- + -aemia (low blood sugar).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-5.3',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 5.3: образуйте латинский клинический термин со значением «зашивание мышцы» (my- мышца + -o- + -rrhaphia зашивание):', en: 'Lesson 5.3 check: form the Latin clinical term for "suturing of a muscle" (my- + -o- + -rrhaphia):' },
        hint: { ru: 'После гласной -o- греческий элемент -rrhaphia сохраняет двойное rr!', en: 'After connecting vowel -o-, Greek -rrhaphia keeps double rr!' },
        accepted: ['myorrhaphia'],
        displayAnswer: 'myorrhaphia (myorrhaphia, ae f)',
        mistakeHints: [
          { match: 'myoraphia', why: { ru: 'В греческом конечном ТЭ -rrhaphia (как в -rrhagia и -rrhoea) после гласной всегда пишется ДВОЙНОЕ rr и греческий диграф rh → myorrhaphia!', en: 'Greek -rrhaphia (like -rrhagia and -rrhoea) always doubles r after a vowel → myorrhaphia!' } },
          { match: 'myorrhagia', why: { ru: '-rrhagia — это кровотечение, а «зашивание» передаётся через -rrhaphia → myorrhaphia.', en: '-rrhagia means bleeding; "suturing" is -rrhaphia → myorrhaphia.' } }
        ],
        correctWhy: { ru: 'my- (мышца) + -o- + -rrhaphia (зашивание, наложение шва) → myorrhaphia, ae f (задание Занятия 6 сл. 3).', en: 'my- (muscle) + -o- + -rrhaphia (suturing) → myorrhaphia, ae f (Sem 2 Deck 6 Slide 3).' }
      }
    },

    // =========================================================================
    // LESSON 5.4: SYNONYMS (DOUBLETS), EPONYMS, HOMONYMS & CLINICAL KR FORMAT
    // =========================================================================
    {
      id: '5.4',
      module: 'clinical',
      estMin: 6,
      requires: ['5.3'],
      sourceTag: 'verified_ffm_kr',
      title: { ru: 'Урок 5.4 · Латино-греческие дублеты, эпонимы, омонимы и КР по клинике', en: 'Lesson 5.4 · Latin–Greek Doublets, Eponyms, Homonyms & Clinical KR' },
      shortTitle: { ru: '5.4 Дублеты и КР-Клин', en: '5.4 Doublets & Clin KR' },
      objective: {
        ru: 'Уверенно сопоставлять латинские анатомические синонимы с греческими клиническими корнями, различать омонимы/эпонимы и заполнять 5-колоночную таблицу КР по клинической терминологии.',
        en: 'Match Latin anatomical synonyms with Greek clinical roots, distinguish homonyms/eponyms, and complete the verified 5-column Clinical KR table.'
      },
      motivation: {
        ru: 'В Занятиях 6–8 семестра 2 прямо приведён образец Контрольной работы по клинической терминологии (3 задания + 5-колоночная таблица), где обязательна колонка «Латинские синонимы» в словарной форме!',
        en: 'Sem 2 Decks 6–8 present the official Clinical Terminology KR format (3 tasks + 5-column table), where providing Latin anatomical dictionary synonyms is mandatory!'
      },
      glossary: [
        {
          term: { ru: 'Латино-греческие дублеты', en: 'Latin–Greek doublets' },
          def: { ru: 'Пары синонимов: латинское слово используется в АНАТОМИИ (ren, renis m; cor, cordis n; sanguis, ĭnis m), а греческий ТЭ — в КЛИНИКЕ (nephr-, cardi-, haem(at)-/-aemia).', en: 'Synonym pairs where Latin names the anatomical organ (ren, cor, sanguis) and Greek builds clinical diagnoses (nephr-, cardi-, haem(at)-/-aemia).' }
        },
        {
          term: { ru: 'Эпоним / Омоним', en: 'Eponym / Homonym' },
          def: { ru: 'Эпоним — термин от имени учёного/врача (morbus Botkini = hepatitis infectiosa; daltonismus = dyschromatopsia). Омоним — одинаково или сходно звучащие ТЭ с разным смыслом (например, metr- «матка» vs -metria «измерение», myel- «спинной/костный мозг» vs my- «мышца»).', en: 'Eponym: term named after a person (morbus Botkini = hepatitis infectiosa). Homonym: look-alike TEs with different meanings (metr- "uterus" vs -metria "measurement", myel- "marrow/spinal cord" vs my- "muscle").' }
        }
      ],
      steps: [
        {
          id: '5.4-s1',
          title: { ru: 'Правило 1: Главные латино-греческие дублеты и омонимы (Занятия 6–7)', en: 'Rule 1: Core Latin–Greek Doublets & Homonym Traps (Decks 6–7)' },
          rule: {
            ru: 'На клинической КР для каждого греческого анатомического ТЭ нужно дать <strong>латинский синоним в полной словарной форме</strong>. А также не перепутать омонимы (Занятие 7): <em>my-</em> (мышца) ≠ <em>myel-</em> (спинной/костный мозг) ≠ <em>myc-</em> (гриб) ≠ <em>myx-</em> (слизь); <em>metr-</em> (матка) ≠ <em>-metria</em> (измерение)!',
            en: 'On the Clinical KR, every Greek anatomical TE must be paired with its <strong>Latin dictionary synonym</strong>. Also watch homonyms (Deck 7): <em>my-</em> (muscle) ≠ <em>myel-</em> (marrow/cord) ≠ <em>myc-</em> (fungus) ≠ <em>myx-</em> (mucus); <em>metr-</em> (uterus) ≠ <em>-metria</em> (measurement)!'
          },
          table: {
            headers: [{ ru: 'Греческий ТЭ (клиника)', en: 'Greek TE (clinical)' }, { ru: 'Значение', en: 'Meaning' }, { ru: 'Латинский синоним (анатомия)', en: 'Latin Synonym (anatomy)' }],
            rows: [
              ['nephr- / pyel-', { ru: 'почка / почечная лоханка', en: 'kidney / renal pelvis' }, 'ren, renis m / pelvis, is f (renālis)'],
              ['cardi- / angi- / phleb-', { ru: 'сердце / сосуд / вена', en: 'heart / vessel / vein' }, 'cor, cordis n / vas, vasis n / vena, ae f'],
              ['oste- / arthr- / spondyl-', { ru: 'кость / сустав / позвонок', en: 'bone / joint / vertebra' }, 'os, ossis n / articulatio, ōnis f / vertebra, ae f'],
              ['gastr- / enter- / proct-', { ru: 'желудок / тонкая кишка / прямая кишка', en: 'stomach / small intestine / rectum' }, 'ventricŭlus, i m (gaster, tris f) / intestīnum, i n (tenue) / rectum, i n'],
              ['haem(at)-, -aemia / chol(e)-', { ru: 'кровь / желчь', en: 'blood / bile' }, 'sanguis, ĭnis m / bilis, is f (fel, fellis n)'],
              ['ophthalm- / ot- / rhin- / stomat- / gloss-', { ru: 'глаз / ухо / нос / рот / язык', en: 'eye / ear / nose / mouth / tongue' }, 'ocŭlus, i m / auris, is f / nasus, i m / ōs, ōris n / lingua, ae f'],
              ['dermat- / hist- / hyster-, metr-', { ru: 'кожа / ткань / матка', en: 'skin / tissue / uterus' }, 'cutis, is f / textus, us m / utĕrus, i m']
            ]
          },
          worked: [
            {
              label: { ru: 'Разбор пары дублет + омоним: metritis vs pelvimetria', en: 'Doublet + homonym contrast: metritis vs pelvimetria' },
              steps: [
                { ru: 'metr-ītis: начальный корень metr- («матка», лат. синоним utĕrus, i m) + -ītis → воспаление матки.', en: 'metr-ītis: initial root metr- ("uterus", Latin utĕrus, i m) + -ītis → inflammation of uterus.' },
                { ru: 'pelvi-metria: конечный ТЭ -metria («измерение») + pelvis, is f (таз) → измерение размеров таза.', en: 'pelvi-metria: final TE -metria ("measurement") + pelvis, is f → measurement of the pelvis.' }
              ]
            }
          ],
          check: {
            id: 'c-5.4-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Омонимы (Занятие 7): разграничьте значения терминов myositis, myelitis и mycosis:', en: 'Homonyms (Deck 7): distinguish myositis, myelitis, and mycosis:' },
            hint: { ru: 'my- = мышца, myel- = спинной/костный мозг, myc- = гриб.', en: 'my- = muscle, myel- = spinal cord/marrow, myc- = fungus.' },
            options: [
              { id: 'a', label: { ru: 'myositis — воспаление мышцы · myelitis — воспаление спинного мозга · mycosis — грибковое заболевание', en: 'myositis — muscle inflammation · myelitis — spinal cord inflammation · mycosis — fungal disease' } },
              {
                id: 'b',
                label: { ru: 'myositis — грибковая инфекция · myelitis — воспаление мышцы · mycosis — слизистый отёк', en: 'myositis — fungal infection · myelitis — muscle inflammation · mycosis — mucous edema' },
                wrongWhy: { ru: 'Омонимы перепутаны! Запомните: my- (мышца), myel- (спинной/костный мозг), myc- (гриб), а «слизь» — это myx- (myxoedema)!', en: 'Homonyms swapped! my- (muscle), myel- (spinal cord/marrow), myc- (fungus), myx- (mucus).' }
              },
              {
                id: 'c',
                label: { ru: 'Все три термина относятся к заболеваниям мышечной ткани', en: 'All three refer to muscle disorders' },
                wrongWhy: { ru: 'Только myositis (от my- «мышца») относится к мышцам; myel- и myc- — совершенно разные греческие корни-омонимы.', en: 'Only myositis (my- "muscle") involves muscles; myel- and myc- are completely distinct Greek roots.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'my- (мышца → musculus), myel- (спинной/костный мозг → medulla), myc- (гриб → fungus), myx- (слизь → mucus).', en: 'my- (muscle), myel- (spinal cord/marrow), myc- (fungus), myx- (mucus).' }
          }
        },
        {
          id: '5.4-s2',
          title: { ru: 'Правило 2: Подтверждённый формат КР по клинической терминологии (Занятие 8, сл. 2–3)', en: 'Rule 2: Official Clinical Terminology KR Format (Sem 2 Deck 8, Slides 2–3)' },
          rule: {
            ru: 'На <strong>Контрольной работе по клинической терминологии</strong> ровно <strong>3 задания</strong>:<br>1. <strong>Перевод 5 словосочетаний и выражений</strong> (напр., <em>Болезнь Боткина или инфекционный гепатит</em> → <em>Morbus Botkini seu hepatītis infectiōsa</em>; <em>Сухой плеврит</em> → <em>Pleurītis sicca</em>).<br>2. <strong>Сборка 5 клинических терминов</strong> по русскому описанию в 5-колоночной таблице с латинскими синонимами (напр., <em>расширение почечной лоханки</em> → <em>pyelectasia, ae f</em>; <em>разрушение ткани</em> → <em>histolysis, is f</em>).<br>3. <strong>Разбор 5 готовых терминов по составу</strong> в той же 5-колоночной таблице: <code>Термин (RU/LA) · ТЭ · Значения ТЭ · Латинские синонимы (словарная форма) · Общее значение</code>.',
            en: 'The verified <strong>Clinical Terminology KR</strong> has exactly <strong>3 tasks</strong>:<br>1. <strong>Translate 5 clinical phrases</strong> (e.g., <em>Morbus Botkini seu hepatītis infectiōsa; Pleurītis sicca</em>).<br>2. <strong>Construct 5 compound terms</strong> from definitions in the 5-column table with Latin synonyms (e.g., <em>pyelectasia, ae f; histolysis, is f</em>).<br>3. <strong>Deconstruct 5 clinical terms</strong> across the 5 columns: <code>Term (RU/LA) · TEs · TE Meanings · Latin Synonyms (dict. form) · Full Meaning</code>.'
          },
          worked: [
            {
              label: { ru: '5-колоночный разбор из образца КР (Занятие 8): hyperlipidaemia, ae f', en: 'Official 5-column Clinical KR model (Deck 8): hyperlipidaemia, ae f' },
              steps: [
                { ru: 'ТЭ: hyper- (приставка) + lipid- (корень) + -aemia (конечный ТЭ).', en: 'TEs: hyper- (prefix) + lipid- (root) + -aemia (final TE).' },
                { ru: 'Значения ТЭ: повышение + жир/липиды + содержание в крови.', en: 'Meanings: excess/high + lipids/fat + in blood.' },
                { ru: 'Латинские синонимы: adeps, adĭpis m (жир) · sanguis, ĭnis m (кровь).', en: 'Latin synonyms: adeps, adĭpis m (fat) · sanguis, ĭnis m (blood).' },
                { ru: 'Общее значение: повышенное содержание липидов (жиров) в крови.', en: 'Full meaning: elevated concentration of lipids in blood.' }
              ]
            }
          ],
          check: {
            id: 'c-5.4-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Тренировка Задания 2 КР по клинике: соберите термин «остановка (застой) крови» и укажите латинский словарный синоним для «крови»:', en: 'Clinical KR Task 2 transfer: build "stopping (stasis) of blood" and give the Latin dictionary synonym for "blood":' },
            hint: { ru: 'кровь (греч. haem-, лат. sanguis, ĭnis m) + -o- + застой/остановка (-stasis, is f).', en: 'blood (Greek haem-, Latin sanguis, ĭnis m) + -o- + stasis (-stasis, is f).' },
            options: [
              { id: 'a', label: { ru: 'haemostasis, is f · лат. синоним: sanguis, ĭnis m', en: 'haemostasis, is f · Latin synonym: sanguis, ĭnis m' } },
              {
                id: 'b',
                label: { ru: 'haemolysis, is f · лат. синоним: bilis, is f', en: 'haemolysis, is f · Latin synonym: bilis, is f' },
                wrongWhy: { ru: '-lysis — это разрушение (гемолиз), а остановка/застой — -stasis! И bilis, is f означает «желчь», а «кровь» по-латыни — sanguis, ĭnis m.', en: '-lysis is breakdown (hemolysis), not stasis (-stasis), and bilis is "bile" (blood is sanguis, ĭnis m).' }
              },
              {
                id: 'c',
                label: { ru: 'haemorrhagia, ae f · лат. синоним: vas, vasis n', en: 'haemorrhagia, ae f · Latin synonym: vas, vasis n' },
                wrongWhy: { ru: '-rrhagia — кровотечение (противоположно остановке крови -stasis), а vas, vasis n — «сосуд», не кровь.', en: '-rrhagia is bleeding (opposite of -stasis), and vas is "vessel", not blood.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'haem- (кровь, лат. sanguis, ĭnis m) + -o- + -stasis (остановка, застой) → haemostasis, is f (III гласное).', en: 'haem- (blood, Latin sanguis, ĭnis m) + -o- + -stasis (stopping/stasis) → haemostasis, is f.' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-5.4',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог Модуля 5 (КР по клинике): образуйте латинский термин (Nom. sg.) со значением «отсутствие голоса» (a- + phon- + -ia):', en: 'Module 5 check (Clinical KR): form the Latin term (Nom. sg.) for "absence of voice" (a- + phon- + -ia):' },
        hint: { ru: 'Приставка отсутствия перед согласной — a- + корень голоса phon- + -ia.', en: 'Absence prefix before consonant a- + voice root phon- + -ia.' },
        accepted: ['aphonia'],
        displayAnswer: { ru: 'aphonia (aphonia, ae f · лат. синоним vox, vocis f)', en: 'aphonia (aphonia, ae f · Latin synonym vox, vocis f)' },
        mistakeHints: [
          { match: 'dysphonia', why: { ru: 'dysphonia — это НАРУШЕНИЕ голоса (охриплость), а полное ОТСУТСТВИЕ голоса требует приставки a- → aphonia!', en: 'dysphonia is IMPAIRED voice; total ABSENCE requires a- → aphonia!' } },
          { match: 'anphonia', why: { ru: 'Вариант an- ставится только перед гласной (anaemia); перед согласной ph- пишется a- → aphonia.', en: 'Use an- only before vowels; before consonant ph-, use a- → aphonia.' } }
        ],
        correctWhy: { ru: 'a- (отсутствие) + phon- (голос; лат. синоним vox, vocis f) + -ia → aphonia, ae f (прямое задание образца КР, Занятие 8 сл. 2).', en: 'a- (absence) + phon- (voice; Latin vox, vocis f) + -ia → aphonia, ae f (Deck 8 Slide 2 KR model).' }
      }
    }
  ];

  // ===========================================================================
  // MODULE 6: PHARMACEUTICAL CHEMISTRY & PRESCRIPTION (SEM 2 DECKS 9–10, 12, 14–15)
  // ===========================================================================
  const MOD_CHEM_RX = {
    id: 'chem_rx',
    semester: 2,
    num: 6,
    krTarget: 'prac_chem_rx',
    title: { ru: 'Фармацевтическая химия и рецепт (по слайдам Сем. 2)', en: 'Pharmaceutical Chemistry & Prescriptions (Sem 2 Decks)' },
    shortTitle: { ru: '6. Химия и рецепт', en: '6. Chem & Rx' },
    subtitle: { ru: 'Элементы, кислоты, оксиды, соли, спирты, эфиры и структура рецепта (Занятия 9–10, 12, 14–15; Занятий 11 и 13 нет в архиве)', en: 'Elements, acids, oxides, salts, alcohols, ethers & prescriptions (Decks 9–10, 12, 14–15; Decks 11 & 13 absent from archive)' },
    lessonIds: ['6.1', '6.2', '6.3']
  };

  const LESSONS_CHEM_RX = [
    // =========================================================================
    // LESSON 6.1: CHEMICAL ELEMENTS, ACIDS, OXIDES & SUBOXIDES (DECK 9)
    // =========================================================================
    {
      id: '6.1',
      module: 'chem_rx',
      estMin: 5,
      requires: ['4.4'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 6.1 · Химические элементы, кислоты, оксиды и закиси', en: 'Lesson 6.1 · Chemical Elements, Acids, Oxides & Suboxides' },
      shortTitle: { ru: '6.1 Элементы, кислоты, оксиды', en: '6.1 Elements, Acids, Oxides' },
      objective: {
        ru: 'Записывать латинские названия химических элементов (включая 2 исключения рода), строить названия кислородных/бескислородных кислот, оксидов и закисей.',
        en: 'Write Latin chemical elements (including the 2 gender exceptions) and construct oxyacids, hydroacids, oxides, and suboxides.'
      },
      motivation: {
        ru: 'Занятие 9 семестра 2 (Петрова Р. 3.1–3.5) переводит химическую номенклатуру на латинский язык: эти модели встречаются в каждом втором рецепте (Acidum hydrochloricum, Zinci oxydum, Hydrogenii peroxydum).',
        en: 'Sem 2 Deck 9 (Petrova Ch. 3.1–3.5) builds Latin pharmaceutical chemistry — essential for reading and writing real prescriptions.'
      },
      glossary: [
        {
          term: { ru: 'Тривиальное vs рациональное название', en: 'Trivial vs rational name' },
          def: { ru: 'В фармации используют оба: традиционное тривиальное (Acidum sulfuricum — серная кислота) и систематическое рациональное (по химической структуре).', en: 'Pharmacy uses both traditional trivial names (Acidum sulfuricum) and systematic structural names.' }
        },
        {
          term: { ru: 'Прописная буква в хим. терминах', en: 'Capitalization in chemical terms' },
          def: { ru: 'Названия химических элементов (Zinci, Natrii) и первое слово в названиях кислот, спиртов, эфиров (Acidum, Spiritus, Aether) в фармации и рецепте пишутся с ПРОПИСНОЙ буквы; прилагательные и оксиды (sulfuricum, oxydum) — со строчной.', en: 'Element names (Zinci, Natrii) and the first word of acids/alcohols/ethers (Acidum, Spiritus, Aether) are capitalized; adjectives and oxydum stay lowercase.' }
        },
        {
          term: { ru: 'Катион и анион в латинском названии', en: 'Cation & anion in Latin chemistry' },
          def: { ru: 'Положительно заряженный ион/элемент (катион: Zinci, Hydrogenii, Natrii) в латыни всегда ставится ПЕРВЫМ в Gen. sg., а отрицательно заряженная часть (анион/оксид: oxydum, sulfas) — ВТОРОЙ.', en: 'The positively charged element/cation (Zinci, Hydrogenii, Natrii) always stands FIRST in Gen. sg., followed by the oxide/anion (oxydum, sulfas).' }
        }
      ],
      steps: [
        {
          id: '6.1-s1',
          title: { ru: 'Правило 1: Элементы (-um, i n + 2 исключения) и кислоты (Acidum, i n)', en: 'Rule 1: Elements (-um, i n + 2 Exceptions) & Acids (Acidum, i n)' },
          rule: {
            ru: '<strong>1. Химические элементы:</strong> почти все — <strong>II скл. ср. рода на -um, i n</strong> (<em>Argentum, Aurum, Cuprum, Ferrum, Zincum, Natrium, Kalium, Nitrogenium, Hydrogenium</em>).<br><strong>Два главных исключения:</strong> <strong>Phosphŏrus, i m</strong> (II м. р.!) и <strong>Sulfur, sulfŭris n</strong> (III согл. ср. р.!).<br><strong>2. Кислоты:</strong> модель <strong>Acidum, i n + прилагательное II–I–II на -um</strong>:<br>• <strong>Кислородные:</strong> <em>per-…-icum</em> (высшая: <em>Acidum perchloricum</em>), <em>-icum</em> (высокая/орг.: <em>Acidum sulfuricum, nitricum, aceticum</em>), <em>-ōsum</em> (низшая: <em>Acidum nitrosum, chlorosum</em>), <em>hypo-…-ōsum</em> (низшая из ряда: <em>Acidum hypochlorosum</em>).<br>• <strong>Бескислородные:</strong> <strong>hydro- + корень + -icum</strong> (<em>Acidum hydrochloricum</em> — соляная, <em>Acidum hydrosulfuricum</em> — сероводородная).',
            en: '<strong>1. Chemical elements:</strong> nearly all are <strong>Decl. II neuter -um, i n</strong> (<em>Argentum, Aurum, Cuprum, Ferrum, Zincum, Natrium, Kalium</em>).<br><strong>Two key exceptions:</strong> <strong>Phosphŏrus, i m</strong> (Decl. II m!) and <strong>Sulfur, sulfŭris n</strong> (Decl. III cons. n!).<br><strong>2. Acids:</strong> <strong>Acidum, i n + neuter adjective in -um</strong>:<br>• <strong>Oxyacids:</strong> <em>per-…-icum</em> → <em>-icum</em> → <em>-ōsum</em> → <em>hypo-…-ōsum</em> (<em>Acidum perchloricum, chloricum, chlorosum, hypochlorosum</em>).<br>• <strong>Hydroacids:</strong> <strong>hydro- + root + -icum</strong> (<em>Acidum hydrochloricum</em>).'
          },
          worked: [
            {
              label: { ru: 'Образец пары кислородных кислот: азотная vs азотистая (nitr-)', en: 'Oxyacid pair model: nitric vs nitrous acid (nitr-)' },
              steps: [
                { ru: 'Ставим существительное Acidum, i n на 1-е место с прописной буквы.', en: 'Place Acidum, i n first (capitalized).' },
                { ru: 'Высокая степень окисления (-ная) → -icum (Acidum nitricum); низшая (-истая) → -ōsum (Acidum nitrosum).', en: 'Higher state (-ic) → -icum (Acidum nitricum); lower state (-ous) → -ōsum (Acidum nitrosum).' }
              ]
            }
          ],
          check: {
            id: 'c-6.1-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Примените модель к новому корню phosphor-: выберите пару «фосфорная кислота» и «фосфористая кислота»:', en: 'Apply the model to root phosphor-: form the Latin pair for "phosphoric acid" and "phosphorous acid":' },
            hint: { ru: 'Более высокая степень окисления (-ная) → -icum; более низкая (-истая) → -ōsum.', en: 'Higher oxidation (-ic) → -icum; lower oxidation (-ous) → -ōsum.' },
            options: [
              { id: 'a', label: { ru: 'Acidum phosphoricum · Acidum phosphorosum', en: 'Acidum phosphoricum · Acidum phosphorosum' } },
              {
                id: 'b',
                label: { ru: 'Acidum phosphorosum · Acidum hydrophosphoricum', en: 'Acidum phosphorosum · Acidum hydrophosphoricum' },
                wrongWhy: { ru: 'Суффикс -ōsum обозначает низшую степень окисления («фосфористая»), а префикс hydro- используется только для бескислородных кислот!', en: '-ōsum marks the lower state (phosphorous), and hydro- is strictly for oxygen-free hydroacids!' }
              },
              {
                id: 'c',
                label: { ru: 'Acidum Phosphori · Acidum phosphitis', en: 'Acidum Phosphori · Acidum phosphitis' },
                wrongWhy: { ru: 'В названиях кислот после Acidum всегда стоит СОГЛАСОВАННОЕ прилагательное (-icum/-ōsum), а не существительное в Gen.!', en: 'Acids pair Acidum with an AGREED adjective (-icum/-ōsum), never a Genitive noun!' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Acidum phosphoricum (фосфорная, высокая степень → -icum) и Acidum phosphorosum (фосфористая, низшая → -ōsum).', en: 'Acidum phosphoricum (higher → -icum) and Acidum phosphorosum (lower → -ōsum).' }
          }
        },
        {
          id: '6.1-s2',
          title: { ru: 'Правило 2: Оксиды, пероксиды, гидроксиды (Gen. + Nom.) и закиси', en: 'Rule 2: Oxides, Peroxides, Hydroxides (Gen. + Nom.) & Suboxides' },
          rule: {
            ru: '<strong>1. Оксиды / пероксиды / гидроксиды:</strong> сначала стоит <strong>Элемент в Gen. sg.</strong> (с прописной!), затем — <strong>oxydum / peroxydum / hydroxydum, i n</strong> в Nom. sg. (со строчной!):<br>• <em>оксид цинка</em> → <strong>Zinci oxydum</strong>; <em>перекись водорода</em> → <strong>Hydrogenii peroxydum</strong>.<br>• При встраивании в лекарственную форму (<em>мазь чего?</em>) oxydum тоже переходит в Gen.: <em>Unguentum Zinci oxydi</em>.<br><strong>2. Закиси (слайд 8 Занятия 9):</strong> другая модель! <strong>Элемент в Nom. sg. + прилагательное oxydulātus, a, um</strong> («закисный»):<br>• <em>закись азота</em> → <strong>Nitrogenium oxydulātum</strong> (досл. «азот закисный»).',
            en: '<strong>1. Oxides / peroxides / hydroxides:</strong> <strong>Element in Gen. sg.</strong> (capitalized!) + <strong>oxydum / peroxydum / hydroxydum, i n</strong> in Nom. sg. (lowercase):<br>• <em>zinc oxide</em> → <strong>Zinci oxydum</strong>; <em>hydrogen peroxide</em> → <strong>Hydrogenii peroxydum</strong>.<br>• Inside a dosage form ("ointment of..."): <em>Unguentum Zinci oxydi</em>.<br><strong>2. Suboxides (Deck 9 Slide 8):</strong> different pattern! <strong>Element (Nom. sg.) + agreed adjective oxydulātus, a, um</strong>:<br>• <em>nitrous oxide</em> → <strong>Nitrogenium oxydulātum</strong>.'
          },
          worked: [
            {
              label: { ru: 'Образец встраивания в лекарственную форму: Unguentum Zinci oxydi', en: 'Dosage-form model: Unguentum Zinci oxydi ("zinc oxide ointment")' },
              steps: [
                { ru: 'Самостоятельный оксид: Zinci (Gen. sg., катион на 1-м месте) + oxydum (Nom. sg.).', en: 'Standalone oxide: Zinci (Gen. sg. element first) + oxydum (Nom. sg.).' },
                { ru: 'После Unguentum («мазь чего?») oxydum тоже переходит в Gen. sg. → Unguentum Zinci oxydi.', en: 'After Unguentum ("ointment of..."), oxydum shifts to Gen. sg. → Unguentum Zinci oxydi.' }
              ]
            }
          ],
          check: {
            id: 'c-6.1-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Перенесите алгоритм на новую пару: переведите «раствор перекиси водорода» (solutio, ōnis f; Hydrogenium, i n; peroxydum, i n):', en: 'Apply the same rule to "hydrogen peroxide solution" (solutio, ōnis f; Hydrogenium, i n; peroxydum, i n):' },
            hint: { ru: 'Solutio (Nom. sg.) + «чего?» (перекиси водорода → элемент Hydrogenii ПЕРВЫМ в Gen. sg., затем peroxydi в Gen. sg.!).', en: 'Solutio (Nom. sg.) + "of what?" (Hydrogenii FIRST in Gen. sg., then peroxydi in Gen. sg.!).' },
            options: [
              { id: 'a', label: { ru: 'Solutio Hydrogenii peroxydi', en: 'Solutio Hydrogenii peroxydi' } },
              {
                id: 'b',
                label: { ru: 'Solutio Hydrogenii peroxydum', en: 'Solutio Hydrogenii peroxydum' },
                wrongWhy: { ru: 'Вы оставили peroxydum в Nom. sg., как в самостоятельном «Hydrogenii peroxydum». Но после Solutio («раствор чего?») оно переходит в Gen. sg. → peroxydi!', en: 'You left peroxydum in Nom. sg. After Solutio ("solution of..."), it must take Gen. sg. → peroxydi!' }
              },
              {
                id: 'c',
                label: { ru: 'Solutio peroxydi Hydrogenii', en: 'Solutio peroxydi Hydrogenii' },
                wrongWhy: { ru: 'В латинской химической номенклатуре катион/элемент ВСЕГДА стоит ПЕРЕД анионом/оксидом: Hydrogenii peroxydi (а не peroxydi Hydrogenii)!', en: 'In Latin chemical nomenclature, the element ALWAYS precedes the oxide: Hydrogenii peroxydi!' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Solutio (Nom. sg.) + Hydrogenii (Gen. sg. элемента, на 1-м месте) + peroxydi (Gen. sg. от peroxydum).', en: 'Solutio (Nom. sg.) + Hydrogenii (Gen. sg., before peroxide) + peroxydi (Gen. sg.).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-6.1',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 6.1: переведите на латинский бескислородную «бромистоводородную кислоту» (Acidum, i n + корень brom-):', en: 'Lesson 6.1 check: translate the oxygen-free "hydrobromic acid" into Latin (Acidum, i n + root brom-):' },
        hint: { ru: 'Бескислородная кислота: Acidum + hydro- + brom- + -icum.', en: 'Hydroacid formula: Acidum + hydro- + brom- + -icum.' },
        accepted: ['acidum hydrobromicum'],
        displayAnswer: 'Acidum hydrobromicum',
        mistakeHints: [
          { match: 'acidum bromicum', why: { ru: 'Acidum bromicum — это кислородная бромноватая кислота (HBrO₃)! Для бескислородной (HBr) обязателен префикс hydro- → Acidum hydrobromicum!', en: 'Acidum bromicum is bromic acid (HBrO₃)! Oxygen-free hydrobromic acid (HBr) requires hydro- → Acidum hydrobromicum!' } },
          { match: 'acidum bromosum', why: { ru: '-ōsum используется для кислородных кислот низкой степени, а для бескислородной HBr нужна модель hydro-…-icum → Acidum hydrobromicum!', en: '-ōsum is for low-oxygen acids; oxygen-free HBr requires hydro-…-icum → Acidum hydrobromicum!' } }
        ],
        correctWhy: { ru: 'Бескислородная кислота: Acidum + hydro- + brom- + -icum → Acidum hydrobromicum (точно по модели Acidum hydrochloricum).', en: 'Hydroacid: Acidum + hydro- + brom- + -icum → Acidum hydrobromicum (same model as Acidum hydrochloricum).' }
      }
    },

    // =========================================================================
    // LESSON 6.2: SALTS, RADICALS, ALCOHOLS & ETHERS (DECKS 9–10)
    // =========================================================================
    {
      id: '6.2',
      module: 'chem_rx',
      estMin: 6,
      requires: ['6.1'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 6.2 · Соли, радикалы, спирты и эфиры', en: 'Lesson 6.2 · Salts, Radicals, Alcohols & Ethers' },
      shortTitle: { ru: '6.2 Соли, спирты, эфиры', en: '6.2 Salts, Alcohols, Ethers' },
      objective: {
        ru: 'Различать три типа анионов солей (-as, -is, -idum), образовывать названия углеводородных радикалов (-ylium), спиртов (Spiritus / -ōlum) и простых/сложных эфиров.',
        en: 'Distinguish the 3 salt anion types (-as, -is, -idum) and construct Latin names for radicals (-ylium), alcohols (Spiritus / -ōlum), and simple/compound ethers.'
      },
      motivation: {
        ru: 'Занятия 9–10 семестра 2 (Петрова Р. 3.5–3.6) охватывают 90% химических субстанций аптеки: от Natrii bromidum и Bismuthi subnitras до Spiritus aethylicus и Aethylii acetas.',
        en: 'Sem 2 Decks 9–10 (Petrova Ch. 3.5–3.6) cover core pharmacy substances from Natrii bromidum and Bismuthi subnitras to Spiritus aethylicus and Aethylii acetas.'
      },
      glossary: [
        {
          term: { ru: 'Порядок слов в солях (Катион + Анион)', en: 'Salt word order (Cation + Anion)' },
          def: { ru: 'В латыни ВСЕГДА сначала катион в Gen. sg. (с прописной), затем анион в Nom. sg. (со строчной): Natrii nitris, Magnesii sulfas, Kalii bromidum.', en: 'Latin ALWAYS puts Cation in Gen. sg. (capitalized) FIRST, then Anion in Nom. sg. (lowercase): Natrii nitris, Magnesii sulfas, Kalii bromidum.' }
        },
        {
          term: { ru: 'Простые vs сложные эфиры', en: 'Simple ethers vs esters (compound ethers)' },
          def: { ru: 'Простой эфир: Aether + прил. на -ylicus (Aether diaethylicus) или рациональное -oxy-...-ānum. Сложный эфир: как соль (радикал Gen. + анион: Aethylii acetas) или тривиально (Aether aethylicus Acidi acetici).', en: 'Simple ether: Aether + -ylicus adj. (Aether diaethylicus). Ester (compound ether): salt-like (Aethylii acetas) or trivial (Aether aethylicus Acidi acetici).' }
        }
      ],
      steps: [
        {
          id: '6.2-s1',
          title: { ru: 'Правило 1: Соли (3 суффикса анионов, кислые и основные соли)', en: 'Rule 1: Salts (3 Anion Suffixes, Acidic & Basic Salts)' },
          rule: {
            ru: '<strong>Модель соли: Катион (Gen. sg., прописная) + Анион (Nom. sg., строчная).</strong><br>Анион точно показывает наличие кислорода и склонение:<br>• <strong>-as, ātis m (III согл.):</strong> кислородная соль высокой степени («-ат»): <em>sulfas, nitras, carbonas, acetas</em> (<em>Magnesii carbonas</em>).<br>• <strong>-is, ītis m (III согл.):</strong> кислородная соль низкой степени («-ит»): <em>nitris, sulfis, arsenis</em> (<em>Argenti nitris</em>).<br>• <strong>-īdum, i n (II ср. р.):</strong> бескислородная соль («-ид»): <em>bromidum, chloridum, iodidum</em> (<em>Silicii tetrachloridum</em>).<br>• <strong>Кислые соли:</strong> приставка <em>hydro- / dihydro-</em> (<em>Natrii hydrocarbonas</em>). <strong>Основные соли:</strong> <em>sub- / hydroxo-</em> (<em>Bismuthi subnitras</em>).<br>• <strong>Органические соли Na/K:</strong> через дефис в Nom. (<em>Barbitalum-natrium</em>; Gen. <em>Barbitali-natrii</em>).',
            en: '<strong>Salt model: Cation (Gen. sg., capitalized) + Anion (Nom. sg., lowercase).</strong><br>• <strong>-as, ātis m (III cons.):</strong> high-oxygen "-ate" (<em>sulfas, nitras, carbonas</em>).<br>• <strong>-is, ītis m (III cons.):</strong> low-oxygen "-ite" (<em>nitris, sulfis</em>).<br>• <strong>-īdum, i n (Decl. II n):</strong> oxygen-free "-ide" (<em>bromidum, chloridum</em>).<br>• <strong>Acidic:</strong> <em>hydro-/dihydro-</em>. <strong>Basic:</strong> <em>sub-/hydroxo-</em> (<em>Bismuthi subnitras</em>).<br>• <strong>Organic Na/K salts:</strong> hyphenated (<em>Barbitalum-natrium</em>).'
          },
          worked: [
            {
              label: { ru: 'Образец склонения соли: Argenti nitris (нитрит серебра)', en: 'Salt declension model: Argenti nitris (silver nitrite)' },
              steps: [
                { ru: 'Катион Argentum, i n всегда стоит на 1-м месте в Gen. sg. → Argenti (и больше НЕ меняется!).', en: 'Cation Argentum, i n stands first in Gen. sg. → Argenti (never changes!).' },
                { ru: 'Анион «нитрИТ» → nitris, ītis m (III согл.): Nom. sg. Argenti nitris · Gen. sg. Argenti nitritis.', en: 'Anion "-ite" → nitris, ītis m (III cons.): Nom. sg. Argenti nitris · Gen. sg. Argenti nitritis.' }
              ]
            }
          ],
          check: {
            id: 'c-6.2-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Перенесите алгоритм на «сульфит натрия» (Natrium, i n + sulfis, ītis m): поставьте соль в Nom. sg. и Gen. sg.:', en: 'Apply the same rule to "sodium sulfite" (Natrium, i n + sulfis, ītis m): put it in Nom. sg. and Gen. sg.:' },
            hint: { ru: 'Катион Natrii уже в Gen. sg. и не меняется; склоняется только анион sulfis, ītis m (III согл.!).', en: 'Cation Natrii stays in Gen. sg.; only anion sulfis, ītis m (III cons.) declines!' },
            options: [
              { id: 'a', label: { ru: 'Nom. sg. Natrii sulfis · Gen. sg. Natrii sulfitis', en: 'Nom. sg. Natrii sulfis · Gen. sg. Natrii sulfitis' } },
              {
                id: 'b',
                label: { ru: 'Nom. sg. Natrii sulfas · Gen. sg. Natrii sulfatis', en: 'Nom. sg. Natrii sulfas · Gen. sg. Natrii sulfatis' },
                wrongWhy: { ru: 'sulfas, ātis m — это сульфАТ (высокая степень окисления). Для сульфИТа нужен анион sulfis, ītis m → Natrii sulfis!', en: 'sulfas, ātis m is sulfATE; sulfITE requires sulfis, ītis m → Natrii sulfis!' }
              },
              {
                id: 'c',
                label: { ru: 'Nom. sg. Natrium sulfis · Gen. sg. Natrii sulfis', en: 'Nom. sg. Natrium sulfis · Gen. sg. Natrii sulfis' },
                wrongWhy: { ru: 'Две ошибки: катион в соли ВСЕГДА стоит в Gen. sg. (Natrii), даже в Nom. термина, а Gen. sg. от sulfis — sulfitis (не sulfis)!', en: 'Two errors: the cation is ALWAYS Gen. sg. (Natrii), and Gen. sg. of sulfis is sulfitis!' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Natrii (Gen. sg. катиона с двойным -ii!) + sulfis (Nom. sg.) / sulfitis (Gen. sg., III согл. m).', en: 'Natrii (Gen. sg. cation with double -ii!) + sulfis / sulfitis (III cons. m).' }
          }
        },
        {
          id: '6.2-s2',
          title: { ru: 'Правило 2: Радикалы (-ylium), спирты (Spiritus / -ōlum) и эфиры (Занятие 10)', en: 'Rule 2: Radicals (-ylium), Alcohols (Spiritus / -ōlum) & Ethers (Deck 10)' },
          rule: {
            ru: '• <strong>Радикалы («-ил»):</strong> корень + <strong>-ylium, i n</strong> (II ср. р., от <em>radix, īcis f</em> «корень» — NB: женского рода!): <em>phenylium, i n</em> (фенил), <em>aethylium, i n</em> (этил), <em>methylium, i n</em> (метил). С предлогом: <em>cum phenylio</em>.<br>• <strong>Спирты:</strong> тривиально — <strong>Spiritus, us m (IV скл.!) + прил. на -ylĭcus</strong> (<em>Spiritus aethylicus</em>, Gen. <em>Spiritus aethylici</em>); рационально — <strong>-ōlum, i n</strong> (<em>ethanolum, mentholum, phenolum</em>).<br>• <strong>Эфиры (Aether, ĕris m):</strong> простые — <em>Aether diaethylicus</em> (трив.) = <em>Aethoxyaethanum</em> (рац.); сложные — <strong>Aethylii acetas</strong> (рац., как соль!) = <strong>Aether aethylicus Acidi acetici</strong> (трив., «этиловый эфир уксусной кислоты»).',
            en: '• <strong>Radicals ("-yl"):</strong> root + <strong>-ylium, i n</strong> (Decl. II n; from <em>radix, īcis f</em> "root"): <em>phenylium, aethylium, methylium</em>.<br>• <strong>Alcohols:</strong> trivial — <strong>Spiritus, us m (Decl. IV!) + -ylĭcus</strong> (<em>Spiritus aethylicus</em>, Gen. <em>Spiritus aethylici</em>); rational — <strong>-ōlum, i n</strong> (<em>ethanolum, mentholum</em>).<br>• <strong>Ethers (Aether, ĕris m):</strong> simple — <em>Aether diaethylicus</em>; esters — <strong>Aethylii acetas</strong> (rational) = <strong>Aether aethylicus Acidi acetici</strong> (trivial).'
          },
          worked: [
            {
              label: { ru: 'Образец склонения IV + II: Spiritus methylicus (метиловый спирт)', en: 'Declension IV + II model: Spiritus methylicus (methyl alcohol)' },
              steps: [
                { ru: 'Spiritus, us m — IV склонение мужского рода: Gen. sg. Spiritus (НЕ Spiriti!), Abl. sg. Spiritu (НЕ Spirito!).', en: 'Spiritus, us m is Decl. IV masculine: Gen. sg. Spiritus (NOT Spiriti!), Abl. sg. Spiritu (NOT Spirito!).' },
                { ru: 'Прилагательное methylicus, a, um — II склонение м. р.: Gen. sg. methylici, Abl. sg. methylico → cum Spiritu methylico.', en: 'Adjective methylicus, a, um is Decl. II m: Gen. sg. methylici, Abl. sg. methylico → cum Spiritu methylico.' }
              ]
            }
          ],
          check: {
            id: 'c-6.2-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Как поставить «концентрированный этиловый спирт» (Spiritus, us m + aethylicus, a, um + concentratus, a, um) в Gen. sg. («раствор ...») и Abl. sg. («с ...»)?', en: 'Decline "concentrated ethyl alcohol" (Spiritus, us m + aethylicus + concentratus) into Gen. sg. and Abl. sg. (cum):' },
            hint: { ru: 'Вспомните: Spiritus, us m — IV склонение (Gen. sg. -us, Abl. sg. -u!), а прилагательные — II–I–II (-i / -o)!', en: 'Spiritus, us m is Decl. IV (Gen. sg. -us, Abl. sg. -u!), while adjectives are Decl. II m (-i / -o)!' },
            options: [
              { id: 'a', label: { ru: 'Gen. sg. Spiritus aethylici concentrati · Abl. sg. cum Spiritu aethylico concentrato', en: 'Gen. sg. Spiritus aethylici concentrati · Abl. sg. cum Spiritu aethylico concentrato' } },
              {
                id: 'b',
                label: { ru: 'Gen. sg. Spiriti aethylici concentrati · Abl. sg. cum Spirito aethylico concentrato', en: 'Gen. sg. Spiriti aethylici concentrati · Abl. sg. cum Spirito aethylico concentrato' },
                wrongWhy: { ru: 'Классическая ловушка IV склонения! Spiritus, us m — это IV скл. (как arcus, ductus), а НЕ II скл.: Gen. sg. Spiritus (НЕ Spiriti!), Abl. sg. Spiritu (НЕ Spirito!)!', en: 'Classic Decl. IV trap! Spiritus, us m is Decl. IV (not II): Gen. sg. Spiritus (NOT Spiriti!), Abl. sg. Spiritu (NOT Spirito!)!' }
              },
              {
                id: 'c',
                label: { ru: 'Gen. sg. Spiritus aethylicus concentratus · Abl. sg. cum Spiritu aethylicu concentratu', en: 'Gen. sg. Spiritus aethylicus concentratus · Abl. sg. cum Spiritu aethylicu concentratu' },
                wrongWhy: { ru: 'Прилагательные НЕ перенимают окончания IV склонения! Они согласуются в роде, числе и падеже по своему II скл. → aethylici concentrati / aethylico concentrato.', en: 'Adjectives NEVER take Decl. IV endings! They follow their own Decl. II m → aethylici concentrati / aethylico concentrato.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Spiritus (IV m: Gen. Spiritus, Abl. Spiritu) + aethylicus, concentratus (II m: Gen. -i, Abl. -o) — ключевое задание слайда 4 Занятия 10!', en: 'Spiritus (IV m: Spiritus / Spiritu) + adjectives (II m: -i / -o) — Sem 2 Deck 10 Slide 4!' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-6.2',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог урока 6.2: переведите рациональное название сложного эфира «метилсалицилат» (радикал methylium, i n + анион salicylas, ātis m):', en: 'Lesson 6.2 check: type the rational Latin name for the ester "methyl salicylate" (methylium, i n + salicylas, ātis m):' },
        hint: { ru: 'Как в соли: радикал в Gen. sg. с двойным -ii (Methylii) + анион в Nom. sg. (salicylas).', en: 'Salt-like pattern: radical in Gen. sg. with double -ii (Methylii) + anion in Nom. sg. (salicylas).' },
        accepted: ['methylii salicylas'],
        displayAnswer: 'Methylii salicylas',
        mistakeHints: [
          { match: 'methylium salicylas', why: { ru: 'Как и в солях, первый компонент (радикал) в сложном эфире стоит в Gen. sg. → Methylii salicylas!', en: 'Just like salts, the radical component stands in Gen. sg. → Methylii salicylas!' } },
          { match: 'methyli salicylas', why: { ru: 'У радикалов на -ium основа оканчивается на -i- (methyli-) + окончание Gen. sg. -i = ДВОЙНОЕ -ii → Methylii salicylas!', en: 'Radicals in -ium have stem methyli- + Gen. sg. -i = DOUBLE -ii → Methylii salicylas!' } }
        ],
        correctWhy: { ru: 'Methylii salicylas (радикал Gen. sg. с -ii + анион Nom. sg., точно по модели Aethylii acetas).', en: 'Methylii salicylas (radical Gen. sg. -ii + anion Nom. sg., same model as Aethylii acetas).' }
      }
    },

    // =========================================================================
    // LESSON 6.3: PRESCRIPTION STRUCTURE & CASE GRAMMAR (DECKS 12, 14, 15)
    // =========================================================================
    {
      id: '6.3',
      module: 'chem_rx',
      estMin: 6,
      requires: ['5.2', '6.2'],
      sourceTag: 'verified_ffm_deck',
      title: { ru: 'Урок 6.3 · Структура рецепта, падежи прописи и 8-пунктный разбор', en: 'Lesson 6.3 · Prescription Structure, Case Grammar & 8-Step Analysis' },
      shortTitle: { ru: '6.3 Рецепт и пропись', en: '6.3 Prescriptions' },
      objective: {
        ru: 'Различать падежное управление после Recipe: для исчисляемых (Acc.) и неисчисляемых (Gen.) лекарственных форм, правильно оформлять Subscriptio/Signatura и знать 8-пунктную схему разбора рецепта.',
        en: 'Master case government after Recipe: for countable (Acc.) vs uncountable (Gen.) dosage forms, write Subscriptio/Signatura properly, and follow the 8-step recipe analysis.'
      },
      motivation: {
        ru: 'Занятия 12, 14 и 15 семестра 2 соединяют ВСЮ грамматику года в практический медицинский документ — латинский рецепт (таблетки, свечи, гранулы, растворы). Здесь ошибка в падеже меняет смысл прописи!',
        en: 'Sem 2 Decks 12, 14, 15 synthesize the entire year into a real medical document — the Latin prescription (tablets, suppositories, granules, solutions).'
      },
      glossary: [
        {
          term: { ru: 'Designatio materiarum / Subscriptio / Signatura', en: 'Designatio / Subscriptio / Signatura' },
          def: { ru: 'Три главные части рецепта после «Recipe:»: 1) перечень веществ и их доз (на латыни), 2) указания фармацевту (Da tales doses / Misce, ut fiat... — на латыни), 3) инструкция пациенту (Signa: — на русском).', en: 'Three parts after "Recipe:": 1) ingredients & doses (Latin), 2) instructions to pharmacist (Latin), 3) directions for patient (local language).' }
        },
        {
          term: { ru: 'Исчисляемые vs неисчисляемые формы', en: 'Countable vs uncountable dosage forms' },
          def: { ru: 'Исчисляемые (считаются поштучно: таблетки, свечи, плёнки) стоят после Recipe: в Acc. (Tabulettas ... N. 10). Неисчисляемые (измеряются в г, мл, каплях, единицах действия — ЕД: растворы, мази, настойки, порошки) стоят в Gen. (Solutionis ... 100 ml)!', en: 'Countable forms (tablets, suppositories) take Acc. after Recipe: (Tabulettas ... N. 10). Uncountable forms measured in g/ml/drops/IU take Gen. (Solutionis ... 100 ml)!' }
        }
      ],
      steps: [
        {
          id: '6.3-s1',
          title: { ru: 'Правило 1: Главное правило падежей после Recipe: (Acc. vs Gen.)', en: 'Rule 1: Core Case Rule After Recipe: (Acc. vs Gen.)' },
          rule: {
            ru: 'Глагол <strong>Recĭpe:</strong> («Возьми:») требует винительного падежа (<strong>что? — Acc.</strong>):<br>1. <strong>Исчисляемые формы</strong> (таблетки <em>tabuletta, ae f</em>; свечи <em>suppositorium, i n</em>): сама форма стоит в <strong>Acc.</strong> («Возьми <em>таблетки</em> [чего?] Индометацина числом 10»):<br>• <code>Recipe: Tabulettas Indomethacini 0,1 N. 10</code> (Acc. pl. f + Gen. sg. + <em>numero</em>)<br>• С предлогом <em>cum</em> → <strong>Abl.</strong>: <code>Recipe: Suppositoria cum Ichthyolo 0,1 N. 10</code>.<br>2. <strong>Неисчисляемые формы</strong> (растворы <em>solutio, ōnis f</em>; настойки <em>tinctūra, ae f</em>; мази <em>unguentum, i n</em>; порошки <em>pulvis, ĕris m</em>; гранулы <em>granŭlum, i n</em>): в Acc. стоит <strong>количество</strong> (100 мл / 0,1 г / <em>guttas V</em>), а название формы и вещества — в <strong>Gen.</strong> («Возьми 100 мл [чего?] раствора [чего?] глюкозы»):<br>• <code>Recipe: Solutionis Glucosi 1% — 100 ml</code> (Gen. sg. + Gen. sg.!).<br>• <code>Recipe: Solutionis Glucosi guttam I / guttas V</code> (<em>gutta</em> в Acc. + римская цифра!).',
            en: '<strong>Recĭpe:</strong> ("Take:") governs Accusative ("take what?"):<br>1. <strong>Countable forms</strong> (<em>tabuletta, ae f; suppositorium, i n</em>): the dosage form itself takes <strong>Acc.</strong>:<br>• <code>Recipe: Tabulettas Indomethacini 0,1 N. 10</code> (Acc. pl. f + Gen. sg.)<br>• With <em>cum</em> → <strong>Abl.</strong>: <code>Recipe: Suppositoria cum Ichthyolo 0,1 N. 10</code>.<br>2. <strong>Uncountable forms</strong> (<em>solutio, ōnis f; tinctūra, ae f; unguentum, i n; pulvis, ĕris m</em>): the <strong>quantity</strong> is the Acc. object, so the form and drug take <strong>Gen.</strong> ("Take 100 ml [of] solution [of] glucose"):<br>• <code>Recipe: Solutionis Glucosi 1% — 100 ml</code>.<br>• <code>Recipe: Solutionis Glucosi guttam I / guttas V</code>.'
          },
          worked: [
            {
              label: { ru: 'Сравнение двух строк: Tabulettas vs Solutionis', en: 'Side-by-side: Tabulettas (Acc.) vs Solutionis (Gen.)' },
              steps: [
                { ru: '«Таблетки Индометацина № 10» — штучная форма → Acc. pl. Tabulettas + Gen. sg. Indomethacini.', en: '"Indomethacin tablets No. 10" — countable → Acc. pl. Tabulettas + Gen. sg. Indomethacini.' },
                { ru: '«100 мл 1% раствора глюкозы» — дозируется в мл (неисчисляемая) → Gen. sg. Solutionis + Gen. sg. Glucosi.', en: '"100 ml of 1% glucose solution" — measured in ml (uncountable) → Gen. sg. Solutionis + Gen. sg. Glucosi.' }
              ]
            }
          ],
          check: {
            id: 'c-6.3-s1',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'Примените правило к новой жидкой форме: выберите точную строку рецепта для «30 мл настойки валерианы» (tinctūra, ae f; Valeriāna, ae f):', en: 'Apply the rule to a new liquid form: choose the accurate prescription line for "30 ml of valerian tincture" (tinctūra, ae f; Valeriāna, ae f):' },
            hint: { ru: 'Настойка измеряется в миллилитрах (неисчисляемая): «Возьми 30 мл (чего?) настойки (чего?) валерианы» → оба слова в Gen. sg.!', en: 'Tincture is measured in ml (uncountable): "Take 30 ml (of) tincture (of) valerian" → both in Gen. sg.!' },
            options: [
              { id: 'a', label: { ru: 'Recipe: Tincturae Valerianae 30 ml', en: 'Recipe: Tincturae Valerianae 30 ml' } },
              {
                id: 'b',
                label: { ru: 'Recipe: Tincturam Valerianae 30 ml', en: 'Recipe: Tincturam Valerianae 30 ml' },
                wrongWhy: { ru: 'Tincturam — это Acc. sg. (как для штучной формы). Но настойка дозируется в миллилитрах, значит после Recipe: она стоит в Gen. sg. → Tincturae!', en: 'Tincturam is Acc. sg. Because tincture is measured in ml, it must stand in Gen. sg. → Tincturae!' }
              },
              {
                id: 'c',
                label: { ru: 'Recipe: Tinctura Valerianae 30 ml', en: 'Recipe: Tinctura Valerianae 30 ml' },
                wrongWhy: { ru: 'Tinctura — это именительный падеж (Nom. sg.), который после Recipe: (кроме названий в кавычках) не употребляется! Нужен Gen. sg. → Tincturae.', en: 'Tinctura is Nominative, which is wrong after Recipe: (except quoted brand names). Use Gen. sg. → Tincturae.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'Неисчисляемая форма → Gen. sg. Tincturae (I скл.) + Gen. sg. Valerianae (I скл., с прописной как название растения).', en: 'Uncountable form → Gen. sg. Tincturae (Decl. I) + Gen. sg. Valerianae (capitalized plant name).' }
          }
        },
        {
          id: '6.3-s2',
          title: { ru: 'Правило 2: Subscriptio, прописные буквы, предлоги и 8-пунктная схема разбора', en: 'Rule 2: Subscriptio, Capitalization, Prepositions & 8-Step Analysis' },
          rule: {
            ru: '• <strong>Порядок веществ в сложном рецепте (слайд 5):</strong> 1) <em>remedium basis</em> (основное), 2) <em>adjuvans</em> (вспомогательное), 3) <em>corrigens</em> (исправляющее вкус/запах), 4) <em>constituens</em> (формообразующее).<br>• <strong>Прописная буква:</strong> <em>Recipe</em>, 1-е слово каждой строки, названия лекарственных средств (ЛС), растений, химических элементов и 1-е слово хим. термина (<em>Acidum, Spiritus</em>).<br>• <strong>Стандартные формулы Subscriptio и глагол <em>fio, fiĕri</em> («делаться, образовываться», неправильный пассив к <em>facio</em>):</strong><br>  – <em>Da tales doses numero (N.) 10 in tabulettis obductis</em> («Выдай такие дозы числом 10 в таблетках, покрытых оболочкой»);<br>  – <em>Misce, ut <strong>fiat</strong> pulvis / unguentum</em> («Смешай, чтобы получился порошок / мазь»; 3 sg. Conj. от <em>fio, fiĕri</em>); для мн. ч. — <em>ut <strong>fiant</strong> suppositoria / pilulae</em> (3 pl. Conj.);<br>  – <em>ana</em> (поровну), <em>ad 10 ml</em> (до 10 мл), <em>quantum satis</em> (сколько потребуется).<br>• <strong>Частые предлоги рецепта:</strong> <em>ad usum externum / internum</em> (+ Acc.), <em>per os</em> (+ Acc.), <em>in tabulettis / in ampullis / in capsŭlis</em> (+ Abl. pl.), <em>pro dosi / pro die / pro narcosi / pro injectionĭbus</em> (+ Abl.).<br>• <strong>8-пунктная схема разбора рецепта (Занятия 12, 14, 15):</strong> 1) лекарственная форма + сл. форма; 2) задание на русском; 3) подстрочник; 4) словарные формы всех слов; 5) ЛС в Nom.; 6) ТЭ в лат. транскрипции со значением; 7) рецепт без сокращений; 8) рецепт с сокращениями.',
            en: '• <strong>Order of ingredients:</strong> <em>basis → adjuvans → corrigens → constituens</em>.<br>• <strong>Capitalization:</strong> <em>Recipe</em>, first word of each line, drug/plant/element names, and first word of chemical terms.<br>• <strong>Standard Subscriptio & verb <em>fio, fiĕri</em> ("to be made / become", irregular passive of <em>facio</em>):</strong><br>  – <em>Da tales doses numero 10 in tabulettis obductis</em>;<br>  – <em>Misce, ut <strong>fiat</strong> pulvis / unguentum</em> (3 sg. Subj. of <em>fio, fiĕri</em>); plural — <em>ut <strong>fiant</strong> suppositoria</em> (3 pl. Subj.);<br>  – <em>ana, ad, quantum satis</em>.<br>• <strong>Recipe prepositions:</strong> <em>ad usum externum</em> (+ Acc.), <em>in tabulettis / in ampullis / in capsŭlis</em> (+ Abl. pl.), <em>pro dosi / pro injectionĭbus</em> (+ Abl.).<br>• <strong>8-step analysis (Decks 12, 14, 15):</strong> dosage form → Russian prompt → literal draft → dictionary forms → Nom. drug names → TE analysis → unabbreviated Latin Rx → abbreviated Latin Rx.'
          },
          worked: [
            {
              label: { ru: 'Разбор строки Subscriptio: Da tales doses numero 10 in tabulettis obductis', en: 'Subscriptio model: Da tales doses numero 10 in tabulettis obductis' },
              steps: [
                { ru: 'Da (Imper. 2 sg. от do, dare) + tales doses (Acc. pl. «такие дозы») + numero 10 («числом 10»).', en: 'Da (Imper. 2 sg. of do, dare) + tales doses (Acc. pl.) + numero 10 ("by number 10").' },
                { ru: 'in tabulettis obductis: предлог in на вопрос «в чём? где?» требует Ablativus → Abl. pl. f (-is).', en: 'in tabulettis obductis: preposition in ("in what? where?") governs Ablative → Abl. pl. f (-is).' }
              ]
            }
          ],
          check: {
            id: 'c-6.3-s2',
            kind: 'mcq',
            scaffold: 'guided',
            prompt: { ru: 'В рецептурной формуле «Выдай такие дозы числом 20 в желатиновых капсулах» (capsŭla, ae f; gelatinōsus, a, um) выберите точную латинскую форму после предлога in:', en: 'In "Give 20 such doses in gelatin capsules" (capsŭla, ae f; gelatinōsus, a, um), choose the exact Latin phrase after preposition in:' },
            hint: { ru: 'Предлог in на вопрос «в чём? где?» требует Ablativus множественного числа (в I скл. pl. окончание -is).', en: 'Preposition in answering "in what? where?" governs Ablative plural (Decl. I pl. -is).' },
            options: [
              { id: 'a', label: { ru: 'in capsulis gelatinosis (Abl. pl. f)', en: 'in capsulis gelatinosis (Abl. pl. f)' } },
              {
                id: 'b',
                label: { ru: 'in capsulas gelatinosas (Acc. pl. f)', en: 'in capsulas gelatinosas (Acc. pl. f)' },
                wrongWhy: { ru: 'in + Acc. обозначает направление движения («куда?»). Здесь вопрос «в чём? где?» (в желатиновых капсулах) → нужен Abl. pl. f (-is) → in capsulis gelatinosis!', en: 'in + Acc. marks motion ("into where?"). Here the question is static ("in what?") → Abl. pl. f (-is) → in capsulis gelatinosis!' }
              },
              {
                id: 'c',
                label: { ru: 'in capsularum gelatinosarum (Gen. pl. f)', en: 'in capsularum gelatinosarum (Gen. pl. f)' },
                wrongWhy: { ru: 'Предлог in никогда не управляет Genitivus (-ārum). Для «в капсулах» требуется Abl. pl. f → in capsulis gelatinosis.', en: 'Preposition in never governs Genitive (-ārum). Use Abl. pl. f → in capsulis gelatinosis.' }
              }
            ],
            answer: 'a',
            correctWhy: { ru: 'in + Abl. pl. f → in capsulis gelatinosis (I скл. pl. -is, точно так же как in tabulettis obductis и in ampullis).', en: 'in + Abl. pl. f → in capsulis gelatinosis (Decl. I pl. -is, just like in tabulettis obductis).' }
          }
        }
      ],
      masteryCheck: {
        id: 'm-6.3',
        kind: 'input',
        scaffold: 'independent',
        prompt: { ru: 'Итог Модуля 6 (практикум рецепта): допишите форму глагола fio, fiĕri в формуле «Смешай, чтобы получились свечи» (suppositorium, i n — мн. ч.!) — Misce, ut ___ suppositoria:', en: 'Module 6 check (Rx practice): fill in the verb form of fio, fiĕri in "Mix so that suppositories are formed" (plural!) — Misce, ut ___ suppositoria:' },
        hint: { ru: 'suppositoria — множественное число → 3-е лицо мн. ч. Conjunctivus от fio, fiĕri (ut ...).', en: 'suppositoria is plural → 3rd person plural Subjunctive of fio, fiĕri.' },
        accepted: ['fiant'],
        displayAnswer: 'fiant (Misce, ut fiant suppositoria)',
        mistakeHints: [
          { match: 'fiat', why: { ru: 'fiat — это единственное число («чтобы получился порошок / мазь»: ut fiat pulvis / unguentum). Здесь suppositoria во МНОЖЕСТВЕННОМ числе → fiant!', en: 'fiat is singular (ut fiat pulvis / unguentum). Here suppositoria is PLURAL → fiant!' } }
        ],
        correctWhy: { ru: 'Misce, ut fiant suppositoria (3 pl. Conj. от fio, fiĕri; для ед. ч. — ut fiat pulvis / unguentum; обратите внимание: pulvis, ĕris m — мужского рода!).', en: 'Misce, ut fiant suppositoria (3 pl. Subj. of fio, fiĕri; singular is ut fiat pulvis / unguentum; note pulvis, ĕris m is masculine!).' }
      }
    }
  ];

  if (global.LatinCourseLessons && typeof global.LatinCourseLessons.registerModule === 'function') {
    global.LatinCourseLessons.registerModule(MOD_CLINICAL, LESSONS_CLINICAL);
    global.LatinCourseLessons.registerModule(MOD_CHEM_RX, LESSONS_CHEM_RX);
  }

  const api = {
    MOD_CLINICAL,
    LESSONS_CLINICAL,
    MOD_CHEM_RX,
    LESSONS_CHEM_RX
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.LatinCourseSem2 = api;
})(typeof window !== 'undefined' ? window : globalThis);
