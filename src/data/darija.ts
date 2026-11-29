import type { LanguagePack } from './types'

const darija: LanguagePack = {
  words: [
    { id: 'basics-1', cat: 'basics', de: 'Hallo', t: 'سلام', tr: 'salam' },
    { id: 'basics-2', cat: 'basics', de: 'Danke', t: 'شكرا', tr: 'shukran' },
    { id: 'basics-3', cat: 'basics', de: 'Bitte (Bitte um etwas)', t: 'عافاك', tr: 'ʿafak' },
    { id: 'basics-4', cat: 'basics', de: 'Ja', t: 'إيه', tr: 'iyeh', note: 'auch: wakha = okay' },
    { id: 'basics-5', cat: 'basics', de: 'Nein', t: 'لا', tr: 'la' },
    { id: 'basics-6', cat: 'basics', de: 'Tschüss', t: 'بسلامة', tr: 'bslama' },
    { id: 'basics-7', cat: 'basics', de: 'Wie geht’s? (zu einem Mann)', t: 'كيداير؟', tr: 'kidayr?', note: 'zu einer Frau: kidayra?' },
    { id: 'basics-8', cat: 'basics', de: 'Entschuldigung', t: 'سمح ليا', tr: 'smeḥ liya' },

    { id: 'people-1', cat: 'people', de: 'der Mann', t: 'راجل', tr: 'rajel' },
    { id: 'people-2', cat: 'people', de: 'die Frau', t: 'مرا', tr: 'mra' },
    { id: 'people-3', cat: 'people', de: 'das Kind', t: 'دري', tr: 'derri' },
    { id: 'people-4', cat: 'people', de: 'der Freund', t: 'صاحب', tr: 'ṣaḥb', note: 'mein Freund: ṣaḥbi' },
    { id: 'people-5', cat: 'people', de: 'die Familie', t: 'العائلة', tr: 'l-ʿaʾila' },
    { id: 'people-6', cat: 'people', de: 'die Mutter', t: 'الواليدة', tr: 'l-walida', note: 'locker auch: mama' },
    { id: 'people-7', cat: 'people', de: 'der Vater', t: 'الواليد', tr: 'l-walid' },
    { id: 'people-8', cat: 'people', de: 'der Bruder', t: 'خو', tr: 'khu' },

    { id: 'daily-1', cat: 'daily', de: 'das Haus', t: 'دار', tr: 'dar' },
    { id: 'daily-2', cat: 'daily', de: 'das Wasser', t: 'الما', tr: 'l-ma' },
    { id: 'daily-3', cat: 'daily', de: 'das Brot', t: 'الخبز', tr: 'l-khobz' },
    { id: 'daily-4', cat: 'daily', de: 'das Essen', t: 'الماكلة', tr: 'l-makla' },
    { id: 'daily-5', cat: 'daily', de: 'die Zeit', t: 'الوقت', tr: 'l-weqt' },
    { id: 'daily-6', cat: 'daily', de: 'der Tag', t: 'نهار', tr: 'nhar' },
    { id: 'daily-7', cat: 'daily', de: 'die Nacht', t: 'الليل', tr: 'l-lil' },
    { id: 'daily-8', cat: 'daily', de: 'die Arbeit', t: 'الخدمة', tr: 'l-khedma' },

    { id: 'verbs-1', cat: 'verbs', de: 'sprechen', t: 'هضر – كيهضر', tr: 'hder – kayhder', note: 'er sprach – er spricht' },
    { id: 'verbs-2', cat: 'verbs', de: 'gehen', t: 'مشى – كيمشي', tr: 'msha – kaymshi' },
    { id: 'verbs-3', cat: 'verbs', de: 'essen', t: 'كلا – كياكل', tr: 'kla – kayakul' },
    { id: 'verbs-4', cat: 'verbs', de: 'trinken', t: 'شرب – كيشرب', tr: 'shrab – kayshrab' },
    { id: 'verbs-5', cat: 'verbs', de: 'schreiben', t: 'كتب – كيكتب', tr: 'kteb – kayekteb' },
    { id: 'verbs-6', cat: 'verbs', de: 'lesen', t: 'قرا – كيقرا', tr: 'qra – kayqra' },
    { id: 'verbs-7', cat: 'verbs', de: 'verstehen', t: 'فهم – كيفهم', tr: 'fhem – kayfhem' },
    { id: 'verbs-8', cat: 'verbs', de: 'wollen', t: 'بغى – كيبغي', tr: 'bgha – kaybghi' },

    { id: 'numbers-1', cat: 'numbers', de: 'eins', t: 'واحد', tr: 'waḥed' },
    { id: 'numbers-2', cat: 'numbers', de: 'zwei', t: 'جوج', tr: 'juj' },
    { id: 'numbers-3', cat: 'numbers', de: 'drei', t: 'تلاتة', tr: 'tlata' },
    { id: 'numbers-4', cat: 'numbers', de: 'vier', t: 'ربعة', tr: 'rebʿa' },
    { id: 'numbers-5', cat: 'numbers', de: 'fünf', t: 'خمسة', tr: 'khamsa' },
    { id: 'numbers-6', cat: 'numbers', de: 'sechs', t: 'ستة', tr: 'setta' },
    { id: 'numbers-7', cat: 'numbers', de: 'sieben', t: 'سبعة', tr: 'sebʿa' },
    { id: 'numbers-8', cat: 'numbers', de: 'zehn', t: 'عشرة', tr: 'ʿashra' },

    { id: 'adj-1', cat: 'adj', de: 'groß', t: 'كبير', tr: 'kbir' },
    { id: 'adj-2', cat: 'adj', de: 'klein', t: 'صغير', tr: 'ṣghir' },
    { id: 'adj-3', cat: 'adj', de: 'gut', t: 'مزيان', tr: 'mezyan' },
    { id: 'adj-4', cat: 'adj', de: 'schlecht', t: 'خايب', tr: 'khayb' },
    { id: 'adj-5', cat: 'adj', de: 'schön', t: 'زوين', tr: 'zwin' },
    { id: 'adj-6', cat: 'adj', de: 'neu', t: 'جديد', tr: 'jdid' },
    { id: 'adj-7', cat: 'adj', de: 'alt (Dinge)', t: 'قديم', tr: 'qdim' },
    { id: 'adj-8', cat: 'adj', de: 'kalt', t: 'بارد', tr: 'bared' },
  ],

  grammar: [
    {
      id: 'pronouns',
      title: 'Personalpronomen',
      level: 'A1',
      summary: 'ana, nta, nti … – kurz, direkt und mit Unterschied zwischen „du“ (m) und „du“ (w).',
      rule: [
        'Wie im Hocharabischen gibt es nta (du, zu einem Mann) und nti (du, zu einer Frau).',
        'Im Plural gibt es keinen Unterschied zwischen männlich und weiblich: ntuma (ihr), huma (sie).',
        'ḥna (wir) beginnt mit dem gehauchten ḥ – nicht wie ein deutsches h.',
      ],
      table: {
        title: 'Die Pronomen in Darija',
        rows: [
          { person: 'ich', t: 'أنا', tr: 'ana' },
          { person: 'du (m)', t: 'نتا', tr: 'nta' },
          { person: 'du (w)', t: 'نتي', tr: 'nti' },
          { person: 'er', t: 'هو', tr: 'huwa' },
          { person: 'sie', t: 'هي', tr: 'hiya' },
          { person: 'wir', t: 'حنا', tr: 'ḥna' },
          { person: 'ihr', t: 'نتوما', tr: 'ntuma' },
          { person: 'sie (Pl.)', t: 'هوما', tr: 'huma' },
        ],
      },
      examples: [
        { t: 'أنا من ألمانيا', tr: 'ana men almanya', de: 'Ich bin aus Deutschland.' },
        { t: 'نتي مغربية؟', tr: 'nti meghribiya?', de: 'Bist du Marokkanerin?' },
      ],
      speak: [
        { t: 'أنا هنا', tr: 'ana hna', de: 'Ich bin hier.' },
        { t: 'حنا صحاب', tr: 'ḥna ṣḥab', de: 'Wir sind Freunde.' },
      ],
      quiz: [
        { q: '„du“ zu einer Frau heißt …', options: ['nta', 'nti', 'ntuma', 'hiya'], answer: 1, explain: 'nti = du (weiblich), nta = du (männlich).' },
        { q: 'Was bedeutet ḥna?', options: ['hier', 'wir', 'sie', 'ihr'], answer: 1, explain: 'ḥna (حنا) = wir. Achtung: hna (هنا) mit normalem h heißt „hier“.' },
        { q: 'ntuma bedeutet …', options: ['wir', 'sie', 'ihr', 'du'], answer: 2, explain: 'ntuma = ihr.' },
      ],
    },
    {
      id: 'present',
      title: 'Präsens mit ka-',
      level: 'A1',
      summary: 'Das wichtigste Muster in Darija: ka- + Verb = ich mache gerade / normalerweise.',
      rule: [
        'Vor das Verb kommt ka- (in manchen Regionen ta-): kanekteb = ich schreibe.',
        'Danach die Personen-Vorsilbe: n- (ich), t- (du / sie), y- (er) → kan-, kat-, kay-.',
        'Für „wir“, „ihr“ und „sie“ (Plural) kommt -u ans Ende: kanektbu, katektbu, kayektbu.',
        'Für „du“ (weiblich) kommt -i ans Ende: katektbi.',
      ],
      table: {
        title: 'كتب – schreiben (Präsens)',
        rows: [
          { person: 'ich', t: 'كنكتب', tr: 'kanekteb' },
          { person: 'du (m)', t: 'كتكتب', tr: 'katekteb' },
          { person: 'du (w)', t: 'كتكتبي', tr: 'katektbi' },
          { person: 'er', t: 'كيكتب', tr: 'kayekteb' },
          { person: 'sie', t: 'كتكتب', tr: 'katekteb' },
          { person: 'wir', t: 'كنكتبو', tr: 'kanektbu' },
          { person: 'ihr', t: 'كتكتبو', tr: 'katektbu' },
          { person: 'sie (Pl.)', t: 'كيكتبو', tr: 'kayektbu' },
        ],
      },
      examples: [
        { t: 'كنشرب أتاي كل نهار', tr: 'kanshrab atay kull nhar', de: 'Ich trinke jeden Tag Tee.' },
        { t: 'كيهضر بالدارجة', tr: 'kayhder b-darija', de: 'Er spricht Darija.' },
      ],
      speak: [
        { t: 'كنهضر شوية دالدارجة', tr: 'kanhder shwiya d-darija', de: 'Ich spreche ein bisschen Darija.' },
        { t: 'كتفهم؟', tr: 'katfhem?', de: 'Verstehst du?' },
      ],
      quiz: [
        { q: '„Ich trinke“ heißt …', options: ['kayshrab', 'kanshrab', 'katshrab', 'shrabt'], answer: 1, explain: 'kan- steht für „ich“.' },
        { q: 'Welche Vorsilbe gehört zu „er“?', options: ['kan-', 'kat-', 'kay-', 'ma-'], answer: 2, explain: 'kayekteb = er schreibt.' },
        { q: '„Wir schreiben“ =', options: ['kanekteb', 'kanektbu', 'katektbu', 'kayektbu'], answer: 1, explain: 'kan- (wir/ich) + -u am Ende für den Plural.' },
      ],
    },
    {
      id: 'past',
      title: 'Vergangenheit',
      level: 'A2',
      summary: 'Endungen zeigen die Person: ktebt, ktebti, kteb, ketbat …',
      rule: [
        'Grundform ist die er-Form: kteb (er schrieb).',
        'Endungen: -t (ich), -ti (du – für Mann UND Frau), -at (sie), -na (wir), -tu (ihr), -u (sie Pl.).',
        'Bei -at und -u verschiebt sich der Vokal: kteb → ketbat, ketbu.',
      ],
      table: {
        title: 'كتب – schreiben (Vergangenheit)',
        rows: [
          { person: 'ich', t: 'كتبت', tr: 'ktebt' },
          { person: 'du', t: 'كتبتي', tr: 'ktebti' },
          { person: 'er', t: 'كتب', tr: 'kteb' },
          { person: 'sie', t: 'كتبات', tr: 'ketbat' },
          { person: 'wir', t: 'كتبنا', tr: 'ktebna' },
          { person: 'ihr', t: 'كتبتو', tr: 'ktebtu' },
          { person: 'sie (Pl.)', t: 'كتبو', tr: 'ketbu' },
        ],
      },
      examples: [
        { t: 'مشيت للسوق', tr: 'mshit l-suq', de: 'Ich bin zum Markt gegangen.' },
        { t: 'شربات أتاي', tr: 'shrbat atay', de: 'Sie hat Tee getrunken.' },
      ],
      speak: [
        { t: 'فهمت', tr: 'fhemt', de: 'Ich habe verstanden.' },
        { t: 'كلينا مزيان', tr: 'klina mezyan', de: 'Wir haben gut gegessen.' },
      ],
      quiz: [
        { q: '„Ich habe geschrieben“ =', options: ['kteb', 'ktebt', 'ktebna', 'ketbu'], answer: 1, explain: '-t steht für „ich“.' },
        { q: 'ktebti sagt man zu …', options: ['nur Männern', 'nur Frauen', 'Mann und Frau', 'einer Gruppe'], answer: 2, explain: 'In der Vergangenheit ist -ti für beide gleich.' },
      ],
    },
    {
      id: 'negation',
      title: 'Verneinung: ma … sh',
      level: 'A2',
      summary: 'Das Verb wird eingerahmt: ma + Verb + sh. Für Nomen und Adjektive: mashi.',
      rule: [
        'ma vor das Verb, -sh dahinter: kanfhem → ma-kanfhemsh (ich verstehe nicht).',
        'Das gilt auch in der Vergangenheit: fhemt → ma-fhemtsh (ich habe nicht verstanden).',
        'Vor Nomen, Adjektiven und Ortsangaben benutzt man mashi: mashi mezyan = nicht gut.',
      ],
      examples: [
        { t: 'ما كنفهمش', tr: 'ma-kanfhemsh', de: 'Ich verstehe nicht.' },
        { t: 'ما مشيتش', tr: 'ma-mshitsh', de: 'Ich bin nicht gegangen.' },
        { t: 'ماشي مشكل', tr: 'mashi mushkil', de: 'Kein Problem.' },
      ],
      speak: [
        { t: 'ما فهمتش', tr: 'ma-fhemtsh', de: 'Ich habe nicht verstanden.' },
        { t: 'ماشي دابا', tr: 'mashi daba', de: 'Nicht jetzt.' },
      ],
      quiz: [
        { q: '„Ich verstehe nicht“ =', options: ['ma kanfhem', 'ma-kanfhemsh', 'mashi kanfhem', 'la kanfhem'], answer: 1, explain: 'ma + Verb + sh.' },
        { q: '„nicht gut“ heißt …', options: ['ma mezyansh', 'mashi mezyan', 'la mezyan', 'mezyan sh'], answer: 1, explain: 'Adjektive verneint man mit mashi.' },
      ],
    },
    {
      id: 'want-future',
      title: 'Wollen & Zukunft: bghit, ghadi',
      level: 'A2',
      summary: 'bghit + Verb (ich will …) und ghadi + Verb (ich werde …) – im Alltag überall.',
      rule: [
        'bgha steht in der Vergangenheitsform, bedeutet aber „wollen“ JETZT: bghit = ich will.',
        'Nach bghit folgt das Verb ohne ka-: bghit nshrab (ich will trinken) – nicht bghit kanshrab.',
        'Zukunft: ghadi + Verb ohne ka-: ghadi nmshi = ich werde gehen.',
      ],
      table: {
        title: 'بغى – wollen',
        rows: [
          { person: 'ich', t: 'بغيت', tr: 'bghit' },
          { person: 'du', t: 'بغيتي', tr: 'bghiti' },
          { person: 'er', t: 'بغى', tr: 'bgha' },
          { person: 'sie', t: 'بغات', tr: 'bghat' },
          { person: 'wir', t: 'بغينا', tr: 'bghina' },
          { person: 'ihr', t: 'بغيتو', tr: 'bghitu' },
          { person: 'sie (Pl.)', t: 'بغاو', tr: 'bghaw' },
        ],
      },
      examples: [
        { t: 'بغيت نشرب أتاي', tr: 'bghit nshrab atay', de: 'Ich will Tee trinken.' },
        { t: 'غادي نمشيو للسوق', tr: 'ghadi nmshiw l-suq', de: 'Wir gehen (gleich) zum Markt.' },
      ],
      speak: [
        { t: 'شنو بغيتي؟', tr: 'shnu bghiti?', de: 'Was willst du?' },
        { t: 'غادي نرجع دابا', tr: 'ghadi nrjeʿ daba', de: 'Ich komme gleich zurück.' },
      ],
      quiz: [
        { q: '„Ich will essen“ =', options: ['bghit kanakul', 'bghit nakul', 'kanbghi kanakul', 'ghadi kla'], answer: 1, explain: 'Nach bghit kommt das Verb ohne ka-.' },
        { q: 'Was bedeutet ghadi nmshi?', options: ['Ich bin gegangen', 'Ich werde gehen', 'Ich gehe nicht', 'Geh!'], answer: 1, explain: 'ghadi + Verb = Zukunft.' },
      ],
    },
    {
      id: 'questions',
      title: 'Fragewörter & Bindewörter',
      level: 'A1',
      summary: 'shnu, fin, imta, ʿlash … plus w, wla, walakin – das Gerüst für jedes Gespräch.',
      rule: [
        'Fragewörter stehen am Satzanfang: fin l-qahwa? = Wo ist das Café?',
        'Bindewörter: w (und), wla (oder), walakin (aber), ḥit (weil).',
        'Ja/Nein-Fragen stellt man nur mit der Stimme: katfhem? (Stimme hoch) = Verstehst du?',
      ],
      table: {
        title: 'Fragewörter',
        rows: [
          { person: 'was', t: 'شنو', tr: 'shnu' },
          { person: 'wo', t: 'فين', tr: 'fin' },
          { person: 'wann', t: 'إمتى', tr: 'imta' },
          { person: 'warum', t: 'علاش', tr: 'ʿlash' },
          { person: 'wer', t: 'شكون', tr: 'shkun' },
          { person: 'wie', t: 'كيفاش', tr: 'kifash' },
          { person: 'wie viel', t: 'بشحال', tr: 'bshḥal' },
        ],
      },
      examples: [
        { t: 'بشحال هادا؟', tr: 'bshḥal hada?', de: 'Wie viel kostet das?' },
        { t: 'أتاي ولا قهوة؟', tr: 'atay wla qahwa?', de: 'Tee oder Kaffee?' },
      ],
      speak: [
        { t: 'فين ساكن؟', tr: 'fin saken?', de: 'Wo wohnst du? (zu einem Mann)' },
        { t: 'علاش؟', tr: 'ʿlash?', de: 'Warum?' },
      ],
      quiz: [
        { q: 'Was bedeutet fin?', options: ['wann', 'wo', 'wer', 'was'], answer: 1, explain: 'fin = wo.' },
        { q: '„oder“ heißt …', options: ['w', 'walakin', 'wla', 'ḥit'], answer: 2, explain: 'wla = oder.' },
        { q: 'Wie fragt man „Wie viel kostet das?“', options: ['shnu hada?', 'bshḥal hada?', 'fin hada?', 'kifash hada?'], answer: 1, explain: 'bshḥal = wie viel.' },
      ],
    },
  ],

  build: [
    { id: 'b1', de: 'Ich spreche ein bisschen Darija.', tokens: [{ t: 'كنهضر', tr: 'kanhder' }, { t: 'شوية', tr: 'shwiya' }, { t: 'دالدارجة', tr: 'd-darija' }] },
    { id: 'b2', de: 'Wo ist das Café?', tokens: [{ t: 'فين', tr: 'fin' }, { t: 'القهوة؟', tr: 'l-qahwa?' }] },
    { id: 'b3', de: 'Ich will Tee trinken.', tokens: [{ t: 'بغيت', tr: 'bghit' }, { t: 'نشرب', tr: 'nshrab' }, { t: 'أتاي', tr: 'atay' }] },
    { id: 'b4', de: 'Ich habe nicht verstanden.', tokens: [{ t: 'ما', tr: 'ma' }, { t: 'فهمتش', tr: 'fhemtsh' }] },
    { id: 'b5', de: 'Wie viel kostet das?', tokens: [{ t: 'بشحال', tr: 'bshḥal' }, { t: 'هادا؟', tr: 'hada?' }] },
    { id: 'b6', de: 'Wie heißt du?', tokens: [{ t: 'شنو', tr: 'shnu' }, { t: 'سميتك؟', tr: 'smitek?' }] },
    { id: 'b7', de: 'Das Essen ist sehr gut.', tokens: [{ t: 'الماكلة', tr: 'l-makla' }, { t: 'مزيانة', tr: 'mezyana' }, { t: 'بزاف', tr: 'bezzaf' }] },
    { id: 'b8', de: 'Wir gehen zum Markt.', tokens: [{ t: 'غادي', tr: 'ghadi' }, { t: 'نمشيو', tr: 'nmshiw' }, { t: 'للسوق', tr: 'l-suq' }] },
  ],
  distractors: [
    { t: 'كاين', tr: 'kayn' },
    { t: 'ماشي', tr: 'mashi' },
    { t: 'ديال', tr: 'dyal' },
    { t: 'كيشرب', tr: 'kayshrab' },
  ],

  errors: [
    { id: 'e1', tokens: [{ t: 'أنا', tr: 'ana' }, { t: 'كيشرب', tr: 'kayshrab' }, { t: 'أتاي', tr: 'atay' }], wrong: 1, fix: { t: 'كنشرب', tr: 'kanshrab' }, de: 'Ich trinke Tee.', explain: 'Bei „ich“ heißt die Vorsilbe kan-, nicht kay- (das ist „er“).' },
    { id: 'e2', tokens: [{ t: 'هي', tr: 'hiya' }, { t: 'كياكل', tr: 'kayakul' }], wrong: 1, fix: { t: 'كتاكل', tr: 'katakul' }, de: 'Sie isst.', explain: 'Bei „sie“ (Singular) heißt die Vorsilbe kat-.' },
    { id: 'e3', tokens: [{ t: 'حنا', tr: 'ḥna' }, { t: 'كنشرب', tr: 'kanshrab' }, { t: 'الما', tr: 'l-ma' }], wrong: 1, fix: { t: 'كنشربو', tr: 'kanshrbu' }, de: 'Wir trinken Wasser.', explain: 'Für „wir“ braucht das Verb die Endung -u.' },
    { id: 'e4', tokens: [{ t: 'هاد', tr: 'had' }, { t: 'الماكلة', tr: 'l-makla' }, { t: 'ماشي', tr: 'mashi' }, { t: 'مزيان', tr: 'mezyan' }], wrong: 3, fix: { t: 'مزيانة', tr: 'mezyana' }, de: 'Dieses Essen ist nicht gut.', explain: 'makla ist weiblich, also auch das Adjektiv: mezyana.' },
    { id: 'e5', tokens: [{ t: 'بغيت', tr: 'bghit' }, { t: 'كنشرب', tr: 'kanshrab' }, { t: 'أتاي', tr: 'atay' }], wrong: 1, fix: { t: 'نشرب', tr: 'nshrab' }, de: 'Ich will Tee trinken.', explain: 'Nach bghit steht das Verb ohne ka-.' },
  ],

  combine: [
    {
      id: 'drink', de: 'trinken',
      forms: [
        { t: 'أنا كنشرب', tr: 'ana kanshrab' }, { t: 'نتا كتشرب', tr: 'nta katshrab' }, { t: 'هو كيشرب', tr: 'huwa kayshrab' },
        { t: 'هي كتشرب', tr: 'hiya katshrab' }, { t: 'حنا كنشربو', tr: 'ḥna kanshrbu' }, { t: 'نتوما كتشربو', tr: 'ntuma katshrbu' },
        { t: 'هوما كيشربو', tr: 'huma kayshrbu' },
      ],
      objects: [{ t: 'الما', tr: 'l-ma', de: 'Wasser' }, { t: 'أتاي', tr: 'atay', de: 'Tee' }, { t: 'القهوة', tr: 'l-qahwa', de: 'Kaffee' }],
    },
    {
      id: 'eat', de: 'essen',
      forms: [
        { t: 'أنا كناكل', tr: 'ana kanakul' }, { t: 'نتا كتاكل', tr: 'nta katakul' }, { t: 'هو كياكل', tr: 'huwa kayakul' },
        { t: 'هي كتاكل', tr: 'hiya katakul' }, { t: 'حنا كناكلو', tr: 'ḥna kanaklu' }, { t: 'نتوما كتاكلو', tr: 'ntuma kataklu' },
        { t: 'هوما كياكلو', tr: 'huma kayaklu' },
      ],
      objects: [{ t: 'الخبز', tr: 'l-khobz', de: 'Brot' }, { t: 'الطاجين', tr: 't-ṭajin', de: 'Tajine' }, { t: 'الكسكس', tr: 'l-kuskus', de: 'Couscous' }],
    },
    {
      id: 'speak', de: 'sprechen',
      forms: [
        { t: 'أنا كنهضر', tr: 'ana kanhder' }, { t: 'نتا كتهضر', tr: 'nta kathder' }, { t: 'هو كيهضر', tr: 'huwa kayhder' },
        { t: 'هي كتهضر', tr: 'hiya kathder' }, { t: 'حنا كنهضرو', tr: 'ḥna kanhedru' }, { t: 'نتوما كتهضرو', tr: 'ntuma kathedru' },
        { t: 'هوما كيهضرو', tr: 'huma kayhedru' },
      ],
      objects: [{ t: 'بالدارجة', tr: 'b-darija', de: 'Darija' }, { t: 'بالعربية', tr: 'b-l-ʿarabiya', de: 'Arabisch' }, { t: 'بالفرنسية', tr: 'b-l-fransawiya', de: 'Französisch' }],
    },
  ],

  explanations: [
    { q: 'Was ist der Unterschied zwischen Darija und Fuṣḥā?', a: 'Darija ist das gesprochene Arabisch in Marokko. Es hat viele kurze Vokale verloren, Wörter aus dem Amazigh (Berberisch), Französischen und Spanischen übernommen und eigene Formen wie ka- im Präsens. Fuṣḥā ist die Hochsprache für Schrift und Medien.' },
    { q: 'Warum schreibt man Darija auch mit lateinischen Buchstaben?', a: 'Darija hat keine feste Rechtschreibung. Im Chat schreiben viele mit lateinischen Buchstaben und Zahlen: 3 = ʿ (ʿAin), 7 = ḥ, 9 = q. Parlix zeigt dir beides: arabische Schrift und Umschrift.' },
    { q: 'Was heißt „wakha“ und „safi“?', a: 'wakha = okay, einverstanden. safi = genug / fertig / gut so. Beide hörst du in Marokko ständig – perfekte Wörter für deine ersten Gespräche.' },
    { q: 'Wie verstehe ich die vielen Konsonanten?', a: 'Darija lässt kurze Vokale oft weg: ktab (Buch), mshit (ich ging). Sprich die Konsonanten einfach direkt hintereinander, ohne ein deutsches „e“ dazwischenzuschieben – das klingt sofort natürlicher.' },
  ],
}

export default darija
