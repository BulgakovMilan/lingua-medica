(function (global) {
  'use strict';

  /**
   * Verified Medical Latin Semester Curriculum Data (RU + EN)
   * Independently checked against classical & medical Latin norms (Chernyavsky, Terminologia Anatomica).
   * Explicitly distinguishes standard textbook grammar from unverified instructor keys (see docs/CURRICULUM_SOURCES.md).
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
      ru: 'отверстия (Gen. sg.)',
      en: 'of a foramen (Gen. sg.)',
      ruTr: 'форА\u0301минис',
      ruleBadge: { ru: 'Краткий -ĭn- (-men → -mĭnis)', en: 'Short -ĭn- (-men → -mĭnis)' },
      explain: {
        ru: 'У существительных III скл. на -men в Gen. sg. (-mĭnis) гласный i краткий → ударение на 3-м слоге с конца (-rá-).',
        en: 'In 3rd-declension nouns in -men, the Gen. sg. -mĭnis has a short i → stress falls on the 3rd syllable from the end (-rá-).'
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
      ru: 'фаланги (Gen. sg.)',
      en: 'of a phalanx (Gen. sg.)',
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
      ru: 'шеи / шейки (Gen. sg.)',
      en: 'of neck / cervix (Gen. sg.)',
      ruTr: 'цэрвИ\u0301цис',
      ruleBadge: { ru: 'Долгий по природе -īc- (cervix, īcis)', en: 'Long by nature -īc- (cervix, īcis)' },
      explain: {
        ru: 'У существительного cervix, cervīcis f гласный ī основы долог по природе → ударение на 2-м слоге с конца (-vī́-).',
        en: 'In cervix, cervīcis f, the stem vowel ī is long by nature → the penultimate syllable (-vī́-) is stressed.'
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
      ['Acc. sg.', '-em', '= Nom.', '-em', '= Nom.', { ru: 'm/f: -em · n: = Nom.', en: 'm/f: -em · n: = Nom.' }],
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

  // Module 5: Full 6-Column Anatomical Term Analysis + Interactive S/A Dependency Diagrams (100% bilingual roles/forms, W=540, boxW=122)
  const ANATOMICAL_TERMS = [
    {
      id: 'kr4-musculi',
      badge: { ru: 'КР4 · однородные несогл. определения', en: 'KR4 · coordinated Gen. attributes' },
      latin: 'Musculi rotatores cervicis et thoracis',
      ru: 'Мышцы-вращатели шеи и груди',
      en: 'Rotator muscles of neck and thorax',
      rows: [
        { word: 'Musculi', dict: 'musculus, i m', stem: 'muscul-', decl: { ru: 'II', en: 'II' }, form: { ru: 'Nom. pl. m', en: 'Nom. pl. m' }, role: { ru: 'S1', en: 'S1' } },
        { word: 'rotatores', dict: 'rotator, ōris m', stem: 'rotatōr-', decl: { ru: 'III согл.', en: 'III cons.' }, form: { ru: 'Nom. pl. m', en: 'Nom. pl. m' }, role: { ru: 'A (прилож.)', en: 'A (app.)' } },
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
        en: 'rotator, ōris m is a 3rd-declension consonant noun acting as an agreed apposition to Musculi (Nom. pl. m). Both cervicis and thoracis are coordinated non-agreed Gen. sg. attributes.'
      }
    },
    {
      id: 'kr4-hiatus',
      badge: { ru: 'КР4 · цепочка Gen. + сравнительная степень', en: 'KR4 · Gen. chain + comparative' },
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
        ru: 'Обратите внимание на две частые ловушки КР4: 1) canalis, is m — равносложное III смеш.; 2) major, majus — сравнительная степень, склоняется по III СОГЛАСНОМУ (не гласному!), согласуется с nervi → majoris.',
        en: 'Two classic exam traps here: (1) canalis, is m is parisyllabic III mixed; (2) major, majus is a comparative declining as III CONSONANT (not vowel!), agreeing with nervi → majoris.'
      }
    },
    {
      id: 'kr4-aditus',
      badge: { ru: 'КР4 · предложное управление (ad + Acc.)', en: 'KR4 · preposition government (ad + Acc.)' },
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
        en: 'The preposition ad always governs the Accusative: antrum is Acc. sg. n (in neuter, Acc. = Nom.), and mastoideum agrees with antrum in Acc. sg. n.'
      }
    },
    {
      id: 'kr4-foramina',
      badge: { ru: 'КР4 · контраст -a vs -ia в Nom. pl. n', en: 'KR4 · -a vs -ia contrast in Nom. pl. n' },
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
        en: 'Key neuter plural contrast: foramina (III cons. → -a) and pelvina (Decl. II → -a), whereas sacralia and dorsalia (Group II adjectives, III vowel → -ia)!'
      }
    },
    {
      id: 'kr2-apex',
      badge: { ru: 'КР2 · цепочка из 3 существительных', en: 'KR2 · 3-noun Genitive chain' },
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
        ru: 'Классическая последовательная цепочка несогласованных определений: главное слово в Nom. sg. (Apex), каждое следующее зависит от предыдущего в Gen. sg.',
        en: 'Classic sequential chain of non-agreed Genitive attributes: head noun in Nom. sg. (Apex), each dependent noun in Gen. sg.'
      }
    },
    {
      id: 'kr2-apertura',
      badge: { ru: 'КР2 · I + IV + II склонения', en: 'KR2 · Declensions I + IV + II' },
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
        ru: 'В IV склонении окончание -us совпадает в Nom. sg. и Gen. sg.! По смыслу и позиции после Apertura слово aquaeductus стоит именно в Gen. sg. m (встречается также современное написание aqueductus).',
        en: 'In Declension IV, -us is identical in Nom. sg. and Gen. sg.! By position after Apertura, aquaeductus is Gen. sg. m (modern spelling variant: aqueductus).'
      }
    },
    {
      id: 'kr3-tuberositas-phalangis',
      badge: { ru: 'КР3 · согласование при Gen. sg.', en: 'KR3 · agreement inside Gen. sg.' },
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
        ru: 'Прилагательное distalis относится к phalangis (не к Tuberositas!), поэтому стоит в Gen. sg. f. У прилагательных II группы на -is, -e формы Nom. sg. и Gen. sg. совпадают (-is).',
        en: 'The adjective distalis modifies phalangis (not Tuberositas!), so it is in Gen. sg. f. For Group II -is/-e adjectives, Nom. sg. and Gen. sg. share the -is ending.'
      }
    },
    {
      id: 'kr2-medulla',
      badge: { ru: 'КР2 · Gen. pl. III смеш. (ossium)', en: 'KR2 · III mixed Gen. pl. (ossium)' },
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
        ru: 'У os, ossis n основа oss- оканчивается на две согласные → Gen. pl. имеет окончание -ium (ossium), как в III смешанном типе.',
        en: 'The stem oss- of os, ossis n ends in two consonants → Gen. pl. takes -ium (ossium), following the III mixed subtype.'
      }
    }
  ];

  // Guided Practice & Mock Control Work Bank (32 verified items: 24 MCQ balanced 8a/8b/8c + 8 typed inputs)
  const EXERCISES = [
    // --- KR1: Phonetics, Syllables, Quantity, Stress (8 items) ---
    {
      id: 'kr1-01', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'На какой слог с конца падает ударение в слове vertebra (позвонок)?', en: 'Which syllable from the end is stressed in vertebra?' },
      hint: { ru: 'Посмотрите на сочетание согласных -br- после 2-го слога -te-.', en: 'Check the consonant cluster -br- after the penultimate -te-.' },
      options: [
        { id: 'a', label: { ru: '2-й с конца (ver-té-bra) — два согласных после e', en: '2nd from end (ver-té-bra) — two consonants after e' } },
        { id: 'b', label: { ru: '3-й с конца (vér-te-bra) — muta cum liquida не удлиняет слог', en: '3rd from end (vér-te-bra) — muta cum liquida does not lengthen' } },
        { id: 'c', label: { ru: '1-й с конца (ver-te-brá)', en: '1st from end (ver-te-brá)' } }
      ],
      answer: 'b',
      explain: {
        ru: 'br — сочетание muta cum liquida (смычный b + плавный r): слог -tĕ- остаётся кратким, ударение переносится на 3-й слог с конца (vértebra).',
        en: 'br is muta cum liquida (stop b + liquid r): penultimate -tĕ- stays short, so stress falls on the 3rd syllable from the end (vértebra).'
      }
    },
    {
      id: 'kr1-02', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'Почему в слове arteria ударение падает на 3-й слог с конца (artéria)?', en: 'Why does arteria place stress on the 3rd syllable from the end (artéria)?' },
      hint: { ru: 'Какая буква стоит сразу после i во 2-м слоге с конца?', en: 'What letter immediately follows i in the penultimate syllable?' },
      options: [
        { id: 'a', label: { ru: 'Сочетание ia — это дифтонг', en: 'ia is a diphthong' } },
        { id: 'b', label: { ru: 'В латинском все слова на -ia имеют ударение на 3-й слог', en: 'All -ia words take antepenultimate stress' } },
        { id: 'c', label: { ru: 'Гласный перед гласным (i перед a) краток по положению', en: 'Vowel before vowel (i before a) is short by position' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Правило vocalis ante vocalem corripitur: гласный i перед гласным a краток по положению → ударение уходит на 3-й слог (ar-té-rĭ-a).',
        en: 'By vocalis ante vocalem corripitur, i before a is short by position → stress shifts to the 3rd from end (ar-té-rĭ-a).'
      }
    },
    {
      id: 'kr1-03', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'Сколько слогов в слове aquaeductus?', en: 'How many syllables are in aquaeductus?' },
      hint: { ru: 'Помните: qu — один согласный звук [кв], а ae — дифтонг [э].', en: 'Remember: qu is consonantal [kw] and ae is a single diphthong.' },
      options: [
        { id: 'a', label: { ru: '4 слога (a-quae-dúc-tus)', en: '4 syllables (a-quae-dúc-tus)' } },
        { id: 'b', label: { ru: '5 слогов (a-qua-e-duc-tus)', en: '5 syllables (a-qua-e-duc-tus)' } },
        { id: 'c', label: { ru: '6 слогов (a-qu-a-e-duc-tus)', en: '6 syllables (a-qu-a-e-duc-tus)' } }
      ],
      answer: 'a',
      explain: {
        ru: 'u после q не образует слога, дифтонг ae даёт один слог → a-quae-dúc-tus (4 слога, ударение на -dúc- из-за -ct-).',
        en: 'u in qu is non-syllabic and ae is a single diphthong → a-quae-dúc-tus (4 syllables; -dúc- is stressed before -ct-).'
      }
    },
    {
      id: 'kr1-04', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'Выберите правильное ударение в слове ligamentum:', en: 'Choose the correct stress for ligamentum:' },
      hint: { ru: 'Посмотрите на согласные после гласного e во 2-м слоге с конца.', en: 'Check the consonants following the penultimate vowel e.' },
      options: [
        { id: 'a', label: { ru: 'li-gá-men-tum', en: 'li-gá-men-tum' } },
        { id: 'b', label: { ru: 'li-ga-mén-tum', en: 'li-ga-mén-tum' } },
        { id: 'c', label: { ru: 'lí-ga-men-tum', en: 'lí-ga-men-tum' } }
      ],
      answer: 'b',
      explain: {
        ru: 'Два согласных nt после e делают 2-й слог с конца долгим по положению → li-ga-mén-tum.',
        en: 'Two consonants nt after e make the penultimate syllable long by position → li-ga-mén-tum.'
      }
    },
    {
      id: 'kr1-05', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'Выберите правильное слогоделение и ударение в слове mastoideus (сосцевидный):', en: 'Choose the correct syllabification and stress for mastoideus (mastoid):' },
      hint: { ru: 'Сочетание st делится между слогами (mas-to-), а 2-й слог -de- стоит перед гласным u.', en: 'st splits across syllables (mas-to-), and penultimate -de- stands before vowel u.' },
      options: [
        { id: 'a', label: { ru: 'mas-to-i-dé-us (на e)', en: 'mas-to-i-dé-us (on e)' } },
        { id: 'b', label: { ru: 'mas-tó-i-de-us (на o)', en: 'mas-tó-i-de-us (on o)' } },
        { id: 'c', label: { ru: 'mas-to-ī\u0301-dĕ-us (на i)', en: 'mas-to-ī\u0301-dĕ-us (on i)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'st делится как mas-to-, а 2-й слог -dĕ- краток перед гласным u → ударение падает на 3-й слог с конца (-ī́-, [мастоИдэус]).',
        en: 'st splits as mas-to-, and penultimate -dĕ- is short before u → stress shifts to the 3rd syllable from the end (-ī́-).'
      }
    },
    {
      id: 'kr1-06', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'Какой слог ударный в слове tuberositas (бугристость)?', en: 'Which syllable is stressed in tuberositas?' },
      hint: { ru: 'Суффикс -ĭtas имеет краткий i во 2-м слоге с конца.', en: 'The suffix -ĭtas has a short penultimate -ĭ-.' },
      options: [
        { id: 'a', label: { ru: 'tu-be-ró-sĭ-tas (3-й с конца)', en: 'tu-be-ró-sĭ-tas (3rd from end)' } },
        { id: 'b', label: { ru: 'tu-be-ro-sí-tas (2-й с конца)', en: 'tu-be-ro-sí-tas (2nd from end)' } },
        { id: 'c', label: { ru: 'tu-bé-ro-si-tas (4-й с конца)', en: 'tu-bé-ro-si-tas (4th from end)' } }
      ],
      answer: 'a',
      explain: {
        ru: 'В латинском ударение никогда не падает дальше 3-го слога с конца. Так как -sĭ- краткий, ударение стоит на 3-м слоге: tu-be-ró-sĭ-tas.',
        en: 'Latin stress never goes further back than the 3rd syllable from the end. Since -sĭ- is short, stress falls on -ró-.'
      }
    },
    {
      id: 'kr1-07', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'В каком слове 2-й слог с конца ДОЛГИЙ по природе?', en: 'In which word is the penultimate syllable LONG by nature?' },
      hint: { ru: 'Вспомните долгий суффикс -ur- против кратких -bul- и -in- (в -minis).', en: 'Recall long suffix -ur- vs short suffixes -bul- and -in- (in -minis).' },
      options: [
        { id: 'a', label: { ru: 'fibula', en: 'fibula' } },
        { id: 'b', label: { ru: 'apertura', en: 'apertura' } },
        { id: 'c', label: { ru: 'foraminis', en: 'foraminis' } }
      ],
      answer: 'b',
      explain: {
        ru: 'Суффикс -ūr- всегда долог (apertū́ra), а суффиксы -bŭl- (fíbŭla) и -ĭn- в -mĭnis (forámĭnis) краткие.',
        en: 'Suffix -ūr- is always long (apertū́ra), whereas -bŭl- (fíbŭla) and -ĭn- in -mĭnis (forámĭnis) are short.'
      }
    },
    {
      id: 'kr1-08', module: 'kr1', kind: 'mcq',
      prompt: { ru: 'Как читается диграф ch и буква c перед e в словах brachium / cervix?', en: 'How are digraph ch and letter c before e pronounced in brachium / cervix?' },
      hint: { ru: 'В традиционной медицинской латыни c перед e, i, y, ae, oe = [ц].', en: 'In medical Latin tradition, c before e, i, y, ae, oe = [ts].' },
      options: [
        { id: 'a', label: { ru: 'ch = [ч], c перед e = [к]', en: 'ch = [ch], c before e = [k]' } },
        { id: 'b', label: { ru: 'ch = [к], c перед e = [с]', en: 'ch = [k], c before e = [s]' } },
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
      id: 'kr2-01', module: 'kr2', kind: 'mcq',
      prompt: { ru: 'К какому склонению относятся слова bulbus (bulbi), corpus (corporis), arcus (arcus)?', en: 'Which declensions do bulbus (bulbi), corpus (corporis), and arcus (arcus) belong to?' },
      hint: { ru: 'Склонение определяется строго по окончанию Gen. sg. (-ae, -i, -is, -us, -ei)!', en: 'Declension is determined strictly by the Gen. sg. ending (-ae, -i, -is, -us, -ei)!' },
      options: [
        { id: 'a', label: { ru: 'II · III · IV', en: 'II · III · IV' } },
        { id: 'b', label: { ru: 'Все II (все на -us)', en: 'All II (all end in -us)' } },
        { id: 'c', label: { ru: 'II · IV · IV', en: 'II · IV · IV' } }
      ],
      answer: 'a',
      explain: {
        ru: 'Нельзя угадывать склонение по -us в Nom. sg.: bulbi (-i → II), corporis (-is → III), arcus (-us → IV).',
        en: 'Never guess by Nom. sg. -us: bulbi (-i → II), corporis (-is → III), arcus (-us → IV).'
      }
    },
    {
      id: 'kr2-02', module: 'kr2', kind: 'mcq',
      prompt: { ru: 'Определите тип III склонения для dens, dentis m и phalanx, phalangis f:', en: 'Identify the Declension III subtype for dens, dentis m and phalanx, phalangis f:' },
      hint: { ru: 'Посчитайте число согласных перед -is в Gen. sg. (de-nt-is, phala-ng-is).', en: 'Count the consonants right before -is in Gen. sg. (de-nt-is, phala-ng-is).' },
      options: [
        { id: 'a', label: { ru: 'Согласный (Gen. pl. -um)', en: 'Consonant (Gen. pl. -um)' } },
        { id: 'b', label: { ru: 'Смешанный (Gen. pl. -ium: dentium, phalangium)', en: 'Mixed (Gen. pl. -ium: dentium, phalangium)' } },
        { id: 'c', label: { ru: 'Гласный (Abl. sg. -i)', en: 'Vowel (Abl. sg. -i)' } }
      ],
      answer: 'b',
      explain: {
        ru: 'Основа оканчивается на 2 согласные (nt, ng) → III смешанный тип: Abl. sg. -e, но Gen. pl. -ium!',
        en: 'The stem ends in two consonants (nt, ng) → Declension III mixed: Abl. sg. -e, but Gen. pl. -ium!'
      }
    },
    {
      id: 'kr2-03', module: 'kr2', kind: 'input',
      prompt: { ru: 'Запишите практическую основу существительного foramen, foraminis n (без дефиса):', en: 'Type the practical stem of foramen, foraminis n (without hyphen):' },
      hint: { ru: 'Отбросьте окончание -is от формы Gen. sg. (foraminis).', en: 'Remove the Gen. sg. ending -is from foraminis.' },
      accepted: ['foramin'],
      displayAnswer: 'foramin-',
      explain: {
        ru: 'Практическая основа = Gen. sg. без окончания: foraminis − is = foramin-.',
        en: 'Practical stem = Gen. sg. minus its ending: foraminis − is = foramin-.'
      }
    },
    {
      id: 'kr2-04', module: 'kr2', kind: 'input',
      prompt: { ru: 'Допишите окончание: Medulla oss___ («костный мозг» — букв. мозг костей, Gen. pl. от os, ossis n). Введите полное слово:', en: 'Complete the form: Medulla oss___ ("bone marrow" — Gen. pl. of os, ossis n). Type the full word:' },
      hint: { ru: 'В основе oss- две согласные s → Gen. pl. III смешанного типа (-ium).', en: 'Stem oss- ends in two consonants → III mixed Gen. pl. (-ium).' },
      accepted: ['ossium'],
      displayAnswer: 'ossium',
      explain: {
        ru: 'os, ossis n в Gen. pl. имеет окончание -ium → Medulla ossium (при этом Nom. pl. — ossa).',
        en: 'os, ossis n takes -ium in Gen. pl. → Medulla ossium (while Nom. pl. is ossa).'
      }
    },
    {
      id: 'kr2-05', module: 'kr2', kind: 'mcq',
      prompt: { ru: 'В чём грамматическая особенность существительного vas, vasis n (сосуд)?', en: 'What is the grammatical irregularity of vas, vasis n (vessel)?' },
      hint: { ru: 'Сравните единственное и множественное число (vasa, vasorum).', en: 'Compare singular vs plural forms (vasa, vasorum).' },
      options: [
        { id: 'a', label: { ru: 'Несклоняемое существительное', en: 'Indeclinable noun' } },
        { id: 'b', label: { ru: 'Во pl. склоняется по IV скл. (vasua)', en: 'Decl. IV in plural (vasua)' } },
        { id: 'c', label: { ru: 'В sg. склоняется по III скл., а во pl. — по II скл. (vasa, vasorum, vasis)', en: 'Decl. III in singular, but Decl. II in plural (vasa, vasorum, vasis)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'vas, vasis n — классическое гетероклитное существительное: sg. по III скл. (vas, vasis, vasi, vas, vase), pl. по II скл. (vasa, vasorum, vasis).',
        en: 'vas, vasis n is a classic heteroclite: Decl. III in sg., Decl. II in pl. (vasa, vasorum, vasis).'
      }
    },
    {
      id: 'kr2-06', module: 'kr2', kind: 'mcq',
      prompt: { ru: 'Укажите верный грамматический разбор термина Cavitates dentis (полости зуба):', en: 'Choose the exact morphological parse of Cavitates dentis (cavities of tooth):' },
      hint: { ru: 'cavitas, atis f (III согл.) + dens, dentis m (III смеш.).', en: 'cavitas, atis f (III cons.) + dens, dentis m (III mixed).' },
      options: [
        { id: 'a', label: { ru: 'Nom. pl. f (III согл.) + Gen. sg. m (III смеш.)', en: 'Nom. pl. f (III cons.) + Gen. sg. m (III mixed)' } },
        { id: 'b', label: { ru: 'Nom. sg. f (V) + Gen. sg. m (III согл.)', en: 'Nom. sg. f (V) + Gen. sg. m (III cons.)' } },
        { id: 'c', label: { ru: 'Nom. pl. n (III гласн.) + Nom. sg. m (III смеш.)', en: 'Nom. pl. n (III vowel) + Nom. sg. m (III mixed)' } }
      ],
      answer: 'a',
      explain: {
        ru: 'cavitates — Nom. pl. f от cavitas, atis f (III согл.); dentis — Gen. sg. m от dens, dentis m (III смеш.).',
        en: 'cavitates is Nom. pl. f of cavitas, atis f (III cons.); dentis is Gen. sg. m of dens, dentis m (III mixed).'
      }
    },
    {
      id: 'kr2-07', module: 'kr2', kind: 'input',
      prompt: { ru: 'Заполните пропуск по переводу: «Верхушка головки малоберцовой кости» — Apex cap___ fibulae (введите полное 2-е слово):', en: 'Fill in the form from translation: "Apex of the head of fibula" — Apex cap___ fibulae (type full 2nd word):' },
      hint: { ru: 'caput, capitis n — поставьте в Gen. sg.', en: 'caput, capitis n — put it in Gen. sg.' },
      accepted: ['capitis'],
      displayAnswer: 'capitis',
      explain: {
        ru: 'От caput, capitis n форма Gen. sg. — capitis: Apex capitis fibulae.',
        en: 'Gen. sg. of caput, capitis n is capitis: Apex capitis fibulae.'
      }
    },
    {
      id: 'kr2-08', module: 'kr2', kind: 'mcq',
      prompt: { ru: 'Какой род, склонение и основа у слова chiasma (перекрёст)?', en: 'What are the gender, declension, and stem of chiasma (chiasm)?' },
      hint: { ru: 'Греческие термины на -ma (-oma, -ema) всегда имеют одну и ту же модель.', en: 'Greek medical nouns in -ma follow one fixed pattern.' },
      options: [
        { id: 'a', label: { ru: 'chiasma, chiasmae f · I скл. · основа chiasm-', en: 'chiasma, chiasmae f · Decl. I · stem chiasm-' } },
        { id: 'b', label: { ru: 'chiasma, chiasmatis n · III согл. · основа chiasmat-', en: 'chiasma, chiasmatis n · III cons. · stem chiasmat-' } },
        { id: 'c', label: { ru: 'chiasma, chiasmatis f · III смеш. · основа chiasmat-', en: 'chiasma, chiasmatis f · III mixed · stem chiasmat-' } }
      ],
      answer: 'b',
      explain: {
        ru: 'Греческие существительные на -ma (chiasma, systema, stroma, diaphragma) — всегда среднего рода III согласного склонения на -matis!',
        en: 'Greek nouns in -ma (chiasma, systema, stroma, diaphragma) are ALWAYS neuter Declension III consonant (-matis)!'
      }
    },

    // --- KR3: Adjectives I/II, Comparatives & Phrase Declension (8 items) ---
    {
      id: 'kr3-01', module: 'kr3', kind: 'mcq',
      prompt: { ru: 'По какому типу III склонения склоняются прилагательные сравнительной степени (anterior, ius; major, majus)?', en: 'Which Declension III subtype do comparative adjectives (anterior, ius; major, majus) follow?' },
      hint: { ru: 'Не путайте их с прилагательными II группы положительной степени!', en: 'Do NOT confuse them with positive Group II adjectives!' },
      options: [
        { id: 'a', label: { ru: 'III гласный (Abl. sg. -i, Nom. pl. n -ia, Gen. pl. -ium)', en: 'III vowel (Abl. sg. -i, Nom. pl. n -ia, Gen. pl. -ium)' } },
        { id: 'b', label: { ru: 'II склонение (как bonus, a, um)', en: 'Declension II (like bonus, a, um)' } },
        { id: 'c', label: { ru: 'III согласный (Abl. sg. -e, Nom. pl. n -a, Gen. pl. -um)', en: 'III consonant (Abl. sg. -e, Nom. pl. n -a, Gen. pl. -um)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Критическое правило КР3/КР4: сравнительная степень (-ior, -ius, Gen. -iōris) ВСЕГДА склоняется по III согласному типу (majora, majorum, majore)!',
        en: 'Critical KR3/KR4 rule: comparatives (-ior, -ius, Gen. -iōris) ALWAYS decline as III CONSONANT (majora, majorum, majore)!'
      }
    },
    {
      id: 'kr3-02', module: 'kr3', kind: 'input',
      prompt: { ru: 'Поставьте словосочетание os trapezoideum (трапециевидная кость) в Gen. pl. (родительный падеж мн. ч.):', en: 'Put the phrase os trapezoideum (trapezoid bone) into Gen. pl.:' },
      hint: { ru: 'os, ossis n → III смеш. (-ium); trapezoideus, a, um → II скл. (-orum).', en: 'os, ossis n → III mixed (-ium); trapezoideus, a, um → Decl. II (-orum).' },
      accepted: ['ossium trapezoideorum'],
      displayAnswer: 'ossium trapezoideorum',
      explain: {
        ru: 'os, ossis n в Gen. pl. → ossium; trapezoideus, a, um в Gen. pl. n → trapezoideorum.',
        en: 'os, ossis n in Gen. pl. → ossium; trapezoideus, a, um in Gen. pl. n → trapezoideorum.'
      }
    },
    {
      id: 'kr3-03', module: 'kr3', kind: 'input',
      prompt: { ru: 'Поставьте os trapezoideum в Nom. pl. (именительный падеж мн. ч.):', en: 'Put os trapezoideum into Nom. pl.:' },
      hint: { ru: 'Средний род мн. ч.: os → ossa; trapezoideum → -a.', en: 'Neuter plural: os → ossa; trapezoideum → -a.' },
      accepted: ['ossa trapezoidea'],
      displayAnswer: 'ossa trapezoidea',
      explain: {
        ru: 'Nom. pl. от os, ossis n — ossa (исключение на -a), от trapezoideus, a, um (II n) — trapezoidea.',
        en: 'Nom. pl. of os, ossis n is ossa, and of trapezoideus, a, um (Decl. II n) is trapezoidea.'
      }
    },
    {
      id: 'kr3-04', module: 'kr3', kind: 'mcq',
      prompt: { ru: 'Согласуйте правильно: «наружный слуховой проход» (meatus, us m + acusticus, a, um + externus, a, um):', en: 'Choose the correctly agreed phrase for "external acoustic meatus":' },
      hint: { ru: 'meatus, us — мужского рода IV склонения; прилагательные I группы берут мужское окончание II склонения.', en: 'meatus, us is masculine Decl. IV; Group I adjectives take masculine Decl. II endings.' },
      options: [
        { id: 'a', label: { ru: 'Meatus acusticus externus', en: 'Meatus acusticus externus' } },
        { id: 'b', label: { ru: 'Meatus acustica externa', en: 'Meatus acustica externa' } },
        { id: 'c', label: { ru: 'Meatus acusticum externum', en: 'Meatus acusticum externum' } }
      ],
      answer: 'a',
      explain: {
        ru: 'Прилагательное согласуется с существительным в роде, числе и падеже (не обязательно в склонении!): meatus (m, IV) + acusticus (m, II) + externus (m, II).',
        en: 'Adjectives agree in gender, number, and case (not necessarily declension!): meatus (m, IV) + acusticus (m, II) + externus (m, II).'
      }
    },
    {
      id: 'kr3-05', module: 'kr3', kind: 'input',
      prompt: { ru: 'Согласуйте во мн. ч. Nom. pl.: «локтевые нервы» (nervus, i m + ulnaris, e):', en: 'Agree in Nom. pl.: "ulnar nerves" (nervus, i m + ulnaris, e):' },
      hint: { ru: 'nervus (II m, Nom. pl. -i) + ulnaris (III гласн. m/f, Nom. pl. -es).', en: 'nervus (Decl. II m, Nom. pl. -i) + ulnaris (III vowel m/f, Nom. pl. -es).' },
      accepted: ['nervi ulnares'],
      displayAnswer: 'nervi ulnares',
      explain: {
        ru: 'nervi (II скл. Nom. pl. m) + ulnares (III гласн. Nom. pl. m). Окончания разные, потому что склонения разные!',
        en: 'nervi (Decl. II Nom. pl. m) + ulnares (III vowel Nom. pl. m). Different declensions produce different endings for the same gender/number/case!'
      }
    },
    {
      id: 'kr3-06', module: 'kr3', kind: 'input',
      prompt: { ru: 'Согласуйте в Nom. pl.: «поясничные области» (regio, ōnis f + lumbalis, e):', en: 'Agree in Nom. pl.: "lumbar regions" (regio, ōnis f + lumbalis, e):' },
      hint: { ru: 'Основа region- + -es; основа lumbal- + -es.', en: 'Stem region- + -es; stem lumbal- + -es.' },
      accepted: ['regiones lumbales'],
      displayAnswer: 'regiones lumbales',
      explain: {
        ru: 'regio, ōnis f → Nom. pl. regiones; lumbalis, e → Nom. pl. f lumbales.',
        en: 'regio, ōnis f → Nom. pl. regiones; lumbalis, e → Nom. pl. f lumbales.'
      }
    },
    {
      id: 'kr3-07', module: 'kr3', kind: 'mcq',
      prompt: { ru: 'Какова словарная форма и основа прилагательного triceps (трёхглавый)?', en: 'What are the dictionary form and stem of triceps (three-headed)?' },
      hint: { ru: 'Прилагательное II группы с 1 окончанием (в словаре даётся с Gen. sg.).', en: 'A 1-ending Group II adjective (dictionary gives Nom. sg. + Gen. sg.).' },
      options: [
        { id: 'a', label: { ru: 'triceps, a, um · основа tricep-', en: 'triceps, a, um · stem tricep-' } },
        { id: 'b', label: { ru: 'triceps, tricipitis · основа tricipit-', en: 'triceps, tricipitis · stem tricipit-' } },
        { id: 'c', label: { ru: 'triceps, tricepis · основа tricep-', en: 'triceps, tricepis · stem tricep-' } }
      ],
      answer: 'b',
      explain: {
        ru: 'triceps, tricipitis (как biceps, bicipitis; quadriceps, quadricipitis) — основа tricipit- (Gen. sg. musculi tricipitis brachii).',
        en: 'triceps, tricipitis (like biceps, bicipitis) has stem tricipit- (Gen. sg. musculi tricipitis brachii).'
      }
    },
    {
      id: 'kr3-08', module: 'kr3', kind: 'mcq',
      prompt: { ru: 'Укажите падеж и род слова distalis в термине Tuberositas phalangis distalis:', en: 'Identify the case and gender of distalis in Tuberositas phalangis distalis:' },
      hint: { ru: 'К какому слову относится «дистальной» — к бугристости или к фаланге?', en: 'Which noun does "distal" modify — tuberosity or phalanx?' },
      options: [
        { id: 'a', label: { ru: 'Nom. sg. f (согласовано с Tuberositas)', en: 'Nom. sg. f (agrees with Tuberositas)' } },
        { id: 'b', label: { ru: 'Nom. sg. m', en: 'Nom. sg. m' } },
        { id: 'c', label: { ru: 'Gen. sg. f (согласовано с phalangis)', en: 'Gen. sg. f (agrees with phalangis)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Бугристость (чего?) дистальной фаланги → distalis согласуется с phalangis в Gen. sg. f.',
        en: 'Tuberosity of (what?) the distal phalanx → distalis agrees with phalangis in Gen. sg. f.'
      }
    },

    // --- KR4: 6-Column Structure, S/A Dependency Diagrams & Prepositions (8 items) ---
    {
      id: 'kr4-01', module: 'kr4', kind: 'mcq',
      prompt: { ru: 'В термине Aditus ad antrum mastoideum в каком падеже стоят antrum и mastoideum?', en: 'In Aditus ad antrum mastoideum, what case are antrum and mastoideum in?' },
      hint: { ru: 'Вспомните падежное управление предлога ad.', en: 'Recall which case the preposition ad governs.' },
      options: [
        { id: 'a', label: { ru: 'Acc. sg. n (предлог ad всегда требует Accusativus)', en: 'Acc. sg. n (preposition ad always governs Accusative)' } },
        { id: 'b', label: { ru: 'Nom. sg. n', en: 'Nom. sg. n' } },
        { id: 'c', label: { ru: 'Abl. sg. n', en: 'Abl. sg. n' } }
      ],
      answer: 'a',
      explain: {
        ru: 'Предлог ad управляет исключительно винительным падежом (Accusativus). Для среднего рода Acc. = Nom. → antrum mastoideum.',
        en: 'Preposition ad strictly governs the Accusative. Since Acc. = Nom. in neuter, it is Acc. sg. n (antrum mastoideum).'
      }
    },
    {
      id: 'kr4-02', module: 'kr4', kind: 'mcq',
      prompt: { ru: 'Почему в термине Foramina sacralia pelvina et dorsalia разные окончания (-a и -ia)?', en: 'Why do Foramina sacralia pelvina et dorsalia have different endings (-a vs -ia)?' },
      hint: { ru: 'Сравните склонения foramen (III согл.), pelvinus (I гр.) и sacralis/dorsalis (II гр.).', en: 'Compare declensions of foramen (III cons.), pelvinus (Gr. I), and sacralis/dorsalis (Gr. II).' },
      options: [
        { id: 'a', label: { ru: 'sacralia и dorsalia стоят в женском роде ед. ч.', en: 'sacralia and dorsalia are feminine singular' } },
        { id: 'b', label: { ru: 'foramina (III согл.) и pelvina (II n) → -a; sacralia и dorsalia (III гласн.) → -ia', en: 'foramina (III cons.) & pelvina (II n) → -a; sacralia & dorsalia (III vowel) → -ia' } },
        { id: 'c', label: { ru: 'Все слова принадлежат I склонению', en: 'All words belong to Declension I' } }
      ],
      answer: 'b',
      explain: {
        ru: 'Все четыре слова стоят в Nom. pl. n, но III согл. и II скл. дают -a, а прилагательные II группы (III гласн.) — -ia!',
        en: 'All four words are Nom. pl. n, but III cons. & Decl. II take -a while Group II (III vowel) adjectives take -ia!'
      }
    },
    {
      id: 'kr4-03', module: 'kr4', kind: 'mcq',
      prompt: { ru: 'В схеме зависимостей термина Hiatus canalis nervi petrosi majoris к какому слову относятся A1 (petrosi) и A2 (majoris)?', en: 'In the dependency diagram of Hiatus canalis nervi petrosi majoris, which noun do A1 (petrosi) and A2 (majoris) modify?' },
      hint: { ru: 'Переведите: «расщелина канала большого каменистого нерва».', en: 'Translate: "hiatus of the canal of the greater petrosal nerve".' },
      options: [
        { id: 'a', label: { ru: 'petrosi от canalis, а majoris от Hiatus', en: 'petrosi modifies canalis, majoris modifies Hiatus' } },
        { id: 'b', label: { ru: 'Оба зависят от S1 (Hiatus)', en: 'Both depend on S1 (Hiatus)' } },
        { id: 'c', label: { ru: 'Оба зависят от S3 (nervi) и согласованы в Gen. sg. m', en: 'Both depend on S3 (nervi) in Gen. sg. m' } }
      ],
      answer: 'c',
      explain: {
        ru: 'Цепочка: S1 (Hiatus) → S2 (canalis) → S3 (nervi) ← A1 (petrosi) и A2 (majoris).',
        en: 'Chain: S1 (Hiatus) → S2 (canalis) → S3 (nervi) ← A1 (petrosi) & A2 (majoris).'
      }
    },
    {
      id: 'kr4-04', module: 'kr4', kind: 'mcq',
      prompt: { ru: 'Укажите верную колонку 4 (склонение + тип III) для всех знаменательных слов термина Hiatus canalis nervi petrosi majoris:', en: 'Choose the exact declension + III subtype column for Hiatus canalis nervi petrosi majoris:' },
      hint: { ru: 'Проверьте canalis (равносложное) и majoris (сравнительная степень!).', en: 'Check canalis (parisyllabic) and majoris (comparative!).' },
      options: [
        { id: 'a', label: { ru: 'IV · III смеш. · II · I гр. (II m) · III согл. (сравн.)', en: 'IV · III mixed · II · Gr. I (II m) · III cons. (comp.)' } },
        { id: 'b', label: { ru: 'II · III согл. · II · I гр. · III гласн.', en: 'II · III cons. · II · Gr. I · III vowel' } },
        { id: 'c', label: { ru: 'IV · III гласн. · II · II гр. · III смеш.', en: 'IV · III vowel · II · Gr. II · III mixed' } }
      ],
      answer: 'a',
      explain: {
        ru: 'hiatus (IV), canalis (III смеш. — равносложное на -is), nervus (II), petrosus (I гр. / II m), major (сравн. ст. → III согл.!).',
        en: 'hiatus (IV), canalis (III mixed — parisyllabic -is), nervus (II), petrosus (Gr. I / II m), major (comparative → III cons.!).'
      }
    },
    {
      id: 'kr4-05', module: 'kr4', kind: 'mcq',
      prompt: { ru: 'Какова грамматическая роль слов cervicis et thoracis в термине Musculi rotatores cervicis et thoracis?', en: 'What is the grammatical role of cervicis et thoracis in Musculi rotatores cervicis et thoracis?' },
      hint: { ru: 'Они стоят в Gen. sg. и соединены союзом et.', en: 'Both stand in Gen. sg. joined by et.' },
      options: [
        { id: 'a', label: { ru: 'Согласованные прилагательные (A)', en: 'Agreed adjectives (A)' } },
        { id: 'b', label: { ru: 'Однородные несогласованные определения (S2a + et + S2b в Gen. sg.)', en: 'Coordinated non-agreed attributes (S2a + et + S2b in Gen. sg.)' } },
        { id: 'c', label: { ru: 'Главные слова в Nom. pl.', en: 'Head nouns in Nom. pl.' } }
      ],
      answer: 'b',
      explain: {
        ru: 'cervicis (Gen. sg. f) и thoracis (Gen. sg. m) — однородные несогласованные определения при S1 (Musculi rotatores).',
        en: 'cervicis (Gen. sg. f) and thoracis (Gen. sg. m) are coordinated non-agreed Gen. sg. attributes modifying S1 (Musculi rotatores).'
      }
    },
    {
      id: 'kr4-06', module: 'kr4', kind: 'mcq',
      prompt: { ru: 'Выберите группу предлогов, которые ВСЕГДА требуют Ablativus:', en: 'Choose the group of prepositions that ALWAYS govern the Ablative:' },
      hint: { ru: 'Вспомните выражения sine dolore, cum extracto, pro dosi, ex tempore.', en: 'Recall sine dolore, cum extracto, pro dosi, ex tempore.' },
      options: [
        { id: 'a', label: { ru: 'ad, per, post, inter', en: 'ad, per, post, inter' } },
        { id: 'b', label: { ru: 'in, sub, ad', en: 'in, sub, ad' } },
        { id: 'c', label: { ru: 'cum, sine, pro, ex (e), ab (a)', en: 'cum, sine, pro, ex (e), ab (a)' } }
      ],
      answer: 'c',
      explain: {
        ru: 'cum, sine, pro, ex/e, ab/a, de требуют только Ablativus; ad, per, post, inter — Accusativus; in и sub — двойного управления.',
        en: 'cum, sine, pro, ex/e, ab/a, de always take Ablative; ad, per, post, inter take Accusative; in and sub take Acc. or Abl.'
      }
    },
    {
      id: 'kr4-07', module: 'kr4', kind: 'mcq',
      prompt: { ru: 'Как различается падеж после предлога in в выражениях in vitro («в стекле», где?) и in cavitatem («в полость», куда?)?', en: 'How does the case after in differ in in vitro ("in glass", where?) vs in cavitatem ("into the cavity", where to?)?' },
      hint: { ru: 'Местонахождение (где?) = Ablativus; направление (куда?) = Accusativus.', en: 'Static location (where?) = Ablative; motion/direction (into?) = Accusative.' },
      options: [
        { id: 'a', label: { ru: 'in vitro — Ablativus (где?); in cavitatem — Accusativus (куда?)', en: 'in vitro — Ablative (where?); in cavitatem — Accusative (direction)' } },
        { id: 'b', label: { ru: 'in vitro — Accusativus; in cavitatem — Ablativus', en: 'in vitro — Accusative; in cavitatem — Ablative' } },
        { id: 'c', label: { ru: 'Оба в Genitivus', en: 'Both in Genitive' } }
      ],
      answer: 'a',
      explain: {
        ru: 'У предлогов in и sub вопрос «где?» требует Ablativus (in vitro, sub lingua), а вопрос «куда?» — Accusativus (in cavitatem, sub cutem).',
        en: 'With in and sub, "where?" takes Ablative (in vitro, sub lingua), whereas "where to?" takes Accusative (in cavitatem, sub cutem).'
      }
    },
    {
      id: 'kr4-08', module: 'kr4', kind: 'input',
      prompt: { ru: 'Запишите основу существительного cervix, cervīcis f (колонка 3 КР4, без дефиса):', en: 'Type the stem of cervix, cervīcis f (KR4 Column 3, without hyphen):' },
      hint: { ru: 'Отбросьте окончание -is от Gen. sg. cervicis.', en: 'Drop -is from Gen. sg. cervicis.' },
      accepted: ['cervic'],
      displayAnswer: 'cervīc-',
      explain: {
        ru: 'cervicis − is = cervīc- (III согласное склонение).',
        en: 'cervicis − is = cervīc- (Declension III consonant).'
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
