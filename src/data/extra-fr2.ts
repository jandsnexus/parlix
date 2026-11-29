import type { BuildSentence, Dialogue, ErrorSentence, Explanation, GrammarTopic, Token } from './types'

/* Zweite Ausbaustufe Französisch: Satzbau im Fokus */

export const grammar: GrammarTopic[] = [
  {
    id: 'word-order',
    title: 'Satzbau: die Grundbaupläne',
    level: 'A1',
    summary: 'Subjekt – Verb – Rest. Verneinung, Pronomen und Adverbien haben feste Plätze.',
    rule: [
      'Grundstellung wie im Deutschen-Hauptsatz, aber ohne Verbklammer: Je mange une pomme le soir.',
      'Auch im Nebensatz bleibt die Stellung gleich: … parce que je mange une pomme (kein Verb am Ende!).',
      'Verneinung umschließt das konjugierte Verb: Je ne mange pas. · Je n’ai pas mangé. · Je ne vais pas manger.',
      'Objektpronomen stehen vor dem konjugierten Verb: Je le mange. · Je ne le mange pas.',
      'Kurze Adverbien stehen hinter dem konjugierten Verb, im Passé composé vor dem Partizip: Je mange souvent. · J’ai bien mangé.',
      'Zeitangaben stehen am Anfang oder Ende: Demain, je pars. / Je pars demain.',
    ],
    table: {
      title: 'Baupläne',
      rows: [
        { person: 'Aussage', t: 'Je + parle + français.' },
        { person: 'Verneinung', t: 'Je + ne + parle + pas + français.' },
        { person: 'Passé composé', t: 'Je + n’ + ai + pas + parlé + français.' },
        { person: 'mit Pronomen', t: 'Je + ne + le + parle + pas.' },
        { person: 'mit Modalverb', t: 'Je + ne + peux + pas + venir.' },
        { person: 'Nebensatz', t: '… parce que + je + suis + fatigué.' },
      ],
    },
    examples: [
      { t: 'Le week-end, je fais souvent du sport.', de: 'Am Wochenende mache ich oft Sport.' },
      { t: 'Je ne suis pas venu parce que j’étais malade.', de: 'Ich bin nicht gekommen, weil ich krank war.' },
    ],
    speak: [
      { t: 'Je ne peux pas venir ce soir.', de: 'Ich kann heute Abend nicht kommen.' },
      { t: 'J’ai bien dormi, merci.', de: 'Ich habe gut geschlafen, danke.' },
    ],
    quiz: [
      { q: 'Wo steht das Verb im Nebensatz mit „parce que“?', options: ['am Ende', 'direkt nach dem Subjekt', 'vor dem Subjekt', 'egal'], answer: 1, explain: 'Französisch behält Subjekt – Verb – Rest auch im Nebensatz.' },
      { q: '„Ich habe gut gegessen“ =', options: ['J’ai mangé bien.', 'J’ai bien mangé.', 'Je bien ai mangé.', 'Bien j’ai mangé.'], answer: 1, explain: 'Kurze Adverbien stehen vor dem Partizip.' },
      { q: '„Ich esse ihn nicht“ =', options: ['Je ne mange le pas.', 'Je ne le mange pas.', 'Je le ne mange pas.', 'Je mange ne le pas.'], answer: 1, explain: 'ne + Pronomen + Verb + pas.' },
    ],
  },
  {
    id: 'cest-ilest',
    title: 'C’est … oder Il est …?',
    level: 'A1',
    summary: 'C’est + Nomen mit Artikel / Name, Il est + Adjektiv / Beruf ohne Artikel.',
    rule: [
      'C’est + Artikel + Nomen: C’est un ami. C’est une bonne idée.',
      'C’est + Name / betontes Pronomen: C’est Paul. C’est moi.',
      'Il/Elle est + Adjektiv: Il est grand. Elle est sympa.',
      'Il/Elle est + Beruf/Nationalität OHNE Artikel: Il est médecin. Elle est française.',
      'Allgemeine Bewertung: C’est bon ! C’est difficile. (ça allgemein = c’est)',
    ],
    examples: [
      { t: 'C’est mon frère. Il est étudiant.', de: 'Das ist mein Bruder. Er ist Student.' },
      { t: 'C’est super !', de: 'Das ist super!' },
    ],
    speak: [
      { t: 'C’est une bonne idée.', de: 'Das ist eine gute Idee.' },
      { t: 'Elle est professeure.', de: 'Sie ist Lehrerin.' },
    ],
    quiz: [
      { q: '___ un bon restaurant.', options: ['Il est', 'C’est', 'Elle est', 'Ce sont'], answer: 1, explain: 'Artikel + Nomen → c’est.' },
      { q: '„Er ist Arzt“ =', options: ['C’est médecin.', 'Il est un médecin.', 'Il est médecin.', 'C’est le médecin.'], answer: 2, explain: 'Beruf nach il est ohne Artikel.' },
    ],
  },
  {
    id: 'il-y-a',
    title: 'Il y a – es gibt',
    level: 'A1',
    summary: 'Il y a = es gibt / da ist. Verneint: Il n’y a pas de …',
    rule: [
      'Il y a + Nomen: Il y a un problème. Il y a des enfants dans le parc.',
      'Verneinung: Il n’y a pas de pain. (un/une/des → de)',
      'Frage: Est-ce qu’il y a … ? / Y a-t-il … ?',
      'Vergangenheit: il y avait (Beschreibung) · Zukunft: il y aura.',
      'Achtung, zweite Bedeutung: il y a + Zeit = vor: Je suis arrivé il y a deux jours.',
    ],
    examples: [
      { t: 'Il y a une pharmacie près d’ici ?', de: 'Gibt es eine Apotheke in der Nähe?' },
      { t: 'Il n’y a plus de lait.', de: 'Es gibt keine Milch mehr.' },
    ],
    speak: [
      { t: 'Qu’est-ce qu’il y a ?', de: 'Was ist los?' },
      { t: 'Il y a beaucoup de monde.', de: 'Es sind viele Leute da.' },
    ],
    quiz: [
      { q: '„Es gibt kein Brot“ =', options: ['Il n’y a pas du pain.', 'Il n’y a pas de pain.', 'Il y a pas pain.', 'Il n’a pas de pain.'], answer: 1, explain: 'Il n’y a pas de + Nomen.' },
      { q: 'Was heißt „il y a deux jours“?', options: ['in zwei Tagen', 'seit zwei Tagen', 'vor zwei Tagen', 'zwei Tage lang'], answer: 2, explain: 'il y a + Zeitangabe = vor.' },
    ],
  },
  {
    id: 'recent-progressive',
    title: 'venir de & être en train de',
    level: 'A2',
    summary: 'Je viens de manger (ich habe gerade gegessen) · Je suis en train de manger (ich esse gerade).',
    rule: [
      'Passé récent: venir (Präsens) + de + Infinitiv = gerade eben getan: Il vient de partir.',
      'Verlauf: être en train de + Infinitiv = gerade dabei sein: Je suis en train de cuisiner.',
      'Futur proche (aller + Infinitiv) ergänzt die Reihe: vorher – gerade – gleich.',
      'Vor Vokal: de → d’: Elle vient d’arriver.',
    ],
    table: {
      title: 'Vorher – gerade – gleich',
      rows: [
        { person: 'gerade eben', t: 'Je viens de manger.' },
        { person: 'gerade dabei', t: 'Je suis en train de manger.' },
        { person: 'gleich', t: 'Je vais manger.' },
      ],
    },
    examples: [
      { t: 'Le train vient d’arriver.', de: 'Der Zug ist gerade angekommen.' },
      { t: 'On est en train de regarder un film.', de: 'Wir schauen gerade einen Film.' },
    ],
    speak: [
      { t: 'Je viens de rentrer.', de: 'Ich bin gerade nach Hause gekommen.' },
      { t: 'Je suis en train de travailler.', de: 'Ich arbeite gerade.' },
    ],
    quiz: [
      { q: '„Sie ist gerade angekommen“ =', options: ['Elle va arriver.', 'Elle vient d’arriver.', 'Elle est en train d’arriver.', 'Elle vient arriver.'], answer: 1, explain: 'venir de + Infinitiv = gerade eben.' },
      { q: '„Ich koche gerade“ =', options: ['Je viens de cuisiner.', 'Je suis en train de cuisiner.', 'Je vais cuisiner.', 'J’ai cuisiné.'], answer: 1, explain: 'être en train de = gerade dabei.' },
    ],
  },
  {
    id: 'time-expressions',
    title: 'Zeitangaben: depuis, il y a, pendant, dans',
    level: 'A2',
    summary: 'depuis = seit, il y a = vor, pendant = während/lang, dans = in (Zukunft).',
    rule: [
      'depuis + Präsens = seit (es dauert noch an): J’apprends le français depuis un an.',
      'il y a + Vergangenheit = vor: Je suis arrivé il y a une semaine.',
      'pendant = während / … lang: J’ai dormi pendant dix heures.',
      'dans + Zukunft = in: Le train part dans cinq minutes.',
      'Achtung: Deutsches „seit“ + Präsens funktioniert genauso – nicht ins Passé composé wechseln!',
    ],
    examples: [
      { t: 'J’habite ici depuis trois ans.', de: 'Ich wohne seit drei Jahren hier.' },
      { t: 'On se voit dans une heure.', de: 'Wir sehen uns in einer Stunde.' },
    ],
    speak: [
      { t: 'Depuis quand tu apprends le français ?', de: 'Seit wann lernst du Französisch?' },
      { t: 'Je suis là pendant une semaine.', de: 'Ich bin eine Woche lang da.' },
    ],
    quiz: [
      { q: '„Ich wohne seit zwei Jahren in Paris“ =', options: ['J’ai habité à Paris depuis deux ans.', 'J’habite à Paris depuis deux ans.', 'J’habite à Paris il y a deux ans.', 'J’habite à Paris pendant deux ans.'], answer: 1, explain: 'Andauernd → depuis + Präsens.' },
      { q: '„in zehn Minuten“ =', options: ['il y a dix minutes', 'depuis dix minutes', 'dans dix minutes', 'pendant dix minutes'], answer: 2, explain: 'Zukunft → dans.' },
    ],
  },
  {
    id: 'comparison',
    title: 'Vergleichen: plus, moins, aussi',
    level: 'A2',
    summary: 'plus … que (mehr als), moins … que (weniger als), aussi … que (so … wie).',
    rule: [
      'Komparativ: plus/moins/aussi + Adjektiv + que: Paris est plus grand que Lyon.',
      'Superlativ: le/la/les plus + Adjektiv: C’est la plus belle ville.',
      'Unregelmäßig: bon → meilleur (besser), le meilleur · bien → mieux (Adverb).',
      'Mengen: plus de / moins de / autant de + Nomen: J’ai plus de temps que toi.',
    ],
    examples: [
      { t: 'Le train est plus rapide que le bus.', de: 'Der Zug ist schneller als der Bus.' },
      { t: 'C’est le meilleur restaurant de la ville.', de: 'Das ist das beste Restaurant der Stadt.' },
    ],
    speak: [
      { t: 'Elle parle mieux que moi.', de: 'Sie spricht besser als ich.' },
      { t: 'C’est moins cher ici.', de: 'Hier ist es billiger.' },
    ],
    quiz: [
      { q: '„besser“ (Adjektiv: ein besserer Plan) =', options: ['plus bon', 'meilleur', 'mieux', 'plus bien'], answer: 1, explain: 'bon → meilleur.' },
      { q: '„Sie singt besser“ (Adverb) =', options: ['Elle chante meilleur.', 'Elle chante mieux.', 'Elle chante plus bien.', 'Elle chante plus bon.'], answer: 1, explain: 'bien → mieux.' },
    ],
  },
  {
    id: 'relatives',
    title: 'Relativsätze: qui, que, où',
    level: 'B1',
    summary: 'qui = Subjekt, que = Objekt, où = Ort oder Zeit – damit werden Sätze länger und natürlicher.',
    rule: [
      'qui ersetzt das Subjekt (danach folgt direkt das Verb): l’homme qui parle.',
      'que ersetzt das Objekt (danach folgt ein Subjekt): le livre que je lis. Vor Vokal: qu’ (le film qu’il aime).',
      'où für Ort und Zeit: la ville où j’habite · le jour où je suis arrivé.',
      'Die Wortstellung im Relativsatz bleibt normal: Subjekt – Verb.',
    ],
    examples: [
      { t: 'C’est la femme qui travaille avec moi.', de: 'Das ist die Frau, die mit mir arbeitet.' },
      { t: 'Le film que j’ai vu hier était génial.', de: 'Der Film, den ich gestern gesehen habe, war genial.' },
      { t: 'Marseille est la ville où je suis né.', de: 'Marseille ist die Stadt, in der ich geboren bin.' },
    ],
    speak: [
      { t: 'C’est le restaurant que je préfère.', de: 'Das ist das Restaurant, das ich am liebsten mag.' },
      { t: 'Tu connais quelqu’un qui parle arabe ?', de: 'Kennst du jemanden, der Arabisch spricht?' },
    ],
    quiz: [
      { q: 'Le livre ___ je lis est intéressant.', options: ['qui', 'que', 'où', 'dont'], answer: 1, explain: 'Objekt (ich lese das Buch) → que.' },
      { q: 'La fille ___ chante est ma sœur.', options: ['qui', 'que', 'où', 'qu’'], answer: 0, explain: 'Subjekt (das Mädchen singt) → qui.' },
      { q: 'La ville ___ j’habite est petite.', options: ['qui', 'que', 'où', 'quand'], answer: 2, explain: 'Ort → où.' },
    ],
  },
]

const t = (a: string): Token => ({ t: a })
const S = (id: string, de: string, fr: string): BuildSentence => {
  const parts: string[] = []
  for (const w of fr.split(' ')) {
    if ((w === '?' || w === '!') && parts.length) parts[parts.length - 1] += ` ${w}`
    else parts.push(w)
  }
  return { id, de, tokens: parts.map(t) }
}

export const build: BuildSentence[] = [
  // Kennenlernen
  S('b25', 'Ich lerne seit drei Monaten Französisch.', "J'apprends le français depuis trois mois"),
  S('b26', 'Ich bin dreißig Jahre alt.', "J'ai trente ans"),
  S('b27', 'Was machst du beruflich?', 'Tu fais quoi dans la vie ?'),
  S('b28', 'Ich arbeite in einem Büro.', 'Je travaille dans un bureau'),
  S('b29', 'Wohnst du hier in der Nähe?', 'Tu habites près d’ici ?'),
  S('b30', 'Das ist mein bester Freund.', "C'est mon meilleur ami"),
  // Café & Restaurant
  S('b31', 'Einen Tisch für zwei Personen, bitte.', 'Une table pour deux personnes, s’il vous plaît'),
  S('b32', 'Die Rechnung, bitte.', "L'addition, s'il vous plaît"),
  S('b33', 'Ich nehme das Tagesgericht.', 'Je prends le plat du jour'),
  S('b34', 'Kann ich mit Karte zahlen?', 'Je peux payer par carte ?'),
  S('b35', 'Ich bin allergisch gegen Nüsse.', 'Je suis allergique aux noix'),
  S('b36', 'Das war sehr lecker!', "C'était très bon !"),
  // Unterwegs
  S('b37', 'Wo ist die nächste Metrostation?', 'Où est la station de métro la plus proche ?'),
  S('b38', 'Wann fährt der nächste Zug?', 'À quelle heure part le prochain train ?'),
  S('b39', 'Ich möchte eine Fahrkarte nach Lyon.', 'Je voudrais un billet pour Lyon'),
  S('b40', 'Ist es weit von hier?', "C'est loin d'ici ?"),
  S('b41', 'Ich habe mich verlaufen.', 'Je me suis perdu'),
  // Alltag & Zeit
  S('b42', 'Ich stehe jeden Tag um sieben Uhr auf.', 'Je me lève tous les jours à sept heures'),
  S('b43', 'Am Wochenende gehe ich oft ins Kino.', 'Le week-end, je vais souvent au cinéma'),
  S('b44', 'Ich bin gerade nach Hause gekommen.', 'Je viens de rentrer à la maison'),
  S('b45', 'Ich arbeite gerade.', 'Je suis en train de travailler'),
  S('b46', 'Wir sehen uns in einer Stunde.', 'On se voit dans une heure'),
  // Vergangenheit erzählen
  S('b47', 'Gestern bin ich ins Restaurant gegangen.', 'Hier, je suis allé au restaurant'),
  S('b48', 'Wir haben einen Film gesehen.', 'Nous avons vu un film'),
  S('b49', 'Es hat den ganzen Tag geregnet.', 'Il a plu toute la journée'),
  S('b50', 'Als ich klein war, wohnte ich am Meer.', "Quand j'étais petit, j'habitais au bord de la mer"),
  S('b51', 'Ich habe gut geschlafen.', "J'ai bien dormi"),
  // Meinung & Gefühle
  S('b52', 'Ich finde, dass das eine gute Idee ist.', "Je trouve que c'est une bonne idée"),
  S('b53', 'Ich bin nicht einverstanden.', "Je ne suis pas d'accord"),
  S('b54', 'Das ist mir egal.', "Ça m'est égal"),
  S('b55', 'Ich freue mich, dich zu sehen.', 'Je suis content de te voir'),
  S('b56', 'Ich habe keine Lust.', "Je n'ai pas envie"),
  // Zukunft & Pläne
  S('b57', 'Nächstes Jahr werde ich nach Frankreich fahren.', "L'année prochaine, j'irai en France"),
  S('b58', 'Was machst du am Wochenende?', 'Qu’est-ce que tu fais ce week-end ?'),
  S('b59', 'Wenn es schön ist, gehen wir an den Strand.', "S'il fait beau, on ira à la plage"),
  S('b60', 'Ich würde gern Arabisch lernen.', "J'aimerais apprendre l'arabe"),
  // Komplexere Sätze
  S('b61', 'Das ist das Buch, das ich lese.', "C'est le livre que je lis"),
  S('b62', 'Ich kenne jemanden, der Arabisch spricht.', 'Je connais quelqu’un qui parle arabe'),
  S('b63', 'Ich bin müde, weil ich viel gearbeitet habe.', "Je suis fatigué parce que j'ai beaucoup travaillé"),
  S('b64', 'Ich muss gehen, sonst komme ich zu spät.', 'Je dois partir, sinon je vais être en retard'),
]

export const distractors: Token[] = [t('pas'), t('le'), t('que'), t('est'), t('vais'), t('y')]

const E = (id: string, fr: string, wrong: number, fix: string, de: string, explain: string, full?: string): ErrorSentence => ({
  id,
  tokens: fr.split(' ').map(t),
  wrong,
  fix: t(fix),
  de,
  explain,
  full: full ? t(full) : undefined,
})

export const errors: ErrorSentence[] = [
  E('e13', "J'ai habité ici depuis deux ans", 1, 'habite', 'Ich wohne seit zwei Jahren hier.', 'depuis + andauernde Situation → Präsens: J’habite ici depuis deux ans.', "J'habite ici depuis deux ans."),
  E('e14', 'Le train part pendant cinq minutes', 3, 'dans', 'Der Zug fährt in fünf Minuten ab.', 'Zeitpunkt in der Zukunft → dans (pendant = während/… lang).'),
  E('e15', "C'est médecin", 0, 'Il est', 'Er ist Arzt.', 'Beruf ohne Artikel → il/elle est.', 'Il est médecin.'),
  E('e16', 'Il est un bon ami', 0, "C'est", 'Er ist ein guter Freund.', 'Artikel + Nomen → c’est.', "C'est un bon ami."),
  E('e17', "Il n'y a pas des enfants", 4, 'd’', 'Es gibt keine Kinder.', 'Nach der Verneinung: des → de (vor Vokal d’).', "Il n'y a pas d'enfants."),
  E('e18', 'Je viens de arriver', 2, "d'", 'Ich bin gerade angekommen.', 'de wird vor Vokal zu d’.', "Je viens d'arriver."),
  E('e19', 'Elle chante plus bien que moi', 3, 'mieux', 'Sie singt besser als ich.', 'bien → mieux (nicht plus bien).', 'Elle chante mieux que moi.'),
  E('e20', "C'est le plus bon restaurant", 3, 'meilleur', 'Das ist das beste Restaurant.', 'bon → meilleur.', "C'est le meilleur restaurant."),
  E('e21', 'Le livre qui je lis est bon', 2, 'que', 'Das Buch, das ich lese, ist gut.', 'Objekt im Relativsatz → que.'),
  E('e22', 'La femme que parle est ma mère', 2, 'qui', 'Die Frau, die spricht, ist meine Mutter.', 'Subjekt im Relativsatz → qui.'),
  E('e23', "J'ai mangé bien", 2, 'bien mangé', 'Ich habe gut gegessen.', 'Kurze Adverbien stehen vor dem Partizip.', "J'ai bien mangé."),
  E('e24', 'Je ne mange le pas', 3, '(Stellung)', 'Ich esse ihn nicht.', 'Pronomen vor das Verb: ne + le + mange + pas.', 'Je ne le mange pas.'),
  E('e25', 'Elle est allé à Paris', 2, 'allée', 'Sie ist nach Paris gefahren.', 'Mit être passt sich das Partizip an: allée.'),
  E('e26', 'Si je serais riche, je voyagerais', 2, 'étais', 'Wenn ich reich wäre, würde ich reisen.', 'Nach si nie Conditionnel: si + imparfait.'),
  E('e27', 'Nous allons au la plage', 2, 'à', 'Wir gehen an den Strand.', 'à + la bleibt à la; au = à + le.', 'Nous allons à la plage.'),
]

export const explanations: Explanation[] = [
  { q: 'Wie baue ich schnell eigene Sätze?', a: 'Nimm im Satz-Labor (Sentence Builder) ein Verb und spiel alle Zeiten durch: je parle → j’ai parlé → je parlais → je vais parler → je parlerai → je parlerais. Dann verneine und stell eine Frage. So hast du in fünf Minuten 20 korrekte Sätze laut gesagt.' },
  { q: 'Welche 10 Verben brauche ich am meisten?', a: 'être, avoir, faire, aller, pouvoir, vouloir, devoir, savoir, prendre, venir. Mit ihnen und einem Infinitiv kannst du fast alles sagen: Je peux venir. Je dois partir. Je veux apprendre.' },
  { q: 'Muss ich „ne“ immer sagen?', a: 'Geschrieben ja. Gesprochen lassen Franzosen das „ne“ sehr oft weg: Je sais pas, C’est pas grave. Lerne die vollständige Form, verstehe aber auch die kurze.' },
]

export const dialogues: Dialogue[] = [
  {
    id: 'd-restaurant', title: 'Im Restaurant', level: 'A2', situation: 'Abendessen in einem Bistro.',
    lines: [
      { who: 'them', t: 'Bonsoir, vous avez réservé ?', de: 'Guten Abend, haben Sie reserviert?' },
      { who: 'you', t: 'Non, mais vous avez une table pour deux ?', de: 'Nein, aber haben Sie einen Tisch für zwei?' },
      { who: 'them', t: 'Oui, bien sûr. Voici la carte.', de: 'Ja, natürlich. Hier ist die Karte.' },
      { who: 'you', t: 'Qu’est-ce que vous nous conseillez ?', de: 'Was empfehlen Sie uns?' },
      { who: 'them', t: 'Le plat du jour est un poulet aux herbes, il est délicieux.', de: 'Das Tagesgericht ist Kräuterhähnchen, es ist köstlich.' },
      { who: 'you', t: 'Parfait, je vais prendre ça, avec une carafe d’eau.', de: 'Perfekt, ich nehme das, mit einer Karaffe Wasser.' },
      { who: 'them', t: 'Et comme dessert ?', de: 'Und als Nachtisch?' },
      { who: 'you', t: 'Je n’ai plus faim, merci. L’addition, s’il vous plaît.', de: 'Ich habe keinen Hunger mehr, danke. Die Rechnung, bitte.' },
    ],
  },
  {
    id: 'd-hotel', title: 'Im Hotel', level: 'A2', situation: 'Du checkst ein.',
    lines: [
      { who: 'you', t: 'Bonjour, j’ai une réservation au nom de …', de: 'Guten Tag, ich habe eine Reservierung auf den Namen …' },
      { who: 'them', t: 'Oui, une chambre double pour trois nuits, c’est ça ?', de: 'Ja, ein Doppelzimmer für drei Nächte, richtig?' },
      { who: 'you', t: 'Exactement. Le petit-déjeuner est compris ?', de: 'Genau. Ist das Frühstück inklusive?' },
      { who: 'them', t: 'Oui, il est servi de sept heures à dix heures.', de: 'Ja, es wird von sieben bis zehn Uhr serviert.' },
      { who: 'you', t: 'Est-ce qu’il y a le wifi dans la chambre ?', de: 'Gibt es WLAN im Zimmer?' },
      { who: 'them', t: 'Oui, le code est sur votre clé. Bon séjour !', de: 'Ja, der Code steht auf Ihrem Schlüssel. Schönen Aufenthalt!' },
    ],
  },
  {
    id: 'd-opinion', title: 'Seine Meinung sagen', level: 'B1', situation: 'Diskussion über Stadt oder Land.',
    lines: [
      { who: 'them', t: 'Tu préfères vivre en ville ou à la campagne ?', de: 'Lebst du lieber in der Stadt oder auf dem Land?' },
      { who: 'you', t: 'Je préfère la ville, parce qu’il y a plus de choses à faire.', de: 'Ich mag die Stadt lieber, weil es mehr zu tun gibt.' },
      { who: 'them', t: 'Mais c’est plus cher et plus stressant, non ?', de: 'Aber es ist teurer und stressiger, oder?' },
      { who: 'you', t: 'C’est vrai, mais je trouve que la vie y est plus intéressante.', de: 'Das stimmt, aber ich finde, das Leben dort ist interessanter.' },
      { who: 'them', t: 'Moi, si je pouvais, j’habiterais près de la mer.', de: 'Ich würde, wenn ich könnte, am Meer wohnen.' },
      { who: 'you', t: 'Ça, c’est une bonne idée ! On pourrait y aller cet été.', de: 'Das ist eine gute Idee! Wir könnten diesen Sommer hinfahren.' },
    ],
  },
]
