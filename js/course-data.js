(function (global) {
  'use strict';

  /**
   * Verified Medical Latin Semesters 1 & 2 Curriculum Data (RU + EN)
   * Verified against N. V. Troshkova FFM MSU Decks (2024–2025), G. Vs. Petrova textbook, and Terminologia Anatomica.
   * Explicitly tags source provenance and distinguishes verified KR formats from slide practice (see docs/CURRICULUM_SOURCES.md).
   */

  const ROADMAP = [
    {
      id: 'phonetics',
      num: '01',
      period: { ru: 'Фонетика и ударение', en: 'Phonetics & Stress' },
      title: { ru: 'Слоги, долгота и правило предпоследнего слога', en: 'Syllables, Quantity & Penultimate Law' },
      target: 'phonetics'
    },
    {
      id: 'nouns',
      num: '02',
      period: { ru: 'Существительные I–V', en: 'Nouns: Declensions I–V' },
      title: { ru: 'Словарная форма, основа, III склонение (согл./смеш./гласн.)', en: 'Dictionary form, stem, Decl. III subtypes & chains' },
      target: 'nouns'
    },
    {
      id: 'aphorisms',
      num: '03',
      period: { ru: 'Афоризмы (1–100 / 216)', en: 'Aphorisms (1–100 / 216)' },
      title: { ru: 'Устный и письменный зачёт по афоризмам + повтор ошибок', en: 'Oral & written aphorism recall + error drill' },
      target: 'tab:learn'
    },
    {
      id: 'adjectives',
      num: '04',
      period: { ru: 'Прилагательные и степени', en: 'Adjectives & Comparatives' },
      title: { ru: 'I и II группы, сравнительная степень, согласование фраз', en: 'Groups I–II, comparatives (III cons.), phrase declension' },
      target: 'adjectives'
    },
    {
      id: 'terms',
      num: '05',
      period: { ru: 'Структура термина (КР4)', en: 'Term Structure (KR4)' },
      title: { ru: '6 колонок разбора, схемы зависимостей S/A и предлоги', en: '6-column parsing, S/A dependency diagrams & prepositions' },
      target: 'terms'
    }
  ];

  // Module 1: Interactive Syllable, Vowel Quantity & Stress Lab (14 verified anatomical words)
  // ruTr uses exact uppercase stressed vowel + U+0301 for unified CSS-anchored stress rendering via formatTranscription()
  const SYLLABLE_LAB = [
    {
      id: 'syl-vertebra',
      word: 'vértebra',
      marked: 'vér-tĕ-bra',
      syllables: ['vér', 'tĕ', 'bra'],
      stressIdx: 0,
      paenQuantity: 'short',
      ru: 'позвонок',
      en: 'vertebra',
      ruTr: 'вЭ\u0301ртэбра',
      ruleBadge: { ru: 'muta cum liquida (-br-)', en: 'muta cum liquida (-br-)' },
      explain: {
        ru: 'Сочетание смычного b с плавным r (muta cum liquida) не делает предшествующий слог долгим по положению: 2-й слог -tĕ- краткий → ударение переносится на 3-й слог с конца (vér-).',
        en: 'The stop+liquid cluster br (muta cum liquida) does NOT make the preceding syllable long by position: the 2nd syllable -tĕ- stays short → stress shifts to the 3rd from end (vér-).'
      }
    },
    {
      id: 'syl-ligamentum',
      word: 'ligaméntum',
      marked: 'li-ga-mén-tum',
      syllables: ['li', 'ga', 'mén', 'tum'],
      stressIdx: 2,
      paenQuantity: 'long',
      ru: 'связка',
      en: 'ligament',
      ruTr: 'лигамЭ\u0301нтум',
      ruleBadge: { ru: 'Долгий по положению (-nt-)', en: 'Long by position (-nt-)' },
      explain: {
        ru: 'После гласного e во 2-м слоге с конца стоят два согласных nt → 2-й слог долгий по положению и принимает ударение.',
        en: 'Two consonants (nt) follow the penultimate vowel e → the 2nd syllable from the end is long by position and takes the stress.'
      }
    },
    {
      id: 'syl-apertura',
      word: 'apertū\u0301ra',
      marked: 'a-per-tū\u0301-ra',
      syllables: ['a', 'per', 'tū\u0301', 'ra'],
      stressIdx: 2,
      paenQuantity: 'long',
      ru: 'апертура, отверстие',
      en: 'aperture, opening',
      ruTr: 'апэртУ\u0301ра',
      ruleBadge: { ru: 'Долгий суффикс -ūr-', en: 'Long suffix -ūr-' },
      explain: {
        ru: 'Суффикс -ūr- всегда долог по природе → 2-й слог с конца -tū- долгий и ударный.',
        en: 'The suffix -ūr- is inherently long by nature → the penultimate syllable -tū- is stressed.'
      }
    },
    {
      id: 'syl-tuberositas',
      word: 'tuberósĭtas',
      marked: 'tu-be-ró-sĭ-tas',
      syllables: ['tu', 'be', 'ró', 'sĭ', 'tas'],
      stressIdx: 2,
      paenQuantity: 'short',
      ru: 'бугристость',
      en: 'tuberosity',
      ruTr: 'тубэрО\u0301зитас',
      ruleBadge: { ru: 'Краткий суффикс -ĭt- (-ĭtas)', en: 'Short suffix -ĭt- (-ĭtas)' },
      explain: {
        ru: 'Во 2-м слоге с конца краткий соединительный гласный -ĭ- (-ĭtas) → ударение падает на 3-й слог с конца (-ró-).',
        en: 'The penultimate -ĭ- in -ĭtas is short by nature → stress falls on the 3rd syllable from the end (-ró-).'
      }
    },
    {
      id: 'syl-cavitas',
      word: 'cávĭtas',
      marked: 'cá-vĭ-tas',
      syllables: ['cá', 'vĭ', 'tas'],
      stressIdx: 0,
      paenQuantity: 'short',
      ru: 'полость',
      en: 'cavity',
      ruTr: 'кА\u0301витас',
      ruleBadge: { ru: 'Краткий -ĭ- (-ĭtas)', en: 'Short -ĭ- (-ĭtas)' },
      explain: {
        ru: 'Второй слог с конца -vĭ- краткий → ударение переносится на 3-й слог с конца (cá-).',
        en: 'The penultimate syllable -vĭ- is short → stress moves to the 3rd syllable from the end (cá-).'
      }
    },
    {
      id: 'syl-fibula',
      word: 'fíbŭla',
      marked: 'fí-bŭ-la',
      syllables: ['fí', 'bŭ', 'la'],
      stressIdx: 0,
      paenQuantity: 'short',
      ru: 'малоберцовая кость',
      en: 'fibula',
      ruTr: 'фИ\u0301буля',
      ruleBadge: { ru: 'Краткий суффикс -bŭl- / -ŭl-', en: 'Short suffix -bŭl- / -ŭl-' },
      explain: {
        ru: 'Орудийный суффикс -bŭl- (как и уменьшительный -ŭl-) всегда краткий → 2-й слог -bŭ- безударный, ударение на 3-м слоге (fí-).',
        en: 'The instrumental suffix -bŭl- (like diminutive -ŭl-) is always short → penultimate -bŭ- is unstressed, stress falls on the 3rd from end (fí-).'
      }
    },
    {
      id: 'syl-foraminis',
      word: 'forámĭnis',
      marked: 'fo-rá-mĭ-nis',
      syllables: ['fo', 'rá', 'mĭ', 'nis'],
      stressIdx: 1,
      paenQuantity: 'short',
      ru: 'отверстия (форма род. п. от foramen)',
      en: 'of a foramen (genitive of foramen)',
      ruTr: 'форА\u0301минис',
      ruleBadge: { ru: 'Краткий -ĭn- (-mĭnis)', en: 'Short -ĭn- (-mĭnis)' },
      explain: {
        ru: 'В словах на -mĭnis (форма родительного падежа, разберём в Модуле 2) гласный i во 2-м слоге с конца краткий → ударение на 3-й слог (-rá-).',
        en: 'In forms ending in -mĭnis (genitive form, covered in Module 2), penultimate i is short → stress shifts to the 3rd syllable from the end (-rá-).'
      }
    },
    {
      id: 'syl-arteria',
      word: 'artéria',
      marked: 'ar-té-rĭ-a',
      syllables: ['ar', 'té', 'rĭ', 'a'],
      stressIdx: 1,
      paenQuantity: 'short',
      ru: 'артерия',
      en: 'artery',
      ruTr: 'артЭ\u0301риа',
      ruleBadge: { ru: 'Гласный перед гласным (vocalis ante vocalem)', en: 'Vowel before vowel (short by position)' },
      explain: {
        ru: 'Во 2-м слоге с конца гласный i стоит перед другим гласным a (vocalis ante vocalem corripitur) → слог краткий, ударение на 3-м слоге (-té-).',
        en: 'In the penultimate syllable, i stands before another vowel a (vocalis ante vocalem corripitur) → short by position, stress shifts to -té-.'
      }
    },
    {
      id: 'syl-aquaeductus',
      word: 'aquaedúctus',
      marked: 'a-quae-dúc-tus',
      syllables: ['a', 'quae', 'dúc', 'tus'],
      stressIdx: 2,
      paenQuantity: 'long',
      ru: 'водопровод',
      en: 'aqueduct',
      ruTr: 'аквэдУ\u0301ктус',
      ruleBadge: { ru: 'Дифтонг ae + долгий слог -duc- (-ct-)', en: 'Diphthong ae + long -duc- (-ct-)' },
      explain: {
        ru: 'qu + ae образуют один слог (-quae-); во 2-м слоге с конца после u стоят два согласных ct → слог долгий по положению и ударный (-dúc-).',
        en: 'qu + diphthong ae form one syllable (-quae-); in the 2nd syllable from the end, u is followed by ct → long by position and stressed (-dúc-).'
      }
    },
    {
      id: 'syl-musculus',
      word: 'múscŭlus',
      marked: 'mús-cŭ-lus',
      syllables: ['mús', 'cŭ', 'lus'],
      stressIdx: 0,
      paenQuantity: 'short',
      ru: 'мышца',
      en: 'muscle',
      ruTr: 'мУ\u0301скулюс',
      ruleBadge: { ru: 'Краткий суффикс -ŭl-', en: 'Short suffix -ŭl-' },
      explain: {
        ru: 'Уменьшительный суффикс -ŭl- краткий по природе → 2-й слог с конца -cŭ- краткий, ударение на 3-м слоге (mús-).',
        en: 'The diminutive suffix -ŭl- is short by nature → penultimate -cŭ- is short, stress moves to the 3rd from end (mús-).'
      }
    },
    {
      id: 'syl-phalangis',
      word: 'phalángis',
      marked: 'pha-lán-gis',
      syllables: ['pha', 'lán', 'gis'],
      stressIdx: 1,
      paenQuantity: 'long',
      ru: 'фаланги (род. п. от phalanx)',
      en: 'of a phalanx (genitive)',
      ruTr: 'фалА\u0301нгис',
      ruleBadge: { ru: 'Диграф ph = [ф] + долгий -ng-', en: 'Digraph ph = [f] + long -ng-' },
      explain: {
        ru: 'ph — один согласный звук [ф]; после гласного a стоят два согласных ng → 2-й слог долгий по положению (-lán-).',
        en: 'ph represents one consonant [f]; two consonants ng follow a → penultimate syllable -lán- is long by position.'
      }
    },
    {
      id: 'syl-trapezoideum',
      word: 'trapezoī\u0301deum',
      marked: 'tra-pe-zo-ī\u0301-dĕ-um',
      syllables: ['tra', 'pe', 'zo', 'ī\u0301', 'dĕ', 'um'],
      stressIdx: 3,
      paenQuantity: 'short',
      ru: 'трапециевидная (ср. р.)',
      en: 'trapezoid (neuter)',
      ruTr: 'трапэзоИ\u0301дэум',
      ruleBadge: { ru: 'Гласный перед гласным -dĕ-um · греч. z = [з]', en: 'Vowel before vowel -dĕ-um · Greek z = [z]' },
      explain: {
        ru: '2-й слог с конца -dĕ- стоит перед гласным u → он краткий по положению, поэтому ударение падает на 3-й слог с конца (-ī́-, греч. -οειδής). В греческом корне z читается как [з]: [трапэзоИдэум].',
        en: 'Penultimate -dĕ- precedes u → short by position, so stress falls on the 3rd syllable from the end (-ī́-, Greek -οειδής). Greek z is pronounced [z].'
      }
    },
    {
      id: 'syl-mastoideus',
      word: 'mastoī\u0301deus',
      marked: 'mas-to-ī\u0301-dĕ-us',
      syllables: ['mas', 'to', 'ī\u0301', 'dĕ', 'us'],
      stressIdx: 2,
      paenQuantity: 'short',
      ru: 'сосцевидный',
      en: 'mastoid',
      ruTr: 'мастоИ\u0301дэус',
      ruleBadge: { ru: 'Слогораздел mas-to + краткий -dĕ-us', en: 'Split mas-to + short penultimate -dĕ-us' },
      explain: {
        ru: 'Сочетание st не является muta cum liquida, поэтому слогораздел проходит между s и t (mas-to-). 2-й слог -dĕ- краток перед гласным u → ударение переходит на 3-й слог с конца (-ī́-).',
        en: 'The cluster st is not muta cum liquida, so it splits as mas-to-. Penultimate -dĕ- stands before u (short by position) → stress shifts to the 3rd syllable from the end (-ī́-).'
      }
    },
    {
      id: 'syl-cervicis',
      word: 'cervī\u0301cis',
      marked: 'cer-vī\u0301-cis',
      syllables: ['cer', 'vī\u0301', 'cis'],
      stressIdx: 1,
      paenQuantity: 'long',
      ru: 'шеи / шейки (род. п. от cervix)',
      en: 'of neck / cervix (genitive)',
      ruTr: 'цэрвИ\u0301цис',
      ruleBadge: { ru: 'Долгий по природе -īc-', en: 'Long by nature -īc-' },
      explain: {
        ru: 'В корне слова cervīcis гласный ī во 2-м слоге с конца долог по природе (как в таблице Урока 1.4) → ударение падает на 2-й слог (-vī́-).',
        en: 'In cervīcis, the penultimate vowel ī is inherently long by nature (Lesson 1.4 table) → the penultimate syllable (-vī́-) is stressed.'
      }
    }
  ];

  // Module 2: Complete Bilingual Declension Tables (I, II, IV, V + III subtypes)
  const DECLENSIONS_MAIN = {
    headers: [
      { ru: 'Падеж', en: 'Case' },
      { ru: 'I (f)', en: 'I (f)' },
      { ru: 'II (m)', en: 'II (m)' },
      { ru: 'II (n)', en: 'II (n)' },
      { ru: 'IV (m)', en: 'IV (m)' },
      { ru: 'IV (n)', en: 'IV (n)' },
      { ru: 'V (f)', en: 'V (f)' }
    ],
    rows: [
      ['Nom. sg.', '-a', '-us / -er', '-um', '-us', '-u', '-es'],
      ['Gen. sg.', '-ae', '-i', '-i', '-us', '-us', '-ei'],
      ['Dat. sg.', '-ae', '-o', '-o', '-ui', '-u', '-ei'],
      ['Acc. sg.', '-am', '-um', '= Nom.', '-um', '= Nom.', '-em'],
      ['Abl. sg.', '-a', '-o', '-o', '-u', '-u', '-e'],
      ['Nom. pl.', '-ae', '-i', '-a', '-us', '-ua', '-es'],
      ['Gen. pl.', '-arum', '-orum', '-orum', '-uum', '-uum', '-erum'],
      ['Dat. pl.', '-is', '-is', '-is', '-ibus', '-ibus', '-ebus'],
      ['Acc. pl.', '-as', '-os', '= Nom.', '-us', '= Nom.', '-es'],
      ['Abl. pl.', '-is', '-is', '-is', '-ibus', '-ibus', '-ebus']
    ]
  };

  const DECLENSION_III = {
    headers: [
      { ru: 'Падеж', en: 'Case' },
      { ru: 'Согласный (m/f)', en: 'Consonant (m/f)' },
      { ru: 'Согласный (n)', en: 'Consonant (n)' },
      { ru: 'Смешанный (m/f)', en: 'Mixed (m/f)' },
      { ru: 'Смешанный (n: os)', en: 'Mixed (n: os)' },
      { ru: 'Гласный (n: -e/-al/-ar; прил. II гр. m/f и n)', en: 'Vowel (n: -e/-al/-ar; Gr. II adj. m/f & n)' }
    ],
    rows: [
      ['Nom. sg.', { ru: 'разные', en: 'various' }, { ru: 'разные', en: 'various' }, { ru: '-is/-es; 2 согл.', en: '-is/-es; 2 cons.' }, 'os (ossis)', { ru: 'n: -e/-al/-ar · прил. II', en: 'n: -e/-al/-ar · Gr. II adj.' }],
      ['Gen. sg.', '-is', '-is', '-is', '-is', '-is'],
      ['Dat. sg.', '-i', '-i', '-i', '-i', '-i'],
      ['Acc. sg.', '-em', '= Nom.', '-em', '= Nom.', { ru: 'm/f: -em (греч. -is: -im) · n: = Nom.', en: 'm/f: -em (Greek -is: -im) · n: = Nom.' }],
      ['Abl. sg.', '-e', '-e', '-e', '-e', '-i'],
      ['Nom. pl.', '-es', '-a', '-es', '-a (ossa)', { ru: 'm/f: -es · n: -ia', en: 'm/f: -es · n: -ia' }],
      ['Gen. pl.', '-um', '-um', '-ium', '-ium (ossium)', '-ium'],
      ['Dat. pl.', '-ibus', '-ibus', '-ibus', '-ibus', '-ibus'],
      ['Acc. pl.', '-es', '= Nom. (-a)', '-es', '= Nom. (-a)', { ru: 'm/f: -es · n: -ia', en: 'm/f: -es · n: -ia' }],
      ['Abl. pl.', '-ibus', '-ibus', '-ibus', '-ibus', '-ibus']
    ]
  };

  // Module 2: Verified Core Anatomical Dictionary Forms (18 nouns — clean Latin nom without embedded Cyrillic)
  const NOUN_LEXICON = [
    { nom: 'Achilles', gen: 'Achillis', gender: 'm', decl: 'III', thirdType: 'mixed', stem: 'Achill-', ru: 'Ахилл (tendo Achillis)', en: 'Achilles (tendo Achillis)', note: { ru: 'Равносложное на -es → III смеш.', en: 'Parisyllabic -es → III mixed' } },
    { nom: 'area', gen: 'areae', gender: 'f', decl: 'I', thirdType: null, stem: 'are-', ru: 'поле, участок', en: 'area', note: { ru: 'Gen. sg. -ae → I скл.', en: 'Gen. sg. -ae → Decl. I' } },
    { nom: 'bulbus', gen: 'bulbi', gender: 'm', decl: 'II', thirdType: null, stem: 'bulb-', ru: 'луковица, глазное яблоко', en: 'bulb, eyeball', note: { ru: 'Gen. sg. -i → II скл. (не путать с IV на -us!)', en: 'Gen. sg. -i → Decl. II (do not confuse with IV -us!)' } },
    { nom: 'chiasma', gen: 'chiasmatis', gender: 'n', decl: 'III', thirdType: 'cons', stem: 'chiasmat-', ru: 'перекрёст', en: 'chiasm', note: { ru: 'Греч. сущ. на -ma → -matis, всегда среднего рода (III согл.).', en: 'Greek -ma → -matis, always neuter (III cons.).' } },
    { nom: 'glabella', gen: 'glabellae', gender: 'f', decl: 'I', thirdType: null, stem: 'glabell-', ru: 'надпереносье, глабелла', en: 'glabella', note: { ru: 'Gen. sg. -ae → I скл.', en: 'Gen. sg. -ae → Decl. I' } },
    { nom: 'tuberositas', gen: 'tuberositatis', gender: 'f', decl: 'III', thirdType: 'cons', stem: 'tuberositat-', ru: 'бугристость', en: 'tuberosity', note: { ru: 'Модель -tas → -tatis (f), 1 согласная t перед -is → III согл.', en: '-tas → -tatis (f), 1 consonant t before -is → III cons.' } },
    { nom: 'apex', gen: 'apicis', gender: 'm', decl: 'III', thirdType: 'cons', stem: 'apic-', ru: 'верхушка', en: 'apex, tip', note: { ru: 'Чередование e/i в основе: apex → apic- (III согл.).', en: 'Vowel shift e→i in stem: apex → apic- (III cons.).' } },
    { nom: 'caput', gen: 'capitis', gender: 'n', decl: 'III', thirdType: 'cons', stem: 'capit-', ru: 'голова, головка', en: 'head', note: { ru: 'Основа capit-, 1 согласная t перед -is → III согл.', en: 'Stem capit-, 1 consonant t before -is → III cons.' } },
    { nom: 'foramen', gen: 'foraminis', gender: 'n', decl: 'III', thirdType: 'cons', stem: 'foramin-', ru: 'отверстие', en: 'foramen, opening', note: { ru: 'Модель -men → -minis (n), III согл., Nom. pl. foramina.', en: '-men → -minis (n), III cons., Nom. pl. foramina.' } },
    { nom: 'corpus', gen: 'corporis', gender: 'n', decl: 'III', thirdType: 'cons', stem: 'corpor-', ru: 'тело', en: 'body', note: { ru: 'Ловушка на -us! Gen. sg. corporis → III согл., а не II и не IV.', en: '-us trap! Gen. sg. corporis → III cons., not II or IV.' } },
    { nom: 'dens', gen: 'dentis', gender: 'm', decl: 'III', thirdType: 'mixed', stem: 'dent-', ru: 'зуб', en: 'tooth', note: { ru: '2 согласные nt перед -is → III смеш. (Gen. pl. dentium).', en: '2 consonants nt before -is → III mixed (Gen. pl. dentium).' } },
    { nom: 'cavitas', gen: 'cavitatis', gender: 'f', decl: 'III', thirdType: 'cons', stem: 'cavitat-', ru: 'полость', en: 'cavity', note: { ru: '-tas → -tatis (f), III согл., Nom. pl. cavitates.', en: '-tas → -tatis (f), III cons., Nom. pl. cavitates.' } },
    { nom: 'arcus', gen: 'arcus', gender: 'm', decl: 'IV', thirdType: null, stem: 'arc-', ru: 'дуга', en: 'arch', note: { ru: 'Gen. sg. -us → IV скл. (m).', en: 'Gen. sg. -us → Decl. IV (m).' } },
    { nom: 'aquaeductus', gen: 'aquaeductus', gender: 'm', decl: 'IV', thirdType: null, stem: 'aquaeduct-', ru: 'водопровод', en: 'aqueduct', note: { ru: 'Каноническое написание aquaeductus (совр. вар. aqueductus), IV скл. m.', en: 'Canonical spelling aquaeductus (modern variant aqueductus), Decl. IV m.' } },
    { nom: 'os', gen: 'ossis', gender: 'n', decl: 'III', thirdType: 'mixed', stem: 'oss-', ru: 'кость (не путать с ōs, ōris n — рот!)', en: 'bone (distinct from ōs, ōris n — mouth!)', note: { ru: '2 согласные ss → Gen. pl. ossium (III смеш.), но Nom. pl. ossa!', en: 'Double ss → Gen. pl. ossium (III mixed), while Nom. pl. is ossa!' } },
    { nom: 'vas', gen: 'vasis', gender: 'n', decl: 'III/II', thirdType: 'irreg', stem: 'vas-', ru: 'сосуд', en: 'vessel', note: { ru: 'Гетероклит: в sg. III скл. (vas, vasis), а во pl. II скл. (vasa, vasorum, vasis)!', en: 'Heteroclite: Decl. III in sg. (vas, vasis), but Decl. II in pl. (vasa, vasorum, vasis)!' } },
    { nom: 'phalanx', gen: 'phalangis', gender: 'f', decl: 'III', thirdType: 'mixed', stem: 'phalang-', ru: 'фаланга', en: 'phalanx', note: { ru: '2 согласные ng перед -is → III смеш. (Gen. pl. phalangium).', en: '2 consonants ng before -is → III mixed (Gen. pl. phalangium).' } },
    { nom: 'canalis', gen: 'canalis', gender: 'm', decl: 'III', thirdType: 'mixed', stem: 'canal-', ru: 'канал', en: 'canal', note: { ru: 'Равносложное -is (ca-na-lis = ca-na-lis) → III смеш. (Gen. pl. canalium).', en: 'Parisyllabic -is → III mixed (Gen. pl. canalium).' } }
  ];

  // Module 4: Adjectives (Groups I, II, Comparative — 100% bilingual!)
  const ADJECTIVE_LEXICON = [
    { dict: 'rotundus, a, um', group: { ru: 'I гр.', en: 'Gr. I' }, decl: { ru: 'II m / I f / II n', en: 'II m / I f / II n' }, stem: 'rotund-', ru: 'круглый', en: 'round', example: 'foramen rotundum' },
    { dict: 'caecus, a, um', group: { ru: 'I гр.', en: 'Gr. I' }, decl: { ru: 'II m / I f / II n', en: 'II m / I f / II n' }, stem: 'caec-', ru: 'слепой', en: 'blind, cecal', example: 'foramen caecum' },
    { dict: 'trapezoideus, a, um', group: { ru: 'I гр.', en: 'Gr. I' }, decl: { ru: 'II m / I f / II n', en: 'II m / I f / II n' }, stem: 'trapezoide-', ru: 'трапециевидный', en: 'trapezoid', example: 'os trapezoideum' },
    { dict: 'acusticus, a, um', group: { ru: 'I гр.', en: 'Gr. I' }, decl: { ru: 'II m / I f / II n', en: 'II m / I f / II n' }, stem: 'acustic-', ru: 'слуховой', en: 'acoustic', example: 'meatus acusticus externus' },
    { dict: 'externus, a, um', group: { ru: 'I гр.', en: 'Gr. I' }, decl: { ru: 'II m / I f / II n', en: 'II m / I f / II n' }, stem: 'extern-', ru: 'наружный', en: 'external', example: 'meatus acusticus externus' },
    { dict: 'lateralis, e', group: { ru: 'II (2 ок.)', en: 'Gr. II (2 end.)' }, decl: { ru: 'III гласн.', en: 'III vowel' }, stem: 'lateral-', ru: 'латеральный, боковой', en: 'lateral', example: 'margo lateralis' },
    { dict: 'distalis, e', group: { ru: 'II (2 ок.)', en: 'Gr. II (2 end.)' }, decl: { ru: 'III гласн.', en: 'III vowel' }, stem: 'distal-', ru: 'дистальный', en: 'distal', example: 'tuberositas phalangis distalis' },
    { dict: 'lumbalis, e', group: { ru: 'II (2 ок.)', en: 'Gr. II (2 end.)' }, decl: { ru: 'III гласн.', en: 'III vowel' }, stem: 'lumbal-', ru: 'поясничный', en: 'lumbar', example: 'regiones lumbales' },
    { dict: 'ulnaris, e', group: { ru: 'II (2 ок.)', en: 'Gr. II (2 end.)' }, decl: { ru: 'III гласн.', en: 'III vowel' }, stem: 'ulnar-', ru: 'локтевой', en: 'ulnar', example: 'nervi ulnares' },
    { dict: 'triceps, tricipitis', group: { ru: 'II (1 ок.)', en: 'Gr. II (1 end.)' }, decl: { ru: 'III гласн. (1 ок.)', en: 'III vowel (1 end.)' }, stem: 'tricipit-', ru: 'трёхглавый', en: 'three-headed (triceps)', example: 'musculus triceps brachii' },
    { dict: 'anterior, ius (Gen. anteriōris)', group: { ru: 'Сравн. ст.', en: 'Comparative' }, decl: { ru: 'III согл.!', en: 'III cons.!' }, stem: 'anterior-', ru: 'передний', en: 'anterior', example: 'spina iliaca anterior' },
    { dict: 'major, majus (Gen. majōris)', group: { ru: 'Сравн. ст.', en: 'Comparative' }, decl: { ru: 'III согл.!', en: 'III cons.!' }, stem: 'major-', ru: 'большой', en: 'greater, major', example: 'nervus petrosus major' }
  ];

  const PHRASE_DECLENSION_OS_TRAPEZOIDEUM = {
    latin: 'os trapezoideum',
    ru: 'трапециевидная кость',
    en: 'trapezoid bone',
    meta: {
      ru: 'os, ossis n (III смеш.: Nom. pl. ossa, Gen. pl. ossium) + trapezoideus, a, um (I гр., II ср.)',
      en: 'os, ossis n (III mixed: Nom. pl. ossa, Gen. pl. ossium) + trapezoideus, a, um (Group I, Decl. II n)'
    },
    rows: [
      { c: 'Nom.', sg: 'os trapezoideum', pl: 'ossa trapezoidea' },
      { c: 'Gen.', sg: 'ossis trapezoidei', pl: 'ossium trapezoideorum' },
      { c: 'Dat.', sg: 'ossi trapezoideo', pl: 'ossibus trapezoideis' },
      { c: 'Acc.', sg: 'os trapezoideum', pl: 'ossa trapezoidea' },
      { c: 'Abl.', sg: 'osse trapezoideo', pl: 'ossibus trapezoideis' }
    ]
  };

  const AGREEMENT_EXAMPLES = [
    {
      latin: 'Tuberositas phalangis distalis',
      ru: 'Бугристость дистальной фаланги',
      en: 'Tuberosity of distal phalanx',
      note: {
        ru: 'distalis, e (II гр., III гласн.) согласуется с phalangis (Gen. sg. f, III смеш.) в роде, числе и падеже → distalis.',
        en: 'distalis, e (Group II, III vowel) agrees with phalangis (Gen. sg. f, III mixed) in gender, number & case → distalis.'
      }
    },
    {
      latin: 'Meatus acusticus externus',
      ru: 'Наружный слуховой проход',
      en: 'External acoustic meatus',
      note: {
        ru: 'meatus, us m — IV скл. муж. р., поэтому оба прилагательных I группы стоят в муж. р. II скл. (-us).',
        en: 'meatus, us m is Decl. IV masculine, so both Group I adjectives take masculine Decl. II (-us) endings.'
      }
    },
    {
      latin: 'Regiones lumbales',
      ru: 'Поясничные области',
      en: 'Lumbar regions',
      note: {
        ru: 'regio, ōnis f (III согл.) в Nom. pl. → regiones; lumbalis, e (III гласн.) в Nom. pl. f → lumbales.',
        en: 'regio, ōnis f (III cons.) Nom. pl. → regiones; lumbalis, e (III vowel) Nom. pl. f → lumbales.'
      }
    },
    {
      latin: 'Nervi ulnares',
      ru: 'Локтевые нервы',
      en: 'Ulnar nerves',
      note: {
        ru: 'nervus, i m (II скл.) в Nom. pl. → nervi; ulnaris, e (III гласн.) в Nom. pl. m → ulnares (разные склонения — один род/число/падеж!).',
        en: 'nervus, i m (Decl. II) Nom. pl. → nervi; ulnaris, e (III vowel) Nom. pl. m → ulnares (different declensions, same gender/number/case!).'
      }
    }
  ];

  // Module 5: Prepositions & Case Government
  const PREPOSITIONS = [
    {
      caseLabel: { ru: '+ Accusativus (винительный)', en: '+ Accusative' },
      tone: 'accent',
      items: [
        { prep: 'ad', meaning: { ru: 'к, в, при', en: 'to, toward' }, ex: 'Aditus ad antrum mastoideum' },
        { prep: 'per', meaning: { ru: 'через, посредством', en: 'through, via' }, ex: 'per os, per rectum' },
        { prep: 'ante / post', meaning: { ru: 'до / после, позади', en: 'before / after, behind' }, ex: 'ante operationem, post mortem' },
        { prep: 'inter', meaning: { ru: 'между', en: 'between' }, ex: 'inter costas' },
        { prep: 'contra / propter', meaning: { ru: 'против / из-за', en: 'against / because of' }, ex: 'contra dolorem' }
      ]
    },
    {
      caseLabel: { ru: '+ Ablativus (творительный/отложительный)', en: '+ Ablative' },
      tone: 'ok',
      items: [
        { prep: 'cum / sine', meaning: { ru: 'с / без', en: 'with / without' }, ex: 'cum extracto, sine dolore' },
        { prep: 'pro', meaning: { ru: 'для', en: 'for' }, ex: 'pro dosi, pro die' },
        { prep: 'ex (e)', meaning: { ru: 'из', en: 'out of, from' }, ex: 'ex tempore' },
        { prep: 'ab (a) / de', meaning: { ru: 'от / о, от', en: 'from / about, down from' }, ex: 'ab initio, de novo' }
      ]
    },
    {
      caseLabel: { ru: '+ Accusativus (куда?) ИЛИ + Ablativus (где?)', en: '+ Accusative (direction) OR + Ablative (location)' },
      tone: 'warn',
      items: [
        { prep: 'in', meaning: { ru: 'в, на', en: 'into (+Acc.) / in (+Abl.)' }, ex: 'in cavitatem (Acc.) vs in vitro / in vivo (Abl.)' },
        { prep: 'sub', meaning: { ru: 'под', en: 'under (to +Acc. / at +Abl.)' }, ex: 'sub cutem (Acc.) vs sub lingua (Abl.)' }
      ]
    }
  ];

  // Module 4 (Lesson 4.4): Full 6-Column Anatomical Term Analysis + S/A Dependency Diagrams
  // Ordered strictly PROGRESSIVELY from simplest 2-word term to full 5-word KR4 structures!
  const ANATOMICAL_TERMS = [
    {
      id: 'kr2-medulla',
      badge: { ru: 'Уровень 1 (2 слова) · Gen. pl. III смеш.', en: 'Level 1 (2 words) · III mixed Gen. pl.' },
      latin: 'Medulla ossium',
      ru: 'Костный мозг (букв. мозг костей)',
      en: 'Bone marrow (lit. marrow of bones)',
      rows: [
        { word: 'Medulla', dict: 'medulla, ae f', stem: 'medull-', decl: { ru: 'I', en: 'I' }, form: { ru: 'Nom. sg. f', en: 'Nom. sg. f' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'ossium', dict: 'os, ossis n', stem: 'oss-', decl: { ru: 'III смеш.', en: 'III mixed' }, form: { ru: 'Gen. pl. n', en: 'Gen. pl. n' }, role: { ru: 'S2', en: 'S2' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Medulla', kind: 'head', x: 84, y: 24 },
          { id: 's2', code: 'S2', word: 'ossium', kind: 'gen', x: 324, y: 24 }
        ],
        edges: [
          { from: 's1', to: 's2', label: 'Gen. pl. n (-ium)' }
        ]
      },
      note: {
        ru: 'Самый простой формат: главное S1 (Nom.) + зависимое S2 (Gen.). У os, ossis n основа oss- оканчивается на 2 согласные → III смешанный тип → Gen. pl. ossium.',
        en: 'Simplest structure: head S1 (Nom.) + dependent S2 (Gen.). Stem oss- ends in 2 consonants → III mixed → Gen. pl. ossium.'
      }
    },
    {
      id: 'kr2-apex',
      badge: { ru: 'Уровень 2 (3 слова) · цепочка S1 → S2 → S3', en: 'Level 2 (3 words) · S1 → S2 → S3 chain' },
      latin: 'Apex capitis fibulae',
      ru: 'Верхушка головки малоберцовой кости',
      en: 'Apex of head of fibula',
      rows: [
        { word: 'Apex', dict: 'apex, ĭcis m', stem: 'apĭc-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Nom. sg. m', en: 'Nom. sg. m' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'capitis', dict: 'caput, ĭtis n', stem: 'capĭt-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Gen. sg. n', en: 'Gen. sg. n' }, role: { ru: 'S2', en: 'S2' } },
        { word: 'fibulae', dict: 'fibula, ae f', stem: 'fibul-', decl: { ru: 'I', en: 'I' }, form: { ru: 'Gen. sg. f', en: 'Gen. sg. f' }, role: { ru: 'S3', en: 'S3' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Apex', kind: 'head', x: 14, y: 24 },
          { id: 's2', code: 'S2', word: 'capitis', kind: 'gen', x: 209, y: 24 },
          { id: 's3', code: 'S3', word: 'fibulae', kind: 'gen', x: 404, y: 24 }
        ],
        edges: [
          { from: 's1', to: 's2', label: 'Gen. sg. n' },
          { from: 's2', to: 's3', label: 'Gen. sg. f' }
        ]
      },
      note: {
        ru: 'Последовательная цепочка из 3 существительных: главное S1 в Nom. sg. (Apex), каждое следующее зависит от предыдущего в Gen. sg.',
        en: 'Sequential 3-noun chain: head S1 in Nom. sg. (Apex), each dependent noun in Gen. sg.'
      }
    },
    {
      id: 'kr2-apertura',
      badge: { ru: 'Уровень 3 (3 слова) · ловушка IV скл. (-us)', en: 'Level 3 (3 words) · Decl. IV (-us) overlap' },
      latin: 'Apertura aquaeductus vestibuli',
      ru: 'Апертура водопровода преддверия',
      en: 'Aperture of vestibular aqueduct',
      rows: [
        { word: 'Apertura', dict: 'apertura, ae f', stem: 'apertur-', decl: { ru: 'I', en: 'I' }, form: { ru: 'Nom. sg. f', en: 'Nom. sg. f' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'aquaeductus', dict: 'aquaeductus, us m', stem: 'aquaeduct-', decl: { ru: 'IV', en: 'IV' }, form: { ru: 'Gen. sg. m', en: 'Gen. sg. m' }, role: { ru: 'S2', en: 'S2' } },
        { word: 'vestibuli', dict: 'vestibulum, i n', stem: 'vestibul-', decl: { ru: 'II', en: 'II' }, form: { ru: 'Gen. sg. n', en: 'Gen. sg. n' }, role: { ru: 'S3', en: 'S3' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Apertura', kind: 'head', x: 14, y: 24 },
          { id: 's2', code: 'S2', word: 'aquaeductus', kind: 'gen', x: 209, y: 24 },
          { id: 's3', code: 'S3', word: 'vestibuli', kind: 'gen', x: 404, y: 24 }
        ],
        edges: [
          { from: 's1', to: 's2', label: 'Gen. sg. (IV)' },
          { from: 's2', to: 's3', label: 'Gen. sg. (II)' }
        ]
      },
      note: {
        ru: 'В IV склонении окончание -us совпадает в Nom. sg. и Gen. sg.! По позиции после Apertura слово aquaeductus стоит именно в Gen. sg. m (допустим совр. вар. aqueductus).',
        en: 'In Decl. IV, -us is identical in Nom. sg. and Gen. sg.! Following Apertura, aquaeductus is Gen. sg. m (modern variant: aqueductus).'
      }
    },
    {
      id: 'kr3-tuberositas-phalangis',
      badge: { ru: 'Уровень 4 (3 слова) · S1 → S2 ← A (в Gen. sg.)', en: 'Level 4 (3 words) · S1 → S2 ← A (in Gen. sg.)' },
      latin: 'Tuberositas phalangis distalis',
      ru: 'Бугристость дистальной фаланги',
      en: 'Tuberosity of distal phalanx',
      rows: [
        { word: 'Tuberositas', dict: 'tuberositas, ātis f', stem: 'tuberositāt-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Nom. sg. f', en: 'Nom. sg. f' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'phalangis', dict: 'phalanx, ngis f', stem: 'phalang-', decl: { ru: 'III смеш.', en: 'III mixed' }, form: { ru: 'Gen. sg. f', en: 'Gen. sg. f' }, role: { ru: 'S2', en: 'S2' } },
        { word: 'distalis', dict: 'distalis, e', stem: 'distal-', decl: { ru: 'II гр. (III гласн.)', en: 'Gr. II (III vowel)' }, form: { ru: 'Gen. sg. f', en: 'Gen. sg. f' }, role: { ru: 'A', en: 'A' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Tuberositas', kind: 'head', x: 64, y: 12 },
          { id: 's2', code: 'S2', word: 'phalangis', kind: 'gen', x: 304, y: 12 },
          { id: 'a1', code: 'A', word: 'distalis', kind: 'adj', x: 304, y: 118 }
        ],
        edges: [
          { from: 's1', to: 's2', label: 'Gen. sg. f' },
          { from: 's2', to: 'a1', label: 'Gen. sg. f' }
        ]
      },
      note: {
        ru: 'Прилагательное distalis относится к S2 (phalangis), а не к Tuberositas! Поэтому оно стоит в Gen. sg. f (у II группы на -is, -e формы Nom. sg. и Gen. sg. совпадают).',
        en: 'Adjective distalis modifies S2 (phalangis), NOT Tuberositas! Therefore it stands in Gen. sg. f.'
      }
    },
    {
      id: 'kr4-aditus',
      badge: { ru: 'Уровень 5 (4 слова) · предлог ad + Acc.', en: 'Level 5 (4 words) · preposition ad + Acc.' },
      latin: 'Aditus ad antrum mastoideum',
      ru: 'Вход в сосцевидную пещеру',
      en: 'Aditus to mastoid antrum',
      rows: [
        { word: 'Aditus', dict: 'aditus, us m', stem: 'adit-', decl: { ru: 'IV', en: 'IV' }, form: { ru: 'Nom. sg. m', en: 'Nom. sg. m' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'ad', dict: 'ad (praep. + Acc.)', stem: '—', decl: { ru: 'предлог (+ Acc.)', en: 'prep. (+ Acc.)' }, form: { ru: 'нескл.', en: 'invar.' }, role: { ru: 'praep.', en: 'prep.' } },
        { word: 'antrum', dict: 'antrum, i n', stem: 'antr-', decl: { ru: 'II', en: 'II' }, form: { ru: 'Acc. sg. n', en: 'Acc. sg. n' }, role: { ru: 'S2', en: 'S2' } },
        { word: 'mastoideum', dict: 'mastoideus, a, um', stem: 'mastoide-', decl: { ru: 'I гр. (II n)', en: 'Gr. I (II n)' }, form: { ru: 'Acc. sg. n', en: 'Acc. sg. n' }, role: { ru: 'A', en: 'A' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Aditus', kind: 'head', x: 64, y: 12 },
          { id: 's2', code: 'ad + S2', word: 'ad antrum', kind: 'prep', x: 304, y: 12 },
          { id: 'a1', code: 'A', word: 'mastoideum', kind: 'adj', x: 304, y: 118 }
        ],
        edges: [
          { from: 's1', to: 's2', label: 'ad + Acc. sg. n' },
          { from: 's2', to: 'a1', label: 'Acc. sg. n' }
        ]
      },
      note: {
        ru: 'Предлог ad всегда требует Accusativus: antrum — Acc. sg. n (для среднего рода Acc. = Nom.). Прилагательное mastoideum согласуется с antrum в Acc. sg. n.',
        en: 'Preposition ad always governs Accusative: antrum is Acc. sg. n (neuter Acc. = Nom.), and mastoideum agrees in Acc. sg. n.'
      }
    },
    {
      id: 'kr4-foramina',
      badge: { ru: 'Уровень 6 (5 слов) · контраст -a vs -ia в Nom. pl. n', en: 'Level 6 (5 words) · -a vs -ia in Nom. pl. n' },
      latin: 'Foramina sacralia pelvina et dorsalia',
      ru: 'Тазовые и дорсальные крестцовые отверстия',
      en: 'Pelvic and dorsal sacral foramina',
      rows: [
        { word: 'Foramina', dict: 'foramen, ĭnis n', stem: 'foramĭn-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Nom. pl. n', en: 'Nom. pl. n' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'sacralia', dict: 'sacralis, e', stem: 'sacrāl-', decl: { ru: 'II гр. (III гласн.)', en: 'Gr. II (III vowel)' }, form: { ru: 'Nom. pl. n', en: 'Nom. pl. n' }, role: { ru: 'A1', en: 'A1' } },
        { word: 'pelvina', dict: 'pelvinus, a, um', stem: 'pelvīn-', decl: { ru: 'I гр. (II n)', en: 'Gr. I (II n)' }, form: { ru: 'Nom. pl. n', en: 'Nom. pl. n' }, role: { ru: 'A2a', en: 'A2a' } },
        { word: 'et', dict: 'et (conj.)', stem: '—', decl: { ru: 'союз', en: 'conj.' }, form: { ru: 'нескл.', en: 'invar.' }, role: { ru: 'conj.', en: 'conj.' } },
        { word: 'dorsalia', dict: 'dorsalis, e', stem: 'dorsāl-', decl: { ru: 'II гр. (III гласн.)', en: 'Gr. II (III vowel)' }, form: { ru: 'Nom. pl. n', en: 'Nom. pl. n' }, role: { ru: 'A2b', en: 'A2b' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Foramina', kind: 'head', x: 209, y: 12 },
          { id: 'a1', code: 'A1', word: 'sacralia', kind: 'adj', x: 14, y: 118 },
          { id: 'a2a', code: 'A2', word: 'pelvina', kind: 'adj', x: 209, y: 118 },
          { id: 'a2b', code: 'A2', word: 'dorsalia', kind: 'adj', x: 404, y: 118 }
        ],
        edges: [
          { from: 's1', to: 'a1', label: 'Nom. pl. (-ia)' },
          { from: 's1', to: 'a2a', label: 'Nom. pl. (-a)' },
          { from: 's1', to: 'a2b', label: 'Nom. pl. (-ia)' }
        ],
        coord: { from: 'a2a', to: 'a2b', label: 'et' }
      },
      note: {
        ru: 'Золотой пример на окончания среднего рода мн. ч.: foramina (III согл. → -a) и pelvina (II скл. → -a), но sacralia и dorsalia (прилагательные II группы, III гласн. → -ia)!',
        en: 'Key neuter plural contrast: foramina (III cons. → -a) and pelvina (Decl. II → -a), whereas sacralia and dorsalia (Group II, III vowel → -ia)!'
      }
    },
    {
      id: 'kr4-hiatus',
      badge: { ru: 'Уровень 7 (5 слов) · цепочка + сравн. степень (III согл.)', en: 'Level 7 (5 words) · chain + comparative (III cons.)' },
      latin: 'Hiatus canalis nervi petrosi majoris',
      ru: 'Расщелина канала большого каменистого нерва',
      en: 'Hiatus of canal for greater petrosal nerve',
      rows: [
        { word: 'Hiatus', dict: 'hiatus, us m', stem: 'hiat-', decl: { ru: 'IV', en: 'IV' }, form: { ru: 'Nom. sg. m', en: 'Nom. sg. m' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'canalis', dict: 'canalis, is m', stem: 'canāl-', decl: { ru: 'III смеш.', en: 'III mixed' }, form: { ru: 'Gen. sg. m', en: 'Gen. sg. m' }, role: { ru: 'S2', en: 'S2' } },
        { word: 'nervi', dict: 'nervus, i m', stem: 'nerv-', decl: { ru: 'II', en: 'II' }, form: { ru: 'Gen. sg. m', en: 'Gen. sg. m' }, role: { ru: 'S3', en: 'S3' } },
        { word: 'petrosi', dict: 'petrosus, a, um', stem: 'petrōs-', decl: { ru: 'I гр. (II m)', en: 'Gr. I (II m)' }, form: { ru: 'Gen. sg. m', en: 'Gen. sg. m' }, role: { ru: 'A1', en: 'A1' } },
        { word: 'majoris', dict: 'major, majus (majōris)', stem: 'majōr-', decl: { ru: 'III согл. (сравн.)', en: 'III cons. (comp.)' }, form: { ru: 'Gen. sg. m', en: 'Gen. sg. m' }, role: { ru: 'A2', en: 'A2' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Hiatus', kind: 'head', x: 14, y: 12 },
          { id: 's2', code: 'S2', word: 'canalis', kind: 'gen', x: 204, y: 12 },
          { id: 's3', code: 'S3', word: 'nervi', kind: 'gen', x: 394, y: 12 },
          { id: 'a1', code: 'A1', word: 'petrosi', kind: 'adj', x: 214, y: 118 },
          { id: 'a2', code: 'A2', word: 'majoris', kind: 'adj', x: 404, y: 118 }
        ],
        edges: [
          { from: 's1', to: 's2', label: 'Gen. sg.' },
          { from: 's2', to: 's3', label: 'Gen. sg.' },
          { from: 's3', to: 'a1', label: 'Gen. sg. m' },
          { from: 's3', to: 'a2', label: 'Gen. sg. m' }
        ]
      },
      note: {
        ru: 'Две ловушки КР4 в одном термине: 1) canalis, is m — равносложное III смеш.; 2) major, majus — сравнительная степень III СОГЛАСНОГО (не гласного!), согласуется с S3 (nervi) → majoris.',
        en: 'Two classic KR4 traps: (1) canalis, is m is parisyllabic III mixed; (2) major, majus is comparative III CONSONANT (not vowel!), agreeing with S3 (nervi) → majoris.'
      }
    },
    {
      id: 'kr4-musculi',
      badge: { ru: 'Уровень 8 (5 слов) · приложение + однородные Gen.', en: 'Level 8 (5 words) · apposition + coordinated Gen.' },
      latin: 'Musculi rotatores cervicis et thoracis',
      ru: 'Мышцы-вращатели шеи и груди',
      en: 'Rotator muscles of neck and thorax',
      rows: [
        { word: 'Musculi', dict: 'musculus, i m', stem: 'muscul-', decl: { ru: 'II', en: 'II' }, form: { ru: 'Nom. pl. m', en: 'Nom. pl. m' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'rotatores', dict: 'rotator, ōris m', stem: 'rotatōr-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Nom. pl. m', en: 'Nom. pl. m' }, role: { ru: 'S_app (прилож.)', en: 'S_app (app.)' } },
        { word: 'cervicis', dict: 'cervix, īcis f', stem: 'cervīc-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Gen. sg. f', en: 'Gen. sg. f' }, role: { ru: 'S2a', en: 'S2a' } },
        { word: 'et', dict: 'et (conj.)', stem: '—', decl: { ru: 'союз', en: 'conj.' }, form: { ru: 'нескл.', en: 'invar.' }, role: { ru: 'conj.', en: 'conj.' } },
        { word: 'thoracis', dict: 'thorax, ācis m', stem: 'thorāc-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Gen. sg. m', en: 'Gen. sg. m' }, role: { ru: 'S2b', en: 'S2b' } }
      ],
      diagram: {
        nodes: [
          { id: 's1', code: 'S1', word: 'Musculi', kind: 'head', x: 209, y: 12 },
          { id: 'a1', code: 'S_app / A', word: 'rotatores', kind: 'adj', x: 14, y: 118 },
          { id: 's2a', code: 'S2', word: 'cervicis', kind: 'gen', x: 209, y: 118 },
          { id: 's2b', code: 'S2', word: 'thoracis', kind: 'gen', x: 404, y: 118 }
        ],
        edges: [
          { from: 's1', to: 'a1', label: 'Nom. pl. m' },
          { from: 's1', to: 's2a', label: 'Gen. sg.' },
          { from: 's1', to: 's2b', label: 'Gen. sg.' }
        ],
        coord: { from: 's2a', to: 's2b', label: 'et' }
      },
      note: {
        ru: 'rotator, ōris m — существительное III согл. склонения в роли согласованного приложения при Musculi (Nom. pl. m). Оба слова cervicis et thoracis — однородные несогласованные определения в Gen. sg.',
        en: 'rotator, ōris m is a Decl. III cons. noun acting as an agreed apposition to Musculi (Nom. pl. m). cervicis and thoracis are coordinated non-agreed Gen. sg. attributes.'
      }
    }
  ];

  // Cumulative KR1–KR4, Clinical KR & Chem/Rx Slide Practice Bank (52 verified items: 36 Sem 1 + 16 Sem 2)
  // Every item has: lessonId (prerequisite lesson link), sourceTag (honest provenance),
  // per-option wrongWhy (MCQ) or diagnostic mistakeHints (input), and full RU/EN feedback!
  const EXERCISES = [
    // --- KR1: Phonetics, Syllables, Quantity, Stress (8 items) ---
    {
      id: 'kr1-01', module: 'kr1', lessonId: '1.4', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'На какой слог с конца падает ударение в слове vertebra (позвонок)?', en: 'Which syllable from the end is stressed in vertebra?' },
      hint: { ru: 'Посмотрите на сочетание согласных -br- после 2-го слога -te-.', en: 'Check the consonant cluster -br- after the penultimate -te-.' },
      options: [
        {
          id: 'a',
          label: { ru: '2-й с конца (ver-té-bra) — два согласных после e', en: '2nd from end (ver-té-bra) — two consonants after e' },
          wrongWhy: { ru: 'Обычно 2 согласных удлиняют слог, но br — это исключение muta cum liquida (смычный b + плавный r): оно НЕ делает -tĕ- долгим!', en: 'Usually 2 consonants lengthen a syllable, but br is muta cum liquida (stop b + liquid r), so -tĕ- stays short!' }
        },
        { id: 'b', label: { ru: '3-й с конца (vér-te-bra) — muta cum liquida не удлиняет слог', en: '3rd from end (vér-te-bra) — muta cum liquida does not lengthen' } },
        {
          id: 'c',
          label: { ru: '1-й с конца (ver-te-brá)', en: '1st from end (ver-te-brá)' },
          wrongWhy: { ru: 'По закону предпоследнего слога (Урок 1.5) ударение в латинском слове НИКОГДА не падает на 1-й (последний) слог.', en: 'By the Penultimate Law (Lesson 1.5), Latin stress NEVER falls on the last syllable.' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'br — сочетание muta cum liquida (смычный b + плавный r): слог -tĕ- остаётся кратким → ударение переносится на 3-й слог с конца (vér-tĕ-bra).',
        en: 'br is muta cum liquida (stop b + liquid r): penultimate -tĕ- stays short → stress shifts to the 3rd from end (vér-tĕ-bra).'
      }
    },
    {
      id: 'kr1-02', module: 'kr1', lessonId: '1.4', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'Почему в слове arteria ударение падает на 3-й слог с конца (artéria)?', en: 'Why does arteria place stress on the 3rd syllable from the end (artéria)?' },
      hint: { ru: 'Какая буква стоит сразу после i во 2-м слоге с конца?', en: 'What letter immediately follows i in the penultimate syllable?' },
      options: [
        {
          id: 'a',
          label: { ru: 'Сочетание ia — это дифтонг', en: 'ia is a diphthong' },
          wrongWhy: { ru: 'В латыни ровно 4 дифтонга: ae, oe, au, eu (Урок 1.2). Сочетание ia — два отдельных слога (-rĭ-a).', en: 'Latin has only 4 diphthongs: ae, oe, au, eu (Lesson 1.2). ia forms two separate syllables (-rĭ-a).' }
        },
        {
          id: 'b',
          label: { ru: 'В латинском все слова на -ia имеют ударение на 3-й слог', en: 'All -ia words take antepenultimate stress' },
          wrongWhy: { ru: 'Причина не в «магическом окончании», а в конкретном правиле долготы: гласный i перед гласным a краток по положению (есть греческие исключения с долгим ī вроде therapīa).', en: 'The reason is the positional quantity rule: vowel i before vowel a is short by position (Greek loans like therapīa can even stay long).' }
        },
        { id: 'c', label: { ru: 'Гласный перед гласным (i перед a) краток по положению', en: 'Vowel before vowel (i before a) is short by position' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Во 2-м слоге -rĭ- гласный i стоит перед гласным a → слог краток по положению, поэтому ударение уходит на 3-й слог (ar-té-rĭ-a).',
        en: 'In penultimate -rĭ-, vowel i stands before vowel a → short by position, shifting stress to the 3rd from end (ar-té-rĭ-a).'
      }
    },
    {
      id: 'kr1-03', module: 'kr1', lessonId: '1.3', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Сколько слогов в слове aquaeductus?', en: 'How many syllables are in aquaeductus?' },
      hint: { ru: 'Помните: qu — один согласный звук [кв], а ae — дифтонг [э].', en: 'Remember: qu is consonantal [kv] and ae is a single diphthong.' },
      options: [
        { id: 'a', label: { ru: '4 слога (a-quae-dúc-tus)', en: '4 syllables (a-quae-dúc-tus)' } },
        {
          id: 'b',
          label: { ru: '5 слогов (a-qua-e-duc-tus)', en: '5 syllables (a-qua-e-duc-tus)' },
          wrongWhy: { ru: 'Вы разбили дифтонг ae на два слога! Без тремы (¨) ae всегда образует ОДИН слог: -quae-.', en: 'You split diphthong ae into two syllables! Without trema, ae is ONE syllable: -quae-.' }
        },
        {
          id: 'c',
          label: { ru: '6 слогов (a-qu-a-e-duc-tus)', en: '6 syllables (a-qu-a-e-duc-tus)' },
          wrongWhy: { ru: 'Буква u в qu — согласный [в] (не слог!), а дифтонг ae — 1 слог → вместе они дают один слог -quae-.', en: 'u in qu is consonantal [v] (not a syllable) and ae is 1 diphthong → together one syllable -quae-.' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'u после q не образует слога, дифтонг ae даёт один слог → a-quae-dúc-tus (4 слога, ударение на -dúc- из-за -ct-).',
        en: 'u in qu is non-syllabic and ae is a single diphthong → a-quae-dúc-tus (4 syllables; -dúc- is stressed before -ct-).'
      }
    },
    {
      id: 'kr1-04', module: 'kr1', lessonId: '1.5', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Выберите правильное ударение в слове ligamentum:', en: 'Choose the correct stress for ligamentum:' },
      hint: { ru: 'Посмотрите на согласные после гласного e во 2-м слоге с конца.', en: 'Check the consonants following the penultimate vowel e.' },
      options: [
        {
          id: 'a',
          label: { ru: 'li-gá-men-tum', en: 'li-gá-men-tum' },
          wrongWhy: { ru: 'Вы перенесли ударение на 3-й слог, но 2-й слог -men- закрыт двумя согласными nt → он ДОЛГИЙ по положению и сам принимает ударение!', en: 'Penultimate -men- is followed by two consonants nt → it is LONG by position and keeps the stress!' }
        },
        { id: 'b', label: { ru: 'li-ga-mén-tum', en: 'li-ga-mén-tum' } },
        {
          id: 'c',
          label: { ru: 'lí-ga-men-tum', en: 'lí-ga-men-tum' },
          wrongWhy: { ru: 'Слог li — это 4-й с конца! В латинском ударение НИКОГДА не ставится дальше 3-го слога с конца.', en: 'li is 4th from the end! Latin stress never moves further back than the 3rd from end.' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'Два согласных nt после e делают 2-й слог с конца долгим по положению → li-ga-mén-tum.',
        en: 'Two consonants nt after e make the penultimate syllable long by position → li-ga-mén-tum.'
      }
    },
    {
      id: 'kr1-05', module: 'kr1', lessonId: '1.5', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Выберите правильное слогоделение и ударение в слове mastoideus (сосцевидный):', en: 'Choose the correct syllabification and stress for mastoideus (mastoid):' },
      hint: { ru: 'Сочетание st делится между слогами (mas-to-), а 2-й слог -de- стоит перед гласным u.', en: 'st splits across syllables (mas-to-), and penultimate -de- stands before vowel u.' },
      options: [
        {
          id: 'a',
          label: { ru: 'mas-to-i-dé-us (на e)', en: 'mas-to-i-dé-us (on e)' },
          wrongWhy: { ru: 'Во 2-м слоге -de- гласная e стоит перед гласной u → по правилу 1.4 слог КРАТКИЙ, ударение уходит на 3-й слог (-ī́-).', en: 'Penultimate -de- stands before vowel u → short by Rule 1.4, shifting stress to the 3rd from end (-ī́-).' }
        },
        {
          id: 'b',
          label: { ru: 'mas-tó-i-de-us (на o)', en: 'mas-tó-i-de-us (on o)' },
          wrongWhy: { ru: 'Слог -to- — это 4-й с конца! В латинском ударение не падает дальше 3-го слога с конца.', en: '-to- is 4th from the end! Latin stress never lands further back than the 3rd syllable.' }
        },
        { id: 'c', label: { ru: 'mas-to-ī\u0301-dĕ-us (на i)', en: 'mas-to-ī\u0301-dĕ-us (on i)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'st делится как mas-to-, а 2-й слог -dĕ- краток перед гласным u → ударение падает на 3-й слог с конца (-ī́-, [мастоИдэус]).',
        en: 'st splits as mas-to-, and penultimate -dĕ- is short before u → stress shifts to the 3rd syllable from the end (-ī́-).'
      }
    },
    {
      id: 'kr1-06', module: 'kr1', lessonId: '1.5', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Какой слог ударный в слове tuberositas (бугристость)?', en: 'Which syllable is stressed in tuberositas?' },
      hint: { ru: 'Суффикс -ĭtas имеет краткий i во 2-м слоге с конца.', en: 'The suffix -ĭtas has a short penultimate -ĭ-.' },
      options: [
        { id: 'a', label: { ru: 'tu-be-ró-sĭ-tas (3-й с конца)', en: 'tu-be-ró-sĭ-tas (3rd from end)' } },
        {
          id: 'b',
          label: { ru: 'tu-be-ro-sí-tas (2-й с конца)', en: 'tu-be-ro-sí-tas (2nd from end)' },
          wrongWhy: { ru: 'Суффикс -ĭtas всегда имеет КРАТКИЙ гласный i во 2-м слоге (Урок 1.4), поэтому ударение уходит на 3-й слог (-ró-).', en: 'Suffix -ĭtas always has a SHORT penultimate i (Lesson 1.4), so stress shifts to the 3rd from end (-ró-).' }
        },
        {
          id: 'c',
          label: { ru: 'tu-bé-ro-si-tas (4-й с конца)', en: 'tu-bé-ro-si-tas (4th from end)' },
          wrongWhy: { ru: 'На 4-й слог с конца латинское ударение НИКОГДА не ставится! При кратком 2-м слоге оно падает на 3-й (-ró-).', en: 'Latin stress NEVER falls on the 4th syllable from the end! A short penultimate sends stress to the 3rd (-ró-).' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'В латинском ударение никогда не падает дальше 3-го слога с конца. Так как -sĭ- краткий, ударение стоит на 3-м слоге: tu-be-ró-sĭ-tas.',
        en: 'Latin stress never goes further back than the 3rd syllable from the end. Since -sĭ- is short, stress falls on -ró-.'
      }
    },
    {
      id: 'kr1-07', module: 'kr1', lessonId: '1.4', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'В каком слове 2-й слог с конца ДОЛГИЙ по природе?', en: 'In which word is the penultimate syllable LONG by nature?' },
      hint: { ru: 'Вспомните таблицу суффиксов из Урока 1.4: -ūr- против -bŭl- и -ĭt- (-ĭtas).', en: 'Recall the Lesson 1.4 suffix table: -ūr- vs -bŭl- and -ĭt- (-ĭtas).' },
      options: [
        {
          id: 'a',
          label: { ru: 'fibula', en: 'fibula' },
          wrongWhy: { ru: 'Суффикс -bŭl- (как и -ŭl-) всегда КРАТКИЙ по природе → fíbŭla.', en: 'Suffix -bŭl- (like -ŭl-) is always SHORT by nature → fíbŭla.' }
        },
        { id: 'b', label: { ru: 'apertura', en: 'apertura' } },
        {
          id: 'c',
          label: { ru: 'cavitas', en: 'cavitas' },
          wrongWhy: { ru: 'Суффикс -ĭtas всегда имеет КРАТКИЙ i во 2-м слоге → cávĭtas.', en: 'Suffix -ĭtas always has a SHORT penultimate i → cávĭtas.' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'Суффикс -ūr- всегда долог (apertū́ra), а суффиксы -bŭl- (fíbŭla) и -ĭtas (cávĭtas) краткие.',
        en: 'Suffix -ūr- is always long (apertū́ra), whereas -bŭl- (fíbŭla) and -ĭtas (cávĭtas) are short.'
      }
    },
    {
      id: 'kr1-08', module: 'kr1', lessonId: '1.2', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'Как читается диграф ch и буква c перед e в словах brachium / cervix?', en: 'How are digraph ch and letter c before e pronounced in brachium / cervix?' },
      hint: { ru: 'Вспомните Уроки 1.1 и 1.2: ch = [х], c перед e, i, y, ae, oe = [ц].', en: 'Recall Lessons 1.1 & 1.2: ch = [kh/h], c before e, i, y, ae, oe = [ts].' },
      options: [
        {
          id: 'a',
          label: { ru: 'ch = [ч], c перед e = [к]', en: 'ch = [ch], c before e = [k]' },
          wrongWhy: { ru: 'В медицинской латыни ch никогда не даёт [ч] (это греческий диграф [х]), а c перед e смягчается в [ц].', en: 'Medical Latin ch is never [ch] (it is [kh]), and c before e reads [ts].' }
        },
        {
          id: 'b',
          label: { ru: 'ch = [к], c перед e = [с]', en: 'ch = [k], c before e = [s]' },
          wrongWhy: { ru: 'Это английское влияние! В медицинской латыни ch = [х] (брахиум), а c перед e = [ц] (цэрвикс).', en: 'That is English reading! Medical Latin uses ch = [kh] and c before e = [ts].' }
        },
        { id: 'c', label: { ru: 'ch = [х] (брахиум), c перед e = [ц] (цэрвикс)', en: 'ch = [kh/h] (brachium), c before e = [ts] (cervix)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Греческий диграф ch всегда читается [х], а c перед e, i, y, ae, oe — как [ц].',
        en: 'Greek digraph ch is pronounced [kh/h], and c before e, i, y, ae, oe is pronounced [ts] in Russian/Central European medical Latin.'
      }
    },

    // --- KR2: Nouns Declensions I–V, Dictionary Forms, Stems, III Subtypes (8 items) ---
    {
      id: 'kr2-01', module: 'kr2', lessonId: '2.2', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'К какому склонению относятся слова bulbus (bulbi), corpus (corporis), arcus (arcus)?', en: 'Which declensions do bulbus (bulbi), corpus (corporis), and arcus (arcus) belong to?' },
      hint: { ru: 'Склонение определяется строго по окончанию Gen. sg. (-ae, -i, -is, -us, -ei)!', en: 'Declension is determined strictly by the Gen. sg. ending (-ae, -i, -is, -us, -ei)!' },
      options: [
        { id: 'a', label: { ru: 'II · III · IV', en: 'II · III · IV' } },
        {
          id: 'b',
          label: { ru: 'Все II (все на -us)', en: 'All II (all end in -us)' },
          wrongWhy: { ru: 'Ловушка -us! На -us в Nom. sg. оканчиваются слова II, III и IV склонений — всегда смотрите на Gen. sg. (-i, -is, -us).', en: 'The -us trap! Nom. sg. -us occurs in Declensions II, III, and IV — always check Gen. sg.!' }
        },
        {
          id: 'c',
          label: { ru: 'II · IV · IV', en: 'II · IV · IV' },
          wrongWhy: { ru: 'У corpus форма Gen. sg. — corporis (оканчивается на -is), а -is — это безошибочный признак III склонения, не IV.', en: 'corpus has Gen. sg. corporis (-is), which strictly marks Declension III, not IV.' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Нельзя угадывать склонение по -us в Nom. sg.: bulbi (-i → II), corporis (-is → III), arcus (-us → IV).',
        en: 'Never guess by Nom. sg. -us: bulbi (-i → II), corporis (-is → III), arcus (-us → IV).'
      }
    },
    {
      id: 'kr2-02', module: 'kr2', lessonId: '2.4', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Определите тип III склонения для dens, dentis m и phalanx, phalangis f:', en: 'Identify the Declension III subtype for dens, dentis m and phalanx, phalangis f:' },
      hint: { ru: 'Посчитайте число согласных перед -is в Gen. sg. (de-nt-is, phala-ng-is).', en: 'Count the consonants right before -is in Gen. sg. (de-nt-is, phala-ng-is).' },
      options: [
        {
          id: 'a',
          label: { ru: 'Согласный (Gen. pl. -um)', en: 'Consonant (Gen. pl. -um)' },
          wrongWhy: { ru: 'Согласный тип бывает при ОДНОЙ согласной на конце основы, а здесь перед -is стоят по ДВЕ согласных (nt и ng) → III смешанный!', en: 'Consonant subtype has ONE stem-final consonant; here TWO consonants precede -is (nt, ng) → III mixed!' }
        },
        { id: 'b', label: { ru: 'Смешанный (Gen. pl. -ium: dentium, phalangium)', en: 'Mixed (Gen. pl. -ium: dentium, phalangium)' } },
        {
          id: 'c',
          label: { ru: 'Гласный (Abl. sg. -i)', en: 'Vowel (Abl. sg. -i)' },
          wrongWhy: { ru: 'К III гласному из существительных относятся ср. род на -e, -al, -ar, греч. -is, -is f и редкие исключения вроде febris/sitis. dens (m) и phalanx (f) идут по III смешанному.', en: 'III vowel covers neuter -e, -al, -ar nouns, Greek -is, -is f, and rare exceptions like febris/sitis. dens (m) and phalanx (f) are III mixed.' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'Основа оканчивается на 2 согласные (nt, ng) → III смешанный тип: Abl. sg. -e, но Gen. pl. -ium!',
        en: 'The stem ends in two consonants (nt, ng) → Declension III mixed: Abl. sg. -e, but Gen. pl. -ium!'
      }
    },
    {
      id: 'kr2-03', module: 'kr2', lessonId: '2.2', sourceTag: 'recovered_kr_model', kind: 'input',
      prompt: { ru: 'Запишите практическую основу существительного foramen, foraminis n (без дефиса):', en: 'Type the practical stem of foramen, foraminis n (without hyphen):' },
      hint: { ru: 'Отбросьте окончание -is от формы Gen. sg. (foraminis).', en: 'Remove the Gen. sg. ending -is from foraminis.' },
      accepted: ['foramin'],
      displayAnswer: 'foramin-',
      mistakeHints: [
        { match: 'foramen', why: { ru: 'Вы взяли Nom. sg. (foramen)! Практическая основа всегда образуется от Gen. sg. (foraminis) путём снятия -is → foramin.', en: 'You typed Nom. sg.! Always drop -is from Gen. sg. (foraminis) → foramin.' } },
        { match: 'foraminis', why: { ru: 'Окончание -is нужно отбросить: foraminis − is = foramin.', en: 'Drop the -is ending: foraminis − is = foramin.' } }
      ],
      explain: {
        ru: 'Практическая основа = Gen. sg. без окончания: foraminis − is = foramin-.',
        en: 'Practical stem = Gen. sg. minus its ending: foraminis − is = foramin-.'
      }
    },
    {
      id: 'kr2-04', module: 'kr2', lessonId: '2.4', sourceTag: 'recovered_kr_model', kind: 'input',
      prompt: { ru: 'Допишите окончание: Medulla oss___ («костный мозг» — букв. мозг костей, Gen. pl. от os, ossis n). Введите полное слово:', en: 'Complete the form: Medulla oss___ ("bone marrow" — Gen. pl. of os, ossis n). Type the full word:' },
      hint: { ru: 'В основе oss- две согласные s → Gen. pl. III смешанного типа (-ium).', en: 'Stem oss- ends in two consonants → III mixed Gen. pl. (-ium).' },
      accepted: ['ossium'],
      displayAnswer: 'ossium',
      mistakeHints: [
        { match: 'ossum', why: { ru: 'Две согласные ss на конце основы дают III смешанный тип → Gen. pl. оканчивается на -ium (ossium), а не -um.', en: 'Double ss at stem end means III mixed → Gen. pl. takes -ium (ossium), not -um.' } },
        { match: 'ossa', why: { ru: 'ossa — это Nom. pl. («кости»), а «мозг костей» требует Gen. pl. → ossium.', en: 'ossa is Nom. pl. ("bones"); "marrow of bones" needs Gen. pl. → ossium.' } }
      ],
      explain: {
        ru: 'os, ossis n в Gen. pl. имеет окончание -ium → Medulla ossium (при этом Nom. pl. — ossa).',
        en: 'os, ossis n takes -ium in Gen. pl. → Medulla ossium (while Nom. pl. is ossa).'
      }
    },
    {
      id: 'kr2-05', module: 'kr2', lessonId: '2.4', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'В чём грамматическая особенность существительного vas, vasis n (сосуд)?', en: 'What is the grammatical irregularity of vas, vasis n (vessel)?' },
      hint: { ru: 'Сравните единственное и множественное число (vasa, vasorum).', en: 'Compare singular vs plural forms (vasa, vasorum).' },
      options: [
        {
          id: 'a',
          label: { ru: 'Несклоняемое существительное', en: 'Indeclinable noun' },
          wrongWhy: { ru: 'vas прекрасно склоняется (vas, vasis, vasa, vasorum), но меняет склонение во множественном числе.', en: 'vas declines fully (vas, vasis, vasa, vasorum), but switches declension in the plural.' }
        },
        {
          id: 'b',
          label: { ru: 'Во pl. склоняется по IV скл. (vasua)', en: 'Decl. IV in plural (vasua)' },
          wrongWhy: { ru: 'Окончание -ua бывает в IV скл. (cornua), а vas во мн. ч. переходит во II склонение: vasa, vasorum, vasis.', en: '-ua is Decl. IV (cornua); vas switches to Declension II in the plural: vasa, vasorum, vasis.' }
        },
        { id: 'c', label: { ru: 'В sg. склоняется по III скл., а во pl. — по II скл. (vasa, vasorum, vasis)', en: 'Decl. III in singular, but Decl. II in plural (vasa, vasorum, vasis)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'vas, vasis n — гетероклит: sg. по III скл. (vas, vasis, vasi, vas, vase), pl. по II скл. (vasa, vasorum, vasis).',
        en: 'vas, vasis n is a heteroclite: Decl. III in sg., Decl. II in pl. (vasa, vasorum, vasis).'
      }
    },
    {
      id: 'kr2-06', module: 'kr2', lessonId: '2.4', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Укажите верный грамматический разбор термина Cavitates dentis (полости зуба):', en: 'Choose the exact morphological parse of Cavitates dentis (cavities of tooth):' },
      hint: { ru: 'cavitas, atis f (III согл.) + dens, dentis m (III смеш.).', en: 'cavitas, atis f (III cons.) + dens, dentis m (III mixed).' },
      options: [
        { id: 'a', label: { ru: 'Nom. pl. f (III согл.) + Gen. sg. m (III смеш.)', en: 'Nom. pl. f (III cons.) + Gen. sg. m (III mixed)' } },
        {
          id: 'b',
          label: { ru: 'Nom. sg. f (V) + Gen. sg. m (III согл.)', en: 'Nom. sg. f (V) + Gen. sg. m (III cons.)' },
          wrongWhy: { ru: 'cavitas, ātis f — III скл. (не V), и окончание -es здесь даёт Nom. pl. («полостИ»). А dens, dentis m имеет 2 согласные nt → III смеш.', en: 'cavitas, ātis f is Decl. III (not V) and -es is Nom. pl. ("cavities"). dens, dentis m has 2 stem consonants nt → III mixed.' }
        },
        {
          id: 'c',
          label: { ru: 'Nom. pl. n (III гласн.) + Nom. sg. m (III смеш.)', en: 'Nom. pl. n (III vowel) + Nom. sg. m (III mixed)' },
          wrongWhy: { ru: 'cavitas — женского рода (f), не среднего; а dentis («зуба») стоит в Gen. sg., не Nom. sg. (Nom. sg. = dens).', en: 'cavitas is feminine (f), not neuter; dentis ("of tooth") is Gen. sg., not Nom. sg. (dens).' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'cavitates — Nom. pl. f от cavitas, atis f (III согл.); dentis — Gen. sg. m от dens, dentis m (III смеш.).',
        en: 'cavitates is Nom. pl. f of cavitas, atis f (III cons.); dentis is Gen. sg. m of dens, dentis m (III mixed).'
      }
    },
    {
      id: 'kr2-07', module: 'kr2', lessonId: '2.4', sourceTag: 'recovered_kr_model', kind: 'input',
      prompt: { ru: 'Заполните пропуск по переводу: «Верхушка головки малоберцовой кости» — Apex cap___ fibulae (введите полное 2-е слово):', en: 'Fill in the form from translation: "Apex of the head of fibula" — Apex cap___ fibulae (type full 2nd word):' },
      hint: { ru: 'caput, capitis n — поставьте в Gen. sg.', en: 'caput, capitis n — put it in Gen. sg.' },
      accepted: ['capitis'],
      displayAnswer: 'capitis',
      mistakeHints: [
        { match: 'caputis', why: { ru: 'В Gen. sg. у caput, ĭtis n гласный u чередуется с i → capitis (не caputis).', en: 'caput, ĭtis n shifts u to i in Gen. sg. → capitis (not caputis).' } },
        { match: 'caput', why: { ru: 'caput — Nom. sg. («головка»), а после Apex нужен Gen. sg. («головки») → capitis.', en: 'caput is Nom. sg.; after Apex we need Gen. sg. ("of head") → capitis.' } }
      ],
      explain: {
        ru: 'От caput, capitis n форма Gen. sg. — capitis: Apex capitis fibulae.',
        en: 'Gen. sg. of caput, capitis n is capitis: Apex capitis fibulae.'
      }
    },
    {
      id: 'kr2-08', module: 'kr2', lessonId: '2.2', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Какой род, склонение и основа у слова chiasma (перекрёст)?', en: 'What are the gender, declension, and stem of chiasma (chiasm)?' },
      hint: { ru: 'Греческие термины на -ma (-oma, -ema) всегда имеют одну и ту же модель.', en: 'Greek medical nouns in -ma follow one fixed pattern.' },
      options: [
        {
          id: 'a',
          label: { ru: 'chiasma, chiasmae f · I скл. · основа chiasm-', en: 'chiasma, chiasmae f · Decl. I · stem chiasm-' },
          wrongWhy: { ru: 'Ложная похожесть на I склонение! Греческие термины на -ma всегда среднего рода III скл. на -matis (основа chiasmat-).', en: 'False Decl. I lookalike! Greek nouns in -ma are ALWAYS neuter Decl. III in -matis (stem chiasmat-).' }
        },
        { id: 'b', label: { ru: 'chiasma, chiasmatis n · III согл. · основа chiasmat-', en: 'chiasma, chiasmatis n · III cons. · stem chiasmat-' } },
        {
          id: 'c',
          label: { ru: 'chiasma, chiasmatis f · III смеш. · основа chiasmat-', en: 'chiasma, chiasmatis f · III mixed · stem chiasmat-' },
          wrongWhy: { ru: 'Две ошибки: род у греческих -ma всегда средний (n), и перед -is стоит всего ОДНА согласная t → III согласный, не смешанный.', en: 'Two errors: Greek -ma nouns are neuter (n), and only ONE consonant t precedes -is → III consonant, not mixed.' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'Греческие существительные на -ma (chiasma, systema, stroma, diaphragma) — всегда среднего рода III согласного склонения на -matis!',
        en: 'Greek nouns in -ma (chiasma, systema, stroma, diaphragma) are ALWAYS neuter Declension III consonant (-matis)!'
      }
    },

    // --- KR3: Adjectives I/II, Comparatives & Phrase Declension (8 items) ---
    {
      id: 'kr3-01', module: 'kr3', lessonId: '3.4', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'По какому типу III склонения склоняются прилагательные сравнительной степени (anterior, ius; major, majus)?', en: 'Which Declension III subtype do comparative adjectives (anterior, ius; major, majus) follow?' },
      hint: { ru: 'Не путайте их с прилагательными II группы положительной степени!', en: 'Do NOT confuse them with positive Group II adjectives!' },
      options: [
        {
          id: 'a',
          label: { ru: 'III гласный (Abl. sg. -i, Nom. pl. n -ia, Gen. pl. -ium)', en: 'III vowel (Abl. sg. -i, Nom. pl. n -ia, Gen. pl. -ium)' },
          wrongWhy: { ru: 'Это самая частая ловушка КР3! По III гласному идут положительные прилагательные II группы (sacralis), а сравнительная степень — ВСЕГДА по III согласному!', en: 'Classic KR3 trap! Positive Group II adjectives follow III vowel, whereas comparatives ALWAYS decline as III CONSONANT!' }
        },
        {
          id: 'b',
          label: { ru: 'II склонение (как bonus, a, um)', en: 'Declension II (like bonus, a, um)' },
          wrongWhy: { ru: 'По I–II склонениям идёт ПРЕВОСХОДНАЯ степень (maximus, a, um), а сравнительная (Gen. -iōris) — III согласное.', en: 'Superlatives (maximus, a, um) follow Decl. I–II; comparatives (Gen. -iōris) follow III consonant.' }
        },
        { id: 'c', label: { ru: 'III согласный (Abl. sg. -e, Nom. pl. n -a, Gen. pl. -um)', en: 'III consonant (Abl. sg. -e, Nom. pl. n -a, Gen. pl. -um)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Критическое правило КР3/КР4: сравнительная степень (-ior, -ius, Gen. -iōris) ВСЕГДА склоняется по III согласному типу (majora, majorum, majore)!',
        en: 'Critical KR3/KR4 rule: comparatives (-ior, -ius, Gen. -iōris) ALWAYS decline as III CONSONANT (majora, majorum, majore)!'
      }
    },
    {
      id: 'kr3-02', module: 'kr3', lessonId: '3.3', sourceTag: 'recovered_kr_model', kind: 'input',
      prompt: { ru: 'Поставьте словосочетание os trapezoideum (трапециевидная кость) в Gen. pl. (родительный падеж мн. ч.):', en: 'Put the phrase os trapezoideum (trapezoid bone) into Gen. pl.:' },
      hint: { ru: 'os, ossis n → III смеш. (-ium); trapezoideus, a, um → II скл. (-orum).', en: 'os, ossis n → III mixed (-ium); trapezoideus, a, um → Decl. II (-orum).' },
      accepted: ['ossium trapezoideorum'],
      displayAnswer: 'ossium trapezoideorum',
      mistakeHints: [
        { match: 'ossum trapezoideorum', why: { ru: 'В основе oss- две согласные → III смеш. даёт -ium (ossium), не -um!', en: 'Double ss in stem oss- → III mixed takes -ium (ossium), not -um!' } },
        { match: 'ossium trapezoideum', why: { ru: 'trapezoideus, a, um относится к I группе (II скл.), где Gen. pl. = -orum (trapezoideorum).', en: 'trapezoideus, a, um is Group I (Decl. II), whose Gen. pl. is -orum (trapezoideorum).' } }
      ],
      explain: {
        ru: 'os, ossis n в Gen. pl. → ossium; trapezoideus, a, um в Gen. pl. n → trapezoideorum.',
        en: 'os, ossis n in Gen. pl. → ossium; trapezoideus, a, um in Gen. pl. n → trapezoideorum.'
      }
    },
    {
      id: 'kr3-03', module: 'kr3', lessonId: '3.3', sourceTag: 'recovered_kr_model', kind: 'input',
      prompt: { ru: 'Поставьте os trapezoideum в Nom. pl. (именительный падеж мн. ч.):', en: 'Put os trapezoideum into Nom. pl.:' },
      hint: { ru: 'Средний род мн. ч.: os → ossa; trapezoideum → -a.', en: 'Neuter plural: os → ossa; trapezoideum → -a.' },
      accepted: ['ossa trapezoidea'],
      displayAnswer: 'ossa trapezoidea',
      mistakeHints: [
        { match: 'ossia trapezoidea', why: { ru: 'Хотя os, ossis n даёт Gen. pl. ossium, в Nom. pl. у III смешанного типа окончание -a (ossa, НЕ ossia)!', en: 'Even though Gen. pl. is ossium, III mixed neuter Nom. pl. is -a (ossa, NOT ossia)!' } },
        { match: 'ossa trapezoidei', why: { ru: 'os среднего рода (n), поэтому во II скл. прилагательное получает -a (trapezoidea), а не мужское -i.', en: 'os is neuter (n), so Decl. II adjective takes -a (trapezoidea), not masculine -i.' } }
      ],
      explain: {
        ru: 'Nom. pl. от os, ossis n — ossa (III смеш. на -a), от trapezoideus, a, um (II n) — trapezoidea.',
        en: 'Nom. pl. of os, ossis n is ossa, and of trapezoideus, a, um (Decl. II n) is trapezoidea.'
      }
    },
    {
      id: 'kr3-04', module: 'kr3', lessonId: '3.1', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Согласуйте правильно: «наружный слуховой проход» (meatus, us m + acusticus, a, um + externus, a, um):', en: 'Choose the correctly agreed phrase for "external acoustic meatus":' },
      hint: { ru: 'meatus, us — мужского рода IV склонения; прилагательные I группы берут мужское окончание II склонения.', en: 'meatus, us is masculine Decl. IV; Group I adjectives take masculine Decl. II endings.' },
      options: [
        { id: 'a', label: { ru: 'Meatus acusticus externus', en: 'Meatus acusticus externus' } },
        {
          id: 'b',
          label: { ru: 'Meatus acustica externa', en: 'Meatus acustica externa' },
          wrongWhy: { ru: 'Окончание -a — женский род (f), а meatus, us m в словаре мужского рода (m) → нужны мужские окончания -us.', en: '-a is feminine (f), whereas meatus, us m is masculine (m) → use masculine -us.' }
        },
        {
          id: 'c',
          label: { ru: 'Meatus acusticum externum', en: 'Meatus acusticum externum' },
          wrongWhy: { ru: '-um — средний род (n), а meatus, us m — мужского рода (m) → acusticus externus.', en: '-um is neuter (n), while meatus, us m is masculine (m) → acusticus externus.' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Прилагательное согласуется с существительным в роде, числе и падеже (не обязательно в склонении!): meatus (m, IV) + acusticus (m, II) + externus (m, II).',
        en: 'Adjectives agree in gender, number, and case (not necessarily declension!): meatus (m, IV) + acusticus (m, II) + externus (m, II).'
      }
    },
    {
      id: 'kr3-05', module: 'kr3', lessonId: '3.2', sourceTag: 'recovered_kr_model', kind: 'input',
      prompt: { ru: 'Согласуйте во мн. ч. Nom. pl.: «локтевые нервы» (nervus, i m + ulnaris, e):', en: 'Agree in Nom. pl.: "ulnar nerves" (nervus, i m + ulnaris, e):' },
      hint: { ru: 'nervus (II m, Nom. pl. -i) + ulnaris (III гласн. m/f, Nom. pl. -es).', en: 'nervus (Decl. II m, Nom. pl. -i) + ulnaris (III vowel m/f, Nom. pl. -es).' },
      accepted: ['nervi ulnares'],
      displayAnswer: 'nervi ulnares',
      mistakeHints: [
        { match: 'nervi ulnari', why: { ru: 'Не копируйте -i! ulnaris, e — II группа (III гласн.), где Nom. pl. m = -es → nervi ulnares.', en: 'Do not copy -i! ulnaris, e is Group II (III vowel), where Nom. pl. m = -es → nervi ulnares.' } }
      ],
      explain: {
        ru: 'nervi (II скл. Nom. pl. m) + ulnares (III гласн. Nom. pl. m). Окончания разные, потому что склонения разные!',
        en: 'nervi (Decl. II Nom. pl. m) + ulnares (III vowel Nom. pl. m). Different declensions produce different endings for the same gender/number/case!'
      }
    },
    {
      id: 'kr3-06', module: 'kr3', lessonId: '3.3', sourceTag: 'recovered_kr_model', kind: 'input',
      prompt: { ru: 'Согласуйте в Nom. pl.: «поясничные области» (regio, ōnis f + lumbalis, e):', en: 'Agree in Nom. pl.: "lumbar regions" (regio, ōnis f + lumbalis, e):' },
      hint: { ru: 'Основа region- + -es; основа lumbal- + -es.', en: 'Stem region- + -es; stem lumbal- + -es.' },
      accepted: ['regiones lumbales'],
      displayAnswer: 'regiones lumbales',
      mistakeHints: [
        { match: 'regionae lumbalae', why: { ru: '-ae — это I склонение, а оба слова относятся к III склонению, где Nom. pl. f оканчивается на -es → regiones lumbales.', en: '-ae is Decl. I; both words are Decl. III, where feminine Nom. pl. ends in -es → regiones lumbales.' } }
      ],
      explain: {
        ru: 'regio, ōnis f → Nom. pl. regiones; lumbalis, e → Nom. pl. f lumbales.',
        en: 'regio, ōnis f → Nom. pl. regiones; lumbalis, e → Nom. pl. f lumbales.'
      }
    },
    {
      id: 'kr3-07', module: 'kr3', lessonId: '3.2', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'Какова словарная форма и основа прилагательного triceps (трёхглавый)?', en: 'What are the dictionary form and stem of triceps (three-headed)?' },
      hint: { ru: 'Прилагательное II группы с 1 окончанием (в словаре даётся с Gen. sg.).', en: 'A 1-ending Group II adjective (dictionary gives Nom. sg. + Gen. sg.).' },
      options: [
        {
          id: 'a',
          label: { ru: 'triceps, a, um · основа tricep-', en: 'triceps, a, um · stem tricep-' },
          wrongWhy: { ru: 'triceps не относится к I группе (-us, -a, -um) — это 1-окончательное прилагательное II группы (в словаре даётся с Gen. sg.).', en: 'triceps is NOT Group I (-us, -a, -um) — it is a 1-ending Group II adjective listed with Gen. sg.' }
        },
        { id: 'b', label: { ru: 'triceps, tricipitis · основа tricipit-', en: 'triceps, tricipitis · stem tricipit-' } },
        {
          id: 'c',
          label: { ru: 'triceps, tricepis · основа tricep-', en: 'triceps, tricepis · stem tricep-' },
          wrongWhy: { ru: 'В корне -ceps (от caput, capitis) в Gen. sg. появляется -cipit- → tricipitis, основа tricipit-.', en: 'The root -ceps (from caput, capitis) shifts to -cipit- in Gen. sg. → tricipitis, stem tricipit-.' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'triceps, tricipitis (как biceps, bicipitis; quadriceps, quadricipitis) — основа tricipit- (Gen. sg. musculi tricipitis brachii).',
        en: 'triceps, tricipitis (like biceps, bicipitis) has stem tricipit- (Gen. sg. musculi tricipitis brachii).'
      }
    },
    {
      id: 'kr3-08', module: 'kr3', lessonId: '3.4', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'Выберите правильный Nom. pl. («большие отверстия») для foramen, ĭnis n + major, majus:', en: 'Choose the correct Nom. pl. ("greater foramina") for foramen, ĭnis n + major, majus:' },
      hint: { ru: 'Оба слова среднего рода: foramen — III согл., major — сравнительная степень (тоже III согл.!).', en: 'Both are neuter: foramen is III cons., and comparative major is ALSO III cons.!' },
      options: [
        {
          id: 'a',
          label: { ru: 'foramina majoria', en: 'foramina majoria' },
          wrongWhy: { ru: 'Ловушка сравнительной степени! -ia бывает у положительной II группы (sacralia), а сравнительная степень (major) идёт по III СОГЛАСНОМУ → -a (majora)!', en: 'Comparative trap! -ia is positive Group II (sacralia); comparatives follow III CONSONANT → -a (majora)!' }
        },
        {
          id: 'b',
          label: { ru: 'foramina majores', en: 'foramina majores' },
          wrongWhy: { ru: '-es — окончание мужского и женского рода (m/f), а foramen среднего рода (n) → нужно -a (majora).', en: '-es is m/f Nom. pl., while foramen is neuter (n) → use -a (majora).' }
        },
        { id: 'c', label: { ru: 'foramina majora', en: 'foramina majora' } }
      ],
      answer: 'c',
      explain: {
        ru: 'foramen (III согл. n → foramina) + major, majus (сравн. степень → III согл. n → majora, НЕ majoria!).',
        en: 'foramen (III cons. n → foramina) + major, majus (comparative → III cons. n → majora, NOT majoria!).'
      }
    },

    // --- KR4: 6-Column Structure, S/A Dependency Diagrams & Prepositions (8 items) ---
    {
      id: 'kr4-01', module: 'kr4', lessonId: '4.2', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'В термине Aditus ad antrum mastoideum в каком падеже стоят antrum и mastoideum?', en: 'In Aditus ad antrum mastoideum, what case are antrum and mastoideum in?' },
      hint: { ru: 'Вспомните падежное управление предлога ad.', en: 'Recall which case the preposition ad governs.' },
      options: [
        { id: 'a', label: { ru: 'Acc. sg. n (предлог ad всегда требует Accusativus)', en: 'Acc. sg. n (preposition ad always governs Accusative)' } },
        {
          id: 'b',
          label: { ru: 'Nom. sg. n', en: 'Nom. sg. n' },
          wrongWhy: { ru: 'В среднем роде Nom. и Acc. пишутся одинаково (-um), но предлог ad НИКОГДА не употребляется с Nom. — строго Acc.!', en: 'Neuter Nom. and Acc. look identical (-um), but preposition ad NEVER takes Nom. — strictly Acc.!' }
        },
        {
          id: 'c',
          label: { ru: 'Abl. sg. n', en: 'Abl. sg. n' },
          wrongWhy: { ru: 'Предлог ad управляет Acc. (не Abl.), и в Abl. sg. II скл. было бы -o (antro mastoideo).', en: 'ad governs Acc. (not Abl.), and Decl. II Abl. sg. ends in -o.' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Предлог ad управляет исключительно винительным падежом (Accusativus). Для среднего рода Acc. = Nom. → antrum mastoideum.',
        en: 'Preposition ad strictly governs the Accusative. Since Acc. = Nom. in neuter, it is Acc. sg. n (antrum mastoideum).'
      }
    },
    {
      id: 'kr4-02', module: 'kr4', lessonId: '4.4', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Почему в термине Foramina sacralia pelvina et dorsalia разные окончания (-a и -ia)?', en: 'Why do Foramina sacralia pelvina et dorsalia have different endings (-a vs -ia)?' },
      hint: { ru: 'Сравните склонения foramen (III согл.), pelvinus (I гр.) и sacralis/dorsalis (II гр.).', en: 'Compare declensions of foramen (III cons.), pelvinus (Gr. I), and sacralis/dorsalis (Gr. II).' },
      options: [
        {
          id: 'a',
          label: { ru: 'sacralia и dorsalia стоят в женском роде ед. ч.', en: 'sacralia and dorsalia are feminine singular' },
          wrongWhy: { ru: 'Все слова согласованы с Foramina (Nom. pl. n — средний род мн. ч.). Разница между -a и -ia объясняется склонением, а не родом!', en: 'All adjectives agree with Foramina (Nom. pl. n). The -a vs -ia difference comes from their declensions, not gender!' }
        },
        { id: 'b', label: { ru: 'foramina (III согл.) и pelvina (II n) → -a; sacralia и dorsalia (III гласн.) → -ia', en: 'foramina (III cons.) & pelvina (II n) → -a; sacralia & dorsalia (III vowel) → -ia' } },
        {
          id: 'c',
          label: { ru: 'Все слова принадлежат I склонению', en: 'All words belong to Declension I' },
          wrongWhy: { ru: 'Ни одно слово в термине не относится к I склонению: foramen (III согл.), pelvinus (II n), sacralis/dorsalis (III гласн.).', en: 'None of these words are Declension I: foramen (III cons.), pelvinus (II n), sacralis/dorsalis (III vowel).' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'Все четыре слова стоят в Nom. pl. n, но III согл. и II скл. дают -a, а прилагательные II группы (III гласн.) — -ia!',
        en: 'All four words are Nom. pl. n, but III cons. & Decl. II take -a while Group II (III vowel) adjectives take -ia!'
      }
    },
    {
      id: 'kr4-03', module: 'kr4', lessonId: '4.1', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'В схеме зависимостей термина Hiatus canalis nervi petrosi majoris к какому слову относятся A1 (petrosi) и A2 (majoris)?', en: 'In the dependency diagram of Hiatus canalis nervi petrosi majoris, which noun do A1 (petrosi) and A2 (majoris) modify?' },
      hint: { ru: 'Переведите: «расщелина канала большого каменистого нерва».', en: 'Translate: "hiatus of the canal of the greater petrosal nerve".' },
      options: [
        {
          id: 'a',
          label: { ru: 'petrosi от canalis, а majoris от Hiatus', en: 'petrosi modifies canalis, majoris modifies Hiatus' },
          wrongWhy: { ru: 'Hiatus стоит в Nom. sg., а majoris — в Gen. sg.; по смыслу оба прилагательных определяют нерв (nervi).', en: 'Hiatus is Nom. sg., while majoris is Gen. sg.; both adjectives describe the nerve (nervi).' }
        },
        {
          id: 'b',
          label: { ru: 'Оба зависят от S1 (Hiatus)', en: 'Both depend on S1 (Hiatus)' },
          wrongWhy: { ru: 'Если бы они зависели от S1 (Hiatus, Nom. sg.), они стояли бы в Nom. sg. (petrosus major), а здесь оба в Gen. sg. при nervi.', en: 'Modifying S1 (Hiatus, Nom. sg.) would require Nom. sg. (petrosus major), not Gen. sg.' }
        },
        { id: 'c', label: { ru: 'Оба зависят от S3 (nervi) и согласованы в Gen. sg. m', en: 'Both depend on S3 (nervi) in Gen. sg. m' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Цепочка: S1 (Hiatus) → S2 (canalis) → S3 (nervi) ← A1 (petrosi) и A2 (majoris).',
        en: 'Chain: S1 (Hiatus) → S2 (canalis) → S3 (nervi) ← A1 (petrosi) & A2 (majoris).'
      }
    },
    {
      id: 'kr4-04', module: 'kr4', lessonId: '4.4', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'Укажите верную колонку 4 (склонение + тип III) для всех знаменательных слов термина Hiatus canalis nervi petrosi majoris:', en: 'Choose the exact declension + III subtype column for Hiatus canalis nervi petrosi majoris:' },
      hint: { ru: 'Проверьте canalis (равносложное) и majoris (сравнительная степень!).', en: 'Check canalis (parisyllabic) and majoris (comparative!).' },
      options: [
        { id: 'a', label: { ru: 'IV · III смеш. · II · I гр. (II m) · III согл. (сравн.)', en: 'IV · III mixed · II · Gr. I (II m) · III cons. (comp.)' } },
        {
          id: 'b',
          label: { ru: 'II · III согл. · II · I гр. · III гласн.', en: 'II · III cons. · II · Gr. I · III vowel' },
          wrongWhy: { ru: 'hiatus, us m — IV скл. (не II), canalis — равносложное III смеш. (не согл.), major — сравн. степень III СОГЛАСНОГО (не гласного)!', en: 'hiatus, us m is IV (not II), canalis is parisyllabic III mixed, and comparative major is III CONSONANT!' }
        },
        {
          id: 'c',
          label: { ru: 'IV · III гласн. · II · II гр. · III смеш.', en: 'IV · III vowel · II · Gr. II · III mixed' },
          wrongWhy: { ru: 'canalis, is m — муж. род (не III гласный!), petrosus, a, um — I группа, major — III согласный.', en: 'canalis, is m is masculine (not III vowel!), petrosus is Group I, major is III consonant.' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'hiatus (IV), canalis (III смеш. — равносложное на -is), nervus (II), petrosus (I гр. / II m), major (сравн. ст. → III согл.!).',
        en: 'hiatus (IV), canalis (III mixed — parisyllabic -is), nervus (II), petrosus (Gr. I / II m), major (comparative → III cons.!).'
      }
    },
    {
      id: 'kr4-05', module: 'kr4', lessonId: '4.1', sourceTag: 'recovered_kr_model', kind: 'mcq',
      prompt: { ru: 'Какова грамматическая роль слов cervicis et thoracis в термине Musculi rotatores cervicis et thoracis?', en: 'What is the grammatical role of cervicis et thoracis in Musculi rotatores cervicis et thoracis?' },
      hint: { ru: 'Они стоят в Gen. sg. и соединены союзом et.', en: 'Both stand in Gen. sg. joined by et.' },
      options: [
        {
          id: 'a',
          label: { ru: 'Согласованные прилагательные (A)', en: 'Agreed adjectives (A)' },
          wrongWhy: { ru: 'cervix (шея) и thorax (грудь) — существительные, а не прилагательные. В Gen. sg. это несогласованные определения (S2).', en: 'cervix and thorax are nouns, not adjectives; in Gen. sg. they are non-agreed attributes (S2).' }
        },
        { id: 'b', label: { ru: 'Однородные несогласованные определения (S2a + et + S2b в Gen. sg.)', en: 'Coordinated non-agreed attributes (S2a + et + S2b in Gen. sg.)' } },
        {
          id: 'c',
          label: { ru: 'Главные слова в Nom. pl.', en: 'Head nouns in Nom. pl.' },
          wrongWhy: { ru: 'Главное слово — Musculi (Nom. pl. m); окончание -is в cervicis и thoracis — это Gen. sg. III скл.', en: 'The head noun is Musculi (Nom. pl. m); -is marks Gen. sg. of Decl. III.' }
        }
      ],
      answer: 'b',
      explain: {
        ru: 'cervicis (Gen. sg. f) и thoracis (Gen. sg. m) — однородные несогласованные определения при S1 (Musculi rotatores).',
        en: 'cervicis (Gen. sg. f) and thoracis (Gen. sg. m) are coordinated non-agreed Gen. sg. attributes modifying S1 (Musculi rotatores).'
      }
    },
    {
      id: 'kr4-06', module: 'kr4', lessonId: '4.2', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'Выберите группу предлогов, которые ВСЕГДА требуют Ablativus:', en: 'Choose the group of prepositions that ALWAYS govern the Ablative:' },
      hint: { ru: 'Вспомните выражения sine dolore, cum extracto, pro dosi, ex tempore.', en: 'Recall sine dolore, cum extracto, pro dosi, ex tempore.' },
      options: [
        {
          id: 'a',
          label: { ru: 'ad, per, post, inter', en: 'ad, per, post, inter' },
          wrongWhy: { ru: 'Все эти четыре предлога (ad, per, post, inter) управляют исключительно Accusativus!', en: 'All four of these (ad, per, post, inter) govern strictly the Accusative!' }
        },
        {
          id: 'b',
          label: { ru: 'in, sub, ad', en: 'in, sub, ad' },
          wrongWhy: { ru: 'ad всегда требует Acc., а in и sub — предлоги двойного управления (Acc. куда? / Abl. где?).', en: 'ad always takes Acc., while in and sub take either Acc. (motion) or Abl. (location).' }
        },
        { id: 'c', label: { ru: 'cum, sine, pro, ex (e), ab (a)', en: 'cum, sine, pro, ex (e), ab (a)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'cum, sine, pro, ex/e, ab/a, de требуют только Ablativus; ad, per, post, inter — Accusativus; in и sub — двойного управления.',
        en: 'cum, sine, pro, ex/e, ab/a, de always take Ablative; ad, per, post, inter take Accusative; in and sub take Acc. or Abl.'
      }
    },
    {
      id: 'kr4-07', module: 'kr4', lessonId: '4.2', sourceTag: 'verified_norm', kind: 'mcq',
      prompt: { ru: 'Как различается падеж после предлога in в выражениях in vitro («в стекле», где?) и in cavitatem («в полость», куда?)?', en: 'How does the case after in differ in in vitro ("in glass", where?) vs in cavitatem ("into the cavity", where to?)?' },
      hint: { ru: 'Местонахождение (где?) = Ablativus; направление (куда?) = Accusativus.', en: 'Static location (where?) = Ablative; motion/direction (into?) = Accusative.' },
      options: [
        { id: 'a', label: { ru: 'in vitro — Ablativus (где?); in cavitatem — Accusativus (куда?)', en: 'in vitro — Ablative (where?); in cavitatem — Accusative (direction)' } },
        {
          id: 'b',
          label: { ru: 'in vitro — Accusativus; in cavitatem — Ablativus', en: 'in vitro — Accusative; in cavitatem — Ablative' },
          wrongWhy: { ru: 'Наоборот: окончание -o в vitro — это Abl. sg. II скл. (где?), а -em в cavitatem — Acc. sg. III скл. (куда?).', en: 'Reversed! -o in vitro is Decl. II Abl. sg. (where?), while -em in cavitatem is Decl. III Acc. sg. (where to?).' }
        },
        {
          id: 'c',
          label: { ru: 'Оба в Genitivus', en: 'Both in Genitive' },
          wrongWhy: { ru: 'Предлог in никогда не управляет Genitivus — только Ablativus (где?) или Accusativus (куда?).', en: 'in never governs Genitive — strictly Ablative (where?) or Accusative (where to?).' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'У предлогов in и sub вопрос «где?» требует Ablativus (in vitro, sub lingua), а вопрос «куда?» — Accusativus (in cavitatem, sub cutem).',
        en: 'With in and sub, "where?" takes Ablative (in vitro, sub lingua), whereas "where to?" takes Accusative (in cavitatem, sub cutem).'
      }
    },
    {
      id: 'kr4-08', module: 'kr4', lessonId: '4.4', sourceTag: 'verified_ffm_kr', kind: 'input',
      prompt: { ru: 'Запишите основу существительного cervix, cervīcis f (колонка 3 КР4, без дефиса):', en: 'Type the stem of cervix, cervīcis f (KR4 Column 3, without hyphen):' },
      hint: { ru: 'Отбросьте окончание -is от Gen. sg. cervicis.', en: 'Drop -is from Gen. sg. cervicis.' },
      accepted: ['cervic'],
      displayAnswer: 'cervīc-',
      mistakeHints: [
        { match: 'cervix', why: { ru: 'Вы ввели Nom. sg. (cervix). В колонку 3 всегда записывается основа от Gen. sg. cervicis − is = cervic.', en: 'You typed Nom. sg. (cervix). Column 3 always takes Gen. sg. cervicis − is = cervic.' } },
        { match: 'cervicis', why: { ru: 'Отбросьте окончание -is, чтобы осталась чистая основа: cervic.', en: 'Drop the -is ending to leave just the stem: cervic.' } }
      ],
      explain: {
        ru: 'cervicis − is = cervīc- (III согласное склонение).',
        en: 'cervicis − is = cervīc- (Declension III consonant).'
      }
    },
    {
      id: 'kr2-09', module: 'kr2', lessonId: '2.5', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'КР № 2 (таблица синонимов): «шов» I греческого склонения (Gen. sg. -es) — выберите полную словарную запись и форму Acc. sg.:', en: 'KR2 synonym table: Greek Decl. I noun for "seam/raphe" (Gen. sg. -es) — choose dictionary form & Acc. sg.:' },
      hint: { ru: 'sutura, ae f — латинское I скл., а греческий дублет на -e, -es f сохраняет греческие окончания в ед. ч. (-e, -es, -en, -e).', en: 'sutura, ae f is Latin Decl. I; the Greek doublet in -e, -es f takes Greek singular endings (-e, -es, -en, -e).' },
      options: [
        { id: 'a', label: { ru: 'raphe, es f (I греч.) · Acc. sg. raphen', en: 'raphe, es f (Greek I) · Acc. sg. raphen' } },
        {
          id: 'b',
          label: { ru: 'raphe, ae f (I лат.) · Acc. sg. rapham', en: 'raphe, ae f (Latin I) · Acc. sg. rapham' },
          wrongWhy: { ru: 'В единственном числе слова I греч. скл. сохраняют греческие окончания (-e, -es, -en, -e), а латинские (-ae, -ārum, -as, -is) появляются только во множественном!', en: 'Greek Decl. I nouns keep Greek endings in singular (-e, -es, -en, -e) and switch to Latin Decl. I only in plural!' }
        },
        {
          id: 'c',
          label: { ru: 'sutura, ae f (I греч.) · Acc. sg. suturam', en: 'sutura, ae f (Greek I) · Acc. sg. suturam' },
          wrongWhy: { ru: 'sutura, ae f — латинское I склонение (Gen. sg. -ae), а в таблице требовалось I греческое (Gen. sg. -es → raphe, es f).', en: 'sutura, ae f is standard Latin Decl. I (-ae), not Greek Decl. I (-es → raphe, es f).' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Образец КР № 2 (Занятие 5, сл. 18): sutura, ae f (I лат.) vs raphe, es f (I греч.; Acc. sg. raphen, Nom. pl. raphae).',
        en: 'Official KR2 model (Deck 5 Slide 18): sutura, ae f (Latin I) vs raphe, es f (Greek I; Acc. sg. raphen, Nom. pl. raphae).'
      }
    },
    {
      id: 'kr2-10', module: 'kr2', lessonId: '2.5', sourceTag: 'verified_ffm_kr', kind: 'input',
      prompt: { ru: 'КР № 2 (образец Занятия 5): запишите форму Gen. pl. от существительного atlas, atlantis m (III смешанный тип):', en: 'KR2 (Deck 5 model): type Gen. pl. of atlas, atlantis m (III mixed subtype):' },
      hint: { ru: 'Основа atlant- оканчивается на две согласные nt → III смешанный тип (Gen. pl. -ium).', en: 'Stem atlant- ends in two consonants nt → III mixed subtype (Gen. pl. -ium).' },
      accepted: ['atlantium'],
      displayAnswer: 'atlantium',
      mistakeHints: [
        { match: 'atlantum', why: { ru: 'В основе atlant- ДВЕ согласные на конце (n + t) → это III смешанный тип, значит Gen. pl. оканчивается на -ium (atlantium)!', en: 'Stem atlant- ends in TWO consonants (n + t) → III mixed takes -ium (atlantium)!' } },
        { match: 'atlasium', why: { ru: 'Окончание всегда прибавляется к основе из Gen. sg. (atlant-), а не к Nom. sg. (atlas) → atlantium.', en: 'Always attach endings to the Gen. sg. stem (atlant-), never Nom. sg. (atlas) → atlantium.' } }
      ],
      explain: {
        ru: 'atlas, atlantis m → основа atlant- (2 согл. → III смеш.) → Gen. pl. atlantium.',
        en: 'atlas, atlantis m → stem atlant- (2 cons. → III mixed) → Gen. pl. atlantium.'
      }
    },
    {
      id: 'kr4-09', module: 'kr4', lessonId: '4.3', sourceTag: 'verified_ffm_deck', kind: 'mcq',
      prompt: { ru: 'Подготовка к КР4 (мышцы): выберите точный перевод и грамматическую схему для m. extensor carpi radialis longus:', en: 'KR4 prep (muscles): choose the accurate translation & schema for m. extensor carpi radialis longus:' },
      hint: { ru: 'extensor = разгибатель (НЕ сгибатель!); radialis и longus в Nom. sg. m относятся к мышце (m. extensor).', en: 'extensor = extensor (not flexor!); radialis and longus (Nom. sg. m) modify the muscle.' },
      options: [
        { id: 'a', label: { ru: 'Длинный лучевой разгибатель запястья · S1(m.) ↔ S1(extensor) → A1(radialis, longus) / ↓ S2(carpi)', en: 'Long radial extensor of wrist · S1(m.) ↔ S1(extensor) → A1(radialis, longus) / ↓ S2(carpi)' } },
        {
          id: 'b',
          label: { ru: 'Длинный лучевой сгибатель запястья · radialis и longus согласованы с carpi', en: 'Long radial flexor of wrist · radialis & longus agree with carpi' },
          wrongWhy: { ru: 'Две ошибки: extensor — это РАЗГИБАТЕЛЬ (сгибатель = flexor), и radialis/longus стоят в Nom. sg. m (при m. extensor), а не в Gen. sg. (carpi)!', en: 'Two errors: extensor is extensor (not flexor), and radialis/longus are Nom. sg. m agreeing with m. extensor, not carpi!' }
        },
        {
          id: 'c',
          label: { ru: 'Короткий лучевой разгибатель запястья · carpi стоит в Nom. pl.', en: 'Short radial extensor of wrist · carpi is Nom. pl.' },
          wrongWhy: { ru: 'longus = длинный (короткий = brevis), а carpi («запястья») — это Gen. sg. от carpus, i m!', en: 'longus = long (not brevis), and carpi ("of wrist") is Gen. sg. of carpus, i m!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'm. extensor carpi radialis longus: musculus ↔ extensor (приложение, Nom. sg. m) + carpi (Gen. sg. m) + radialis, longus (Nom. sg. m к мышце).',
        en: 'musculus ↔ extensor (apposition, Nom. sg. m) + carpi (Gen. sg. m) + radialis, longus (Nom. sg. m).'
      }
    },
    {
      id: 'kr4-10', module: 'kr4', lessonId: '4.2', sourceTag: 'verified_ffm_kr', kind: 'input',
      prompt: { ru: 'Подготовка к КР4 (Сем. 2 Занятие 2, сл. 6): вставьте предлог и форму слова в термин «железы без протоков» — glandulae ___ (ductus, us m, мн. ч.):', en: 'KR4 prep (Sem 2 Deck 2 Slide 6): fill in preposition + noun for "glands without ducts" — glandulae ___ (ductus, us m, pl.):' },
      hint: { ru: 'Предлог «без» = sine (+ строго Ablativus!); в IV скл. Abl. pl. оканчивается на -ibus.', en: '"without" = sine (+ strictly Ablative!); Decl. IV Abl. pl. ends in -ibus.' },
      accepted: ['sine ductibus'],
      displayAnswer: 'sine ductibus',
      mistakeHints: [
        { match: 'sine ductus', why: { ru: 'Предлог sine ВСЕГДА требует Ablativus (НЕ Acc. pl. ductus)! В IV скл. Abl. pl. = ductibus → sine ductibus.', en: 'Preposition sine ALWAYS governs Ablative (NOT Acc. pl. ductus)! Decl. IV Abl. pl. → sine ductibus.' } },
        { match: 'sine ductu', why: { ru: 'ductu — это единственное число («без протока»). Для «без протоков» (мн. ч.) нужен Abl. pl. → sine ductibus.', en: 'ductu is singular. For plural "without ducts", use Abl. pl. → sine ductibus.' } }
      ],
      explain: {
        ru: 'Предлог sine всегда требует Ablativus → ductus, us m (IV) в Abl. pl. = ductibus → glandulae sine ductibus.',
        en: 'Preposition sine strictly takes Ablative → Decl. IV Abl. pl. ductibus → glandulae sine ductibus.'
      }
    },

    // =========================================================================
    // SEMESTER 2 — VERIFIED CLINICAL KR (N. V. TROSHKOVA SEM 2 DECKS 1–8)
    // =========================================================================
    {
      id: 'krc-01', module: 'kr_clin', lessonId: '5.1', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'Глагол (Сем. 2 Занятие 1): определите спряжение и форму 2-го лица мн. ч. Imperativus («Сделайте!») для facio, feci, factum, facĕre:', en: 'Verb (Sem 2 Deck 1): identify conjugation and 2nd pl. Imperative ("Do / Make!") of facio, feci, factum, facĕre:' },
      hint: { ru: 'Инфинитив на краткое -ĕre → III спр. (в 2 sg. исключение fac!, а в 2 pl. регулярное + -ĭte!).', en: 'Infinitive in short -ĕre → Conj. III (2 sg. irregular fac!, 2 pl. regular + -ĭte!).' },
      options: [
        { id: 'a', label: { ru: 'III спряжение → facĭte!', en: 'Conjugation III → facĭte!' } },
        {
          id: 'b',
          label: { ru: 'III спряжение → facte!', en: 'Conjugation III → facte!' },
          wrongWhy: { ru: 'Только ferre образует ferte! У dicĕre, ducĕre, facĕre множественное число Императива строится с соединительным -ĭ- → dicĭte, ducĭte, facĭte!', en: 'Only ferre forms ferte! dicĕre, ducĕre, facĕre take connecting -ĭ- in 2 pl. → facĭte!' }
        },
        {
          id: 'c',
          label: { ru: 'IV спряжение → facīte!', en: 'Conjugation IV → facīte!' },
          wrongWhy: { ru: 'Инфинитив facĕre оканчивается на краткое -ĕre (это III спряжение на -io, а не IV на -īre!).', en: 'Infinitive facĕre ends in short -ĕre (Conj. III -io, not Conj. IV -īre!).' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'facĕre (III спр.): 2 sg. fac! (исключение), 2 pl. facĭte! (задание слайда 11–12 Занятия 1).',
        en: 'facĕre (Conj. III): 2 sg. fac!, 2 pl. facĭte! (Sem 2 Deck 1 Slides 11–12).'
      }
    },
    {
      id: 'krc-02', module: 'kr_clin', lessonId: '5.2', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'Conjunctivus (Сем. 2 Занятие 3): переведите «Пусть они живут!» (vivo, vixi, victum, vivĕre, III спр.) и объясните суффикс:', en: 'Subjunctive (Sem 2 Deck 3): translate "May they live!" (vivo, vixi, victum, vivĕre, Conj. III):' },
      hint: { ru: 'В II–IV спряжениях Praesens Conjunctivi образуется суффиксом -ā- + активное окончание 3 pl. -nt (как в Gaudeamus!).', en: 'Conj. II–IV form Present Subjunctive with -ā- + active 3 pl. -nt (as in Gaudeamus!).' },
      options: [
        { id: 'a', label: { ru: 'Vivant! (III спр. → суффикс -ā- + окончание Activi -nt)', en: 'Vivant! (Conj. III → suffix -ā- + Active -nt)' } },
        {
          id: 'b',
          label: { ru: 'Vivent! (суффикс -ē- + -nt)', en: 'Vivent! (suffix -ē- + -nt)' },
          wrongWhy: { ru: 'Суффикс -ē- в Conjunctivus бывает ТОЛЬКО в I спряжении (ament). В III спряжении -e- образует будущее время Futurum I («они будут жить»), а для Conjunctivus нужен суффикс -ā- → Vivant!', en: '-ē- is Conjunctive only in Conj. I; in Conj. III vivent is Future I ("they will live"). Subjunctive needs -ā- → Vivant!' }
        },
        {
          id: 'c',
          label: { ru: 'Vivantur! (суффикс -ā- + -ntur)', en: 'Vivantur! (suffix -ā- + -ntur)' },
          wrongWhy: { ru: '-ntur — окончание СТРАДАТЕЛЬНОГО залога (Passivum). Для действительного («Пусть они живут») всегда ставится -nt → Vivant!', en: '-ntur is Passive; Active 3 pl. is strictly -nt → Vivant!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'vivĕre (III спр.): основа viv- + суфф. -a- + -nt = Vivant! («Vivant professores!»).',
        en: 'vivĕre (Conj. III): stem viv- + -a- + -nt = Vivant! ("Vivant professores!").'
      }
    },
    {
      id: 'krc-03', module: 'kr_clin', lessonId: '5.2', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'КР по клинике (Занятие 8): переведите «Злокачественная аденома печени или злокачественная гепатома» (adenōma, ătis n; hepatōma, ătis n; hepar, ătis n; malignus, a, um):', en: 'Clinical KR (Deck 8): translate "Malignant adenoma of liver or malignant hepatoma":' },
      hint: { ru: 'Слова на -ōma, ătis — СРЕДНЕГО рода (n)! Союз для синонимов = seu. Печень в Gen. sg. = hepatis.', en: '-ōma, ătis nouns are NEUTER (n)! Synonym conjunction = seu. Gen. sg. of hepar = hepatis.' },
      options: [
        { id: 'a', label: { ru: 'Adenōma hepătis malignum seu hepatōma malignum', en: 'Adenōma hepătis malignum seu hepatōma malignum' } },
        {
          id: 'b',
          label: { ru: 'Adenōma hepătis maligna seu hepatōma maligna', en: 'Adenōma hepătis maligna seu hepatōma maligna' },
          wrongWhy: { ru: 'Классическая ловушка -ma! Adenoma и hepatoma оканчиваются на -a, но это греческие существительные III скл. СРЕДНЕГО рода (n) → прилагательное должно стоять в среднем роде malignum!', en: 'Classic -ma trap! Adenoma and hepatoma are Greek Decl. III NEUTER nouns → adjective must be neuter malignum!' }
        },
        {
          id: 'c',
          label: { ru: 'Adenōma heparis malignum seu hepatōma malignum', en: 'Adenōma heparis malignum seu hepatōma malignum' },
          wrongWhy: { ru: 'У греческого существительного hepar, hepătis n основа hepăt- (НЕ hepar-) → Gen. sg. hepătis!', en: 'hepar, hepătis n has stem hepăt- (not hepar-) → Gen. sg. hepătis!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Прямое задание образца КР по клинике (Занятие 8, сл. 2): adenōma (n) + hepătis (Gen. sg. от hepar, ătis n) + malignum (n) seu hepatōma malignum.',
        en: 'Official Clinical KR model (Deck 8 Slide 2): adenōma (n) + hepătis (Gen. sg.) + malignum (n) seu hepatōma malignum.'
      }
    },
    {
      id: 'krc-04', module: 'kr_clin', lessonId: '5.4', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'КР по клинике (Занятие 8, задание 2): образуйте термин со значением «расширение почечной лоханки» и укажите его латинский анатомический синоним:', en: 'Clinical KR (Deck 8, Task 2): build "dilation of the renal pelvis" and name its Latin anatomical synonym:' },
      hint: { ru: 'почечная лоханка = греч. pyel- (лат. pelvis renālis) + расширение = -ectasia (-ectasis).', en: 'renal pelvis = Greek pyel- (Latin pelvis renālis) + dilation = -ectasia (-ectasis).' },
      options: [
        { id: 'a', label: { ru: 'pyelectasia, ae f (pyelectasis, is f) · синоним: pelvis (is f) renālis', en: 'pyelectasia, ae f (pyelectasis, is f) · synonym: pelvis (is f) renālis' } },
        {
          id: 'b',
          label: { ru: 'nephrectomia, ae f · синоним: ren, renis m', en: 'nephrectomia, ae f · synonym: ren, renis m' },
          wrongWhy: { ru: 'nephrectomia — удаление всей почки (-ectomia = удаление, nephr- = почка), а здесь нужно РАСШИРЕНИЕ (-ectasia) почечной ЛОХАНКИ (pyel-)!', en: 'nephrectomia is kidney excision (-ectomia); here we need DILATION (-ectasia) of the renal PELVIS (pyel-)!' }
        },
        {
          id: 'c',
          label: { ru: 'pyelostenosis, is f · синоним: pelvis renālis', en: 'pyelostenosis, is f · synonym: pelvis renālis' },
          wrongWhy: { ru: '-stenosis — это СУЖЕНИЕ (обратное значение!), а РАСШИРЕНИЕ передаётся ТЭ -ectasia → pyelectasia.', en: '-stenosis means NARROWING (opposite!); DILATION is -ectasia → pyelectasia.' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'pyel- (почечная лоханка, лат. pelvis renālis) + -ectasia (расширение; -o- выпадает перед гласной e) → pyelectasia, ae f.',
        en: 'pyel- (renal pelvis, Latin pelvis renālis) + -ectasia (dilation; -o- drops before vowel e) → pyelectasia, ae f.'
      }
    },
    {
      id: 'krc-05', module: 'kr_clin', lessonId: '5.3', sourceTag: 'verified_ffm_kr', kind: 'input',
      prompt: { ru: 'КР по клинике (Занятие 8, задание 2): запишите на латыни термин со значением «светолечение» (phot- свет + -o- + -therapia лечение):', en: 'Clinical KR (Deck 8, Task 2): type the Latin term for "light therapy" (phot- + -o- + -therapia):' },
      hint: { ru: 'phot- + соединительная -o- + -therapia.', en: 'phot- + connecting -o- + -therapia.' },
      accepted: ['phototherapia'],
      displayAnswer: 'phototherapia (phototherapia, ae f)',
      mistakeHints: [
        { match: 'fototherapia', why: { ru: 'В латинской транскрипции греческих корней звук [ф] пишется диграфом ph → phototherapia!', en: 'In Latin transcription of Greek roots, [f] is always spelled ph → phototherapia!' } },
        { match: 'phototerapia', why: { ru: 'Не потеряйте греческий диграф th в -therapia → phototherapia!', en: 'Keep the Greek digraph th in -therapia → phototherapia!' } }
      ],
      explain: {
        ru: 'phot- (свет) + -o- + -therapia (лечение) → phototherapia, ae f (прямое задание образца КР, Занятие 8 сл. 2).',
        en: 'phot- (light) + -o- + -therapia (treatment) → phototherapia, ae f (Deck 8 Slide 2 KR model).'
      }
    },
    {
      id: 'krc-06', module: 'kr_clin', lessonId: '5.4', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'КР по клинике (Занятие 8, задание 3): разберите термин cholelithiasis, is f по составу и укажите латинский синоним для первого корня:', en: 'Clinical KR (Deck 8, Task 3): deconstruct cholelithiasis, is f and give the Latin synonym for the first root:' },
      hint: { ru: 'chole- = желчь (лат. bilis, is f / fel, fellis n) + lith- = камень + -iasis = болезненное состояние/камнеобразование.', en: 'chole- = bile (Latin bilis, is f) + lith- = stone + -iasis = pathological stone formation.' },
      options: [
        { id: 'a', label: { ru: 'chole- (желчь; лат. bilis, is f) + -lith- (камень) + -iasis → желчнокаменная болезнь', en: 'chole- (bile; Latin bilis, is f) + -lith- (stone) + -iasis → gallstone disease' } },
        {
          id: 'b',
          label: { ru: 'chole- (толстая кишка; лат. colon, i n) + -lith- (разрушение) → разрушение кишки', en: 'chole- (colon) + -lith- (destruction) → colon breakdown' },
          wrongWhy: { ru: 'Омонимы! chol(e)- = ЖЕЛЧЬ (толстая кишка — col-), а -lith- = КАМЕНЬ (разрушение — -lysis)!', en: 'Homonym trap! chol(e)- = BILE (colon is col-), and -lith- = STONE (destruction is -lysis)!' }
        },
        {
          id: 'c',
          label: { ru: 'chole- (желчь) + -lith- (опущение) → опущение желчного пузыря', en: 'chole- (bile) + -lith- (prolapse) → gallbladder prolapse' },
          wrongWhy: { ru: 'Опущение — это -ptosis (cholecystoptosis), а -lithiasis означает образование камней (желчнокаменная болезнь).', en: 'Prolapse is -ptosis; -lithiasis denotes stone formation (gallstone disease).' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'chole- (желчь, лат. bilis, is f) + lith- (камень, лат. calculus, i m) + -iasis → желчнокаменная болезнь (Занятие 8 сл. 9).',
        en: 'chole- (bile, Latin bilis, is f) + lith- (stone) + -iasis → gallstone disease (Deck 8 Slide 9).'
      }
    },
    {
      id: 'krc-07', module: 'kr_clin', lessonId: '5.4', sourceTag: 'verified_ffm_kr', kind: 'mcq',
      prompt: { ru: 'КР по клинике (Занятие 8, задание 1): переведите «Заживление раны через первичное натяжение» (sanatio, ōnis f; vulnus, ĕris n; per + Acc.; intentio, ōnis f; primarius, a, um):', en: 'Clinical KR (Deck 8, Task 1): translate "Healing of wound by primary intention":' },
      hint: { ru: 'Sanatio (Nom.) + vulneris (Gen. sg. от vulnus, ĕris n) + per (+ Acc. sg. f!) intentionem primariam.', en: 'Sanatio (Nom.) + vulneris (Gen. sg.) + per (+ Acc. sg. f!) intentionem primariam.' },
      options: [
        { id: 'a', label: { ru: 'Sanatio vulnĕris per intentiōnem primariam', en: 'Sanatio vulnĕris per intentiōnem primariam' } },
        {
          id: 'b',
          label: { ru: 'Sanatio vulnĕris per intentiōne primaria', en: 'Sanatio vulnĕris per intentiōne primaria' },
          wrongWhy: { ru: 'Предлог per ВСЕГДА требует Accusativus (НЕ Ablativus intentiōne primaria!) → per intentiōnem primariam!', en: 'Preposition per ALWAYS governs Accusative (NOT Ablative intentiōne primaria!) → per intentiōnem primariam!' }
        },
        {
          id: 'c',
          label: { ru: 'Sanatio vulni per intentiōnem primariam', en: 'Sanatio vulni per intentiōnem primariam' },
          wrongWhy: { ru: 'vulnus, vulnĕris n — III согласное склонение (как corpus, corpŏris n), а НЕ II скл.! Gen. sg. = vulnĕris (для мн. ч. «ран» — vulnĕrum).', en: 'vulnus, vulnĕris n is Decl. III consonant (not Decl. II!) → Gen. sg. vulnĕris (pl. vulnĕrum).' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Устойчивое клиническое выражение (Занятие 8 сл. 2): Sanatio vulnĕris (или pl. vulnĕrum) per intentiōnem primariam (per + Acc. sg. f).',
        en: 'Core clinical phrase (Deck 8 Slide 2): Sanatio vulnĕris (pl. vulnĕrum) per intentiōnem primariam (per + Acc. sg. f).'
      }
    },
    {
      id: 'krc-08', module: 'kr_clin', lessonId: '5.3', sourceTag: 'verified_ffm_kr', kind: 'input',
      prompt: { ru: 'КР по клинике (Занятие 8, сл. 8): образуйте латинский термин со значением «замедление сердечной деятельности» (brady- медленный + cardi- сердце + -ia):', en: 'Clinical KR (Deck 8, Slide 8): form the Latin term for "slow heart rate" (brady- + cardi- + -ia):' },
      hint: { ru: 'brady- (медленный) + cardi- (сердце) + -ia.', en: 'brady- (slow) + cardi- (heart) + -ia.' },
      accepted: ['bradycardia'],
      displayAnswer: { ru: 'bradycardia (bradycardia, ae f · лат. синоним cor, cordis n)', en: 'bradycardia (bradycardia, ae f · Latin synonym cor, cordis n)' },
      mistakeHints: [
        { match: 'tachycardia', why: { ru: 'tachycardia — это УЧАЩЕНИЕ (tachy- быстрый), а ЗАМЕДЛЕНИЕ передаётся элементом brady- → bradycardia!', en: 'tachycardia is FAST heart rate (tachy-); SLOW heart rate is brady- → bradycardia!' } },
        { match: 'bradicardia', why: { ru: 'Греческий корень пишется через y → bradycardia!', en: 'The Greek root is spelled with y → bradycardia!' } }
      ],
      explain: {
        ru: 'brady- (медленный) + cardi- (сердце; лат. cor, cordis n) + -ia → bradycardia, ae f.',
        en: 'brady- (slow) + cardi- (heart; Latin cor, cordis n) + -ia → bradycardia, ae f.'
      }
    },

    // =========================================================================
    // SEMESTER 2 — CHEMISTRY & PRESCRIPTION SLIDE PRACTICE (DECKS 9–10, 12, 14–15)
    // Explicitly labeled as verified slide practice (no unverified KR ticket invented!)
    // =========================================================================
    {
      id: 'prx-01', module: 'prac_chem_rx', lessonId: '6.1', sourceTag: 'verified_ffm_slide_practice', kind: 'mcq',
      prompt: { ru: 'Практикум (Сем. 2 Занятие 9): какие ДВА химических элемента являются исключениями из общего правила «-um, i n (II скл.)»?', en: 'Slide practice (Sem 2 Deck 9): which TWO chemical elements are exceptions to the standard "-um, i n (Decl. II)" rule?' },
      hint: { ru: 'Один из них мужского рода II скл., а второй — среднего рода III скл.!', en: 'One is Decl. II masculine, and the other is Decl. III neuter!' },
      options: [
        { id: 'a', label: { ru: 'Phosphŏrus, i m (II m) и Sulfur, sulfŭris n (III согл. n)', en: 'Phosphŏrus, i m (Decl. II m) and Sulfur, sulfŭris n (Decl. III cons. n)' } },
        {
          id: 'b',
          label: { ru: 'Ferrum, i n и Argentum, i n', en: 'Ferrum, i n and Argentum, i n' },
          wrongWhy: { ru: 'Ferrum, i n и Argentum, i n — полностью регулярные элементы II склонения среднего рода на -um!', en: 'Ferrum, i n and Argentum, i n are completely regular Decl. II neuter nouns in -um!' }
        },
        {
          id: 'c',
          label: { ru: 'Zincum, i m и Cuprum, i f', en: 'Zincum, i m and Cuprum, i f' },
          wrongWhy: { ru: 'И Zincum, i n, и Cuprum, i n — среднего рода (n). Главные исключения слайда 4 Занятия 9 — Phosphŏrus, i m и Sulfur, sulfŭris n!', en: 'Both Zincum, i n and Cuprum, i n are neuter. The two exceptions are Phosphŏrus, i m and Sulfur, sulfŭris n!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Почти все элементы — на -um, i n, кроме Phosphŏrus, i m (II m) и Sulfur, sulfŭris n (III согл. n) — слайд 4 Занятия 9.',
        en: 'Almost all elements end in -um, i n except Phosphŏrus, i m and Sulfur, sulfŭris n (Sem 2 Deck 9 Slide 4).'
      }
    },
    {
      id: 'prx-02', module: 'prac_chem_rx', lessonId: '6.1', sourceTag: 'verified_ffm_slide_practice', kind: 'mcq',
      prompt: { ru: 'Практикум (Сем. 2 Занятие 9): как правильно перевести «закись азота» (Nitrogenium, i n) и «перекись водорода» (Hydrogenium, i n)?', en: 'Slide practice (Sem 2 Deck 9): translate "nitrous oxide" (suboxide) and "hydrogen peroxide":' },
      hint: { ru: 'Закись = Элемент (Nom.) + oxydulātus, a, um; пероксид = Элемент (Gen.) + peroxydum, i n!', en: 'Suboxide = Element (Nom.) + oxydulātus, a, um; peroxide = Element (Gen.) + peroxydum, i n!' },
      options: [
        { id: 'a', label: { ru: 'Nitrogenium oxydulātum · Hydrogenii peroxydum', en: 'Nitrogenium oxydulātum · Hydrogenii peroxydum' } },
        {
          id: 'b',
          label: { ru: 'Nitrogenii oxydulātum · Hydrogenium peroxydum', en: 'Nitrogenii oxydulātum · Hydrogenium peroxydum' },
          wrongWhy: { ru: 'Модели перепутаны! В закиси прилагательное oxydulātum согласуется с Nom. (Nitrogenium oxydulātum), а в пероксиде элемент стоит в Gen. (Hydrogenii peroxydum)!', en: 'Models swapped! Suboxide uses Nom. + adj. (Nitrogenium oxydulātum), while peroxide uses Gen. + noun (Hydrogenii peroxydum)!' }
        },
        {
          id: 'c',
          label: { ru: 'Nitrogenii oxydum · Hydrogenii oxydum', en: 'Nitrogenii oxydum · Hydrogenii oxydum' },
          wrongWhy: { ru: 'oxydum — это обычный оксид, а для закиси и пероксида нужны соответственно oxydulātum и peroxydum.', en: 'oxydum is a simple oxide; suboxide uses oxydulātum and peroxide uses peroxydum.' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Закись → Nitrogenium oxydulātum (слайд 8 Занятия 9); перекись → Hydrogenii peroxydum (слайд 7 Занятия 9).',
        en: 'Suboxide → Nitrogenium oxydulātum; peroxide → Hydrogenii peroxydum (Sem 2 Deck 9 Slides 7–8).'
      }
    },
    {
      id: 'prx-03', module: 'prac_chem_rx', lessonId: '6.2', sourceTag: 'verified_ffm_slide_practice', kind: 'mcq',
      prompt: { ru: 'Практикум (Сем. 2 Занятие 9): переведите «карбонат магния» и «тетрахлорид кремния» (Magnesium, i n; Silicium, i n):', en: 'Slide practice (Sem 2 Deck 9): translate "magnesium carbonate" and "silicon tetrachloride":' },
      hint: { ru: 'Кислородная соль «-ат» → -as, ātis m; бескислородная «-ид» → -īdum, i n; катион всегда в Gen. sg. на 1-м месте!', en: 'Oxy-salt "-ate" → -as, ātis m; oxygen-free "-ide" → -īdum, i n; cation always first in Gen. sg.!' },
      options: [
        { id: 'a', label: { ru: 'Magnesii carbonas · Silicii tetrachloridum', en: 'Magnesii carbonas · Silicii tetrachloridum' } },
        {
          id: 'b',
          label: { ru: 'Magnesii carbonis · Silicii tetrachloras', en: 'Magnesii carbonis · Silicii tetrachloras' },
          wrongWhy: { ru: 'Анионы перепутаны: «-ат» = -as (carbonas), а бескислородный «-ид» = -īdum (tetrachloridum)!', en: 'Anions swapped: "-ate" is -as (carbonas), and oxygen-free "-ide" is -īdum (tetrachloridum)!' }
        },
        {
          id: 'c',
          label: { ru: 'Carbonas Magnesii · Tetrachloridum Silicii', en: 'Carbonas Magnesii · Tetrachloridum Silicii' },
          wrongWhy: { ru: 'В латинской химической номенклатуре катион в Gen. sg. ВСЕГДА стоит на первом месте: Magnesii carbonas, Silicii tetrachloridum!', en: 'In Latin chemical names, the Gen. sg. cation ALWAYS comes FIRST: Magnesii carbonas, Silicii tetrachloridum!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Катион (Gen. sg.) + анион (Nom. sg.): Magnesii carbonas (-as, ātis m) и Silicii tetrachloridum (-īdum, i n) — слайд 11 Занятия 9.',
        en: 'Cation (Gen. sg.) + anion (Nom. sg.): Magnesii carbonas and Silicii tetrachloridum (Sem 2 Deck 9 Slide 11).'
      }
    },
    {
      id: 'prx-04', module: 'prac_chem_rx', lessonId: '6.1', sourceTag: 'verified_ffm_slide_practice', kind: 'input',
      prompt: { ru: 'Практикум (Сем. 2 Занятие 9): поставьте «серная кислота» (Acidum sulfuricum) в Abl. sg. с предлогом cum («с серной кислотой»):', en: 'Slide practice (Sem 2 Deck 9): put "sulfuric acid" (Acidum sulfuricum) into Abl. sg. with preposition cum:' },
      hint: { ru: 'Оба слова II скл. ср. рода → в Abl. sg. окончание -o (cum ...).', en: 'Both words are Decl. II neuter → Abl. sg. ending -o (cum ...).' },
      accepted: ['cum acido sulfurico'],
      displayAnswer: 'cum Acido sulfurico',
      mistakeHints: [
        { match: 'cum acidi sulfurici', why: { ru: 'Acidi sulfurici — это Gen. sg. Предлог cum ВСЕГДА требует Ablativus → cum Acido sulfurico!', en: 'Acidi sulfurici is Gen. sg. Preposition cum ALWAYS takes Ablative → cum Acido sulfurico!' } },
        { match: 'cum acidum sulfuricum', why: { ru: 'Предлог cum управляет Ablativus (НЕ Accusativus Acidum sulfuricum!) → cum Acido sulfurico.', en: 'Preposition cum governs Ablative (not Accusative) → cum Acido sulfurico.' } }
      ],
      explain: {
        ru: 'Образец таблицы слайда 10 Занятия 9: Acidum sulfuricum (Nom.) → Acidi sulfurici (Gen.) → cum Acido sulfurico (Abl.).',
        en: 'Deck 9 Slide 10 table model: Acidum sulfuricum (Nom.) → Acidi sulfurici (Gen.) → cum Acido sulfurico (Abl.).'
      }
    },
    {
      id: 'prx-05', module: 'prac_chem_rx', lessonId: '6.2', sourceTag: 'verified_ffm_slide_practice', kind: 'mcq',
      prompt: { ru: 'Практикум (Сем. 2 Занятие 10): укажите рациональное И тривиальное названия сложного эфира «этилацетат / этиловый эфир уксусной кислоты»:', en: 'Slide practice (Sem 2 Deck 10): choose BOTH the rational and trivial Latin names for ethyl acetate:' },
      hint: { ru: 'Рациональное = как соль (Aethylii acetas); тривиальное = Aether aethylicus + Acidi acetici (Gen. sg. кислоты).', en: 'Rational = salt-like (Aethylii acetas); trivial = Aether aethylicus + Acidi acetici.' },
      options: [
        { id: 'a', label: { ru: 'Aethylii acetas = Aether aethylicus Acidi acetici', en: 'Aethylii acetas = Aether aethylicus Acidi acetici' } },
        {
          id: 'b',
          label: { ru: 'Aethylium acetas = Aether aethylicus Acidum aceticum', en: 'Aethylium acetas = Aether aethylicus Acidum aceticum' },
          wrongWhy: { ru: 'Две падежные ошибки: радикал в рациональном названии стоит в Gen. (Aethylii), а кислота в тривиальном («эфир ЧЕГО?») тоже в Gen. (Acidi acetici)!', en: 'Two case errors: the radical takes Gen. (Aethylii), and the acid in the trivial name ("ether OF...") also takes Gen. (Acidi acetici)!' }
        },
        {
          id: 'c',
          label: { ru: 'Aethoxyaethanum = Aether diaethylicus', en: 'Aethoxyaethanum = Aether diaethylicus' },
          wrongWhy: { ru: 'Aether diaethylicus (= Aethoxyaethanum) — это ПРОСТОЙ диэтиловый эфир, а не сложный эфир уксусной кислоты!', en: 'Aether diaethylicus (= Aethoxyaethanum) is a SIMPLE ether (diethyl ether), not ethyl acetate!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Прямой образец слайда 5 Занятия 10: Aethylii acetas (рац.) = Aether aethylicus Acidi acetici (трив.).',
        en: 'Exact model from Sem 2 Deck 10 Slide 5: Aethylii acetas = Aether aethylicus Acidi acetici.'
      }
    },
    {
      id: 'prx-06', module: 'prac_chem_rx', lessonId: '6.3', sourceTag: 'verified_ffm_slide_practice', kind: 'mcq',
      prompt: { ru: 'Практикум рецепта (Сем. 2 Занятия 12, 14): выберите верную запись для исчисляемой формы «10 свечей с ихтиолом по 0,1» (suppositorium, i n; Ichthyolum, i n):', en: 'Rx slide practice (Sem 2 Decks 12, 14): choose the accurate line for countable "10 suppositories with ichthyol 0.1":' },
      hint: { ru: 'Свечи — исчисляемая форма → Acc. pl. n (Suppositoria); предлог cum требует Abl. sg. (Ichthyolo)!', en: 'Suppositories are countable → Acc. pl. n (Suppositoria); preposition cum governs Abl. sg. (Ichthyolo)!' },
      options: [
        { id: 'a', label: { ru: 'Recipe: Suppositoria cum Ichthyolo 0,1 N. 10', en: 'Recipe: Suppositoria cum Ichthyolo 0,1 N. 10' } },
        {
          id: 'b',
          label: { ru: 'Recipe: Suppositoriorum cum Ichthyoli 0,1 N. 10', en: 'Recipe: Suppositoriorum cum Ichthyoli 0,1 N. 10' },
          wrongWhy: { ru: 'Свечи — ИСЧИСЛЯЕМАЯ форма (считаются поштучно N. 10) → после Recipe: ставится Acc. pl. Suppositoria (не Gen.), а после cum — Abl. sg. Ichthyolo (не Gen.)!', en: 'Suppositories are COUNTABLE → Acc. pl. Suppositoria (not Gen.), and cum requires Abl. sg. Ichthyolo (not Gen.)!' }
        },
        {
          id: 'c',
          label: { ru: 'Recipe: Suppositorium cum Ichthyolum 0,1 N. 10', en: 'Recipe: Suppositorium cum Ichthyolum 0,1 N. 10' },
          wrongWhy: { ru: 'При N. 10 нужно множественное число Suppositoria, а после предлога cum ставится Ablativus Ichthyolo (не Ichthyolum)!', en: 'With N. 10 use plural Suppositoria, and cum governs Ablative Ichthyolo (not Ichthyolum)!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Прямой образец слайда 8 Занятия 12: Recipe: Suppositoria cum Ichthyolo 0,1 N. 10 (Acc. pl. n + cum Abl. sg. + numero 10).',
        en: 'Exact model from Sem 2 Deck 12 Slide 8: Recipe: Suppositoria cum Ichthyolo 0,1 N. 10.'
      }
    },
    {
      id: 'prx-07', module: 'prac_chem_rx', lessonId: '6.3', sourceTag: 'verified_ffm_slide_practice', kind: 'mcq',
      prompt: { ru: 'Практикум рецепта (Сем. 2 Занятие 12): как правильно выписать в рецепте «5 капель раствора глюкозы» и «1 каплю раствора глюкозы» (gutta, ae f)?', en: 'Rx slide practice (Sem 2 Deck 12): write "5 drops" vs "1 drop of glucose solution" (gutta, ae f):' },
      hint: { ru: 'Капли стоят в Accusativus («возьми что? — 1 каплю / 5 капель») с римскими цифрами, а раствор глюкозы — в Gen. sg.!', en: 'Drops take Accusative ("take 1 drop / 5 drops") with Roman numerals; glucose solution takes Gen. sg.!' },
      options: [
        { id: 'a', label: { ru: 'Solutionis Glucosi guttas V · Solutionis Glucosi guttam I', en: 'Solutionis Glucosi guttas V · Solutionis Glucosi guttam I' } },
        {
          id: 'b',
          label: { ru: 'Solutionis Glucosi guttae V · Solutionis Glucosi gutta I', en: 'Solutionis Glucosi guttae V · Solutionis Glucosi gutta I' },
          wrongWhy: { ru: 'guttae / gutta — это Nom. (или Gen. sg.). После «Recipe:» (Возьми что?) слово gutta, ae f стоит в Accusativus → guttam I (sg.) / guttas V (pl.)!', en: 'gutta / guttae are Nominative! After "Recipe:" ("Take what?"), gutta, ae f takes Accusative → guttam I / guttas V!' }
        },
        {
          id: 'c',
          label: { ru: 'Solutionem Glucosi guttas V · Solutionem Glucosi guttam I', en: 'Solutionem Glucosi guttas V · Solutionem Glucosi guttam I' },
          wrongWhy: { ru: 'Объектом «Возьми» здесь выступают капли (guttas/guttam в Acc.), а «раствора глюкозы» отвечает на вопрос «чего?» → Gen. sg. Solutionis Glucosi!', en: 'The drops (guttam/guttas) are the Acc. object; "of glucose solution" must stand in Gen. sg. → Solutionis Glucosi!' }
        }
      ],
      answer: 'a',
      explain: {
        ru: 'Прямой образец слайда 9 Занятия 12: Recipe: Solutionis Glucosi guttas V (Acc. pl. f) / guttam I (Acc. sg. f).',
        en: 'Exact model from Sem 2 Deck 12 Slide 9: Recipe: Solutionis Glucosi guttas V / guttam I.'
      }
    },
    {
      id: 'prx-08', module: 'prac_chem_rx', lessonId: '6.3', sourceTag: 'verified_ffm_slide_practice', kind: 'input',
      prompt: { ru: 'Практикум рецепта (Сем. 2 Занятие 12): запишите полную форму слова, скрытого под рецептурным сокращением «N.» («числом», Abl. sg. от numerus, i m):', en: 'Rx slide practice (Sem 2 Deck 12): type the unabbreviated Latin word for prescription abbreviation "N." ("by number", Abl. sg. of numerus, i m):' },
      hint: { ru: 'numerus, i m (II скл.) в Abl. sg. оканчивается на -o.', en: 'numerus, i m (Decl. II) in Abl. sg. ends in -o.' },
      accepted: ['numero'],
      displayAnswer: { ru: 'numĕro (Abl. sg. от numĕrus, i m)', en: 'numĕro (Abl. sg. of numĕrus, i m)' },
      mistakeHints: [
        { match: 'numerus', why: { ru: 'numerus — это Nom. sg. («число»). В рецепте используется творительный падеж «числом» (Abl. sg.) → numero!', en: 'numerus is Nom. sg. Prescriptions use Abl. sg. ("by number") → numero!' } },
        { match: 'numeri', why: { ru: 'numeri — Gen. sg. («числа»). Для «числом 10» нужен Abl. sg. → numero.', en: 'numeri is Gen. sg. "by number 10" requires Abl. sg. → numero.' } }
      ],
      explain: {
        ru: 'N. = numĕro («числом», Abl. sg. от numĕrus, i m) — слайд 8 Занятия 12.',
        en: 'N. = numĕro ("by number", Abl. sg. of numĕrus, i m) — Sem 2 Deck 12 Slide 8.'
      }
    }
  ];

  const api = {
    ROADMAP,
    SYLLABLE_LAB,
    DECLENSIONS_MAIN,
    DECLENSION_III,
    NOUN_LEXICON,
    ADJECTIVE_LEXICON,
    PHRASE_DECLENSION_OS_TRAPEZOIDEUM,
    AGREEMENT_EXAMPLES,
    PREPOSITIONS,
    ANATOMICAL_TERMS,
    EXERCISES
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.LatinCourseData = api;
})(typeof window !== 'undefined' ? window : globalThis);
