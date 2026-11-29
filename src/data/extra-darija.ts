import type { BuildSentence, CombineVerb, Dialogue, ErrorSentence, Explanation, GrammarTopic, Token } from './types'

export const grammar: GrammarTopic[] = [
  {
    id: 'article',
    title: 'Der Artikel l- & Verdopplung',
    level: 'A1',
    summary: 'Der Artikel ist nur l- – vor „Sonnenbuchstaben“ wird stattdessen der erste Laut verdoppelt.',
    rule: [
      'Bestimmt: l- vor dem Wort: l-ktab (das Buch), l-bab (die Tür).',
      'Vor Sonnenbuchstaben (t, d, r, z, s, sh, ṣ, ḍ, ṭ, n, l, auch j oft) verdoppelt sich der Laut: d-dar (das Haus), sh-shems (die Sonne), n-nas (die Leute).',
      'Unbestimmt „ein“: wahed l- + Nomen: wahed l-weld = ein Junge (wörtlich „einer der Jungen“).',
      '„irgendein / ein paar“: shi + Nomen: shi ktab (irgendein Buch), shi nas (ein paar Leute).',
    ],
    table: {
      title: 'l- oder Verdopplung?',
      rows: [
        { person: 'das Buch', t: 'الكتاب', tr: 'l-ktab' },
        { person: 'das Haus', t: 'الدار', tr: 'd-dar' },
        { person: 'die Sonne', t: 'الشمس', tr: 'sh-shems' },
        { person: 'der Markt', t: 'السوق', tr: 's-suq' },
        { person: 'ein Mann', t: 'واحد الراجل', tr: 'waḥed r-rajel' },
        { person: 'irgendein Café', t: 'شي قهوة', tr: 'shi qahwa' },
      ],
    },
    examples: [
      { t: 'شفت واحد الراجل فالزنقة', tr: 'sheft waḥed r-rajel f-z-zenqa', de: 'Ich habe einen Mann auf der Straße gesehen.' },
      { t: 'بغيت شي حاجة باردة', tr: 'bghit shi ḥaja barda', de: 'Ich möchte etwas Kaltes.' },
    ],
    speak: [
      { t: 'الشمس سخونة', tr: 'sh-shems skhuna', de: 'Die Sonne ist heiß.' },
      { t: 'فين الدار ديالك؟', tr: 'fin d-dar dyalek?', de: 'Wo ist dein Haus?' },
    ],
    quiz: [
      { q: '„das Haus“ =', options: ['l-dar', 'd-dar', 'al-dar', 'dar l'], answer: 1, explain: 'd ist ein Sonnenbuchstabe → d-dar.' },
      { q: '„ein Junge“ (unbestimmt) =', options: ['l-weld', 'waḥed l-weld', 'weld waḥed', 'shi l-weld'], answer: 1, explain: 'waḥed l- + Nomen = ein …' },
    ],
  },
  {
    id: 'gender-plural',
    title: 'Geschlecht & Plural',
    level: 'A1',
    summary: 'Weiblich meist auf -a. Plural: -at, -in oder ein „gebrochener“ Plural.',
    rule: [
      'Weibliche Wörter enden meist auf -a: ṭebla (Tisch), siyara (Auto), mdina (Stadt).',
      'Adjektive bekommen -a für weiblich: kbir → kbira, zwin → zwina.',
      'Plural mit -at (oft weiblich): ṭebla → ṭeblat · mit -in (oft Personen/Adjektive): mezyan → mezyanin.',
      'Viele gebrochene Plurale wie im Hocharabischen: ktab → ktub, dar → dyur, weld → wlad.',
      'Darija hat (fast) keinen Dual mehr – man sagt juj + Plural: juj d-dyur (zwei Häuser).',
    ],
    table: {
      title: 'Singular → Plural',
      rows: [
        { person: 'Buch', t: 'كتاب ← كتوب', tr: 'ktab → ktub' },
        { person: 'Haus', t: 'دار ← ديور', tr: 'dar → dyur' },
        { person: 'Junge', t: 'ولد ← ولاد', tr: 'weld → wlad' },
        { person: 'Tisch', t: 'طبلة ← طبلات', tr: 'ṭebla → ṭeblat' },
        { person: 'gut (Pl.)', t: 'مزيان ← مزيانين', tr: 'mezyan → mezyanin' },
      ],
    },
    examples: [
      { t: 'عندي جوج ولاد', tr: 'ʿendi juj wlad', de: 'Ich habe zwei Kinder (Söhne).' },
      { t: 'الدار كبيرة', tr: 'd-dar kbira', de: 'Das Haus ist groß.' },
    ],
    speak: [
      { t: 'البنات زوينين', tr: 'l-bnat zwinin', de: 'Die Mädchen sind hübsch.' },
      { t: 'جوج كيلو د الطماطم', tr: 'juj kilu d ṭ-ṭmaṭem', de: 'zwei Kilo Tomaten' },
    ],
    quiz: [
      { q: '„zwei Häuser“ =', options: ['darayn', 'juj d-dyur', 'dyur juj', 'juj dar'], answer: 1, explain: 'juj + Plural mit Artikel: juj d-dyur.' },
      { q: 'Weibliche Form von „kbir“?', options: ['kbira', 'kbirat', 'kbirin', 'kabira'], answer: 0, explain: 'Weiblich: + a → kbira.' },
    ],
  },
  {
    id: 'possession',
    title: 'Besitz: -i, -ek … und dyal',
    level: 'A1',
    summary: 'Entweder Endung am Wort (ktabi) oder mit dyal (l-ktab dyali). dyal ist im Alltag sehr häufig.',
    rule: [
      'Endungen: -i (mein), -ek (dein), -u (sein), -ha (ihr), -na (unser), -kum (euer), -hum (ihr Pl.).',
      'Bei Familie meist die Endung: khuya (mein Bruder), mmi (meine Mutter), weldi (mein Sohn).',
      'dyal = „von, gehörend zu“: l-ktab dyali (mein Buch), ṭ-ṭomobil dyalek (dein Auto).',
      'dyal verbindet auch Nomen: l-bab dyal d-dar (die Tür des Hauses) – kurz oft d: kas d atay (ein Glas Tee).',
    ],
    table: {
      title: 'ديال – gehörend zu',
      rows: [
        { person: 'mein', t: 'ديالي', tr: 'dyali' },
        { person: 'dein', t: 'ديالك', tr: 'dyalek' },
        { person: 'sein', t: 'ديالو', tr: 'dyalu' },
        { person: 'ihr', t: 'ديالها', tr: 'dyalha' },
        { person: 'unser', t: 'ديالنا', tr: 'dyalna' },
        { person: 'euer', t: 'ديالكم', tr: 'dyalkum' },
        { person: 'ihr (Pl.)', t: 'ديالهم', tr: 'dyalhum' },
      ],
    },
    examples: [
      { t: 'هادي الطوموبيل ديالي', tr: 'hadi ṭ-ṭomobil dyali', de: 'Das ist mein Auto.' },
      { t: 'كاس د أتاي عافاك', tr: 'kas d atay ʿafak', de: 'Ein Glas Tee, bitte.' },
    ],
    speak: [
      { t: 'شنو سميتك؟', tr: 'shnu smitek?', de: 'Wie heißt du?' },
      { t: 'هادا خويا', tr: 'hada khuya', de: 'Das ist mein Bruder.' },
    ],
    quiz: [
      { q: '„mein Buch“ (mit dyal) =', options: ['ktab dyalek', 'l-ktab dyali', 'dyali ktab', 'ktabi dyali'], answer: 1, explain: 'l- + Nomen + dyali.' },
      { q: '„meine Mutter“ (typisch) =', options: ['l-walida dyalha', 'mmi', 'umm dyali', 'mama dyalek'], answer: 1, explain: 'Bei Familie meist die Endung: mmi.' },
    ],
  },
  {
    id: 'demonstratives',
    title: 'Hinweiswörter: had, dak, dik',
    level: 'A1',
    summary: 'had = dieser/diese (für alle!), dak/dik/duk = jener/jene.',
    rule: [
      'Nah: had + l-Nomen für männlich, weiblich und Plural: had l-weld, had l-bent, had n-nas.',
      'Alleinstehend: hada (dieser), hadi (diese), hadu (diese, Pl.): hada zwin = Das ist schön.',
      'Fern: dak (m), dik (w), duk (Pl.): dak r-rajel = jener Mann.',
      'hadshi = „das hier, dieses Zeug“: ʿjebni hadshi = Das gefällt mir.',
    ],
    table: {
      title: 'Hinweiswörter',
      rows: [
        { person: 'dieser/diese (+ Nomen)', t: 'هاد', tr: 'had' },
        { person: 'das (m)', t: 'هادا', tr: 'hada' },
        { person: 'das (w)', t: 'هادي', tr: 'hadi' },
        { person: 'diese (Pl.)', t: 'هادو', tr: 'hadu' },
        { person: 'jener / jene', t: 'داك / ديك', tr: 'dak / dik' },
        { person: 'jene (Pl.)', t: 'دوك', tr: 'duk' },
      ],
    },
    examples: [
      { t: 'بشحال هاد الكتاب؟', tr: 'bshḥal had l-ktab?', de: 'Wie viel kostet dieses Buch?' },
      { t: 'شكون داك الراجل؟', tr: 'shkun dak r-rajel?', de: 'Wer ist jener Mann?' },
    ],
    speak: [
      { t: 'هادشي زوين بزاف', tr: 'hadshi zwin bezzaf', de: 'Das ist sehr schön.' },
      { t: 'شنو هادا؟', tr: 'shnu hada?', de: 'Was ist das?' },
    ],
    quiz: [
      { q: '„dieses Mädchen“ =', options: ['hadi l-bent', 'had l-bent', 'dik l-bent', 'hada bent'], answer: 1, explain: 'had + Nomen gilt für alle Geschlechter.' },
      { q: '„jener Mann“ =', options: ['had r-rajel', 'dak r-rajel', 'dik r-rajel', 'duk r-rajel'], answer: 1, explain: 'dak = jener (m).' },
    ],
  },
  {
    id: 'have',
    title: '„haben“: ʿendi',
    level: 'A1',
    summary: 'ʿend + Endung = haben: ʿendi (ich habe), ʿendek (du hast). Verneint: ma ʿendish.',
    rule: [
      'ʿendi = ich habe, ʿendek = du hast, ʿendu = er hat, ʿendha = sie hat, ʿendna = wir haben.',
      'Verneinung mit ma … sh: ma ʿendish = ich habe nicht/kein.',
      'Vergangenheit: kan ʿendi = ich hatte.',
      'Auch für Alter: ʿendi ʿeshrin ʿam = Ich bin 20 Jahre alt.',
    ],
    table: {
      title: 'عند – haben',
      rows: [
        { person: 'ich habe', t: 'عندي', tr: 'ʿendi' },
        { person: 'du hast', t: 'عندك', tr: 'ʿendek' },
        { person: 'er hat', t: 'عندو', tr: 'ʿendu' },
        { person: 'sie hat', t: 'عندها', tr: 'ʿendha' },
        { person: 'wir haben', t: 'عندنا', tr: 'ʿendna' },
        { person: 'ich habe nicht', t: 'ما عنديش', tr: 'ma ʿendish' },
      ],
    },
    examples: [
      { t: 'عندي جوج خوت', tr: 'ʿendi juj khut', de: 'Ich habe zwei Geschwister.' },
      { t: 'ما عنديش الوقت', tr: 'ma ʿendish l-weqt', de: 'Ich habe keine Zeit.' },
    ],
    speak: [
      { t: 'واش عندك الما؟', tr: 'wash ʿendek l-ma?', de: 'Hast du Wasser?' },
      { t: 'شحال عندك ف العمر؟', tr: 'shḥal ʿendek f l-ʿomr?', de: 'Wie alt bist du?' },
    ],
    quiz: [
      { q: '„Ich habe keine Zeit“ =', options: ['ma ʿendi l-weqt', 'ma ʿendish l-weqt', 'mashi ʿendi l-weqt', 'la ʿendi l-weqt'], answer: 1, explain: 'ma … sh umschließt ʿendi.' },
      { q: '„Hast du …?“ =', options: ['wash ʿendek …?', 'ʿendi …?', 'fin ʿendek?', 'shnu ʿendu?'], answer: 0, explain: 'wash leitet Ja/Nein-Fragen ein.' },
    ],
  },
  {
    id: 'kayn',
    title: '„es gibt“: kayn / ma kaynsh',
    level: 'A1',
    summary: 'kayn = es gibt, ma kaynsh = es gibt nicht. Unverzichtbar beim Einkaufen und Fragen.',
    rule: [
      'kayn (m) / kayna (w) / kaynin (Pl.) = es gibt, ist vorhanden.',
      'Verneinung: ma kaynsh = gibt es nicht.',
      'Frage: wash kayn …? = Gibt es …?',
      'Auch „da sein“: wash Aḥmed kayn? = Ist Ahmed da?',
    ],
    examples: [
      { t: 'واش كاين الحليب؟', tr: 'wash kayn l-ḥlib?', de: 'Gibt es Milch?' },
      { t: 'ما كاينش مشكل', tr: 'ma kaynsh mushkil', de: 'Kein Problem.' },
    ],
    speak: [
      { t: 'كاين شي فارماسيان قريب؟', tr: 'kayn shi farmasyan qrib?', de: 'Gibt es eine Apotheke in der Nähe?' },
      { t: 'ما كاين باس', tr: 'ma kayn bas', de: 'Alles gut / kein Schaden.' },
    ],
    quiz: [
      { q: '„Es gibt keine Milch“ =', options: ['kayn l-ḥlib', 'ma kaynsh l-ḥlib', 'mashi l-ḥlib', 'ma ʿendish ḥlib kayn'], answer: 1, explain: 'ma kaynsh = es gibt nicht.' },
      { q: '„Ist Ahmed da?“ =', options: ['fin Aḥmed?', 'wash Aḥmed kayn?', 'shkun Aḥmed?', 'Aḥmed ʿendu?'], answer: 1, explain: 'kayn = vorhanden/da.' },
    ],
  },
  {
    id: 'prepositions',
    title: 'Präpositionen: f, mn, l, ʿla, mʿa, b',
    level: 'A1',
    summary: 'Kurze Präpositionen werden oft direkt ans Wort gehängt: f-d-dar, l-s-suq.',
    rule: [
      'f = in · mn = von/aus · l = nach/zu/für · ʿla = auf/über · mʿa = mit · b = mit (Mittel) · ḥda = neben · qbel/men baʿd = vor/nach (zeitlich).',
      'f und l verschmelzen oft: f-d-dar (im Haus), l-d-dar (nach Hause).',
      'Mit Endungen: liya (mir/für mich), lik (dir), ʿliya (auf mir), mʿaya (mit mir), menni (von mir).',
      'b + Verkehrsmittel: b-ṭ-ṭobis (mit dem Bus), b-rjliya (zu Fuß).',
    ],
    examples: [
      { t: 'أنا فالدار', tr: 'ana f-d-dar', de: 'Ich bin zu Hause.' },
      { t: 'جيت من ألمانيا', tr: 'jit men almanya', de: 'Ich komme aus Deutschland.' },
    ],
    speak: [
      { t: 'غادي للسوق', tr: 'ghadi l-s-suq', de: 'Ich gehe zum Markt.' },
      { t: 'أجي معايا', tr: 'aji mʿaya', de: 'Komm mit mir!' },
    ],
    quiz: [
      { q: '„im Haus“ =', options: ['l-d-dar', 'f-d-dar', 'mn d-dar', 'ʿla d-dar'], answer: 1, explain: 'f = in.' },
      { q: '„mit dem Bus“ =', options: ['mʿa ṭ-ṭobis', 'b-ṭ-ṭobis', 'f-ṭ-ṭobis', 'l-ṭ-ṭobis'], answer: 1, explain: 'Verkehrsmittel → b.' },
    ],
  },
  {
    id: 'to-be',
    title: '„sein“ in Darija',
    level: 'A2',
    summary: 'Im Präsens kein Verb: ana ferḥan = ich bin froh. Vergangenheit: kan, Zukunft: ghadi ykun.',
    rule: [
      'Präsens ohne Verb: ana ʿiyyan (ich bin müde), d-dar kbira (das Haus ist groß).',
      'Vergangenheit mit kan: kunt (ich war), kunti (du warst), kan (er war), kanet (sie war), kunna (wir waren), kanu (sie waren).',
      'Zukunft: ghadi + ykun: ghadi nkun hna (ich werde hier sein).',
      'Verneinung im Präsens: mashi: ana mashi ʿiyyan (ich bin nicht müde).',
    ],
    table: {
      title: 'كان – war',
      rows: [
        { person: 'ich war', t: 'كنت', tr: 'kunt' },
        { person: 'du warst', t: 'كنتي', tr: 'kunti' },
        { person: 'er war', t: 'كان', tr: 'kan' },
        { person: 'sie war', t: 'كانت', tr: 'kanet' },
        { person: 'wir waren', t: 'كنا', tr: 'kunna' },
        { person: 'sie waren', t: 'كانو', tr: 'kanu' },
      ],
    },
    examples: [
      { t: 'كنت فالمغرب العام اللي فات', tr: 'kunt f l-meghrib l-ʿam lli fat', de: 'Ich war letztes Jahr in Marokko.' },
      { t: 'غادي نكون فالدار', tr: 'ghadi nkun f-d-dar', de: 'Ich werde zu Hause sein.' },
    ],
    speak: [
      { t: 'فين كنتي؟', tr: 'fin kunti?', de: 'Wo warst du?' },
      { t: 'أنا ماشي عيان', tr: 'ana mashi ʿiyyan', de: 'Ich bin nicht müde.' },
    ],
    quiz: [
      { q: '„Ich war“ =', options: ['kan', 'kunt', 'kunti', 'kanet'], answer: 1, explain: 'kunt = ich war.' },
      { q: '„Ich bin nicht müde“ =', options: ['ana ma ʿiyyan', 'ana mashi ʿiyyan', 'ana ʿiyyansh', 'ma ana ʿiyyan'], answer: 1, explain: 'Adjektive verneint man mit mashi.' },
    ],
  },
  {
    id: 'imperative',
    title: 'Befehlsform: kteb! ji! sir!',
    level: 'A2',
    summary: 'Der Imperativ ist der Präsens-Stamm ohne Vorsilbe: kteb! (schreib!), ktbi! (zu einer Frau), ktbu! (zu mehreren).',
    rule: [
      'Stamm ohne ka- und ohne Personenvorsilbe: katekteb → kteb!',
      'Zu einer Frau: -i (ktbi!, kuli!), zu mehreren: -u (ktbu!, kulu!).',
      'Sehr häufig: aji! (komm!), sir! (geh!), gles! (setz dich!), kul! (iss!), shuf! (schau!), smeʿ! (hör!).',
      'Verbot: ma + t-Form + sh: ma tmshish! (geh nicht!), ma tkhafsh! (hab keine Angst!).',
    ],
    table: {
      title: 'Imperativ',
      rows: [
        { person: 'Komm! (m / w / Pl.)', t: 'أجي / أجي / أجيو', tr: 'aji / aji / ajiw' },
        { person: 'Geh! (m / w / Pl.)', t: 'سير / سيري / سيرو', tr: 'sir / siri / siru' },
        { person: 'Iss! (m / w / Pl.)', t: 'كول / كولي / كولو', tr: 'kul / kuli / kulu' },
        { person: 'Schau!', t: 'شوف', tr: 'shuf' },
        { person: 'Setz dich!', t: 'گلس', tr: 'gles' },
        { person: 'Hab keine Angst!', t: 'ما تخافش', tr: 'ma tkhafsh' },
      ],
    },
    examples: [
      { t: 'شوف هنا!', tr: 'shuf hna!', de: 'Schau hierher!' },
      { t: 'گلس عافاك', tr: 'gles ʿafak', de: 'Setz dich bitte.' },
    ],
    speak: [
      { t: 'سير بشوية', tr: 'sir bshwiya', de: 'Geh langsam / fahr vorsichtig.' },
      { t: 'ما تقلقش', tr: 'ma tqelleqsh', de: 'Reg dich nicht auf.' },
    ],
    quiz: [
      { q: '„Iss!“ (zu einer Frau) =', options: ['kul', 'kuli', 'kulu', 'takul'], answer: 1, explain: 'Zu einer Frau: -i.' },
      { q: '„Geh nicht!“ =', options: ['ma sirsh', 'ma tmshish', 'mashi sir', 'la tmshi'], answer: 1, explain: 'Verbot: ma + t-Form + sh.' },
    ],
  },
  {
    id: 'object-suffixes',
    title: 'Objekte als Endung: shefto, shefha',
    level: 'A2',
    summary: 'Objekte werden ans Verb gehängt: shefto (ich habe ihn gesehen), kanbghik (ich liebe dich).',
    rule: [
      'Endungen: -ni (mich), -ek/-k (dich), -u/-h (ihn), -ha (sie), -na (uns), -kum (euch), -hum (sie Pl.).',
      'shaf (sehen): shefni (er sah mich), shefto (ich sah ihn), shefha (ich sah sie).',
      'Mit Präsens: kanʿerfek (ich kenne dich), kanbghik (ich liebe dich / mag dich).',
      'Mit Verneinung kommt -sh ganz ans Ende: ma shefthash (ich habe sie nicht gesehen).',
    ],
    examples: [
      { t: 'كنعرفو مزيان', tr: 'kanʿerfu mezyan', de: 'Ich kenne ihn gut.' },
      { t: 'عطيني الما عافاك', tr: 'ʿṭini l-ma ʿafak', de: 'Gib mir das Wasser, bitte.' },
    ],
    speak: [
      { t: 'كنبغيك', tr: 'kanbghik', de: 'Ich liebe dich.' },
      { t: 'ما شفتوش', tr: 'ma sheftush', de: 'Ich habe ihn nicht gesehen.' },
    ],
    quiz: [
      { q: '„Gib mir!“ =', options: ['ʿṭi liya', 'ʿṭini', 'ʿṭiha', 'ʿṭik'], answer: 1, explain: '-ni = mich/mir.' },
      { q: '„Ich habe sie nicht gesehen“ =', options: ['ma shefthash', 'ma shefha', 'mashi shefha', 'ma shefsh ha'], answer: 0, explain: '-ha (sie) + -sh am Ende.' },
    ],
  },
  {
    id: 'comparison',
    title: 'Vergleichen: kber mn, ḥsen mn',
    level: 'A2',
    summary: 'Steigerung mit eigenem Muster: kbir → kber (größer), mezyan → ḥsen (besser).',
    rule: [
      'Komparativ nach dem Muster CCeC: kbir → kber, ṣghir → ṣgher, ghali → ghla, rkhiṣ → rkheṣ.',
      'Vergleich mit mn (als): had d-dar kber mn dik = Dieses Haus ist größer als jenes.',
      'Unregelmäßig: mezyan → ḥsen (besser), bezzaf → ktar (mehr).',
      'Superlativ: Komparativ + Nomen: kber mdina = die größte Stadt.',
    ],
    examples: [
      { t: 'كازا كبر من الرباط', tr: 'kaza kber men r-rbaṭ', de: 'Casablanca ist größer als Rabat.' },
      { t: 'هادا حسن', tr: 'hada ḥsen', de: 'Das ist besser.' },
    ],
    speak: [
      { t: 'هادي غلى بزاف', tr: 'hadi ghla bezzaf', de: 'Die ist viel teurer.' },
      { t: 'بغيت شي حاجة رخص', tr: 'bghit shi ḥaja rkheṣ', de: 'Ich möchte etwas Billigeres.' },
    ],
    quiz: [
      { q: '„größer als“ =', options: ['kbir mn', 'kber mn', 'kbira mn', 'ktar kbir'], answer: 1, explain: 'kbir → kber + mn.' },
      { q: '„besser“ =', options: ['mezyan ktar', 'ḥsen', 'mzen', 'mezyanin'], answer: 1, explain: 'Unregelmäßig: ḥsen.' },
    ],
  },
  {
    id: 'past-continuous',
    title: 'Früher: kan + ka-',
    level: 'B1',
    summary: 'kan + Präsens mit ka- = „ich pflegte zu“ / „ich war gerade dabei“.',
    rule: [
      'kunt kanakul = ich aß (gewohnheitsmäßig) / ich war am Essen.',
      'kan passt sich der Person an, das Verb danach auch: kanet katqra (sie lernte immer).',
      'Ideal zum Erzählen von früher: mlli kunt ṣghir, kunt kanlʿeb l-kura (Als ich klein war, spielte ich Fußball).',
      'Gegenwart Verlauf: daba + ka-: daba kanakul (ich esse gerade).',
    ],
    examples: [
      { t: 'ملي كنت صغير كنت كنسكن فكازا', tr: 'mlli kunt ṣghir kunt kansken f kaza', de: 'Als ich klein war, wohnte ich in Casablanca.' },
      { t: 'كانت كتقرا ملي جيت', tr: 'kanet katqra mlli jit', de: 'Sie lernte gerade, als ich kam.' },
    ],
    speak: [
      { t: 'كنت كنخدم تما', tr: 'kunt kankhdem temma', de: 'Ich habe früher dort gearbeitet.' },
      { t: 'دابا كنهضر معاك', tr: 'daba kanhḍer mʿak', de: 'Ich rede gerade mit dir.' },
    ],
    quiz: [
      { q: '„Ich spielte früher Fußball“ =', options: ['lʿebt l-kura', 'kunt kanlʿeb l-kura', 'ghadi nlʿeb l-kura', 'kanlʿeb l-kura'], answer: 1, explain: 'Gewohnheit früher: kunt + ka-Präsens.' },
      { q: 'Was bedeutet „daba kanakul“?', options: ['Ich habe gegessen', 'Ich esse gerade', 'Ich werde essen', 'Ich aß früher'], answer: 1, explain: 'daba + ka- = gerade jetzt.' },
    ],
  },
  {
    id: 'conditional',
    title: 'Bedingungen: ila / kun',
    level: 'B1',
    summary: 'ila = wenn (real), kun = wenn (irreal): ila bghiti … / kun kan ʿendi …',
    rule: [
      'Reale Bedingung: ila + Vergangenheitsform: ila bghiti, nmshiw = Wenn du willst, gehen wir.',
      'Irreale Bedingung: kun + kan …, kun …: kun kan ʿendi l-flus, kun shrit dar = Wenn ich Geld hätte, hätte ich ein Haus gekauft.',
      'Typische Wendungen: ila ma kansh = wenn nicht; ila bgha llah = so Gott will.',
      'inshallah begleitet fast jede Aussage über die Zukunft.',
    ],
    examples: [
      { t: 'إلا جيتي غدا، نمشيو للبحر', tr: 'ila jiti ghedda, nmshiw l-l-bḥer', de: 'Wenn du morgen kommst, gehen wir ans Meer.' },
      { t: 'كون كنت عارف، كون جيت', tr: 'kun kunt ʿaref, kun jit', de: 'Hätte ich es gewusst, wäre ich gekommen.' },
    ],
    speak: [
      { t: 'إلا بغيتي، نعاونك', tr: 'ila bghiti, nʿawnek', de: 'Wenn du willst, helfe ich dir.' },
      { t: 'نشوفك غدا إن شاء الله', tr: 'nshufek ghedda inshallah', de: 'Wir sehen uns morgen, so Gott will.' },
    ],
    quiz: [
      { q: '„Wenn du willst“ =', options: ['kun bghiti', 'ila bghiti', 'ila kanbghi', 'mlli bghiti'], answer: 1, explain: 'Reale Bedingung: ila + Vergangenheitsform.' },
      { q: 'Wofür steht „kun“?', options: ['reale Bedingung', 'irreale Bedingung', 'Zukunft', 'Befehl'], answer: 1, explain: 'kun = wenn (irreal/hypothetisch).' },
    ],
  },
]

const t = (a: string, tr?: string): Token => ({ t: a, tr })

export const build: BuildSentence[] = [
  { id: 'b9', de: 'Ich komme aus Deutschland.', tokens: [t('أنا', 'ana'), t('من', 'men'), t('ألمانيا', 'almanya')] },
  { id: 'b10', de: 'Ich habe keine Zeit.', tokens: [t('ما', 'ma'), t('عنديش', 'ʿendish'), t('الوقت', 'l-weqt')] },
  { id: 'b11', de: 'Gibt es Milch?', tokens: [t('واش', 'wash'), t('كاين', 'kayn'), t('الحليب؟', 'l-ḥlib?')] },
  { id: 'b12', de: 'Das ist mein Auto.', tokens: [t('هادي', 'hadi'), t('الطوموبيل', 'ṭ-ṭomobil'), t('ديالي', 'dyali')] },
  { id: 'b13', de: 'Wie viel kostet dieses Buch?', tokens: [t('بشحال', 'bshḥal'), t('هاد', 'had'), t('الكتاب؟', 'l-ktab?')] },
  { id: 'b14', de: 'Ich bin zu Hause.', tokens: [t('أنا', 'ana'), t('فالدار', 'f-d-dar')] },
  { id: 'b15', de: 'Ein Glas Tee, bitte.', tokens: [t('كاس', 'kas'), t('د', 'd'), t('أتاي', 'atay'), t('عافاك', 'ʿafak')] },
  { id: 'b16', de: 'Wo warst du?', tokens: [t('فين', 'fin'), t('كنتي؟', 'kunti?')] },
  { id: 'b17', de: 'Ich werde morgen arbeiten.', tokens: [t('غادي', 'ghadi'), t('نخدم', 'nkhdem'), t('غدا', 'ghedda')] },
  { id: 'b18', de: 'Ich spreche ein bisschen Darija.', tokens: [t('كنهضر', 'kanhḍer'), t('شوية', 'shwiya'), t('دالدارجة', 'd-darija')] },
  { id: 'b19', de: 'Casablanca ist größer als Rabat.', tokens: [t('كازا', 'kaza'), t('كبر', 'kber'), t('من', 'men'), t('الرباط', 'r-rbaṭ')] },
  { id: 'b20', de: 'Wenn du willst, helfe ich dir.', tokens: [t('إلا', 'ila'), t('بغيتي،', 'bghiti,'), t('نعاونك', 'nʿawnek')] },
  { id: 'b21', de: 'Ich habe ihn nicht gesehen.', tokens: [t('ما', 'ma'), t('شفتوش', 'sheftush')] },
  { id: 'b22', de: 'Hast du Wasser?', tokens: [t('واش', 'wash'), t('عندك', 'ʿendek'), t('الما؟', 'l-ma?')] },
  { id: 'b23', de: 'Das gefällt mir sehr.', tokens: [t('عجبني', 'ʿjebni'), t('هادشي', 'hadshi'), t('بزاف', 'bezzaf')] },
  { id: 'b24', de: 'Ich gehe mit dem Bus.', tokens: [t('غادي', 'ghadi'), t('نمشي', 'nmshi'), t('فالطوبيس', 'f-ṭ-ṭobis')] },
]

export const distractors: Token[] = [t('ديالك', 'dyalek'), t('كانت', 'kanet'), t('عندو', 'ʿendu'), t('فين', 'fin'), t('دابا', 'daba')]

export const errors: ErrorSentence[] = [
  { id: 'e6', tokens: [t('ما', 'ma'), t('عندي', 'ʿendi'), t('الوقت', 'l-weqt')], wrong: 1, fix: t('عنديش', 'ʿendish'), de: 'Ich habe keine Zeit.', explain: 'Zur Verneinung gehört -sh: ma ʿendish.' },
  { id: 'e7', tokens: [t('أنا', 'ana'), t('ما', 'ma'), t('عيانش', 'ʿiyyansh')], wrong: 1, fix: t('ماشي', 'mashi'), full: t('أنا ماشي عيان', 'ana mashi ʿiyyan'), de: 'Ich bin nicht müde.', explain: 'Adjektive verneint man mit mashi – ohne -sh.' },
  { id: 'e8', tokens: [t('هادي', 'hadi'), t('الكتاب', 'l-ktab')], wrong: 0, fix: t('هاد', 'had'), de: 'dieses Buch', explain: 'Vor einem Nomen steht immer had – egal ob männlich oder weiblich.' },
  { id: 'e9', tokens: [t('غادي', 'ghadi'), t('كنمشي', 'kanmshi'), t('للسوق', 'l-s-suq')], wrong: 1, fix: t('نمشي', 'nmshi'), de: 'Ich werde zum Markt gehen.', explain: 'Nach ghadi steht das Verb ohne ka-.' },
  { id: 'e10', tokens: [t('الطوموبيل', 'ṭ-ṭomobil'), t('ديالي', 'dyali'), t('كبير', 'kbir')], wrong: 2, fix: t('كبيرة', 'kbira'), de: 'Mein Auto ist groß.', explain: 'ṭomobil ist weiblich → kbira.' },
  { id: 'e11', tokens: [t('هي', 'hiya'), t('كان', 'kan'), t('فالدار', 'f-d-dar')], wrong: 1, fix: t('كانت', 'kanet'), de: 'Sie war zu Hause.', explain: 'kan passt sich an: sie war = kanet.' },
  { id: 'e12', tokens: [t('كازا', 'kaza'), t('كبير', 'kbir'), t('من', 'men'), t('الرباط', 'r-rbaṭ')], wrong: 1, fix: t('كبر', 'kber'), de: 'Casablanca ist größer als Rabat.', explain: 'Vergleich: kbir → kber.' },
]

export const combine: CombineVerb[] = [
  {
    id: 'go', de: 'gehen',
    forms: [t('أنا كنمشي', 'ana kanmshi'), t('نتا كتمشي', 'nta katmshi'), t('هو كيمشي', 'huwa kaymshi'), t('هي كتمشي', 'hiya katmshi'), t('حنا كنمشيو', 'ḥna kanmshiw'), t('نتوما كتمشيو', 'ntuma katmshiw'), t('هوما كيمشيو', 'huma kaymshiw')],
    objects: [{ t: 'للسوق', tr: 'l-s-suq', de: 'zum Markt' }, { t: 'للخدمة', tr: 'l-l-khedma', de: 'zur Arbeit' }, { t: 'للبحر', tr: 'l-l-bḥer', de: 'ans Meer' }],
  },
  {
    id: 'want', de: 'wollen',
    forms: [t('أنا بغيت', 'ana bghit'), t('نتا بغيتي', 'nta bghiti'), t('هو بغى', 'huwa bgha'), t('هي بغات', 'hiya bghat'), t('حنا بغينا', 'ḥna bghina'), t('نتوما بغيتو', 'ntuma bghitu'), t('هوما بغاو', 'huma bghaw')],
    objects: [{ t: 'أتاي', tr: 'atay', de: 'Tee' }, { t: 'نمشيو', tr: 'nmshiw', de: 'dass wir gehen' }, { t: 'شي حاجة باردة', tr: 'shi ḥaja barda', de: 'etwas Kaltes' }],
  },
  {
    id: 'work', de: 'arbeiten',
    forms: [t('أنا كنخدم', 'ana kankhdem'), t('نتا كتخدم', 'nta katkhdem'), t('هو كيخدم', 'huwa kaykhdem'), t('هي كتخدم', 'hiya katkhdem'), t('حنا كنخدمو', 'ḥna kankhdmu'), t('نتوما كتخدمو', 'ntuma katkhdmu'), t('هوما كيخدمو', 'huma kaykhdmu')],
    objects: [{ t: 'بزاف', tr: 'bezzaf', de: 'viel' }, { t: 'فكازا', tr: 'f kaza', de: 'in Casablanca' }, { t: 'مع صاحبي', tr: 'mʿa ṣaḥbi', de: 'mit meinem Freund' }],
  },
]

export const explanations: Explanation[] = [
  { q: 'Wann sage ich „wash“?', a: 'wash leitet Ja/Nein-Fragen ein: wash nta mghribi? (Bist du Marokkaner?) Im Gespräch reicht oft auch nur die Stimme: nta mghribi? mit steigender Melodie.' },
  { q: 'Wie funktioniert Code-Switching mit Französisch?', a: 'Viele Marokkaner mischen Darija mit Französisch, besonders bei Technik, Arbeit und Zahlen: l-portable, l-biru, rendez-vous. Das ist völlig normal – du darfst französische Wörter einbauen, wenn dir das Darija-Wort fehlt.' },
  { q: 'Was bedeuten „inshallah“, „bslama“ und „bṣṣḥa“?', a: 'inshallah (so Gott will) begleitet Pläne. bslama heißt Tschüss. bṣṣḥa (wörtlich „mit Gesundheit“) sagt man nach dem Essen, beim Friseur oder bei neuen Kleidern – Antwort: llah yʿṭik ṣ-ṣḥa.' },
]

export const dialogues: Dialogue[] = [
  {
    id: 'd-meet', title: 'Sich vorstellen', level: 'A1', situation: 'Du triffst einen Freund von Freunden.',
    lines: [
      { who: 'them', t: 'السلام، لاباس عليك؟', tr: 'salam, labas ʿlik?', de: 'Hallo, alles gut bei dir?' },
      { who: 'you', t: 'لاباس الحمد لله، ونتا؟', tr: 'labas l-ḥamdu lillah, w nta?', de: 'Gut, Gott sei Dank, und dir?' },
      { who: 'them', t: 'بخير. شنو سميتك؟', tr: 'bikhir. shnu smitek?', de: 'Gut. Wie heißt du?' },
      { who: 'you', t: 'سميتي … ونتا؟', tr: 'smiti … w nta?', de: 'Ich heiße … Und du?' },
      { who: 'them', t: 'أنا يوسف. منين نتا؟', tr: 'ana yusef. mnin nta?', de: 'Ich bin Youssef. Woher kommst du?' },
      { who: 'you', t: 'أنا من ألمانيا، ولكن كنبغي المغرب بزاف', tr: 'ana men almanya, walakin kanbghi l-meghrib bezzaf', de: 'Ich komme aus Deutschland, aber ich liebe Marokko sehr.' },
      { who: 'them', t: 'مرحبا بيك! كتهضر الدارجة مزيان', tr: 'merḥba bik! kathḍer d-darija mezyan', de: 'Willkommen! Du sprichst gut Darija.' },
      { who: 'you', t: 'شكرا، غير شوية', tr: 'shukran, ghir shwiya', de: 'Danke, nur ein bisschen.' },
    ],
  },
  {
    id: 'd-cafe', title: 'Im Café', level: 'A1', situation: 'Du bestellst Minztee.',
    lines: [
      { who: 'them', t: 'مرحبا، شنو بغيتي؟', tr: 'merḥba, shnu bghiti?', de: 'Willkommen, was möchtest du?' },
      { who: 'you', t: 'عطيني واحد أتاي عافاك', tr: 'ʿṭini waḥed atay ʿafak', de: 'Gib mir einen Tee, bitte.' },
      { who: 'them', t: 'بالسكر ولا بلا سكر؟', tr: 'b-s-sukkar wla bla sukkar?', de: 'Mit Zucker oder ohne?' },
      { who: 'you', t: 'بشوية د السكر', tr: 'b-shwiya d s-sukkar', de: 'Mit ein bisschen Zucker.' },
      { who: 'them', t: 'واخا، دقيقة', tr: 'wakha, dqiqa', de: 'Okay, eine Minute.' },
      { who: 'you', t: 'شحال خاصني نخلص؟', tr: 'shḥal khaṣṣni nkhelleṣ?', de: 'Wie viel muss ich zahlen?' },
    ],
  },
  {
    id: 'd-taxi', title: 'Im Petit Taxi', level: 'A2', situation: 'Du fährst mit dem Taxi zum Bahnhof.',
    lines: [
      { who: 'you', t: 'السلام، واش تقدر تديني للاگار؟', tr: 'salam, wash tqder tddini l-la-gar?', de: 'Hallo, kannst du mich zum Bahnhof bringen?' },
      { who: 'them', t: 'إيه، گلس', tr: 'iyeh, gles', de: 'Ja, steig ein.' },
      { who: 'you', t: 'شحال غادي ناخد الوقت؟', tr: 'shḥal ghadi nakhud l-weqt?', de: 'Wie lange dauert es?' },
      { who: 'them', t: 'شي عشر دقايق، إلا ما كانش الزحام', tr: 'shi ʿshr dqayeq, ila ma kansh z-zḥam', de: 'Etwa zehn Minuten, wenn kein Stau ist.' },
      { who: 'you', t: 'واخا. دور على ليمن هنا عافاك', tr: 'wakha. dur ʿla limen hna ʿafak', de: 'Okay. Bieg hier bitte rechts ab.' },
      { who: 'them', t: 'وصلنا. عشرين درهم', tr: 'wṣelna. ʿeshrin derhem', de: 'Wir sind da. Zwanzig Dirham.' },
      { who: 'you', t: 'تفضل. الله يعاونك', tr: 'tfeḍḍel. llah yʿawnek', de: 'Bitte schön. Gott helfe dir (Danke & alles Gute).' },
    ],
  },
  {
    id: 'd-souk', title: 'Handeln im Souk', level: 'A2', situation: 'Du willst eine Lederjacke kaufen.',
    lines: [
      { who: 'you', t: 'بشحال هاد الجاكيط؟', tr: 'bshḥal had l-jakiṭ?', de: 'Wie viel kostet diese Jacke?' },
      { who: 'them', t: 'خمسمية درهم، جلد مزيان', tr: 'khemsmya derhem, jeld mezyan', de: 'Fünfhundert Dirham, gutes Leder.' },
      { who: 'you', t: 'غالية بزاف! نعطيك تلتمية', tr: 'ghalya bezzaf! nʿṭik tlatmya', de: 'Viel zu teuer! Ich gebe dir dreihundert.' },
      { who: 'them', t: 'لا، ما يمكنش. ربعمية وخمسين', tr: 'la, ma ymkensh. rebʿmya w khamsin', de: 'Nein, das geht nicht. Vierhundertfünfzig.' },
      { who: 'you', t: 'ربعمية، وصافي', tr: 'rebʿmya, w safi', de: 'Vierhundert, und fertig.' },
      { who: 'them', t: 'واخا، على قبلك. بالصحة', tr: 'wakha, ʿla qblek. b-ṣṣḥa', de: 'Okay, für dich. Viel Freude damit!' },
    ],
  },
  {
    id: 'd-family', title: 'Über Familie sprechen', level: 'B1', situation: 'Bei einer Familie zum Essen eingeladen.',
    lines: [
      { who: 'them', t: 'كول، كول! ما تحشمش', tr: 'kul, kul! ma tḥshemsh', de: 'Iss, iss! Sei nicht schüchtern.' },
      { who: 'you', t: 'شكرا، الماكلة بنينة بزاف', tr: 'shukran, l-makla bnina bezzaf', de: 'Danke, das Essen ist sehr lecker.' },
      { who: 'them', t: 'واش عندك خوت؟', tr: 'wash ʿendek khut?', de: 'Hast du Geschwister?' },
      { who: 'you', t: 'إيه، عندي خويا وجوج خواتات', tr: 'iyeh, ʿendi khuya w juj khwatat', de: 'Ja, ich habe einen Bruder und zwei Schwestern.' },
      { who: 'them', t: 'وكيخدمو ولا كيقراو؟', tr: 'w kaykhdmu wla kayqraw?', de: 'Und arbeiten sie oder studieren sie?' },
      { who: 'you', t: 'خويا كيخدم، وخواتاتي باقي كيقراو', tr: 'khuya kaykhdem, w khwatati baqi kayqraw', de: 'Mein Bruder arbeitet, und meine Schwestern lernen noch.' },
      { who: 'them', t: 'الله يحفظهم', tr: 'llah yḥfeḍhum', de: 'Gott beschütze sie.' },
      { who: 'you', t: 'آمين، وبالصحة على هاد الماكلة', tr: 'amin, w b-ṣṣḥa ʿla had l-makla', de: 'Amen, und danke für dieses Essen.' },
    ],
  },
]
