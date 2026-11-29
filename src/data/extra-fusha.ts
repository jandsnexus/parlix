import type { BuildSentence, CombineVerb, Dialogue, ErrorSentence, Explanation, GrammarTopic, Token } from './types'

export const grammar: GrammarTopic[] = [
  {
    id: 'article',
    title: 'Der Artikel al- & Sonnenbuchstaben',
    level: 'A1',
    summary: 'al- macht ein Wort bestimmt. Vor 14 „Sonnenbuchstaben“ verschmilzt das l mit dem folgenden Laut.',
    rule: [
      'Es gibt nur einen bestimmten Artikel: al- (اَلـ). Er wird direkt an das Wort geschrieben: kitāb → al-kitāb (das Buch).',
      'Einen unbestimmten Artikel gibt es nicht – unbestimmte Wörter enden in der Hochsprache auf -un: kitābun (ein Buch).',
      'Mondbuchstaben (z. B. ب ج ك م): das l bleibt hörbar → al-qamar (der Mond).',
      'Sonnenbuchstaben (ت ث د ذ ر ز س ش ص ض ط ظ ل ن): das l wird zum folgenden Laut → ash-shams statt al-shams.',
      'Nach einem Vokal verschwindet das a von al-: fī l-bayt (im Haus).',
    ],
    table: {
      title: 'Sonne oder Mond?',
      rows: [
        { person: 'die Sonne', t: 'اَلشَّمْس', tr: 'ash-shams' },
        { person: 'der Mond', t: 'اَلْقَمَر', tr: 'al-qamar' },
        { person: 'der Mann', t: 'اَلرَّجُل', tr: 'ar-rajul' },
        { person: 'das Buch', t: 'اَلْكِتَاب', tr: 'al-kitāb' },
        { person: 'das Essen', t: 'اَلطَّعَام', tr: 'aṭ-ṭaʿām' },
        { person: 'das Haus', t: 'اَلْبَيْت', tr: 'al-bayt' },
      ],
    },
    examples: [
      { t: 'اَلشَّايُ سَاخِنٌ', tr: 'ash-shāyu sākhinun', de: 'Der Tee ist heiß.' },
      { t: 'أَنَا فِي الْمَطْبَخِ', tr: 'anā fī l-maṭbakh', de: 'Ich bin in der Küche.' },
    ],
    speak: [
      { t: 'اَلسَّلَامُ عَلَيْكُمْ', tr: 'as-salāmu ʿalaykum', de: 'Friede sei mit euch.' },
      { t: 'اَلنُّورُ وَالْقَمَرُ', tr: 'an-nūru wa-l-qamar', de: 'Das Licht und der Mond.' },
    ],
    quiz: [
      { q: 'Wie spricht man اَلشَّمْس aus?', options: ['al-shams', 'ash-shams', 'a-shams', 'il-shams'], answer: 1, explain: 'ش ist ein Sonnenbuchstabe: das l verschmilzt → ash-shams.' },
      { q: 'Welches Wort hat einen Mondbuchstaben?', options: ['ar-rajul', 'an-nūr', 'al-kitāb', 'as-sāʿa'], answer: 2, explain: 'Bei ك bleibt das l hörbar: al-kitāb.' },
      { q: 'Wie sagt man „ein Buch“?', options: ['al-kitāb', 'kitābun', 'wāḥid kitāb', 'kitābu l'], answer: 1, explain: 'Unbestimmt = ohne al-, mit Endung -un.' },
    ],
  },
  {
    id: 'gender',
    title: 'Genus: männlich & weiblich',
    level: 'A1',
    summary: 'Die meisten weiblichen Wörter enden auf ة (tāʾ marbūṭa) – gesprochen -a.',
    rule: [
      'Arabisch hat zwei Geschlechter: männlich und weiblich. Ein Neutrum gibt es nicht.',
      'Weiblich sind vor allem Wörter auf ة: madrasa (Schule), sayyāra (Auto), ṭāwila (Tisch).',
      'Aus vielen männlichen Wörtern wird mit ة eine weibliche Form: ṭālib → ṭāliba (Studentin), muʿallim → muʿallima.',
      'Ausnahmen: Manche Wörter sind weiblich ohne ة – z. B. umm (Mutter), shams (Sonne), arḍ (Erde) und Ländernamen.',
      'Beim Sprechen: Im Satz klingt ة als -t, wenn ein Wort folgt: madrasatu l-bint (die Schule des Mädchens).',
    ],
    table: {
      title: 'Männlich → weiblich',
      rows: [
        { person: 'Student / Studentin', t: 'طَالِب ← طَالِبَة', tr: 'ṭālib → ṭāliba' },
        { person: 'Lehrer / Lehrerin', t: 'مُعَلِّم ← مُعَلِّمَة', tr: 'muʿallim → muʿallima' },
        { person: 'Freund / Freundin', t: 'صَدِيق ← صَدِيقَة', tr: 'ṣadīq → ṣadīqa' },
        { person: 'groß', t: 'كَبِير ← كَبِيرَة', tr: 'kabīr → kabīra' },
      ],
    },
    examples: [
      { t: 'هِيَ طَالِبَةٌ جَدِيدَةٌ', tr: 'hiya ṭālibatun jadīdatun', de: 'Sie ist eine neue Studentin.' },
      { t: 'هُوَ مُعَلِّمٌ جَيِّدٌ', tr: 'huwa muʿallimun jayyidun', de: 'Er ist ein guter Lehrer.' },
    ],
    speak: [
      { t: 'أَنَا طَالِبٌ', tr: 'anā ṭālibun', de: 'Ich bin Student. (Mann)' },
      { t: 'أَنَا طَالِبَةٌ', tr: 'anā ṭālibatun', de: 'Ich bin Studentin. (Frau)' },
    ],
    quiz: [
      { q: 'Woran erkennt man meist ein weibliches Wort?', options: ['an al-', 'an der Endung ة', 'an einem langen ī', 'am ersten Buchstaben'], answer: 1, explain: 'Die tāʾ marbūṭa (ة) ist das typische Merkmal.' },
      { q: 'Welches Wort ist weiblich, obwohl es kein ة hat?', options: ['bayt', 'kitāb', 'shams', 'qalam'], answer: 2, explain: 'shams (Sonne) ist weiblich ohne ة.' },
    ],
  },
  {
    id: 'noun-adj',
    title: 'Nomen + Adjektiv',
    level: 'A1',
    summary: 'Das Adjektiv steht HINTER dem Nomen und passt sich in allem an: Geschlecht, Bestimmtheit, Zahl.',
    rule: [
      'Reihenfolge wie im Französischen: erst Nomen, dann Adjektiv – bayt kabīr (ein großes Haus).',
      'Bestimmt: Beide bekommen al- → al-baytu l-kabīr (das große Haus).',
      'Achtung: al-baytu kabīrun (ohne zweites al-) ist ein ganzer Satz: „Das Haus ist groß.“',
      'Weibliches Nomen → weibliches Adjektiv: sayyāra jadīda (ein neues Auto).',
      'Plural von Dingen (nicht Menschen) wird wie weiblich Singular behandelt: kutub jadīda (neue Bücher).',
    ],
    examples: [
      { t: 'بَيْتٌ كَبِيرٌ', tr: 'baytun kabīrun', de: 'ein großes Haus' },
      { t: 'اَلْبَيْتُ الْكَبِيرُ', tr: 'al-baytu l-kabīru', de: 'das große Haus' },
      { t: 'اَلْبَيْتُ كَبِيرٌ', tr: 'al-baytu kabīrun', de: 'Das Haus ist groß.' },
    ],
    speak: [
      { t: 'سَيَّارَةٌ جَدِيدَةٌ', tr: 'sayyāratun jadīdatun', de: 'ein neues Auto' },
      { t: 'اَلْمَدِينَةُ الْقَدِيمَةُ', tr: 'al-madīnatu l-qadīma', de: 'die alte Stadt' },
    ],
    quiz: [
      { q: 'Was bedeutet اَلْبَيْتُ الْكَبِيرُ?', options: ['Das Haus ist groß.', 'das große Haus', 'ein großes Haus', 'große Häuser'], answer: 1, explain: 'Beide Wörter mit al- = Ausdruck, kein Satz.' },
      { q: '„ein neues Auto“ =', options: ['sayyāra jadīd', 'sayyāra jadīda', 'jadīda sayyāra', 'as-sayyāra jadīda'], answer: 1, explain: 'sayyāra ist weiblich → jadīda, Adjektiv dahinter.' },
      { q: 'kutub (Bücher) + neu =', options: ['kutub jadīd', 'kutub jadīdūn', 'kutub jadīda', 'jadīd kutub'], answer: 2, explain: 'Plural von Dingen → Adjektiv weiblich Singular.' },
    ],
  },
  {
    id: 'possessive',
    title: 'Besitz: mein, dein, sein …',
    level: 'A1',
    summary: 'Besitz wird als Endung angehängt: kitābī (mein Buch), kitābuka (dein Buch).',
    rule: [
      'Die Endung kommt direkt ans Nomen: kitāb + ī = kitābī (mein Buch).',
      'Wörter auf ة bekommen ein hörbares t: sayyāra → sayyāratī (mein Auto).',
      'Ein Wort mit Besitzendung hat nie zusätzlich al-.',
      'Die gleichen Endungen hängen auch an Präpositionen: maʿī (mit mir), ʿindaka (bei dir).',
    ],
    table: {
      title: 'كِتَاب – Buch',
      rows: [
        { person: 'mein', t: 'كِتَابِي', tr: 'kitābī' },
        { person: 'dein (m)', t: 'كِتَابُكَ', tr: 'kitābuka' },
        { person: 'dein (w)', t: 'كِتَابُكِ', tr: 'kitābuki' },
        { person: 'sein', t: 'كِتَابُهُ', tr: 'kitābuhu' },
        { person: 'ihr', t: 'كِتَابُهَا', tr: 'kitābuhā' },
        { person: 'unser', t: 'كِتَابُنَا', tr: 'kitābunā' },
        { person: 'euer', t: 'كِتَابُكُمْ', tr: 'kitābukum' },
        { person: 'ihr (Pl.)', t: 'كِتَابُهُمْ', tr: 'kitābuhum' },
      ],
    },
    examples: [
      { t: 'هٰذِهِ سَيَّارَتِي', tr: 'hādhihi sayyāratī', de: 'Das ist mein Auto.' },
      { t: 'مَا اسْمُكِ؟', tr: 'mā smuki?', de: 'Wie heißt du? (zu einer Frau)' },
    ],
    speak: [
      { t: 'اِسْمِي سَارَة', tr: 'ismī sāra', de: 'Mein Name ist Sara.' },
      { t: 'بَيْتُنَا قَرِيبٌ', tr: 'baytunā qarībun', de: 'Unser Haus ist nah.' },
    ],
    quiz: [
      { q: '„mein Auto“ =', options: ['sayyārī', 'sayyāratī', 'as-sayyāratī', 'sayyāra ī'], answer: 1, explain: 'ة wird vor Endungen zu t: sayyāra-t-ī.' },
      { q: 'Was bedeutet كِتَابُهَا?', options: ['sein Buch', 'ihr Buch (sie, Sg.)', 'unser Buch', 'euer Buch'], answer: 1, explain: '-hā = ihr (eine Frau).' },
    ],
  },
  {
    id: 'demonstratives',
    title: 'Hinweiswörter: dieser, jener',
    level: 'A1',
    summary: 'hādhā (dieser), hādhihi (diese), dhālika (jener), tilka (jene).',
    rule: [
      'Nah: hādhā (männlich), hādhihi (weiblich und Plural von Dingen).',
      'Fern: dhālika (männlich), tilka (weiblich).',
      'hādhā kitābun = Das ist ein Buch. (Satz)',
      'hādhā l-kitābu = dieses Buch. (Ausdruck, Nomen mit al-)',
    ],
    table: {
      title: 'Hinweiswörter',
      rows: [
        { person: 'dieser', t: 'هٰذَا', tr: 'hādhā' },
        { person: 'diese', t: 'هٰذِهِ', tr: 'hādhihi' },
        { person: 'jener', t: 'ذٰلِكَ', tr: 'dhālika' },
        { person: 'jene', t: 'تِلْكَ', tr: 'tilka' },
        { person: 'diese (Pl. Menschen)', t: 'هٰؤُلَاءِ', tr: 'hāʾulāʾi' },
      ],
    },
    examples: [
      { t: 'هٰذَا صَدِيقِي', tr: 'hādhā ṣadīqī', de: 'Das ist mein Freund.' },
      { t: 'هٰذِهِ الْمَدِينَةُ جَمِيلَةٌ', tr: 'hādhihi l-madīnatu jamīlatun', de: 'Diese Stadt ist schön.' },
    ],
    speak: [
      { t: 'مَا هٰذَا؟', tr: 'mā hādhā?', de: 'Was ist das?' },
      { t: 'هٰذَا جَمِيلٌ', tr: 'hādhā jamīlun', de: 'Das ist schön.' },
    ],
    quiz: [
      { q: '„Diese Schule“ =', options: ['hādhā madrasa', 'hādhihi l-madrasa', 'tilka madrasa', 'hādhā l-madrasa'], answer: 1, explain: 'madrasa ist weiblich → hādhihi, mit al- = Ausdruck.' },
      { q: 'Was bedeutet تِلْكَ?', options: ['dieser', 'diese', 'jene', 'jener'], answer: 2, explain: 'tilka = jene (weiblich, fern).' },
    ],
  },
  {
    id: 'prepositions',
    title: 'Präpositionen: fī, ʿalā, min, ilā …',
    level: 'A1',
    summary: 'Kleine Wörter für Ort und Richtung – danach steht das Nomen im Genitiv (-i).',
    rule: [
      'fī = in · ʿalā = auf · min = von/aus · ilā = nach/zu · maʿa = mit · ʿinda = bei.',
      'bi- (mit, mittels) und li- (für) werden direkt angehängt: bi-l-qiṭār (mit dem Zug).',
      'Nach Präpositionen endet das Nomen in der Hochsprache auf -i: fī l-bayti.',
      'Besitzendungen passen auch: minhu (von ihm), ilayhā (zu ihr), ʿalayka (auf dir).',
    ],
    table: {
      title: 'Wichtige Präpositionen',
      rows: [
        { person: 'in', t: 'فِي', tr: 'fī' },
        { person: 'auf', t: 'عَلَى', tr: 'ʿalā' },
        { person: 'von, aus', t: 'مِنْ', tr: 'min' },
        { person: 'nach, zu', t: 'إِلَى', tr: 'ilā' },
        { person: 'mit', t: 'مَعَ', tr: 'maʿa' },
        { person: 'bei', t: 'عِنْدَ', tr: 'ʿinda' },
        { person: 'vor', t: 'أَمَامَ', tr: 'amāma' },
        { person: 'hinter', t: 'خَلْفَ', tr: 'khalfa' },
      ],
    },
    examples: [
      { t: 'أَنَا مِنْ أَلْمَانِيَا', tr: 'anā min almāniyā', de: 'Ich komme aus Deutschland.' },
      { t: 'اَلْكِتَابُ عَلَى الطَّاوِلَةِ', tr: 'al-kitābu ʿalā ṭ-ṭāwila', de: 'Das Buch ist auf dem Tisch.' },
    ],
    speak: [
      { t: 'أَذْهَبُ إِلَى السُّوقِ', tr: 'adhhabu ilā s-sūq', de: 'Ich gehe zum Markt.' },
      { t: 'هُوَ فِي الْبَيْتِ', tr: 'huwa fī l-bayt', de: 'Er ist zu Hause.' },
    ],
    quiz: [
      { q: '„aus“ heißt …', options: ['fī', 'ilā', 'min', 'ʿalā'], answer: 2, explain: 'min = von / aus.' },
      { q: '„auf dem Tisch“ =', options: ['fī ṭ-ṭāwila', 'ʿalā ṭ-ṭāwila', 'ilā ṭ-ṭāwila', 'min ṭ-ṭāwila'], answer: 1, explain: 'ʿalā = auf.' },
    ],
  },
  {
    id: 'have',
    title: '„haben“: ʿinda, li, maʿa',
    level: 'A1',
    summary: 'Arabisch hat kein Verb „haben“ – man sagt „bei mir ist …“: ʿindī sayyāra.',
    rule: [
      'ʿinda + Endung = haben (besitzen): ʿindī (ich habe), ʿindaka (du hast).',
      'maʿa + Endung = dabei haben: maʿī qalam (ich habe einen Stift dabei).',
      'li + Endung = gehören / haben (oft bei Familie): lī akhun (ich habe einen Bruder).',
      'Verneinung: laysa ʿindī … (ich habe kein …).',
    ],
    table: {
      title: 'عِنْدَ – haben',
      rows: [
        { person: 'ich habe', t: 'عِنْدِي', tr: 'ʿindī' },
        { person: 'du hast (m)', t: 'عِنْدَكَ', tr: 'ʿindaka' },
        { person: 'du hast (w)', t: 'عِنْدَكِ', tr: 'ʿindaki' },
        { person: 'er hat', t: 'عِنْدَهُ', tr: 'ʿindahu' },
        { person: 'sie hat', t: 'عِنْدَهَا', tr: 'ʿindahā' },
        { person: 'wir haben', t: 'عِنْدَنَا', tr: 'ʿindanā' },
      ],
    },
    examples: [
      { t: 'عِنْدِي أَخٌ وَأُخْتٌ', tr: 'ʿindī akhun wa-ukhtun', de: 'Ich habe einen Bruder und eine Schwester.' },
      { t: 'لَيْسَ عِنْدِي وَقْتٌ', tr: 'laysa ʿindī waqtun', de: 'Ich habe keine Zeit.' },
    ],
    speak: [
      { t: 'هَلْ عِنْدَكَ سُؤَالٌ؟', tr: 'hal ʿindaka suʾālun?', de: 'Hast du eine Frage?' },
      { t: 'مَعِي هَاتِفِي', tr: 'maʿī hātifī', de: 'Ich habe mein Handy dabei.' },
    ],
    quiz: [
      { q: '„Ich habe ein Auto“ =', options: ['anā sayyāra', 'ʿindī sayyāra', 'lī sayyāratī', 'maʿa sayyāra'], answer: 1, explain: 'ʿindī = bei mir (ist) → ich habe.' },
      { q: '„Ich habe keine Zeit“ =', options: ['lā ʿindī waqt', 'mā ʿindī waqt', 'laysa ʿindī waqt', 'lan ʿindī waqt'], answer: 2, explain: 'Hochsprachlich: laysa ʿindī …' },
    ],
  },
  {
    id: 'questions',
    title: 'Fragen stellen',
    level: 'A1',
    summary: 'hal macht aus einem Satz eine Ja/Nein-Frage, dazu kommen die Fragewörter.',
    rule: [
      'Ja/Nein-Frage: hal oder a- vor den Satz: hal anta ṭālib? (Bist du Student?)',
      'mā vor Nomen, mādhā vor Verben: mā hādhā? (Was ist das?) – mādhā turīd? (Was willst du?)',
      'man (wer), ayna (wo), matā (wann), kayfa (wie), kam (wie viel), limādhā (warum).',
      'kam + Singular im Akkusativ: kam sāʿatan? (Wie viele Stunden?) – Preis: bi-kam?',
    ],
    examples: [
      { t: 'هَلْ تَتَكَلَّمُ الْأَلْمَانِيَّةَ؟', tr: 'hal tatakallamu l-almāniyya?', de: 'Sprichst du Deutsch?' },
      { t: 'مِنْ أَيْنَ أَنْتَ؟', tr: 'min ayna anta?', de: 'Woher kommst du?' },
      { t: 'بِكَمْ هٰذَا؟', tr: 'bi-kam hādhā?', de: 'Wie viel kostet das?' },
    ],
    speak: [
      { t: 'أَيْنَ الْحَمَّامُ؟', tr: 'ayna l-ḥammām?', de: 'Wo ist die Toilette?' },
      { t: 'مَاذَا تُرِيدُ؟', tr: 'mādhā turīd?', de: 'Was möchtest du?' },
    ],
    quiz: [
      { q: 'Welches Wort macht eine Ja/Nein-Frage?', options: ['mā', 'hal', 'man', 'kam'], answer: 1, explain: 'hal + Satz = Ja/Nein-Frage.' },
      { q: '„Woher kommst du?“ =', options: ['ayna anta?', 'min ayna anta?', 'ilā ayna anta?', 'man anta?'], answer: 1, explain: 'min ayna = von wo.' },
    ],
  },
  {
    id: 'idafa',
    title: 'Iḍāfa – „das Buch des Lehrers“',
    level: 'A2',
    summary: 'Zwei Nomen hintereinander = Genitiv. Nur das letzte darf al- haben.',
    rule: [
      'Besitzer kommt nach dem Besessenen: kitābu l-muʿallim (das Buch des Lehrers).',
      'Das erste Wort bekommt NIE al-, ist aber trotzdem bestimmt.',
      'Das zweite Wort steht im Genitiv (-i): bābu l-bayti (die Tür des Hauses).',
      'Wörter auf ة werden im ersten Teil mit t gesprochen: madīnatu Berlin (die Stadt Berlin).',
      'Sehr häufig in festen Begriffen: maḥaṭṭatu l-qiṭār (Bahnhof = „Station des Zuges“).',
    ],
    examples: [
      { t: 'بَابُ الْبَيْتِ', tr: 'bābu l-bayt', de: 'die Haustür' },
      { t: 'سَيَّارَةُ أَبِي', tr: 'sayyāratu abī', de: 'das Auto meines Vaters' },
      { t: 'جَامِعَةُ الْقَاهِرَةِ', tr: 'jāmiʿatu l-qāhira', de: 'die Universität Kairo' },
    ],
    speak: [
      { t: 'فِنْجَانُ قَهْوَةٍ', tr: 'finjānu qahwa', de: 'eine Tasse Kaffee' },
      { t: 'مَحَطَّةُ الْقِطَارِ', tr: 'maḥaṭṭatu l-qiṭār', de: 'der Bahnhof' },
    ],
    quiz: [
      { q: '„die Tür des Hauses“ =', options: ['al-bābu l-bayt', 'bābu l-bayt', 'al-bayt al-bāb', 'bāb bayt al'], answer: 1, explain: 'Erstes Wort ohne al-, zweites mit al-.' },
      { q: 'Wie spricht man سَيَّارَةُ أَبِي?', options: ['sayyāra abī', 'sayyāratu abī', 'as-sayyāra abī', 'sayyārat al-abī'], answer: 1, explain: 'ة im ersten Teil der Iḍāfa wird als t gesprochen.' },
    ],
  },
  {
    id: 'plural',
    title: 'Dual & Plural',
    level: 'A2',
    summary: 'Arabisch hat einen eigenen Dual für „zwei“ – und viele „gebrochene“ Plurale.',
    rule: [
      'Dual (genau zwei): Endung -āni: kitābāni (zwei Bücher), ṭālibatāni (zwei Studentinnen).',
      'Gesunder Plural männlich (Menschen): -ūna → muʿallimūna (Lehrer).',
      'Gesunder Plural weiblich: -āt → muʿallimāt (Lehrerinnen), sayyārāt (Autos).',
      'Gebrochener Plural: Das Wortinnere ändert sich – kitāb → kutub, walad → awlād, bayt → buyūt. Am besten mit dem Wort zusammen lernen!',
    ],
    table: {
      title: 'Singular → Plural',
      rows: [
        { person: 'Buch', t: 'كِتَاب ← كُتُب', tr: 'kitāb → kutub' },
        { person: 'Haus', t: 'بَيْت ← بُيُوت', tr: 'bayt → buyūt' },
        { person: 'Junge, Kind', t: 'وَلَد ← أَوْلَاد', tr: 'walad → awlād' },
        { person: 'Stadt', t: 'مَدِينَة ← مُدُن', tr: 'madīna → mudun' },
        { person: 'Lehrer', t: 'مُعَلِّم ← مُعَلِّمُونَ', tr: 'muʿallim → muʿallimūna' },
        { person: 'Auto', t: 'سَيَّارَة ← سَيَّارَات', tr: 'sayyāra → sayyārāt' },
      ],
    },
    examples: [
      { t: 'عِنْدِي كِتَابَانِ', tr: 'ʿindī kitābāni', de: 'Ich habe zwei Bücher.' },
      { t: 'اَلْأَوْلَادُ فِي الْمَدْرَسَةِ', tr: 'al-awlādu fī l-madrasa', de: 'Die Kinder sind in der Schule.' },
    ],
    speak: [
      { t: 'بُيُوتٌ كَثِيرَةٌ', tr: 'buyūtun kathīratun', de: 'viele Häuser' },
      { t: 'اَلْمُعَلِّمُونَ هُنَا', tr: 'al-muʿallimūna hunā', de: 'Die Lehrer sind hier.' },
    ],
    quiz: [
      { q: '„zwei Bücher“ =', options: ['kutub ithnān', 'kitābāni', 'kitābāt', 'kutubāni'], answer: 1, explain: 'Dual: -āni.' },
      { q: 'Plural von بَيْت?', options: ['baytāt', 'buyūt', 'abyāt', 'baytūn'], answer: 1, explain: 'bayt → buyūt (gebrochener Plural). abyāt heißt „Verse“.' },
      { q: 'Plural von سَيَّارَة?', options: ['sayyārūn', 'sayāyir', 'sayyārāt', 'suyūr'], answer: 2, explain: 'Weiblicher gesunder Plural: -āt.' },
    ],
  },
  {
    id: 'verbal-sentence',
    title: 'Verbalsatz: das Verb zuerst',
    level: 'A2',
    summary: 'Im klassischen Satzbau steht das Verb vorne: kataba l-waladu (Der Junge schrieb).',
    rule: [
      'Verbalsatz: Verb – Subjekt – Objekt (VSO): qaraʾa ṭ-ṭālibu l-kitāba.',
      'Steht das Verb vorne, bleibt es im Singular, auch bei mehreren Personen: dhahaba ṭ-ṭullābu (Die Studenten gingen).',
      'Das Geschlecht passt sich trotzdem an: dhahabat al-bintu (Das Mädchen ging).',
      'Im modernen Sprechen hört man oft auch Subjekt zuerst (SVO) – beides ist korrekt.',
    ],
    examples: [
      { t: 'كَتَبَ الطَّالِبُ رِسَالَةً', tr: 'kataba ṭ-ṭālibu risālatan', de: 'Der Student schrieb einen Brief.' },
      { t: 'ذَهَبَتِ الْبِنْتُ إِلَى الْمَدْرَسَةِ', tr: 'dhahabati l-bintu ilā l-madrasa', de: 'Das Mädchen ging zur Schule.' },
    ],
    speak: [
      { t: 'وَصَلَ الْقِطَارُ', tr: 'waṣala l-qiṭār', de: 'Der Zug ist angekommen.' },
      { t: 'سَافَرَ أَخِي إِلَى مِصْرَ', tr: 'sāfara akhī ilā miṣr', de: 'Mein Bruder ist nach Ägypten gereist.' },
    ],
    quiz: [
      { q: '„Die Studenten gingen“ (Verb zuerst) =', options: ['dhahabū ṭ-ṭullāb', 'dhahaba ṭ-ṭullāb', 'ṭ-ṭullāb dhahaba', 'dhahabat ṭ-ṭullāb'], answer: 1, explain: 'Verb vorne → Singular: dhahaba.' },
      { q: 'Typische Reihenfolge im Verbalsatz?', options: ['S-V-O', 'V-S-O', 'O-V-S', 'S-O-V'], answer: 1, explain: 'Verb – Subjekt – Objekt.' },
    ],
  },
  {
    id: 'future',
    title: 'Zukunft mit sa- und sawfa',
    level: 'A2',
    summary: 'sa- oder sawfa vor dem Präsens = Zukunft: sa-adhhabu (ich werde gehen).',
    rule: [
      'sa- wird direkt vorne ans Präsens gehängt: sa-aktubu = ich werde schreiben (bald).',
      'sawfa steht getrennt und klingt etwas weiter weg: sawfa nusāfiru = wir werden reisen.',
      'Verneinung der Zukunft: lan + verkürztes Präsens (-a): lan adhhaba = ich werde nicht gehen.',
    ],
    examples: [
      { t: 'سَأَتَّصِلُ بِكَ غَدًا', tr: 'sa-attaṣilu bika ghadan', de: 'Ich rufe dich morgen an.' },
      { t: 'لَنْ أَنْسَى', tr: 'lan ansā', de: 'Ich werde es nicht vergessen.' },
    ],
    speak: [
      { t: 'سَأَذْهَبُ إِلَى الْبَيْتِ', tr: 'sa-adhhabu ilā l-bayt', de: 'Ich werde nach Hause gehen.' },
      { t: 'سَوْفَ نَرَى', tr: 'sawfa narā', de: 'Wir werden sehen.' },
    ],
    quiz: [
      { q: '„Ich werde schreiben“ =', options: ['katabtu', 'sa-aktubu', 'aktubu sa', 'lan aktuba'], answer: 1, explain: 'sa- + Präsens.' },
      { q: 'Womit verneint man die Zukunft?', options: ['lā', 'mā', 'lan', 'laysa'], answer: 2, explain: 'lan + verkürztes Präsens: lan adhhaba.' },
    ],
  },
  {
    id: 'kana',
    title: 'kāna – „war“',
    level: 'A2',
    summary: 'Im Präsens braucht man kein „sein“ – in der Vergangenheit schon: kāna.',
    rule: [
      'kāna ist die Vergangenheit von „sein“: kāna l-jawwu jamīlan (Das Wetter war schön).',
      'Das Prädikat nach kāna steht im Akkusativ (-an): kāna mariḍan.',
      'kāna + Präsens = Gewohnheit in der Vergangenheit: kuntu adrusu (ich lernte immer / pflegte zu lernen).',
    ],
    table: {
      title: 'كَانَ – war',
      rows: [
        { person: 'ich war', t: 'كُنْتُ', tr: 'kuntu' },
        { person: 'du warst (m)', t: 'كُنْتَ', tr: 'kunta' },
        { person: 'du warst (w)', t: 'كُنْتِ', tr: 'kunti' },
        { person: 'er war', t: 'كَانَ', tr: 'kāna' },
        { person: 'sie war', t: 'كَانَتْ', tr: 'kānat' },
        { person: 'wir waren', t: 'كُنَّا', tr: 'kunnā' },
        { person: 'sie waren', t: 'كَانُوا', tr: 'kānū' },
      ],
    },
    examples: [
      { t: 'كُنْتُ فِي الْبَيْتِ', tr: 'kuntu fī l-bayt', de: 'Ich war zu Hause.' },
      { t: 'كَانَ الطَّعَامُ لَذِيذًا', tr: 'kāna ṭ-ṭaʿāmu ladhīdhan', de: 'Das Essen war lecker.' },
    ],
    speak: [
      { t: 'كُنْتُ مُتْعَبًا', tr: 'kuntu mutʿaban', de: 'Ich war müde.' },
      { t: 'أَيْنَ كُنْتَ؟', tr: 'ayna kunta?', de: 'Wo warst du?' },
    ],
    quiz: [
      { q: '„Ich war“ =', options: ['kāna', 'kuntu', 'kunta', 'akūnu'], answer: 1, explain: 'kuntu = ich war.' },
      { q: 'kāna + Präsens bedeutet …', options: ['Zukunft', 'Gewohnheit in der Vergangenheit', 'Befehl', 'Verneinung'], answer: 1, explain: 'kuntu adrusu = ich lernte (regelmäßig).' },
    ],
  },
  {
    id: 'imperative',
    title: 'Befehlsform: uktub! iqraʾ!',
    level: 'A2',
    summary: 'Der Imperativ kommt vom Präsens: taktubu → uktub! (Schreib!)',
    rule: [
      'Vorsilbe ta- wegnehmen, Endung kürzen: taktubu → ktub → uktub!',
      'Hilfsvokal vorne: u, wenn der Stamm u hat (uktub, udkhul), sonst i (ijlis, iftaḥ, ishrab).',
      'Zu einer Frau: -ī (uktubī!), zu mehreren: -ū (uktubū!).',
      'Verbot: lā + verkürztes Präsens: lā taktub! (Schreib nicht!)',
    ],
    table: {
      title: 'Imperativ',
      rows: [
        { person: 'Schreib! (m)', t: 'اُكْتُبْ', tr: 'uktub' },
        { person: 'Schreib! (w)', t: 'اُكْتُبِي', tr: 'uktubī' },
        { person: 'Schreibt!', t: 'اُكْتُبُوا', tr: 'uktubū' },
        { person: 'Setz dich!', t: 'اِجْلِسْ', tr: 'ijlis' },
        { person: 'Öffne!', t: 'اِفْتَحْ', tr: 'iftaḥ' },
        { person: 'Komm herein!', t: 'اُدْخُلْ', tr: 'udkhul' },
      ],
    },
    examples: [
      { t: 'اِقْرَأْ هٰذَا', tr: 'iqraʾ hādhā', de: 'Lies das!' },
      { t: 'لَا تَتَأَخَّرْ', tr: 'lā tataʾakhkhar', de: 'Komm nicht zu spät!' },
    ],
    speak: [
      { t: 'تَفَضَّلْ', tr: 'tafaḍḍal', de: 'Bitte schön! / Bitte, nimm! (zu einem Mann)' },
      { t: 'اِسْمَعْ', tr: 'ismaʿ', de: 'Hör zu!' },
    ],
    quiz: [
      { q: '„Setz dich!“ (zu einem Mann) =', options: ['tajlis', 'ijlis', 'ujlus', 'jalasa'], answer: 1, explain: 'yajlisu hat i im Stamm → ijlis.' },
      { q: '„Schreib nicht!“ =', options: ['lā uktub', 'lā taktub', 'mā taktub', 'lan taktub'], answer: 1, explain: 'Verbot: lā + verkürztes Präsens.' },
    ],
  },
]

const t = (a: string, tr?: string): Token => ({ t: a, tr })

export const build: BuildSentence[] = [
  { id: 'b9', de: 'Ich komme aus Deutschland.', tokens: [t('أَنَا', 'anā'), t('مِنْ', 'min'), t('أَلْمَانِيَا', 'almāniyā')] },
  { id: 'b10', de: 'Ich habe einen Bruder.', tokens: [t('عِنْدِي', 'ʿindī'), t('أَخٌ', 'akhun')] },
  { id: 'b11', de: 'Das ist mein Auto.', tokens: [t('هٰذِهِ', 'hādhihi'), t('سَيَّارَتِي', 'sayyāratī')] },
  { id: 'b12', de: 'Wie viel kostet das?', tokens: [t('بِكَمْ', 'bi-kam'), t('هٰذَا؟', 'hādhā?')] },
  { id: 'b13', de: 'Das Buch ist auf dem Tisch.', tokens: [t('اَلْكِتَابُ', 'al-kitābu'), t('عَلَى', 'ʿalā'), t('الطَّاوِلَةِ', 'ṭ-ṭāwilati')] },
  { id: 'b14', de: 'Wir gehen zum Markt.', tokens: [t('نَذْهَبُ', 'nadhhabu'), t('إِلَى', 'ilā'), t('السُّوقِ', 's-sūqi')] },
  { id: 'b15', de: 'Ich werde morgen reisen.', tokens: [t('سَأُسَافِرُ', 'sa-usāfiru'), t('غَدًا', 'ghadan')] },
  { id: 'b16', de: 'Ich war zu Hause.', tokens: [t('كُنْتُ', 'kuntu'), t('فِي', 'fī'), t('الْبَيْتِ', 'l-bayti')] },
  { id: 'b17', de: 'Sprichst du Arabisch?', tokens: [t('هَلْ', 'hal'), t('تَتَكَلَّمُ', 'tatakallamu'), t('الْعَرَبِيَّةَ؟', 'l-ʿarabiyya?')] },
  { id: 'b18', de: 'Die Stadt ist sehr schön.', tokens: [t('اَلْمَدِينَةُ', 'al-madīnatu'), t('جَمِيلَةٌ', 'jamīlatun'), t('جِدًّا', 'jiddan')] },
  { id: 'b19', de: 'Ich habe keine Zeit.', tokens: [t('لَيْسَ', 'laysa'), t('عِنْدِي', 'ʿindī'), t('وَقْتٌ', 'waqtun')] },
  { id: 'b20', de: 'Wo ist der Bahnhof?', tokens: [t('أَيْنَ', 'ayna'), t('مَحَطَّةُ', 'maḥaṭṭatu'), t('الْقِطَارِ؟', 'l-qiṭār?')] },
  { id: 'b21', de: 'Ich trinke Kaffee mit Milch.', tokens: [t('أَشْرَبُ', 'ashrabu'), t('قَهْوَةً', 'qahwatan'), t('بِالْحَلِيبِ', 'bi-l-ḥalībi')] },
  { id: 'b22', de: 'Mein Name ist Sara.', tokens: [t('اِسْمِي', 'ismī'), t('سَارَة', 'sāra')] },
  { id: 'b23', de: 'Der Student schrieb einen Brief.', tokens: [t('كَتَبَ', 'kataba'), t('الطَّالِبُ', 'ṭ-ṭālibu'), t('رِسَالَةً', 'risālatan')] },
  { id: 'b24', de: 'Ich lerne Arabisch, weil es schön ist.', tokens: [t('أَتَعَلَّمُ', 'ataʿallamu'), t('الْعَرَبِيَّةَ', 'l-ʿarabiyyata'), t('لِأَنَّهَا', 'li-annahā'), t('جَمِيلَةٌ', 'jamīlatun')] },
]

export const distractors: Token[] = [t('فِي', 'fī'), t('هِيَ', 'hiya'), t('كَانَ', 'kāna'), t('عِنْدَكَ', 'ʿindaka'), t('لَا', 'lā')]

export const errors: ErrorSentence[] = [
  { id: 'e6', tokens: [t('اَلْبَابُ', 'al-bābu'), t('الْبَيْتِ', 'l-bayti')], wrong: 0, fix: t('بَابُ', 'bābu'), de: 'die Tür des Hauses', explain: 'In der Iḍāfa hat das erste Wort kein al-.' },
  { id: 'e7', tokens: [t('هٰذَا', 'hādhā'), t('مَدْرَسَةٌ', 'madrasatun')], wrong: 0, fix: t('هٰذِهِ', 'hādhihi'), de: 'Das ist eine Schule.', explain: 'madrasa ist weiblich → hādhihi.' },
  { id: 'e8', tokens: [t('عِنْدِي', 'ʿindī'), t('كِتَابَيْنِ', 'kitābayni'), t('اِثْنَيْنِ', 'ithnayni')], wrong: 2, fix: t('—', '(streichen)'), full: t('عِنْدِي كِتَابَانِ', 'ʿindī kitābāni'), de: 'Ich habe zwei Bücher.', explain: 'Der Dual sagt schon „zwei“ – ithnāni fällt weg, und nach ʿindī steht der Dual im Nominativ: kitābāni.' },
  { id: 'e9', tokens: [t('ذَهَبُوا', 'dhahabū'), t('الطُّلَّابُ', 'ṭ-ṭullābu')], wrong: 0, fix: t('ذَهَبَ', 'dhahaba'), de: 'Die Studenten gingen.', explain: 'Steht das Verb vorne, bleibt es im Singular.' },
  { id: 'e10', tokens: [t('سَوْفَ', 'sawfa'), t('ذَهَبْتُ', 'dhahabtu')], wrong: 1, fix: t('أَذْهَبُ', 'adhhabu'), de: 'Ich werde gehen.', explain: 'sawfa / sa- stehen vor dem Präsens, nicht vor der Vergangenheit.' },
  { id: 'e11', tokens: [t('اَلسَّيَّارَتِي', 'as-sayyāratī')], wrong: 0, fix: t('سَيَّارَتِي', 'sayyāratī'), de: 'mein Auto', explain: 'Mit Besitzendung steht nie zusätzlich al-.' },
  { id: 'e12', tokens: [t('كُتُبٌ', 'kutubun'), t('جَدِيدُونَ', 'jadīdūna')], wrong: 1, fix: t('جَدِيدَةٌ', 'jadīdatun'), de: 'neue Bücher', explain: 'Plural von Dingen → Adjektiv im weiblichen Singular.' },
]

export const combine: CombineVerb[] = [
  {
    id: 'go', de: 'gehen (nach)',
    forms: [t('أَنَا أَذْهَبُ', 'anā adhhabu'), t('أَنْتَ تَذْهَبُ', 'anta tadhhabu'), t('هُوَ يَذْهَبُ', 'huwa yadhhabu'), t('هِيَ تَذْهَبُ', 'hiya tadhhabu'), t('نَحْنُ نَذْهَبُ', 'naḥnu nadhhabu'), t('أَنْتُمْ تَذْهَبُونَ', 'antum tadhhabūna'), t('هُمْ يَذْهَبُونَ', 'hum yadhhabūna')],
    objects: [{ t: 'إِلَى السُّوقِ', tr: 'ilā s-sūq', de: 'zum Markt' }, { t: 'إِلَى الْجَامِعَةِ', tr: 'ilā l-jāmiʿa', de: 'zur Uni' }, { t: 'إِلَى الْبَيْتِ', tr: 'ilā l-bayt', de: 'nach Hause' }],
  },
  {
    id: 'speak', de: 'sprechen',
    forms: [t('أَنَا أَتَكَلَّمُ', 'anā atakallamu'), t('أَنْتَ تَتَكَلَّمُ', 'anta tatakallamu'), t('هُوَ يَتَكَلَّمُ', 'huwa yatakallamu'), t('هِيَ تَتَكَلَّمُ', 'hiya tatakallamu'), t('نَحْنُ نَتَكَلَّمُ', 'naḥnu natakallamu'), t('أَنْتُمْ تَتَكَلَّمُونَ', 'antum tatakallamūna'), t('هُمْ يَتَكَلَّمُونَ', 'hum yatakallamūna')],
    objects: [{ t: 'الْعَرَبِيَّةَ', tr: 'l-ʿarabiyya', de: 'Arabisch' }, { t: 'الْأَلْمَانِيَّةَ', tr: 'l-almāniyya', de: 'Deutsch' }, { t: 'الْفَرَنْسِيَّةَ', tr: 'l-faransiyya', de: 'Französisch' }],
  },
  {
    id: 'want', de: 'wollen',
    forms: [t('أَنَا أُرِيدُ', 'anā urīdu'), t('أَنْتَ تُرِيدُ', 'anta turīdu'), t('هُوَ يُرِيدُ', 'huwa yurīdu'), t('هِيَ تُرِيدُ', 'hiya turīdu'), t('نَحْنُ نُرِيدُ', 'naḥnu nurīdu'), t('أَنْتُمْ تُرِيدُونَ', 'antum turīdūna'), t('هُمْ يُرِيدُونَ', 'hum yurīdūna')],
    objects: [{ t: 'قَهْوَةً', tr: 'qahwatan', de: 'einen Kaffee' }, { t: 'مَاءً', tr: 'māʾan', de: 'Wasser' }, { t: 'تَذْكِرَةً', tr: 'tadhkiratan', de: 'ein Ticket' }],
  },
]

export const explanations: Explanation[] = [
  { q: 'Was sind Wurzeln?', a: 'Fast jedes arabische Wort hat einen Kern aus drei Konsonanten, die Wurzel. k-t-b steht für „schreiben“: kataba (er schrieb), kitāb (Buch), kātib (Schreiber), maktab (Büro), maktaba (Bibliothek). Im Modul „Wurzeln“ lernst du, wie du aus einer Wurzel viele Wörter erschließt.' },
  { q: 'Warum gibt es so viele Pluralformen?', a: 'Neben den regelmäßigen Endungen -ūn und -āt gibt es „gebrochene“ Plurale, bei denen sich das Wortinnere ändert (kitāb → kutub). Sie folgen Mustern, sind aber nicht immer vorhersagbar – lerne den Plural am besten gleich mit dem Wort.' },
  { q: 'Muss ich die Fälle (-u, -a, -i) sprechen?', a: 'Im Alltag und beim Sprechen lassen auch Araber die Fallendungen oft weg (Pausalform): al-bayt statt al-baytu. In Nachrichten und beim Vorlesen hörst du sie. Parlix zeigt sie dir in Grammatikbeispielen, damit du sie erkennst.' },
  { q: 'Was ist der Unterschied zwischen ḥ und h?', a: 'h (ه) ist ein normales, leichtes h. ḥ (ح) ist ein gepresstes, heiseres h aus der Kehle. Der Unterschied ändert die Bedeutung: ḥubb (Liebe) vs. habba (wehen).' },
  { q: 'Wie merke ich mir das Geschlecht?', a: 'Faustregel: Endung ة → weiblich, sonst männlich. Merk dir die wenigen Ausnahmen wie umm (Mutter), shams (Sonne), arḍ (Erde) und Körperteile, die doppelt vorkommen (yad – Hand, ʿayn – Auge sind weiblich).' },
]

export const dialogues: Dialogue[] = [
  {
    id: 'd-meet', title: 'Sich vorstellen', level: 'A1', situation: 'Du triffst jemanden zum ersten Mal.',
    lines: [
      { who: 'them', t: 'اَلسَّلَامُ عَلَيْكُمْ', tr: 'as-salāmu ʿalaykum', de: 'Friede sei mit dir.' },
      { who: 'you', t: 'وَعَلَيْكُمُ السَّلَامُ', tr: 'wa-ʿalaykumu s-salām', de: 'Und mit dir sei Friede.' },
      { who: 'them', t: 'مَا اسْمُكَ؟', tr: 'mā smuka?', de: 'Wie heißt du?' },
      { who: 'you', t: 'اِسْمِي … وَأَنْتَ؟', tr: 'ismī … wa-anta?', de: 'Ich heiße … Und du?' },
      { who: 'them', t: 'اِسْمِي أَحْمَد. مِنْ أَيْنَ أَنْتَ؟', tr: 'ismī aḥmad. min ayna anta?', de: 'Ich heiße Ahmad. Woher kommst du?' },
      { who: 'you', t: 'أَنَا مِنْ أَلْمَانِيَا', tr: 'anā min almāniyā', de: 'Ich komme aus Deutschland.' },
      { who: 'them', t: 'أَهْلًا وَسَهْلًا!', tr: 'ahlan wa-sahlan!', de: 'Herzlich willkommen!' },
      { who: 'you', t: 'تَشَرَّفْنَا', tr: 'tasharrafnā', de: 'Freut mich.' },
    ],
  },
  {
    id: 'd-cafe', title: 'Im Café', level: 'A1', situation: 'Du bestellst etwas zu trinken.',
    lines: [
      { who: 'them', t: 'مَسَاءَ الْخَيْرِ، مَاذَا تُرِيدُ؟', tr: 'masāʾa l-khayr, mādhā turīd?', de: 'Guten Abend, was möchtest du?' },
      { who: 'you', t: 'أُرِيدُ قَهْوَةً، مِنْ فَضْلِكَ', tr: 'urīdu qahwatan, min faḍlika', de: 'Ich möchte einen Kaffee, bitte.' },
      { who: 'them', t: 'بِالْحَلِيبِ أَمْ بِدُونِ حَلِيبٍ؟', tr: 'bi-l-ḥalīb am bi-dūni ḥalīb?', de: 'Mit Milch oder ohne Milch?' },
      { who: 'you', t: 'بِدُونِ حَلِيبٍ، وَبِسُكَّرٍ قَلِيلٍ', tr: 'bi-dūni ḥalīb, wa-bi-sukkarin qalīl', de: 'Ohne Milch und mit wenig Zucker.' },
      { who: 'them', t: 'حَسَنًا. شَيْءٌ آخَرُ؟', tr: 'ḥasanan. shayʾun ākhar?', de: 'Gut. Noch etwas?' },
      { who: 'you', t: 'لَا، شُكْرًا. بِكَمْ هٰذَا؟', tr: 'lā, shukran. bi-kam hādhā?', de: 'Nein, danke. Wie viel kostet das?' },
    ],
  },
  {
    id: 'd-way', title: 'Nach dem Weg fragen', level: 'A2', situation: 'Du suchst den Bahnhof.',
    lines: [
      { who: 'you', t: 'عُذْرًا، أَيْنَ مَحَطَّةُ الْقِطَارِ؟', tr: 'ʿudhran, ayna maḥaṭṭatu l-qiṭār?', de: 'Entschuldigung, wo ist der Bahnhof?' },
      { who: 'them', t: 'اِذْهَبْ إِلَى الْأَمَامِ ثُمَّ يَمِينًا', tr: 'idhhab ilā l-amām thumma yamīnan', de: 'Geh geradeaus und dann rechts.' },
      { who: 'you', t: 'هَلْ هِيَ بَعِيدَةٌ؟', tr: 'hal hiya baʿīdatun?', de: 'Ist er weit weg?' },
      { who: 'them', t: 'لَا، قَرِيبَةٌ جِدًّا. خَمْسُ دَقَائِقَ', tr: 'lā, qarībatun jiddan. khamsu daqāʾiq', de: 'Nein, ganz nah. Fünf Minuten.' },
      { who: 'you', t: 'شُكْرًا جَزِيلًا', tr: 'shukran jazīlan', de: 'Vielen Dank.' },
      { who: 'them', t: 'عَفْوًا، مَعَ السَّلَامَةِ', tr: 'ʿafwan, maʿa s-salāma', de: 'Gern geschehen, auf Wiedersehen.' },
    ],
  },
  {
    id: 'd-market', title: 'Auf dem Markt', level: 'A2', situation: 'Du kaufst Obst.',
    lines: [
      { who: 'you', t: 'بِكَمْ كِيلُو التُّفَّاحِ؟', tr: 'bi-kam kīlū t-tuffāḥ?', de: 'Wie viel kostet ein Kilo Äpfel?' },
      { who: 'them', t: 'بِعَشَرَةِ دَرَاهِمَ', tr: 'bi-ʿasharati darāhim', de: 'Zehn Dirham.' },
      { who: 'you', t: 'هٰذَا غَالٍ! ثَمَانِيَةٌ؟', tr: 'hādhā ghālin! thamāniya?', de: 'Das ist teuer! Acht?' },
      { who: 'them', t: 'حَسَنًا، تِسْعَةٌ', tr: 'ḥasanan, tisʿa', de: 'Na gut, neun.' },
      { who: 'you', t: 'اِتَّفَقْنَا. أُرِيدُ كِيلُوَيْنِ', tr: 'ittafaqnā. urīdu kīluwayn', de: 'Abgemacht. Ich möchte zwei Kilo.' },
    ],
  },
  {
    id: 'd-doctor', title: 'Beim Arzt', level: 'B1', situation: 'Dir geht es nicht gut.',
    lines: [
      { who: 'them', t: 'مَاذَا بِكَ؟', tr: 'mādhā bika?', de: 'Was fehlt dir?' },
      { who: 'you', t: 'عِنْدِي أَلَمٌ فِي رَأْسِي', tr: 'ʿindī alamun fī raʾsī', de: 'Ich habe Kopfschmerzen.' },
      { who: 'them', t: 'مُنْذُ مَتَى؟', tr: 'mundhu matā?', de: 'Seit wann?' },
      { who: 'you', t: 'مُنْذُ يَوْمَيْنِ، وَأَنَا مُتْعَبٌ جِدًّا', tr: 'mundhu yawmayn, wa-anā mutʿabun jiddan', de: 'Seit zwei Tagen, und ich bin sehr müde.' },
      { who: 'them', t: 'خُذْ هٰذَا الدَّوَاءَ مَرَّتَيْنِ فِي الْيَوْمِ', tr: 'khudh hādhā d-dawāʾa marratayni fī l-yawm', de: 'Nimm dieses Medikament zweimal am Tag.' },
      { who: 'you', t: 'شُكْرًا يَا دُكْتُورُ', tr: 'shukran yā duktūr', de: 'Danke, Herr Doktor.' },
    ],
  },
]
