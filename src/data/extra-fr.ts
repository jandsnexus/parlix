import type { BuildSentence, CombineVerb, Dialogue, ErrorSentence, Explanation, GrammarTopic, Token } from './types'

export const grammar: GrammarTopic[] = [
  {
    id: 'articles',
    title: 'Artikel: le, la, un, une, du',
    level: 'A1',
    summary: 'Jedes Nomen braucht einen Artikel – und der verrät das Geschlecht.',
    rule: [
      'Bestimmt: le (männlich), la (weiblich), l’ (vor Vokal/stummem h), les (Plural).',
      'Unbestimmt: un, une, des.',
      'Teilungsartikel für unzählbare Mengen: du pain (Brot), de la soupe, de l’eau.',
      'Nach Verneinung wird un/une/du/des zu de: Je n’ai pas de voiture.',
      'Beim Sprechen: les + Vokal → Liaison: les amis [le‿zami].',
    ],
    table: {
      title: 'Die Artikel',
      rows: [
        { person: 'der / die (m, w)', t: 'le / la' },
        { person: 'vor Vokal', t: "l'" },
        { person: 'die (Plural)', t: 'les' },
        { person: 'ein / eine', t: 'un / une' },
        { person: 'einige (Plural)', t: 'des' },
        { person: 'etwas (Menge)', t: 'du / de la / de l’' },
      ],
    },
    examples: [
      { t: 'Je mange du pain.', de: 'Ich esse Brot.' },
      { t: 'Il n’a pas de frère.', de: 'Er hat keinen Bruder.' },
    ],
    speak: [
      { t: 'Je voudrais de l’eau, s’il vous plaît.', de: 'Ich hätte gern Wasser, bitte.' },
      { t: 'Les enfants sont à l’école.', de: 'Die Kinder sind in der Schule.' },
    ],
    quiz: [
      { q: '„Ich trinke Kaffee“ =', options: ['Je bois le café.', 'Je bois du café.', 'Je bois un café de.', 'Je bois café.'], answer: 1, explain: 'Unbestimmte Menge → Teilungsartikel du.' },
      { q: '„Ich habe kein Auto“ =', options: ['Je n’ai pas une voiture.', 'Je n’ai pas de voiture.', 'Je n’ai pas la voiture.', 'Je n’ai voiture.'], answer: 1, explain: 'Nach pas wird un/une zu de.' },
      { q: 'Welcher Artikel vor „hôtel“?', options: ['le', 'la', "l'", 'les'], answer: 2, explain: 'Stummes h → l’hôtel.' },
    ],
  },
  {
    id: 'adjectives',
    title: 'Adjektive: Angleichung & Stellung',
    level: 'A1',
    summary: 'Adjektive passen sich an und stehen meist HINTER dem Nomen.',
    rule: [
      'Weiblich: meist + e (petit → petite), Plural: + s (petits, petites).',
      'Beim Sprechen hört man das oft: petit [pəti] → petite [pətit].',
      'Die meisten Adjektive stehen hinter dem Nomen: une voiture rouge.',
      'Kurze, häufige Adjektive stehen davor (BAGS: Beauty, Age, Goodness, Size): un beau jardin, une petite maison, un bon film.',
      'Unregelmäßig: beau → belle, nouveau → nouvelle, vieux → vieille, bon → bonne.',
    ],
    examples: [
      { t: 'une grande maison blanche', de: 'ein großes weißes Haus' },
      { t: 'Elle est contente.', de: 'Sie ist zufrieden.' },
    ],
    speak: [
      { t: 'C’est une belle ville.', de: 'Das ist eine schöne Stadt.' },
      { t: 'J’ai une nouvelle voiture.', de: 'Ich habe ein neues Auto.' },
    ],
    quiz: [
      { q: '„eine rote Blume“ =', options: ['une rouge fleur', 'une fleur rouge', 'un fleur rouge', 'une fleur rouges'], answer: 1, explain: 'Farben stehen hinter dem Nomen.' },
      { q: 'Weibliche Form von „beau“?', options: ['beaue', 'belle', 'bele', 'bonne'], answer: 1, explain: 'beau → belle (unregelmäßig).' },
    ],
  },
  {
    id: 'possessives',
    title: 'Besitz: mon, ma, mes …',
    level: 'A1',
    summary: 'Das Possessiv richtet sich nach dem BESESSENEN Wort, nicht nach dem Besitzer.',
    rule: [
      'mon (m), ma (w), mes (Plural) = mein / meine.',
      'ton, ta, tes = dein · son, sa, ses = sein / ihr.',
      'notre, nos = unser · votre, vos = euer / Ihr · leur, leurs = ihr (Plural).',
      'Vor Vokal steht immer mon/ton/son, auch bei weiblichen Wörtern: mon amie.',
      'son livre = sein ODER ihr Buch – der Besitzer wird nicht unterschieden.',
    ],
    table: {
      title: 'Possessivbegleiter',
      rows: [
        { person: 'mein', t: 'mon / ma / mes' },
        { person: 'dein', t: 'ton / ta / tes' },
        { person: 'sein, ihr', t: 'son / sa / ses' },
        { person: 'unser', t: 'notre / nos' },
        { person: 'euer, Ihr', t: 'votre / vos' },
        { person: 'ihr (Pl.)', t: 'leur / leurs' },
      ],
    },
    examples: [
      { t: 'C’est ma sœur et mon frère.', de: 'Das ist meine Schwester und mein Bruder.' },
      { t: 'Elle cherche son portable.', de: 'Sie sucht ihr Handy.' },
    ],
    speak: [
      { t: 'Voici mes parents.', de: 'Das sind meine Eltern.' },
      { t: 'C’est mon amie Sarah.', de: 'Das ist meine Freundin Sarah.' },
    ],
    quiz: [
      { q: '„meine Freundin“ =', options: ['ma amie', 'mon amie', 'mes amie', 'mien amie'], answer: 1, explain: 'Vor Vokal: mon, auch bei weiblichen Wörtern.' },
      { q: '„ihr Auto“ (sie, Sg.) =', options: ['son voiture', 'sa voiture', 'leur voiture', 'ses voiture'], answer: 1, explain: 'voiture ist weiblich → sa.' },
    ],
  },
  {
    id: 'prepositions',
    title: 'Präpositionen: à, de, au, du',
    level: 'A1',
    summary: 'à + le = au, de + le = du – die wichtigsten Verschmelzungen.',
    rule: [
      'à = in, nach, zu, an · de = von, aus.',
      'à + le → au (au marché), à + les → aux (aux États-Unis).',
      'de + le → du (du marché), de + les → des.',
      'Länder: en + weibliches Land (en France), au + männliches Land (au Maroc), à + Stadt (à Paris).',
      'Weitere: dans (in, innerhalb), sur (auf), sous (unter), chez (bei jemandem): chez moi = bei mir zu Hause.',
    ],
    examples: [
      { t: 'Je vais au marché.', de: 'Ich gehe zum Markt.' },
      { t: 'Il habite au Maroc, à Casablanca.', de: 'Er wohnt in Marokko, in Casablanca.' },
    ],
    speak: [
      { t: 'Je viens d’Allemagne.', de: 'Ich komme aus Deutschland.' },
      { t: 'On se voit chez toi ?', de: 'Sehen wir uns bei dir?' },
    ],
    quiz: [
      { q: '„zum Kino“ =', options: ['à le cinéma', 'au cinéma', 'du cinéma', 'en cinéma'], answer: 1, explain: 'à + le = au.' },
      { q: '„in Frankreich“ =', options: ['au France', 'à France', 'en France', 'dans France'], answer: 2, explain: 'Weibliches Land → en.' },
      { q: '„bei mir (zu Hause)“ =', options: ['à moi', 'chez moi', 'avec moi', 'de moi'], answer: 1, explain: 'chez = bei jemandem.' },
    ],
  },
  {
    id: 'irregular',
    title: 'Wichtige unregelmäßige Verben',
    level: 'A1',
    summary: 'faire, prendre, vouloir, pouvoir – diese Verben brauchst du ständig.',
    rule: [
      'Diese Verben sind unregelmäßig und sehr häufig – am besten laut als Tabelle lernen.',
      'faire = machen, auch Wetter: il fait beau (es ist schönes Wetter).',
      'pouvoir/vouloir + Infinitiv: Je peux venir. Je veux manger.',
      'je voudrais (Konditional von vouloir) = höflich „ich hätte gern“.',
    ],
    table: {
      title: 'faire · prendre · vouloir · pouvoir',
      rows: [
        { person: 'ich', t: 'je fais · je prends · je veux · je peux' },
        { person: 'du', t: 'tu fais · tu prends · tu veux · tu peux' },
        { person: 'er / sie', t: 'il fait · il prend · il veut · il peut' },
        { person: 'wir', t: 'nous faisons · prenons · voulons · pouvons' },
        { person: 'ihr', t: 'vous faites · prenez · voulez · pouvez' },
        { person: 'sie', t: 'ils font · prennent · veulent · peuvent' },
      ],
    },
    examples: [
      { t: 'Qu’est-ce que tu fais ce soir ?', de: 'Was machst du heute Abend?' },
      { t: 'Je prends le bus.', de: 'Ich nehme den Bus.' },
    ],
    speak: [
      { t: 'Tu peux m’aider ?', de: 'Kannst du mir helfen?' },
      { t: 'Je voudrais un café.', de: 'Ich hätte gern einen Kaffee.' },
    ],
    quiz: [
      { q: '„Ihr macht“ =', options: ['vous faisez', 'vous faites', 'vous fais', 'vous font'], answer: 1, explain: 'Ausnahme: vous faites.' },
      { q: '„Sie (Pl.) können“ =', options: ['ils pouvent', 'ils peuvent', 'ils peuent', 'ils pouvont'], answer: 1, explain: 'ils peuvent.' },
    ],
  },
  {
    id: 'ir-re',
    title: 'Verben auf -ir und -re',
    level: 'A1',
    summary: 'finir (wir: finissons) und attendre (j’attends) – die anderen zwei Muster.',
    rule: [
      '-ir wie finir: je finis, tu finis, il finit, nous finissons, vous finissez, ils finissent.',
      '-re wie attendre: j’attends, tu attends, il attend, nous attendons, vous attendez, ils attendent.',
      'Beim Sprechen: je finis / tu finis / il finit klingen gleich [fini].',
      'Viele häufige -ir-Verben sind unregelmäßig: partir, dormir, sortir (je pars, je dors, je sors).',
    ],
    table: {
      title: 'finir · attendre',
      rows: [
        { person: 'ich', t: 'je finis · j’attends' },
        { person: 'du', t: 'tu finis · tu attends' },
        { person: 'er / sie', t: 'il finit · il attend' },
        { person: 'wir', t: 'nous finissons · nous attendons' },
        { person: 'ihr', t: 'vous finissez · vous attendez' },
        { person: 'sie', t: 'ils finissent · ils attendent' },
      ],
    },
    examples: [
      { t: 'Le cours finit à midi.', de: 'Der Kurs endet mittags.' },
      { t: 'J’attends le bus.', de: 'Ich warte auf den Bus.' },
    ],
    speak: [
      { t: 'Nous choisissons un restaurant.', de: 'Wir suchen ein Restaurant aus.' },
      { t: 'Tu entends ?', de: 'Hörst du?' },
    ],
    quiz: [
      { q: '„wir beenden“ =', options: ['nous finons', 'nous finissons', 'nous finisons', 'nous finirons'], answer: 1, explain: '-ir: nous finissons.' },
      { q: '„er wartet“ =', options: ['il attendt', 'il attend', 'il attende', 'il attends'], answer: 1, explain: '-re: il attend (kein Endbuchstabe).' },
    ],
  },
  {
    id: 'reflexive',
    title: 'Reflexive Verben: se lever, s’appeler',
    level: 'A2',
    summary: 'Je me lève, tu te lèves … – das Reflexivpronomen steht vor dem Verb.',
    rule: [
      'Reflexivpronomen: me, te, se, nous, vous, se (vor Vokal: m’, t’, s’).',
      'Je m’appelle … = Ich heiße … (wörtlich: ich nenne mich).',
      'Typisch für den Tagesablauf: se réveiller, se lever, se laver, s’habiller, se coucher.',
      'Verneinung: Je ne me lève pas tôt.',
    ],
    table: {
      title: 'se lever – aufstehen',
      rows: [
        { person: 'ich', t: 'je me lève' },
        { person: 'du', t: 'tu te lèves' },
        { person: 'er / sie', t: 'il se lève' },
        { person: 'wir', t: 'nous nous levons' },
        { person: 'ihr', t: 'vous vous levez' },
        { person: 'sie', t: 'ils se lèvent' },
      ],
    },
    examples: [
      { t: 'Je me lève à sept heures.', de: 'Ich stehe um sieben Uhr auf.' },
      { t: 'Comment tu t’appelles ?', de: 'Wie heißt du?' },
    ],
    speak: [
      { t: 'Je me couche tard.', de: 'Ich gehe spät ins Bett.' },
      { t: 'On se voit demain !', de: 'Wir sehen uns morgen!' },
    ],
    quiz: [
      { q: '„Wir stehen auf“ =', options: ['nous levons', 'nous nous levons', 'nous se levons', 'on nous lève'], answer: 1, explain: 'nous nous levons.' },
      { q: '„Ich heiße Lina“ =', options: ['Je appelle Lina.', 'Je m’appelle Lina.', 'Je suis appelle Lina.', 'Moi appelle Lina.'], answer: 1, explain: 'Je m’appelle …' },
    ],
  },
  {
    id: 'passe-compose',
    title: 'Passé composé mit avoir',
    level: 'A2',
    summary: 'Die wichtigste Vergangenheit beim Sprechen: j’ai mangé (ich habe gegessen).',
    rule: [
      'avoir (Präsens) + Partizip: j’ai parlé, tu as fini, il a attendu.',
      'Partizip: -er → -é (parlé), -ir → -i (fini), -re → -u (attendu).',
      'Unregelmäßig: faire → fait, prendre → pris, voir → vu, boire → bu, être → été, avoir → eu, dire → dit, écrire → écrit.',
      'Verneinung umschließt avoir: Je n’ai pas compris.',
    ],
    table: {
      title: 'manger – Passé composé',
      rows: [
        { person: 'ich', t: 'j’ai mangé' },
        { person: 'du', t: 'tu as mangé' },
        { person: 'er / sie', t: 'il a mangé' },
        { person: 'wir', t: 'nous avons mangé' },
        { person: 'ihr', t: 'vous avez mangé' },
        { person: 'sie', t: 'ils ont mangé' },
      ],
    },
    examples: [
      { t: 'Hier, j’ai vu un bon film.', de: 'Gestern habe ich einen guten Film gesehen.' },
      { t: 'Tu as fait tes devoirs ?', de: 'Hast du deine Hausaufgaben gemacht?' },
    ],
    speak: [
      { t: 'Je n’ai pas compris.', de: 'Ich habe nicht verstanden.' },
      { t: 'On a bien mangé !', de: 'Wir haben gut gegessen!' },
    ],
    quiz: [
      { q: 'Partizip von „prendre“?', options: ['prendu', 'pris', 'prené', 'prit'], answer: 1, explain: 'prendre → pris.' },
      { q: '„Ich habe nicht verstanden“ =', options: ['Je n’ai compris pas.', 'Je n’ai pas compris.', 'Je ne pas ai compris.', 'Je ai pas compris.'], answer: 1, explain: 'ne … pas umschließt avoir.' },
    ],
  },
  {
    id: 'passe-compose-etre',
    title: 'Passé composé mit être',
    level: 'A2',
    summary: 'Bewegungsverben und reflexive Verben bilden die Vergangenheit mit être.',
    rule: [
      'Mit être: aller, venir, arriver, partir, entrer, sortir, monter, descendre, naître, mourir, rester, tomber, retourner (+ Ableitungen wie revenir, devenir).',
      'Merkhilfe „DR MRS VANDERTRAMP“ – oder einfach: Bewegung von A nach B und Zustandsänderung.',
      'Das Partizip passt sich ans Subjekt an: elle est allée, ils sont partis, elles sont venues.',
      'Alle reflexiven Verben nehmen être: je me suis levé(e).',
    ],
    examples: [
      { t: 'Elle est arrivée hier.', de: 'Sie ist gestern angekommen.' },
      { t: 'Nous sommes allés au Maroc.', de: 'Wir sind nach Marokko gefahren.' },
    ],
    speak: [
      { t: 'Je suis resté à la maison.', de: 'Ich bin zu Hause geblieben.' },
      { t: 'Tu es venu en bus ?', de: 'Bist du mit dem Bus gekommen?' },
    ],
    quiz: [
      { q: '„Sie (Pl., w) sind gegangen“ =', options: ['elles ont allé', 'elles sont allé', 'elles sont allées', 'elles est allées'], answer: 2, explain: 'être + Angleichung: allées.' },
      { q: 'Welches Verb nimmt être?', options: ['manger', 'partir', 'faire', 'voir'], answer: 1, explain: 'partir ist ein Bewegungsverb.' },
    ],
  },
  {
    id: 'imparfait',
    title: 'Imparfait – Beschreiben & Gewohnheiten',
    level: 'A2',
    summary: 'Imparfait = Hintergrund, Beschreibung, Gewohnheit. Passé composé = einzelnes Ereignis.',
    rule: [
      'Bildung: nous-Form des Präsens ohne -ons + Endungen -ais, -ais, -ait, -ions, -iez, -aient.',
      'parler → nous parl-ons → je parlais. Einzige Ausnahme: être → j’étais.',
      'Imparfait für Beschreibungen (Il faisait beau), Gewohnheiten (Quand j’étais petit, je jouais au foot) und laufende Handlungen.',
      'Kombination: Je regardais la télé quand le téléphone a sonné.',
    ],
    table: {
      title: 'être · avoir · faire (Imparfait)',
      rows: [
        { person: 'ich', t: 'j’étais · j’avais · je faisais' },
        { person: 'du', t: 'tu étais · tu avais · tu faisais' },
        { person: 'er / sie', t: 'il était · il avait · il faisait' },
        { person: 'wir', t: 'nous étions · nous avions · nous faisions' },
        { person: 'ihr', t: 'vous étiez · vous aviez · vous faisiez' },
        { person: 'sie', t: 'ils étaient · ils avaient · ils faisaient' },
      ],
    },
    examples: [
      { t: 'Quand j’étais enfant, j’habitais à Lyon.', de: 'Als ich Kind war, wohnte ich in Lyon.' },
      { t: 'Il pleuvait quand je suis sorti.', de: 'Es regnete, als ich hinausging.' },
    ],
    speak: [
      { t: 'C’était génial !', de: 'Das war super!' },
      { t: 'Il faisait très chaud.', de: 'Es war sehr heiß.' },
    ],
    quiz: [
      { q: '„Es war schön“ (Beschreibung) =', options: ['C’a été beau.', 'C’était beau.', 'C’est était beau.', 'C’étais beau.'], answer: 1, explain: 'Beschreibung → Imparfait: c’était.' },
      { q: 'Wofür nimmt man das Imparfait?', options: ['einzelne, abgeschlossene Ereignisse', 'Gewohnheiten und Beschreibungen', 'die Zukunft', 'Befehle'], answer: 1, explain: 'Hintergrund, Beschreibung, Gewohnheit.' },
    ],
  },
  {
    id: 'object-pronouns',
    title: 'Objektpronomen: le, la, lui, leur',
    level: 'A2',
    summary: 'Pronomen stehen VOR dem Verb: Je le vois (Ich sehe ihn).',
    rule: [
      'Direkt (Akkusativ): me, te, le/la/l’, nous, vous, les → Je la connais.',
      'Indirekt (Dativ, mit à): me, te, lui, nous, vous, leur → Je lui parle.',
      'Position: vor dem konjugierten Verb – bzw. vor dem Infinitiv: Je vais le faire.',
      'Im Passé composé vor avoir: Je l’ai vu.',
    ],
    examples: [
      { t: 'Tu connais Marie ? – Oui, je la connais.', de: 'Kennst du Marie? – Ja, ich kenne sie.' },
      { t: 'Je lui téléphone ce soir.', de: 'Ich rufe ihn/sie heute Abend an.' },
    ],
    speak: [
      { t: 'Je t’aime.', de: 'Ich liebe dich.' },
      { t: 'Je vais le faire.', de: 'Ich werde es machen.' },
    ],
    quiz: [
      { q: '„Ich sehe ihn“ =', options: ['Je vois le.', 'Je le vois.', 'Je lui vois.', 'Le je vois.'], answer: 1, explain: 'Direktes Objekt vor dem Verb: le.' },
      { q: '„Ich spreche mit ihnen“ (parler à) =', options: ['Je les parle.', 'Je leur parle.', 'Je lui parle.', 'Je parle les.'], answer: 1, explain: 'parler à → indirekt → leur.' },
    ],
  },
  {
    id: 'imperatif',
    title: 'Imperativ: Viens ! Allons-y !',
    level: 'A2',
    summary: 'Drei Formen: tu, nous, vous – ohne Subjektpronomen.',
    rule: [
      'Präsensform ohne Pronomen: Tu viens → Viens ! Vous venez → Venez !',
      'Bei -er-Verben fällt das -s der tu-Form weg: Tu parles → Parle !',
      'nous-Form = „Lass uns …“: Allons-y ! (Los geht’s!)',
      'Unregelmäßig: être → sois, soyons, soyez · avoir → aie, ayons, ayez.',
    ],
    examples: [
      { t: 'Écoute bien !', de: 'Hör gut zu!' },
      { t: 'Ne t’inquiète pas.', de: 'Mach dir keine Sorgen.' },
    ],
    speak: [
      { t: 'Venez, s’il vous plaît.', de: 'Kommen Sie bitte.' },
      { t: 'Allons-y !', de: 'Los geht’s!' },
    ],
    quiz: [
      { q: '„Sprich!“ (zu einer Person, du) =', options: ['Parles !', 'Parle !', 'Parlez tu !', 'Tu parle !'], answer: 1, explain: '-er-Verben: kein -s im Imperativ.' },
      { q: '„Lass uns gehen!“ =', options: ['Allons !', 'Allez !', 'Va !', 'Aller !'], answer: 0, explain: 'nous-Form: Allons !' },
    ],
  },
  {
    id: 'y-en',
    title: 'Die Pronomen y und en',
    level: 'B1',
    summary: 'y ersetzt einen Ort (à …), en ersetzt eine Menge (de …).',
    rule: [
      'y = dort/dorthin, ersetzt à + Ort oder à + Sache: Tu vas à Paris ? – Oui, j’y vais.',
      'en = davon/welche, ersetzt de + Sache oder eine Menge: Tu veux du café ? – Oui, j’en veux.',
      'Mit Zahlen/Mengen: J’en ai deux. (Ich habe zwei davon.)',
      'Feste Ausdrücke: Il y a (es gibt), Vas-y ! (Los!), Je m’en vais (Ich gehe weg).',
    ],
    examples: [
      { t: 'Tu penses à ton examen ? – Oui, j’y pense.', de: 'Denkst du an deine Prüfung? – Ja, ich denke daran.' },
      { t: 'Combien de frères as-tu ? – J’en ai trois.', de: 'Wie viele Brüder hast du? – Ich habe drei.' },
    ],
    speak: [
      { t: 'On y va ?', de: 'Gehen wir?' },
      { t: 'Il n’y en a plus.', de: 'Es gibt keine mehr.' },
    ],
    quiz: [
      { q: 'Tu vas au marché ? – Oui, j’___ vais.', options: ['en', 'y', 'le', 'lui'], answer: 1, explain: 'Ort mit à → y.' },
      { q: 'Tu as des enfants ? – Oui, j’___ ai deux.', options: ['y', 'les', 'en', 'leur'], answer: 2, explain: 'Menge → en.' },
    ],
  },
  {
    id: 'futur-simple',
    title: 'Futur simple',
    level: 'B1',
    summary: 'Infinitiv + Endungen von avoir: je parlerai, tu parleras …',
    rule: [
      'Bildung: Infinitiv (bei -re ohne e) + -ai, -as, -a, -ons, -ez, -ont.',
      'parler → je parlerai · finir → je finirai · prendre → je prendrai.',
      'Unregelmäßige Stämme: être → ser-, avoir → aur-, aller → ir-, faire → fer-, venir → viendr-, pouvoir → pourr-, vouloir → voudr-, voir → verr-.',
      'Im Gespräch oft futur proche (je vais parler); futur simple für Pläne, Versprechen, Vorhersagen.',
    ],
    table: {
      title: 'être · avoir · aller (Futur)',
      rows: [
        { person: 'ich', t: 'je serai · j’aurai · j’irai' },
        { person: 'du', t: 'tu seras · tu auras · tu iras' },
        { person: 'er / sie', t: 'il sera · il aura · il ira' },
        { person: 'wir', t: 'nous serons · nous aurons · nous irons' },
        { person: 'ihr', t: 'vous serez · vous aurez · vous irez' },
        { person: 'sie', t: 'ils seront · ils auront · ils iront' },
      ],
    },
    examples: [
      { t: 'L’année prochaine, j’irai en France.', de: 'Nächstes Jahr werde ich nach Frankreich fahren.' },
      { t: 'Demain, il fera beau.', de: 'Morgen wird schönes Wetter sein.' },
    ],
    speak: [
      { t: 'Je t’appellerai demain.', de: 'Ich rufe dich morgen an.' },
      { t: 'On verra.', de: 'Wir werden sehen.' },
    ],
    quiz: [
      { q: '„Ich werde sein“ =', options: ['j’êtrai', 'je serai', 'je sera', 'je suiserai'], answer: 1, explain: 'être → ser- → je serai.' },
      { q: '„Wir werden machen“ =', options: ['nous ferons', 'nous fairons', 'nous faisons', 'nous ferez'], answer: 0, explain: 'faire → fer- → nous ferons.' },
    ],
  },
  {
    id: 'conditionnel',
    title: 'Conditionnel présent',
    level: 'B1',
    summary: 'Futur-Stamm + Imparfait-Endungen: je voudrais, j’aimerais, ce serait …',
    rule: [
      'Bildung: Stamm des Futur simple + -ais, -ais, -ait, -ions, -iez, -aient.',
      'Höflichkeit: Je voudrais … · Pourriez-vous … ? · J’aimerais …',
      'Ratschlag: Tu devrais te reposer. (Du solltest dich ausruhen.)',
      'Wunsch und Irreales: Ce serait génial ! (Das wäre super!)',
    ],
    examples: [
      { t: 'Pourriez-vous m’aider, s’il vous plaît ?', de: 'Könnten Sie mir bitte helfen?' },
      { t: 'J’aimerais voyager au Maroc.', de: 'Ich würde gern nach Marokko reisen.' },
    ],
    speak: [
      { t: 'Ce serait parfait.', de: 'Das wäre perfekt.' },
      { t: 'Tu devrais essayer.', de: 'Du solltest es versuchen.' },
    ],
    quiz: [
      { q: '„Ich würde gern“ =', options: ['j’aimerai', 'j’aimerais', 'j’aimais', 'j’aime'], answer: 1, explain: 'Conditionnel: -ais (j’aimerai ohne s = Futur!).' },
      { q: '„Du solltest“ =', options: ['tu dois', 'tu devras', 'tu devrais', 'tu devais'], answer: 2, explain: 'Ratschlag → conditionnel: tu devrais.' },
    ],
  },
  {
    id: 'si-clauses',
    title: 'Bedingungssätze mit si',
    level: 'B1',
    summary: 'Si + Präsens → Futur (real) · Si + Imparfait → Conditionnel (irreal).',
    rule: [
      'Reale Bedingung: Si + présent, futur/présent: S’il pleut, je reste à la maison.',
      'Irreale Bedingung: Si + imparfait, conditionnel: Si j’avais le temps, je voyagerais.',
      'Nie Futur oder Conditionnel direkt nach si!',
      'si + il → s’il, aber si + elle bleibt si elle.',
    ],
    examples: [
      { t: 'Si tu veux, on peut sortir.', de: 'Wenn du willst, können wir ausgehen.' },
      { t: 'Si j’étais riche, j’achèterais une maison.', de: 'Wenn ich reich wäre, würde ich ein Haus kaufen.' },
    ],
    speak: [
      { t: 'Si j’avais le temps, j’apprendrais l’arabe.', de: 'Wenn ich Zeit hätte, würde ich Arabisch lernen.' },
      { t: 'S’il fait beau, on ira à la plage.', de: 'Wenn schönes Wetter ist, gehen wir an den Strand.' },
    ],
    quiz: [
      { q: 'Si j’___ le temps, je viendrais.', options: ['aurai', 'aurais', 'avais', 'ai'], answer: 2, explain: 'Irreal: si + imparfait.' },
      { q: 'S’il pleut, je ___ à la maison.', options: ['resterais', 'resterai', 'restais', 'resté'], answer: 1, explain: 'Real: si + présent → futur.' },
    ],
  },
  {
    id: 'subjonctif',
    title: 'Subjonctif présent',
    level: 'B1',
    summary: 'Nach il faut que, je veux que, pour que, bien que … steht der Subjonctif.',
    rule: [
      'Bildung: Stamm der ils-Form (ils parl-ent) + -e, -es, -e, -ions, -iez, -ent.',
      'Il faut que je parte. · Je veux que tu viennes. · Bien qu’il soit tard …',
      'Wichtig unregelmäßig: être → que je sois, avoir → que j’aie, aller → que j’aille, faire → que je fasse, pouvoir → que je puisse.',
      'Gleiches Subjekt → Infinitiv statt que: Je veux partir (nicht: Je veux que je parte).',
    ],
    examples: [
      { t: 'Il faut que tu fasses tes devoirs.', de: 'Du musst deine Hausaufgaben machen.' },
      { t: 'Je suis content que tu sois là.', de: 'Ich freue mich, dass du da bist.' },
    ],
    speak: [
      { t: 'Il faut que j’y aille.', de: 'Ich muss los.' },
      { t: 'Je veux que tu viennes.', de: 'Ich will, dass du kommst.' },
    ],
    quiz: [
      { q: 'Il faut que je ___ (partir).', options: ['pars', 'parte', 'partirai', 'partais'], answer: 1, explain: 'il faut que + Subjonctif: que je parte.' },
      { q: 'Je suis content que tu ___ là.', options: ['es', 'seras', 'sois', 'étais'], answer: 2, explain: 'Gefühl + que → Subjonctif: que tu sois.' },
    ],
  },
]

const t = (a: string): Token => ({ t: a })

export const build: BuildSentence[] = [
  { id: 'b9', de: 'Ich komme aus Deutschland.', tokens: [t('Je'), t('viens'), t("d'Allemagne")] },
  { id: 'b10', de: 'Wir gehen zum Markt.', tokens: [t('Nous'), t('allons'), t('au'), t('marché')] },
  { id: 'b11', de: 'Ich habe gestern einen Film gesehen.', tokens: [t("J'ai"), t('vu'), t('un'), t('film'), t('hier')] },
  { id: 'b12', de: 'Sie ist gestern angekommen.', tokens: [t('Elle'), t('est'), t('arrivée'), t('hier')] },
  { id: 'b13', de: 'Als ich Kind war, wohnte ich in Lyon.', tokens: [t('Quand'), t("j'étais"), t('petit,'), t("j'habitais"), t('à'), t('Lyon')] },
  { id: 'b14', de: 'Ich kenne sie.', tokens: [t('Je'), t('la'), t('connais')] },
  { id: 'b15', de: 'Könnten Sie mir helfen?', tokens: [t('Pourriez-vous'), t("m'aider ?")] },
  { id: 'b16', de: 'Wenn ich Zeit hätte, würde ich reisen.', tokens: [t('Si'), t("j'avais"), t('le'), t('temps,'), t('je'), t('voyagerais')] },
  { id: 'b17', de: 'Ich muss los.', tokens: [t('Il'), t('faut'), t('que'), t("j'y"), t('aille')] },
  { id: 'b18', de: 'Ich stehe um sieben Uhr auf.', tokens: [t('Je'), t('me'), t('lève'), t('à'), t('sept'), t('heures')] },
  { id: 'b19', de: 'Was machst du heute Abend?', tokens: [t("Qu'est-ce"), t('que'), t('tu'), t('fais'), t('ce'), t('soir ?')] },
  { id: 'b20', de: 'Ich hätte gern ein Glas Wasser.', tokens: [t('Je'), t('voudrais'), t('un'), t('verre'), t("d'eau")] },
  { id: 'b21', de: 'Es gibt keinen Zucker mehr.', tokens: [t("Il"), t("n'y"), t('a'), t('plus'), t('de'), t('sucre')] },
  { id: 'b22', de: 'Wir werden sehen.', tokens: [t('On'), t('verra')] },
  { id: 'b23', de: 'Meine Schwester wohnt in Marokko.', tokens: [t('Ma'), t('sœur'), t('habite'), t('au'), t('Maroc')] },
  { id: 'b24', de: 'Ich habe nicht verstanden.', tokens: [t('Je'), t("n'ai"), t('pas'), t('compris')] },
]

export const distractors: Token[] = [t('a'), t('les'), t('du'), t('lui'), t('serai'), t('en')]

export const errors: ErrorSentence[] = [
  { id: 'e6', tokens: [t('Je'), t('suis'), t('mangé'), t('une'), t('pomme')], wrong: 1, fix: t('ai'), de: 'Ich habe einen Apfel gegessen.', explain: 'manger bildet das Passé composé mit avoir: j’ai mangé.' },
  { id: 'e7', tokens: [t('Nous'), t('avons'), t('allés'), t('à'), t('Paris')], wrong: 1, fix: t('sommes'), de: 'Wir sind nach Paris gefahren.', explain: 'aller nimmt être: nous sommes allés.' },
  { id: 'e8', tokens: [t('Je'), t('vais'), t('à'), t('le'), t('cinéma')], wrong: 2, fix: t('au'), full: t('Je vais au cinéma.'), de: 'Ich gehe ins Kino.', explain: 'à + le verschmilzt zu au.' },
  { id: 'e9', tokens: [t('Si'), t("j'aurais"), t('le'), t('temps,'), t('je'), t('viendrais')], wrong: 1, fix: t("j'avais"), de: 'Wenn ich Zeit hätte, würde ich kommen.', explain: 'Nach si nie Conditionnel – irreal: si + imparfait.' },
  { id: 'e10', tokens: [t('Je'), t('vois'), t('le')], wrong: 2, fix: t('(vor das Verb)'), full: t('Je le vois.'), de: 'Ich sehe ihn.', explain: 'Objektpronomen stehen vor dem Verb.' },
  { id: 'e11', tokens: [t('Il'), t('faut'), t('que'), t('tu'), t('viens')], wrong: 4, fix: t('viennes'), de: 'Du musst kommen.', explain: 'Nach il faut que steht der Subjonctif: que tu viennes.' },
  { id: 'e12', tokens: [t('Ma'), t('amie'), t('est'), t('là')], wrong: 0, fix: t('Mon'), de: 'Meine Freundin ist da.', explain: 'Vor Vokal immer mon – auch bei weiblichen Wörtern.' },
]

export const combine: CombineVerb[] = [
  {
    id: 'go', de: 'gehen (zu)',
    forms: [t('je vais'), t('tu vas'), t('il va'), t('elle va'), t('nous allons'), t('vous allez'), t('ils vont')],
    objects: [{ t: 'au marché', de: 'zum Markt' }, { t: 'à la plage', de: 'an den Strand' }, { t: 'chez des amis', de: 'zu Freunden' }],
  },
  {
    id: 'want', de: 'wollen',
    forms: [t('je veux'), t('tu veux'), t('il veut'), t('elle veut'), t('nous voulons'), t('vous voulez'), t('ils veulent')],
    objects: [{ t: 'partir', de: 'losgehen' }, { t: 'un café', de: 'einen Kaffee' }, { t: 'apprendre le français', de: 'Französisch lernen' }],
  },
  {
    id: 'ate', de: 'gegessen haben (Passé composé)',
    forms: [t("j'ai mangé"), t('tu as mangé'), t('il a mangé'), t('elle a mangé'), t('nous avons mangé'), t('vous avez mangé'), t('ils ont mangé')],
    objects: [{ t: 'au restaurant', de: 'im Restaurant' }, { t: 'une pizza', de: 'eine Pizza' }, { t: 'trop', de: 'zu viel' }],
  },
]

export const explanations: Explanation[] = [
  { q: 'Wie klingen die Nasalvokale?', a: 'Französisch hat vier nasale Vokale: an/en [ɑ̃] (enfant), on [ɔ̃] (bon), in/ain [ɛ̃] (vin, pain) und un [œ̃] (heute meist wie in). Das n wird dabei NICHT gesprochen – die Luft geht durch die Nase.' },
  { q: 'Passé composé oder Imparfait?', a: 'Stell dir einen Film vor: Das Imparfait ist die Kulisse (es regnete, ich war müde, ich ging jeden Tag …). Das Passé composé ist die Handlung, die plötzlich passiert (dann klingelte das Telefon). Beim Erzählen brauchst du fast immer beide.' },
  { q: 'Warum sagt man „on“ statt „nous“?', a: 'Im gesprochenen Alltag ist on fast immer „wir“: On y va ? On mange ensemble ? Das Verb steht dann in der 3. Person Singular (on mange). nous klingt formeller.' },
]

export const dialogues: Dialogue[] = [
  {
    id: 'd-meet', title: 'Sich vorstellen', level: 'A1', situation: 'Auf einer Party lernst du jemanden kennen.',
    lines: [
      { who: 'them', t: 'Salut ! Je m’appelle Julie. Et toi ?', de: 'Hi! Ich heiße Julie. Und du?' },
      { who: 'you', t: 'Salut Julie ! Moi, c’est …', de: 'Hi Julie! Ich bin …' },
      { who: 'them', t: 'Tu viens d’où ?', de: 'Woher kommst du?' },
      { who: 'you', t: 'Je viens d’Allemagne. Et toi, tu es d’ici ?', de: 'Ich komme aus Deutschland. Und du, bist du von hier?' },
      { who: 'them', t: 'Oui, je suis parisienne. Tu parles bien français !', de: 'Ja, ich bin Pariserin. Du sprichst gut Französisch!' },
      { who: 'you', t: 'Merci, j’apprends depuis quelques mois.', de: 'Danke, ich lerne seit ein paar Monaten.' },
    ],
  },
  {
    id: 'd-cafe', title: 'Im Café', level: 'A1', situation: 'Du bestellst in einem Pariser Café.',
    lines: [
      { who: 'them', t: 'Bonjour, qu’est-ce que je vous sers ?', de: 'Guten Tag, was darf ich Ihnen bringen?' },
      { who: 'you', t: 'Bonjour, je voudrais un café et un croissant, s’il vous plaît.', de: 'Guten Tag, ich hätte gern einen Kaffee und ein Croissant, bitte.' },
      { who: 'them', t: 'Sur place ou à emporter ?', de: 'Zum Hieressen oder zum Mitnehmen?' },
      { who: 'you', t: 'Sur place, merci.', de: 'Zum Hieressen, danke.' },
      { who: 'them', t: 'Ça fait quatre euros cinquante.', de: 'Das macht vier Euro fünfzig.' },
      { who: 'you', t: 'Je peux payer par carte ?', de: 'Kann ich mit Karte zahlen?' },
    ],
  },
  {
    id: 'd-way', title: 'Nach dem Weg fragen', level: 'A2', situation: 'Du suchst die Metro.',
    lines: [
      { who: 'you', t: 'Excusez-moi, où est la station de métro, s’il vous plaît ?', de: 'Entschuldigung, wo ist die Metrostation, bitte?' },
      { who: 'them', t: 'Allez tout droit, puis tournez à gauche au feu.', de: 'Gehen Sie geradeaus und biegen Sie an der Ampel links ab.' },
      { who: 'you', t: 'C’est loin d’ici ?', de: 'Ist es weit von hier?' },
      { who: 'them', t: 'Non, c’est à cinq minutes à pied.', de: 'Nein, fünf Minuten zu Fuß.' },
      { who: 'you', t: 'Merci beaucoup, bonne journée !', de: 'Vielen Dank, schönen Tag noch!' },
    ],
  },
  {
    id: 'd-weekend', title: 'Vom Wochenende erzählen', level: 'A2', situation: 'Eine Kollegin fragt nach deinem Wochenende.',
    lines: [
      { who: 'them', t: 'Alors, tu as passé un bon week-end ?', de: 'Und, hattest du ein schönes Wochenende?' },
      { who: 'you', t: 'Oui, super ! Je suis allé à la mer avec des amis.', de: 'Ja, super! Ich bin mit Freunden ans Meer gefahren.' },
      { who: 'them', t: 'Il faisait beau ?', de: 'War das Wetter schön?' },
      { who: 'you', t: 'Il faisait chaud, on s’est baignés et on a mangé du poisson.', de: 'Es war heiß, wir sind baden gegangen und haben Fisch gegessen.' },
      { who: 'them', t: 'Tu as de la chance ! Moi, j’ai travaillé.', de: 'Du hast Glück! Ich habe gearbeitet.' },
      { who: 'you', t: 'Oh, dommage. La prochaine fois, viens avec nous !', de: 'Oh, schade. Nächstes Mal komm mit!' },
    ],
  },
  {
    id: 'd-plans', title: 'Pläne & Wünsche', level: 'B1', situation: 'Ihr sprecht über die Zukunft.',
    lines: [
      { who: 'them', t: 'Qu’est-ce que tu feras après tes études ?', de: 'Was wirst du nach dem Studium machen?' },
      { who: 'you', t: 'J’aimerais travailler à l’étranger, peut-être au Canada.', de: 'Ich würde gern im Ausland arbeiten, vielleicht in Kanada.' },
      { who: 'them', t: 'Pourquoi le Canada ?', de: 'Warum Kanada?' },
      { who: 'you', t: 'Parce que je pourrais parler français et anglais tous les jours.', de: 'Weil ich jeden Tag Französisch und Englisch sprechen könnte.' },
      { who: 'them', t: 'Et si tu ne trouvais pas de travail ?', de: 'Und wenn du keine Arbeit finden würdest?' },
      { who: 'you', t: 'Alors je voyagerais un peu et je reviendrais.', de: 'Dann würde ich etwas reisen und zurückkommen.' },
    ],
  },
]
