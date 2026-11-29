import type { LanguagePack } from './types'

const fr: LanguagePack = {
  words: [
    { id: 'basics-1', cat: 'basics', de: 'Hallo / Guten Tag', t: 'Bonjour' },
    { id: 'basics-2', cat: 'basics', de: 'Danke', t: 'Merci' },
    { id: 'basics-3', cat: 'basics', de: 'Bitte (Bitte um etwas)', t: "S'il te plaît", note: 'höflich / zu mehreren: s’il vous plaît' },
    { id: 'basics-4', cat: 'basics', de: 'Ja', t: 'Oui' },
    { id: 'basics-5', cat: 'basics', de: 'Nein', t: 'Non' },
    { id: 'basics-6', cat: 'basics', de: 'Auf Wiedersehen', t: 'Au revoir' },
    { id: 'basics-7', cat: 'basics', de: 'Wie geht es dir?', t: 'Comment ça va ?' },
    { id: 'basics-8', cat: 'basics', de: 'Entschuldigung', t: 'Pardon' },

    { id: 'people-1', cat: 'people', de: 'der Mann', t: "l'homme" },
    { id: 'people-2', cat: 'people', de: 'die Frau', t: 'la femme' },
    { id: 'people-3', cat: 'people', de: 'das Kind', t: "l'enfant" },
    { id: 'people-4', cat: 'people', de: 'der Freund', t: "l'ami" },
    { id: 'people-5', cat: 'people', de: 'die Familie', t: 'la famille' },
    { id: 'people-6', cat: 'people', de: 'die Mutter', t: 'la mère' },
    { id: 'people-7', cat: 'people', de: 'der Vater', t: 'le père' },
    { id: 'people-8', cat: 'people', de: 'der Bruder', t: 'le frère' },

    { id: 'daily-1', cat: 'daily', de: 'das Haus', t: 'la maison' },
    { id: 'daily-2', cat: 'daily', de: 'das Wasser', t: "l'eau", note: 'weiblich: la eau → l’eau' },
    { id: 'daily-3', cat: 'daily', de: 'das Brot', t: 'le pain' },
    { id: 'daily-4', cat: 'daily', de: 'das Essen', t: 'la nourriture' },
    { id: 'daily-5', cat: 'daily', de: 'die Zeit', t: 'le temps' },
    { id: 'daily-6', cat: 'daily', de: 'der Tag', t: 'le jour' },
    { id: 'daily-7', cat: 'daily', de: 'die Nacht', t: 'la nuit' },
    { id: 'daily-8', cat: 'daily', de: 'die Arbeit', t: 'le travail' },

    { id: 'verbs-1', cat: 'verbs', de: 'sprechen', t: 'parler' },
    { id: 'verbs-2', cat: 'verbs', de: 'gehen', t: 'aller' },
    { id: 'verbs-3', cat: 'verbs', de: 'essen', t: 'manger' },
    { id: 'verbs-4', cat: 'verbs', de: 'trinken', t: 'boire' },
    { id: 'verbs-5', cat: 'verbs', de: 'schreiben', t: 'écrire' },
    { id: 'verbs-6', cat: 'verbs', de: 'lesen', t: 'lire' },
    { id: 'verbs-7', cat: 'verbs', de: 'verstehen', t: 'comprendre' },
    { id: 'verbs-8', cat: 'verbs', de: 'wollen', t: 'vouloir' },

    { id: 'numbers-1', cat: 'numbers', de: 'eins', t: 'un' },
    { id: 'numbers-2', cat: 'numbers', de: 'zwei', t: 'deux' },
    { id: 'numbers-3', cat: 'numbers', de: 'drei', t: 'trois' },
    { id: 'numbers-4', cat: 'numbers', de: 'vier', t: 'quatre' },
    { id: 'numbers-5', cat: 'numbers', de: 'fünf', t: 'cinq' },
    { id: 'numbers-6', cat: 'numbers', de: 'sechs', t: 'six' },
    { id: 'numbers-7', cat: 'numbers', de: 'sieben', t: 'sept' },
    { id: 'numbers-8', cat: 'numbers', de: 'zehn', t: 'dix' },

    { id: 'adj-1', cat: 'adj', de: 'groß', t: 'grand' },
    { id: 'adj-2', cat: 'adj', de: 'klein', t: 'petit' },
    { id: 'adj-3', cat: 'adj', de: 'gut', t: 'bon' },
    { id: 'adj-4', cat: 'adj', de: 'schlecht', t: 'mauvais' },
    { id: 'adj-5', cat: 'adj', de: 'schön', t: 'beau' },
    { id: 'adj-6', cat: 'adj', de: 'neu', t: 'nouveau' },
    { id: 'adj-7', cat: 'adj', de: 'alt', t: 'vieux' },
    { id: 'adj-8', cat: 'adj', de: 'kalt', t: 'froid' },
  ],

  grammar: [
    {
      id: 'pronouns',
      title: 'Personalpronomen',
      level: 'A1',
      summary: 'je, tu, il, elle … – und warum man im Alltag „on“ statt „nous“ hört.',
      rule: [
        'tu benutzt du mit Freunden und Familie, vous ist höflich oder für mehrere Personen.',
        'Im gesprochenen Französisch sagt man statt nous sehr oft on: on y va = wir gehen.',
        'je wird vor Vokal zu j’: j’ai, j’aime.',
      ],
      table: {
        title: 'Die Subjektpronomen',
        rows: [
          { person: 'ich', t: 'je' }, { person: 'du', t: 'tu' }, { person: 'er', t: 'il' }, { person: 'sie', t: 'elle' },
          { person: 'wir', t: 'nous / on' }, { person: 'ihr / Sie', t: 'vous' }, { person: 'sie (m / gemischt)', t: 'ils' }, { person: 'sie (w)', t: 'elles' },
        ],
      },
      examples: [
        { t: 'Tu es allemand ?', de: 'Bist du Deutscher?' },
        { t: 'On mange ensemble ?', de: 'Essen wir zusammen?' },
      ],
      speak: [
        { t: 'Je suis allemand.', de: 'Ich bin Deutscher.' },
        { t: 'Vous parlez allemand ?', de: 'Sprechen Sie Deutsch?' },
      ],
      quiz: [
        { q: 'Welches Pronomen ist höflich?', options: ['tu', 'vous', 'on', 'il'], answer: 1, explain: 'vous ist die höfliche Form (und „ihr“).' },
        { q: 'Was hört man im Alltag oft statt „nous“?', options: ['vous', 'ils', 'on', 'je'], answer: 2, explain: 'on y va, on mange … – on ersetzt nous im gesprochenen Französisch.' },
        { q: 'Für eine gemischte Gruppe sagt man …', options: ['elles', 'ils', 'on', 'nous'], answer: 1, explain: 'Sobald ein Mann dabei ist, heißt es ils.' },
      ],
    },
    {
      id: 'etre-avoir',
      title: 'Konjugation: être & avoir',
      level: 'A1',
      summary: 'Die zwei wichtigsten Verben – du brauchst sie in fast jedem Satz.',
      rule: [
        'être = sein, avoir = haben. Beide sind unregelmäßig – am besten laut auswendig lernen.',
        'Viele deutsche „sein“-Sätze sind im Französischen „haben“: J’ai faim (Ich habe Hunger), J’ai 20 ans (Ich bin 20).',
        'Aussprache: ils sont [il sɔ̃] und ils ont [il zɔ̃] klingen ähnlich – achte auf das gesummte z.',
      ],
      table: {
        title: 'être – sein',
        rows: [
          { person: 'ich', t: 'je suis' }, { person: 'du', t: 'tu es' }, { person: 'er / sie', t: 'il / elle est' },
          { person: 'wir', t: 'nous sommes' }, { person: 'ihr', t: 'vous êtes' }, { person: 'sie', t: 'ils / elles sont' },
        ],
      },
      examples: [
        { t: "J'ai faim.", de: 'Ich habe Hunger.' },
        { t: 'Nous avons le temps.', de: 'Wir haben Zeit.' },
        { t: 'Ils ont deux enfants.', de: 'Sie haben zwei Kinder.' },
      ],
      speak: [
        { t: 'Je suis content.', de: 'Ich bin froh.' },
        { t: "J'ai vingt ans.", de: 'Ich bin zwanzig.' },
      ],
      quiz: [
        { q: '„Wir sind“ heißt …', options: ['nous avons', 'nous sommes', 'nous êtes', 'nous sont'], answer: 1, explain: 'nous sommes – unregelmäßig!' },
        { q: '„Ich habe Hunger“ =', options: ['Je suis faim', "J'ai faim", 'Je fais faim', 'Je faim'], answer: 1, explain: 'Hunger, Durst und Alter drückt man mit avoir aus.' },
        { q: 'Welche Form passt: „Ils ___ deux enfants.“', options: ['a', 'sont', 'ont', 'avez'], answer: 2, explain: 'avoir: ils ont.' },
      ],
    },
    {
      id: 'er-verbs',
      title: 'Präsens: Verben auf -er',
      level: 'A1',
      summary: '90 % aller französischen Verben gehen wie parler – lerne das Muster einmal.',
      rule: [
        'Stamm + Endung: parl- + -e, -es, -e, -ons, -ez, -ent.',
        'Wichtig zum Sprechen: je parle, tu parles, il parle und ils parlent klingen GLEICH [paʁl]. Die Endungen -es und -ent sind stumm.',
        'Nur nous parlons und vous parlez hört man anders.',
      ],
      table: {
        title: 'parler – sprechen',
        rows: [
          { person: 'ich', t: 'je parle' }, { person: 'du', t: 'tu parles' }, { person: 'er / sie', t: 'il / elle parle' },
          { person: 'wir', t: 'nous parlons' }, { person: 'ihr', t: 'vous parlez' }, { person: 'sie', t: 'ils / elles parlent' },
        ],
      },
      examples: [
        { t: 'Je parle un peu français.', de: 'Ich spreche ein bisschen Französisch.' },
        { t: 'Nous mangeons à midi.', de: 'Wir essen mittags.' },
      ],
      speak: [
        { t: "J'aime la musique.", de: 'Ich mag Musik.' },
        { t: 'Vous habitez où ?', de: 'Wo wohnen Sie?' },
      ],
      quiz: [
        { q: '„Wir sprechen“ =', options: ['nous parle', 'nous parlez', 'nous parlons', 'nous parlent'], answer: 2, explain: 'Endung -ons bei nous.' },
        { q: 'Welche Formen klingen gleich?', options: ['parle / parlons', 'parles / parlent', 'parlez / parlons', 'parle / parlez'], answer: 1, explain: '-es und -ent sind stumm: tu parles und ils parlent klingen wie [paʁl].' },
        { q: '„Ihr esst“ =', options: ['vous mangez', 'vous mangent', 'vous mangeons', 'vous manges'], answer: 0, explain: 'vous + -ez.' },
      ],
    },
    {
      id: 'aller',
      title: 'aller & Futur proche',
      level: 'A2',
      summary: 'Mit aller + Infinitiv sprichst du über die Zukunft – die einfachste Zukunftsform.',
      rule: [
        'aller (gehen) ist unregelmäßig: je vais, tu vas, il va, nous allons, vous allez, ils vont.',
        'Futur proche = aller + Infinitiv: Je vais manger = Ich werde essen / Ich esse gleich.',
        'Im Gespräch benutzt man das Futur proche viel häufiger als das „echte“ Futur.',
      ],
      table: {
        title: 'aller – gehen',
        rows: [
          { person: 'ich', t: 'je vais' }, { person: 'du', t: 'tu vas' }, { person: 'er / sie', t: 'il / elle va' },
          { person: 'wir', t: 'nous allons' }, { person: 'ihr', t: 'vous allez' }, { person: 'sie', t: 'ils / elles vont' },
        ],
      },
      examples: [
        { t: 'Nous allons au cinéma ce soir.', de: 'Wir gehen heute Abend ins Kino.' },
        { t: 'Je vais apprendre le français.', de: 'Ich werde Französisch lernen.' },
      ],
      speak: [
        { t: 'Tu vas bien ?', de: 'Geht es dir gut?' },
        { t: 'On va manger ?', de: 'Gehen wir essen?' },
      ],
      quiz: [
        { q: '„Sie gehen“ (Plural) =', options: ['ils allent', 'ils vont', 'ils vas', 'ils allez'], answer: 1, explain: 'aller ist unregelmäßig: ils vont.' },
        { q: 'Futur proche von „Ich esse“:', options: ['Je mangerai', 'Je vais manger', "J'ai mangé", 'Je vais mange'], answer: 1, explain: 'aller (konjugiert) + Infinitiv.' },
      ],
    },
    {
      id: 'negation',
      title: 'Verneinung: ne … pas',
      level: 'A1',
      summary: 'Das Verb steht zwischen ne und pas – beim Sprechen fällt ne oft weg.',
      rule: [
        'ne + Verb + pas: Je ne parle pas. Vor Vokal wird ne zu n’: Je n’aime pas.',
        'Gesprochen lässt man ne meistens weg: Je sais pas, C’est pas grave.',
        'Weitere: ne … jamais (nie), ne … plus (nicht mehr), ne … rien (nichts).',
      ],
      examples: [
        { t: 'Il ne comprend pas.', de: 'Er versteht nicht.' },
        { t: "Je n'aime pas le café.", de: 'Ich mag keinen Kaffee.' },
        { t: "C'est pas grave.", de: 'Nicht schlimm. (Umgangssprache)' },
      ],
      speak: [
        { t: 'Je ne comprends pas.', de: 'Ich verstehe nicht.' },
        { t: 'Je sais pas.', de: 'Weiß ich nicht. (locker)' },
      ],
      quiz: [
        { q: 'Wo steht das Verb?', options: ['vor ne', 'zwischen ne und pas', 'nach pas', 'egal'], answer: 1, explain: 'ne + Verb + pas.' },
        { q: '„Ich mag nicht“ korrekt geschrieben:', options: ['Je ne aime pas', "Je n'aime pas", 'Je aime ne pas', "Je n'aime"], answer: 1, explain: 'Vor Vokal: n’.' },
      ],
    },
    {
      id: 'questions',
      title: 'Satzbau & Fragen',
      level: 'A2',
      summary: 'Drei Arten zu fragen – vom lockeren Gespräch bis zum Formellen.',
      rule: [
        'Normaler Satzbau: Subjekt – Verb – Objekt, wie im Deutschen: Je mange une pomme.',
        'Gesprochen fragt man meist nur mit der Stimme: Tu parles français ? (Stimme geht hoch).',
        'Neutral: Est-ce que tu parles français ? – Formell: Parles-tu français ?',
        'Fragewörter stehen im Alltag oft am Ende: Tu habites où ? Ça coûte combien ?',
      ],
      examples: [
        { t: 'Est-ce que tu as faim ?', de: 'Hast du Hunger?' },
        { t: 'Comment tu t’appelles ?', de: 'Wie heißt du?' },
        { t: 'Où est la gare ?', de: 'Wo ist der Bahnhof?' },
      ],
      speak: [
        { t: 'Ça coûte combien ?', de: 'Wie viel kostet das?' },
        { t: 'Tu viens avec moi ?', de: 'Kommst du mit?' },
      ],
      quiz: [
        { q: 'Welche Frage ist am lockersten?', options: ['Parlez-vous français ?', 'Est-ce que vous parlez français ?', 'Tu parles français ?', 'Parles-tu français ?'], answer: 2, explain: 'Nur Intonation – so fragt man im Alltag.' },
        { q: '„Wo wohnst du?“ (umgangssprachlich)', options: ['Tu habites où ?', 'Où tu habites est-ce ?', 'Habites où tu ?', 'Où habiter tu ?'], answer: 0, explain: 'Fragewort am Ende ist im gesprochenen Französisch sehr häufig.' },
      ],
    },
    {
      id: 'conjunctions',
      title: 'Bindewörter (Konjunktionen)',
      level: 'A1',
      summary: 'et, mais, parce que, donc – damit wird aus Wörtern ein Gespräch.',
      rule: [
        'et (und), ou (oder), mais (aber), parce que (weil), donc (also), alors (dann / also).',
        'Nach parce que bleibt die Wortstellung normal – anders als bei „weil“ im Deutschen.',
        'alors und bon sind typische Füllwörter beim Sprechen: Bon, alors …',
      ],
      table: {
        title: 'Wichtige Bindewörter',
        rows: [
          { person: 'und', t: 'et' }, { person: 'oder', t: 'ou' }, { person: 'aber', t: 'mais' },
          { person: 'weil', t: 'parce que' }, { person: 'also', t: 'donc' }, { person: 'dann / also', t: 'alors' },
        ],
      },
      examples: [
        { t: 'Je reste parce que je suis fatigué.', de: 'Ich bleibe, weil ich müde bin.' },
        { t: 'Il pleut, donc on reste ici.', de: 'Es regnet, also bleiben wir hier.' },
      ],
      speak: [
        { t: 'Thé ou café ?', de: 'Tee oder Kaffee?' },
      ],
      quiz: [
        { q: 'Was bedeutet „mais“?', options: ['und', 'aber', 'oder', 'weil'], answer: 1, explain: 'mais = aber.' },
        { q: 'Wortstellung nach „parce que“:', options: ['Verb am Ende', 'normal: Subjekt – Verb', 'Verb zuerst', 'ohne Subjekt'], answer: 1, explain: 'parce que je suis fatigué – ganz normale Wortstellung.' },
      ],
    },
  ],

  build: [
    { id: 'b1', de: 'Ich spreche ein bisschen Französisch.', tokens: [{ t: 'Je' }, { t: 'parle' }, { t: 'un' }, { t: 'peu' }, { t: 'français' }] },
    { id: 'b2', de: 'Wo ist der Bahnhof?', tokens: [{ t: 'Où' }, { t: 'est' }, { t: 'la' }, { t: 'gare ?' }] },
    { id: 'b3', de: 'Ich hätte gern einen Kaffee, bitte.', tokens: [{ t: 'Je' }, { t: 'voudrais' }, { t: 'un' }, { t: 'café,' }, { t: "s'il vous plaît" }] },
    { id: 'b4', de: 'Wir gehen heute Abend ins Kino.', tokens: [{ t: 'Nous' }, { t: 'allons' }, { t: 'au' }, { t: 'cinéma' }, { t: 'ce' }, { t: 'soir' }] },
    { id: 'b5', de: 'Er versteht nicht.', tokens: [{ t: 'Il' }, { t: 'ne' }, { t: 'comprend' }, { t: 'pas' }] },
    { id: 'b6', de: 'Wie heißt du?', tokens: [{ t: 'Comment' }, { t: 'tu' }, { t: "t'appelles ?" }] },
    { id: 'b7', de: 'Ich habe Hunger.', tokens: [{ t: "J'ai" }, { t: 'faim' }] },
    { id: 'b8', de: 'Das Wasser ist kalt.', tokens: [{ t: "L'eau" }, { t: 'est' }, { t: 'froide' }] },
  ],
  distractors: [{ t: 'suis' }, { t: 'le' }, { t: 'mange' }, { t: 'une' }, { t: 'sont' }],

  errors: [
    { id: 'e1', tokens: [{ t: 'Je' }, { t: 'suis' }, { t: 'faim' }], wrong: 1, fix: { t: 'ai' }, full: { t: "J'ai faim." }, de: 'Ich habe Hunger.', explain: 'Hunger drückt man mit avoir aus: J’ai faim.' },
    { id: 'e2', tokens: [{ t: 'Nous' }, { t: 'parle' }, { t: 'français' }], wrong: 1, fix: { t: 'parlons' }, de: 'Wir sprechen Französisch.', explain: 'Bei nous endet das Verb auf -ons.' },
    { id: 'e3', tokens: [{ t: 'Le' }, { t: 'maison' }, { t: 'est' }, { t: 'grande' }], wrong: 0, fix: { t: 'La' }, de: 'Das Haus ist groß.', explain: 'maison ist weiblich: la maison.' },
    { id: 'e4', tokens: [{ t: 'Ils' }, { t: 'a' }, { t: 'deux' }, { t: 'enfants' }], wrong: 1, fix: { t: 'ont' }, de: 'Sie haben zwei Kinder.', explain: 'avoir: ils ont.' },
    { id: 'e5', tokens: [{ t: 'Elle' }, { t: 'est' }, { t: 'allé' }, { t: 'au' }, { t: 'marché' }], wrong: 2, fix: { t: 'allée' }, de: 'Sie ist zum Markt gegangen.', explain: 'Mit être passt sich das Partizip an: elle est allée.' },
  ],

  combine: [
    {
      id: 'eat', de: 'essen',
      forms: [{ t: 'je mange' }, { t: 'tu manges' }, { t: 'il mange' }, { t: 'elle mange' }, { t: 'nous mangeons' }, { t: 'vous mangez' }, { t: 'ils mangent' }],
      objects: [{ t: 'une pomme', de: 'einen Apfel' }, { t: 'du pain', de: 'Brot' }, { t: 'une pizza', de: 'eine Pizza' }],
    },
    {
      id: 'drink', de: 'trinken',
      forms: [{ t: 'je bois' }, { t: 'tu bois' }, { t: 'il boit' }, { t: 'elle boit' }, { t: 'nous buvons' }, { t: 'vous buvez' }, { t: 'ils boivent' }],
      objects: [{ t: "de l'eau", de: 'Wasser' }, { t: 'du café', de: 'Kaffee' }, { t: 'du thé', de: 'Tee' }],
    },
    {
      id: 'speak', de: 'sprechen',
      forms: [{ t: 'je parle' }, { t: 'tu parles' }, { t: 'il parle' }, { t: 'elle parle' }, { t: 'nous parlons' }, { t: 'vous parlez' }, { t: 'ils parlent' }],
      objects: [{ t: 'français', de: 'Französisch' }, { t: 'arabe', de: 'Arabisch' }, { t: 'allemand', de: 'Deutsch' }],
    },
  ],

  explanations: [
    { q: 'Warum spricht man so viele Buchstaben nicht aus?', a: 'Endkonsonanten wie -s, -t, -d, -x und die Endung -ent sind im Französischen meist stumm: petit [pəti], ils parlent [il paʁl]. Faustregel: Endet ein Wort auf c, r, f oder l, hört man den Buchstaben oft (CaReFuL-Regel).' },
    { q: 'Was ist die Liaison?', a: 'Ein sonst stummer Endkonsonant wird ausgesprochen, wenn das nächste Wort mit Vokal beginnt: les amis [le‿zami], vous avez [vu‿zave]. Das macht dein Französisch flüssig.' },
    { q: 'Wie spreche ich das französische R?', a: 'Das R wird hinten im Rachen gebildet, ähnlich wie das deutsche R in „Rad“ bei vielen Sprechern – nur weicher und ohne Rollen. Übe mit „Merci“ und „Bonjour“.' },
    { q: 'tu oder vous?', a: 'tu für Freunde, Familie, Kinder und Gleichaltrige in lockerer Runde. vous für Fremde, ältere Menschen, im Beruf – und immer für mehrere Personen. Im Zweifel: vous, bis man dir das tu anbietet.' },
  ],
}

export default fr
