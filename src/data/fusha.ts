import type { LanguagePack } from './types'

const fusha: LanguagePack = {
  words: [
    { id: 'basics-1', cat: 'basics', de: 'Hallo', t: 'مَرْحَبًا', tr: 'marḥaban' },
    { id: 'basics-2', cat: 'basics', de: 'Danke', t: 'شُكْرًا', tr: 'shukran' },
    { id: 'basics-3', cat: 'basics', de: 'Bitte (Bitte um etwas)', t: 'مِنْ فَضْلِكَ', tr: 'min faḍlika', note: 'zu einem Mann; zu einer Frau: min faḍliki' },
    { id: 'basics-4', cat: 'basics', de: 'Ja', t: 'نَعَمْ', tr: 'naʿam' },
    { id: 'basics-5', cat: 'basics', de: 'Nein', t: 'لَا', tr: 'lā' },
    { id: 'basics-6', cat: 'basics', de: 'Auf Wiedersehen', t: 'مَعَ السَّلَامَةِ', tr: 'maʿa s-salāma' },
    { id: 'basics-7', cat: 'basics', de: 'Wie geht es dir?', t: 'كَيْفَ حَالُكَ؟', tr: 'kayfa ḥāluka?' },
    { id: 'basics-8', cat: 'basics', de: 'Entschuldigung', t: 'عُذْرًا', tr: 'ʿudhran' },

    { id: 'people-1', cat: 'people', de: 'der Mann', t: 'رَجُل', tr: 'rajul' },
    { id: 'people-2', cat: 'people', de: 'die Frau', t: 'اِمْرَأَة', tr: 'imraʾa' },
    { id: 'people-3', cat: 'people', de: 'das Kind', t: 'طِفْل', tr: 'ṭifl' },
    { id: 'people-4', cat: 'people', de: 'der Freund', t: 'صَدِيق', tr: 'ṣadīq' },
    { id: 'people-5', cat: 'people', de: 'die Familie', t: 'عَائِلَة', tr: 'ʿāʾila' },
    { id: 'people-6', cat: 'people', de: 'die Mutter', t: 'أُمّ', tr: 'umm' },
    { id: 'people-7', cat: 'people', de: 'der Vater', t: 'أَب', tr: 'ab' },
    { id: 'people-8', cat: 'people', de: 'der Bruder', t: 'أَخ', tr: 'akh' },

    { id: 'daily-1', cat: 'daily', de: 'das Haus', t: 'بَيْت', tr: 'bayt' },
    { id: 'daily-2', cat: 'daily', de: 'das Wasser', t: 'مَاء', tr: 'māʾ' },
    { id: 'daily-3', cat: 'daily', de: 'das Brot', t: 'خُبْز', tr: 'khubz' },
    { id: 'daily-4', cat: 'daily', de: 'das Essen', t: 'طَعَام', tr: 'ṭaʿām' },
    { id: 'daily-5', cat: 'daily', de: 'die Zeit', t: 'وَقْت', tr: 'waqt' },
    { id: 'daily-6', cat: 'daily', de: 'der Tag', t: 'يَوْم', tr: 'yawm' },
    { id: 'daily-7', cat: 'daily', de: 'die Nacht', t: 'لَيْل', tr: 'layl' },
    { id: 'daily-8', cat: 'daily', de: 'die Arbeit', t: 'عَمَل', tr: 'ʿamal' },

    { id: 'verbs-1', cat: 'verbs', de: 'sprechen', t: 'تَكَلَّمَ – يَتَكَلَّمُ', tr: 'takallama – yatakallamu', note: 'Vergangenheit – Präsens (er-Form)' },
    { id: 'verbs-2', cat: 'verbs', de: 'gehen', t: 'ذَهَبَ – يَذْهَبُ', tr: 'dhahaba – yadhhabu' },
    { id: 'verbs-3', cat: 'verbs', de: 'essen', t: 'أَكَلَ – يَأْكُلُ', tr: 'akala – yaʾkulu' },
    { id: 'verbs-4', cat: 'verbs', de: 'trinken', t: 'شَرِبَ – يَشْرَبُ', tr: 'shariba – yashrabu' },
    { id: 'verbs-5', cat: 'verbs', de: 'schreiben', t: 'كَتَبَ – يَكْتُبُ', tr: 'kataba – yaktubu' },
    { id: 'verbs-6', cat: 'verbs', de: 'lesen', t: 'قَرَأَ – يَقْرَأُ', tr: 'qaraʾa – yaqraʾu' },
    { id: 'verbs-7', cat: 'verbs', de: 'verstehen', t: 'فَهِمَ – يَفْهَمُ', tr: 'fahima – yafhamu' },
    { id: 'verbs-8', cat: 'verbs', de: 'wollen', t: 'أَرَادَ – يُرِيدُ', tr: 'arāda – yurīdu' },

    { id: 'numbers-1', cat: 'numbers', de: 'eins', t: 'وَاحِد', tr: 'wāḥid' },
    { id: 'numbers-2', cat: 'numbers', de: 'zwei', t: 'اِثْنَان', tr: 'ithnān' },
    { id: 'numbers-3', cat: 'numbers', de: 'drei', t: 'ثَلَاثَة', tr: 'thalātha' },
    { id: 'numbers-4', cat: 'numbers', de: 'vier', t: 'أَرْبَعَة', tr: 'arbaʿa' },
    { id: 'numbers-5', cat: 'numbers', de: 'fünf', t: 'خَمْسَة', tr: 'khamsa' },
    { id: 'numbers-6', cat: 'numbers', de: 'sechs', t: 'سِتَّة', tr: 'sitta' },
    { id: 'numbers-7', cat: 'numbers', de: 'sieben', t: 'سَبْعَة', tr: 'sabʿa' },
    { id: 'numbers-8', cat: 'numbers', de: 'zehn', t: 'عَشَرَة', tr: 'ʿashara' },

    { id: 'adj-1', cat: 'adj', de: 'groß', t: 'كَبِير', tr: 'kabīr' },
    { id: 'adj-2', cat: 'adj', de: 'klein', t: 'صَغِير', tr: 'ṣaghīr' },
    { id: 'adj-3', cat: 'adj', de: 'gut', t: 'جَيِّد', tr: 'jayyid' },
    { id: 'adj-4', cat: 'adj', de: 'schlecht', t: 'سَيِّئ', tr: 'sayyiʾ' },
    { id: 'adj-5', cat: 'adj', de: 'schön', t: 'جَمِيل', tr: 'jamīl' },
    { id: 'adj-6', cat: 'adj', de: 'neu', t: 'جَدِيد', tr: 'jadīd' },
    { id: 'adj-7', cat: 'adj', de: 'alt (Dinge)', t: 'قَدِيم', tr: 'qadīm' },
    { id: 'adj-8', cat: 'adj', de: 'kalt', t: 'بَارِد', tr: 'bārid' },
  ],

  grammar: [
    {
      id: 'pronouns',
      title: 'Personalpronomen',
      level: 'A1',
      summary: 'Ich, du, er, sie … – im Arabischen unterscheidet man bei „du“ zwischen Mann und Frau.',
      rule: [
        'Arabisch unterscheidet beim Ansprechen das Geschlecht: anta (du, zu einem Mann) und anti (du, zu einer Frau).',
        'Pronomen stehen oft gar nicht im Satz, weil die Verbform die Person schon zeigt: aktubu heißt allein schon „ich schreibe“.',
        'Zum Sprechen: Die Pronomen sind kurz und betont – sprich sie deutlich, besonders das ḥ in naḥnu.',
      ],
      table: {
        title: 'Die wichtigsten Pronomen',
        rows: [
          { person: 'ich', t: 'أَنَا', tr: 'anā' },
          { person: 'du (m)', t: 'أَنْتَ', tr: 'anta' },
          { person: 'du (w)', t: 'أَنْتِ', tr: 'anti' },
          { person: 'er', t: 'هُوَ', tr: 'huwa' },
          { person: 'sie', t: 'هِيَ', tr: 'hiya' },
          { person: 'wir', t: 'نَحْنُ', tr: 'naḥnu' },
          { person: 'ihr (m)', t: 'أَنْتُمْ', tr: 'antum' },
          { person: 'sie (Pl. m)', t: 'هُمْ', tr: 'hum' },
        ],
      },
      examples: [
        { t: 'أَنَا مِنْ أَلْمَانِيَا', tr: 'anā min almāniyā', de: 'Ich bin aus Deutschland.' },
        { t: 'هِيَ صَدِيقَتِي', tr: 'hiya ṣadīqatī', de: 'Sie ist meine Freundin.' },
      ],
      speak: [
        { t: 'أَنَا طَالِبٌ', tr: 'anā ṭālibun', de: 'Ich bin Student.' },
        { t: 'نَحْنُ هُنَا', tr: 'naḥnu hunā', de: 'Wir sind hier.' },
      ],
      quiz: [
        { q: 'Wie sagst du „du“ zu einer Frau?', options: ['anta', 'anti', 'antum', 'hiya'], answer: 1, explain: 'anti (أَنْتِ) ist die weibliche Form, anta die männliche.' },
        { q: 'Was bedeutet نَحْنُ (naḥnu)?', options: ['ihr', 'sie', 'wir', 'ich'], answer: 2, explain: 'naḥnu heißt „wir“.' },
        { q: 'Welches Pronomen passt zu „er“?', options: ['هِيَ', 'هُوَ', 'هُمْ', 'أَنَا'], answer: 1, explain: 'هُوَ (huwa) = er, هِيَ (hiya) = sie.' },
      ],
    },
    {
      id: 'present',
      title: 'Präsens – al-muḍāriʿ',
      level: 'A1',
      summary: 'Das arabische Präsens bildet man mit Vorsilben: a-, ta-, ya-, na-.',
      rule: [
        'Die Person steckt vor allem in der Vorsilbe: a- (ich), ta- (du / sie), ya- (er), na- (wir).',
        'Die Endung -u ist im Alltag beim Sprechen oft verschluckt: aus aktubu wird aktub.',
        'Bei „du“ (weiblich) kommt -īna dazu, bei „ihr“ und „sie“ (Plural) -ūna.',
      ],
      table: {
        title: 'كَتَبَ – schreiben (Präsens)',
        rows: [
          { person: 'ich', t: 'أَكْتُبُ', tr: 'aktubu' },
          { person: 'du (m)', t: 'تَكْتُبُ', tr: 'taktubu' },
          { person: 'du (w)', t: 'تَكْتُبِينَ', tr: 'taktubīna' },
          { person: 'er', t: 'يَكْتُبُ', tr: 'yaktubu' },
          { person: 'sie', t: 'تَكْتُبُ', tr: 'taktubu' },
          { person: 'wir', t: 'نَكْتُبُ', tr: 'naktubu' },
          { person: 'ihr', t: 'تَكْتُبُونَ', tr: 'taktubūna' },
          { person: 'sie (Pl.)', t: 'يَكْتُبُونَ', tr: 'yaktubūna' },
        ],
      },
      examples: [
        { t: 'أَكْتُبُ رِسَالَةً', tr: 'aktubu risālatan', de: 'Ich schreibe einen Brief.' },
        { t: 'يَشْرَبُ قَهْوَةً', tr: 'yashrabu qahwatan', de: 'Er trinkt Kaffee.' },
      ],
      speak: [
        { t: 'أَتَكَلَّمُ العَرَبِيَّةَ', tr: 'atakallamu l-ʿarabiyya', de: 'Ich spreche Arabisch.' },
        { t: 'نَذْهَبُ إِلَى البَيْتِ', tr: 'nadhhabu ilā l-bayt', de: 'Wir gehen nach Hause.' },
      ],
      quiz: [
        { q: 'Welche Vorsilbe steht bei „wir“?', options: ['a-', 'ya-', 'na-', 'ta-'], answer: 2, explain: 'na- wie in naktubu (wir schreiben).' },
        { q: '„Er schreibt“ heißt …', options: ['aktubu', 'yaktubu', 'taktubu', 'naktubu'], answer: 1, explain: 'ya- ist die Vorsilbe für „er“.' },
        { q: 'تَكْتُبِينَ (taktubīna) sagt man zu …', options: ['einem Mann', 'einer Frau', 'einer Gruppe', 'sich selbst'], answer: 1, explain: 'Die Endung -īna zeigt „du“ (weiblich).' },
      ],
    },
    {
      id: 'past',
      title: 'Vergangenheit – al-māḍī',
      level: 'A2',
      summary: 'In der Vergangenheit zeigen Endungen die Person: katabtu, katabta, kataba …',
      rule: [
        'Grundform ist die er-Form: kataba (er schrieb). Sie steht auch im Wörterbuch.',
        'Die Person kommt als Endung dazu: -tu (ich), -ta (du m), -ti (du w), -at (sie), -nā (wir).',
        'Beim Sprechen werden die Endvokale oft kürzer: katabt statt katabtu.',
      ],
      table: {
        title: 'كَتَبَ – schreiben (Vergangenheit)',
        rows: [
          { person: 'ich', t: 'كَتَبْتُ', tr: 'katabtu' },
          { person: 'du (m)', t: 'كَتَبْتَ', tr: 'katabta' },
          { person: 'du (w)', t: 'كَتَبْتِ', tr: 'katabti' },
          { person: 'er', t: 'كَتَبَ', tr: 'kataba' },
          { person: 'sie', t: 'كَتَبَتْ', tr: 'katabat' },
          { person: 'wir', t: 'كَتَبْنَا', tr: 'katabnā' },
          { person: 'ihr', t: 'كَتَبْتُمْ', tr: 'katabtum' },
          { person: 'sie (Pl.)', t: 'كَتَبُوا', tr: 'katabū' },
        ],
      },
      examples: [
        { t: 'ذَهَبْتُ إِلَى السُّوقِ', tr: 'dhahabtu ilā s-sūq', de: 'Ich ging zum Markt.' },
        { t: 'شَرِبَتْ شَايًا', tr: 'sharibat shāyan', de: 'Sie trank Tee.' },
      ],
      speak: [
        { t: 'فَهِمْتُ', tr: 'fahimtu', de: 'Ich habe verstanden.' },
        { t: 'أَكَلْنَا خُبْزًا', tr: 'akalnā khubzan', de: 'Wir haben Brot gegessen.' },
      ],
      quiz: [
        { q: '„Ich schrieb“ heißt …', options: ['kataba', 'katabtu', 'katabnā', 'katabat'], answer: 1, explain: '-tu ist die Endung für „ich“.' },
        { q: 'Welche Endung zeigt „sie“ (Singular)?', options: ['-at', '-tu', '-ū', '-nā'], answer: 0, explain: 'katabat = sie schrieb.' },
        { q: 'كَتَبْنَا bedeutet …', options: ['ihr schriebt', 'sie schrieben', 'wir schrieben', 'du schriebst'], answer: 2, explain: '-nā steht für „wir“.' },
      ],
    },
    {
      id: 'nominal',
      title: 'Satzbau: Nominalsatz',
      level: 'A1',
      summary: 'Im Präsens braucht Arabisch kein „sein“: „Das Haus groß“.',
      rule: [
        'Ein Nominalsatz beginnt mit einem Nomen oder Pronomen und braucht im Präsens kein Verb „sein“.',
        'Das Subjekt ist bestimmt (mit al-), das Prädikat unbestimmt: al-baytu kabīrun = Das Haus ist groß.',
        'Das Adjektiv richtet sich im Geschlecht nach dem Nomen: madīna (Stadt, weiblich) → jamīla.',
      ],
      examples: [
        { t: 'البَيْتُ كَبِيرٌ', tr: 'al-baytu kabīrun', de: 'Das Haus ist groß.' },
        { t: 'المَدِينَةُ جَمِيلَةٌ', tr: 'al-madīnatu jamīlatun', de: 'Die Stadt ist schön.' },
        { t: 'أَنَا طَالِبٌ', tr: 'anā ṭālibun', de: 'Ich bin Student.' },
      ],
      speak: [
        { t: 'المَاءُ بَارِدٌ', tr: 'al-māʾu bāridun', de: 'Das Wasser ist kalt.' },
        { t: 'الطَّعَامُ جَيِّدٌ', tr: 'aṭ-ṭaʿāmu jayyidun', de: 'Das Essen ist gut.' },
      ],
      quiz: [
        { q: 'Wie übersetzt man „Das Haus ist neu“?', options: ['البَيْتُ جَدِيدٌ', 'بَيْتٌ الجَدِيدُ', 'البَيْتُ جَدِيدَةٌ', 'كَانَ البَيْتُ'], answer: 0, explain: 'Bestimmtes Subjekt + unbestimmtes Adjektiv, ohne Verb. bayt ist männlich, also jadīd.' },
        { q: 'Was fehlt im arabischen Nominalsatz im Präsens?', options: ['das Subjekt', 'das Verb „sein“', 'der Artikel', 'das Adjektiv'], answer: 1, explain: 'Im Präsens wird „sein“ nicht ausgedrückt.' },
      ],
    },
    {
      id: 'negation',
      title: 'Verneinung',
      level: 'A2',
      summary: 'lā für das Präsens, mā für die Vergangenheit, laysa für „ist nicht“.',
      rule: [
        'lā + Präsens: lā afhamu = Ich verstehe nicht.',
        'mā + Vergangenheit: mā katabtu = Ich habe nicht geschrieben. (Hochsprachlich auch lam + verkürzte Präsensform: lam aktub.)',
        'laysa verneint den Nominalsatz: laysa l-baytu kabīran = Das Haus ist nicht groß.',
      ],
      examples: [
        { t: 'لَا أَفْهَمُ', tr: 'lā afhamu', de: 'Ich verstehe nicht.' },
        { t: 'مَا ذَهَبْتُ', tr: 'mā dhahabtu', de: 'Ich bin nicht gegangen.' },
        { t: 'لَيْسَ البَيْتُ كَبِيرًا', tr: 'laysa l-baytu kabīran', de: 'Das Haus ist nicht groß.' },
      ],
      speak: [
        { t: 'لَا أَعْرِفُ', tr: 'lā aʿrifu', de: 'Ich weiß es nicht.' },
        { t: 'لَا أَتَكَلَّمُ العَرَبِيَّةَ جَيِّدًا', tr: 'lā atakallamu l-ʿarabiyyata jayyidan', de: 'Ich spreche nicht gut Arabisch.' },
      ],
      quiz: [
        { q: 'Womit verneint man das Präsens?', options: ['mā', 'lā', 'laysa', 'lan'], answer: 1, explain: 'lā + Präsens, z. B. lā afhamu.' },
        { q: '„Ich habe nicht geschrieben“ =', options: ['lā katabtu', 'mā katabtu', 'laysa katabtu', 'lā aktubu'], answer: 1, explain: 'Vergangenheit wird mit mā verneint.' },
      ],
    },
    {
      id: 'conjunctions',
      title: 'Bindewörter (Konjunktionen)',
      level: 'A1',
      summary: 'wa, aw, lākin, li-anna – damit verbindest du Gedanken beim Sprechen.',
      rule: [
        'wa (und) wird direkt an das nächste Wort gehängt: wa-anā = und ich.',
        'lākin (aber) und li-anna (weil) stehen am Anfang des Teilsatzes.',
        'thumma (dann) hilft beim Erzählen in Reihenfolge.',
      ],
      table: {
        title: 'Wichtige Bindewörter',
        rows: [
          { person: 'und', t: 'وَ', tr: 'wa' },
          { person: 'oder', t: 'أَوْ', tr: 'aw' },
          { person: 'aber', t: 'لٰكِنْ', tr: 'lākin' },
          { person: 'weil', t: 'لِأَنَّ', tr: 'li-anna' },
          { person: 'dann', t: 'ثُمَّ', tr: 'thumma' },
        ],
      },
      examples: [
        { t: 'أَشْرَبُ شَايًا وَقَهْوَةً', tr: 'ashrabu shāyan wa-qahwatan', de: 'Ich trinke Tee und Kaffee.' },
        { t: 'أَفْهَمُ لٰكِنْ لَا أَتَكَلَّمُ', tr: 'afhamu lākin lā atakallamu', de: 'Ich verstehe, aber ich spreche nicht.' },
      ],
      speak: [
        { t: 'شَايٌ أَوْ قَهْوَةٌ؟', tr: 'shāyun aw qahwatun?', de: 'Tee oder Kaffee?' },
      ],
      quiz: [
        { q: 'Was bedeutet لٰكِنْ (lākin)?', options: ['weil', 'aber', 'oder', 'dann'], answer: 1, explain: 'lākin = aber.' },
        { q: 'Wie schreibt man „und“?', options: ['أَوْ', 'ثُمَّ', 'وَ', 'لِأَنَّ'], answer: 2, explain: 'وَ (wa) wird an das nächste Wort gehängt.' },
      ],
    },
  ],

  build: [
    { id: 'b1', de: 'Ich spreche ein wenig Arabisch.', tokens: [{ t: 'أَتَكَلَّمُ', tr: 'atakallamu' }, { t: 'العَرَبِيَّةَ', tr: 'l-ʿarabiyyata' }, { t: 'قَلِيلًا', tr: 'qalīlan' }] },
    { id: 'b2', de: 'Wo ist die Bibliothek?', tokens: [{ t: 'أَيْنَ', tr: 'ayna' }, { t: 'المَكْتَبَةُ؟', tr: 'l-maktabatu?' }] },
    { id: 'b3', de: 'Das Haus ist groß.', tokens: [{ t: 'البَيْتُ', tr: 'al-baytu' }, { t: 'كَبِيرٌ', tr: 'kabīrun' }] },
    { id: 'b4', de: 'Ich verstehe nicht.', tokens: [{ t: 'لَا', tr: 'lā' }, { t: 'أَفْهَمُ', tr: 'afhamu' }] },
    { id: 'b5', de: 'Ich möchte Wasser trinken.', tokens: [{ t: 'أُرِيدُ', tr: 'urīdu' }, { t: 'أَنْ', tr: 'an' }, { t: 'أَشْرَبَ', tr: 'ashraba' }, { t: 'مَاءً', tr: 'māʾan' }] },
    { id: 'b6', de: 'Wie heißt du? (zu einem Mann)', tokens: [{ t: 'مَا', tr: 'mā' }, { t: 'اسْمُكَ؟', tr: 'smuka?' }] },
    { id: 'b7', de: 'Ich lese ein Buch.', tokens: [{ t: 'أَقْرَأُ', tr: 'aqraʾu' }, { t: 'كِتَابًا', tr: 'kitāban' }] },
    { id: 'b8', de: 'Der Lehrer ist im Klassenzimmer.', tokens: [{ t: 'المُعَلِّمُ', tr: 'al-muʿallimu' }, { t: 'فِي', tr: 'fī' }, { t: 'الفَصْلِ', tr: 'l-faṣli' }] },
  ],
  distractors: [
    { t: 'هُوَ', tr: 'huwa' },
    { t: 'كَتَبَ', tr: 'kataba' },
    { t: 'جَمِيلٌ', tr: 'jamīlun' },
    { t: 'لَيْسَ', tr: 'laysa' },
    { t: 'مِنْ', tr: 'min' },
  ],

  errors: [
    { id: 'e1', tokens: [{ t: 'هِيَ', tr: 'hiya' }, { t: 'يَكْتُبُ', tr: 'yaktubu' }], wrong: 1, fix: { t: 'تَكْتُبُ', tr: 'taktubu' }, de: 'Sie schreibt.', explain: 'Bei „sie“ (Singular) beginnt das Präsens mit ta-, nicht mit ya-.' },
    { id: 'e2', tokens: [{ t: 'البَيْتُ', tr: 'al-baytu' }, { t: 'كَبِيرَةٌ', tr: 'kabīratun' }], wrong: 1, fix: { t: 'كَبِيرٌ', tr: 'kabīrun' }, de: 'Das Haus ist groß.', explain: 'bayt ist männlich, deshalb steht das Adjektiv ohne weibliche Endung -a.' },
    { id: 'e3', tokens: [{ t: 'نَحْنُ', tr: 'naḥnu' }, { t: 'يَشْرَبُ', tr: 'yashrabu' }, { t: 'مَاءً', tr: 'māʾan' }], wrong: 1, fix: { t: 'نَشْرَبُ', tr: 'nashrabu' }, de: 'Wir trinken Wasser.', explain: 'Bei „wir“ beginnt das Präsens mit na-.' },
    { id: 'e4', tokens: [{ t: 'لَا', tr: 'lā' }, { t: 'كَتَبْتُ', tr: 'katabtu' }, { t: 'الدَّرْسَ', tr: 'd-darsa' }], wrong: 0, fix: { t: 'مَا', tr: 'mā' }, de: 'Ich habe die Lektion nicht geschrieben.', explain: 'Die Vergangenheit verneint man mit mā (oder lam + verkürztes Präsens), nicht mit lā.' },
    { id: 'e5', tokens: [{ t: 'المَدِينَةُ', tr: 'al-madīnatu' }, { t: 'جَمِيلٌ', tr: 'jamīlun' }], wrong: 1, fix: { t: 'جَمِيلَةٌ', tr: 'jamīlatun' }, de: 'Die Stadt ist schön.', explain: 'madīna ist weiblich (Endung ة), also auch das Adjektiv: jamīla.' },
  ],

  combine: [
    {
      id: 'drink', de: 'trinken',
      forms: [
        { t: 'أَنَا أَشْرَبُ', tr: 'anā ashrabu' }, { t: 'أَنْتَ تَشْرَبُ', tr: 'anta tashrabu' }, { t: 'هُوَ يَشْرَبُ', tr: 'huwa yashrabu' },
        { t: 'هِيَ تَشْرَبُ', tr: 'hiya tashrabu' }, { t: 'نَحْنُ نَشْرَبُ', tr: 'naḥnu nashrabu' }, { t: 'أَنْتُمْ تَشْرَبُونَ', tr: 'antum tashrabūna' },
        { t: 'هُمْ يَشْرَبُونَ', tr: 'hum yashrabūna' },
      ],
      objects: [{ t: 'مَاءً', tr: 'māʾan', de: 'Wasser' }, { t: 'قَهْوَةً', tr: 'qahwatan', de: 'Kaffee' }, { t: 'شَايًا', tr: 'shāyan', de: 'Tee' }],
    },
    {
      id: 'write', de: 'schreiben',
      forms: [
        { t: 'أَنَا أَكْتُبُ', tr: 'anā aktubu' }, { t: 'أَنْتَ تَكْتُبُ', tr: 'anta taktubu' }, { t: 'هُوَ يَكْتُبُ', tr: 'huwa yaktubu' },
        { t: 'هِيَ تَكْتُبُ', tr: 'hiya taktubu' }, { t: 'نَحْنُ نَكْتُبُ', tr: 'naḥnu naktubu' }, { t: 'أَنْتُمْ تَكْتُبُونَ', tr: 'antum taktubūna' },
        { t: 'هُمْ يَكْتُبُونَ', tr: 'hum yaktubūna' },
      ],
      objects: [{ t: 'رِسَالَةً', tr: 'risālatan', de: 'einen Brief' }, { t: 'كِتَابًا', tr: 'kitāban', de: 'ein Buch' }, { t: 'جُمْلَةً', tr: 'jumlatan', de: 'einen Satz' }],
    },
    {
      id: 'read', de: 'lesen',
      forms: [
        { t: 'أَنَا أَقْرَأُ', tr: 'anā aqraʾu' }, { t: 'أَنْتَ تَقْرَأُ', tr: 'anta taqraʾu' }, { t: 'هُوَ يَقْرَأُ', tr: 'huwa yaqraʾu' },
        { t: 'هِيَ تَقْرَأُ', tr: 'hiya taqraʾu' }, { t: 'نَحْنُ نَقْرَأُ', tr: 'naḥnu naqraʾu' }, { t: 'أَنْتُمْ تَقْرَؤُونَ', tr: 'antum taqraʾūna' },
        { t: 'هُمْ يَقْرَؤُونَ', tr: 'hum yaqraʾūna' },
      ],
      objects: [{ t: 'كِتَابًا', tr: 'kitāban', de: 'ein Buch' }, { t: 'جَرِيدَةً', tr: 'jarīdatan', de: 'eine Zeitung' }, { t: 'قِصَّةً', tr: 'qiṣṣatan', de: 'eine Geschichte' }],
    },
  ],

  explanations: [
    { q: 'Warum stehen im Arabischen oft keine Vokale?', a: 'Arabisch schreibt normalerweise nur Konsonanten und lange Vokale. Die kurzen Vokale (Ḥarakāt) sind kleine Striche über und unter den Buchstaben. In Parlix siehst du sie immer – so lernst du die richtige Aussprache von Anfang an.' },
    { q: 'Fuṣḥā oder Dialekt – was soll ich sprechen?', a: 'Fuṣḥā verstehen alle Araber, sie wird in Nachrichten, Büchern und Reden benutzt. Im Alltag spricht man Dialekt. Wer Fuṣḥā kann, lernt jeden Dialekt viel schneller – darum ist sie eine starke Basis.' },
    { q: 'Wie spreche ich ʿ (ʿAin) und ḥ (Ḥāʾ) aus?', a: 'ḥ ist ein kräftiges, gehauchtes h aus dem Rachen – wie wenn du auf eine Brille hauchst. ʿ (ʿAin) ist ein gepresster Laut tief im Hals. Hör dir die Wörter mit dem Lautsprecher-Knopf an und sprich langsam nach.' },
    { q: 'Was bedeutet das -an am Wortende (z. B. shukran)?', a: 'Das ist die Endung -an (Tanwīn), oft bei unbestimmten Wörtern im Akkusativ. Viele feste Ausdrücke haben sie: shukran, ʿafwan, marḥaban.' },
  ],
}

export default fusha
