/*
 * Französischer Satzmotor für das Satz-Labor.
 * Bildet aus Person + Verb + Zeit + Verneinung + Satzart + Ergänzung einen korrekten Satz:
 * – Konjugation (Präsens, Passé composé, Imparfait, Futur proche, Futur simple, Conditionnel)
 * – avoir/être im Passé composé inkl. Angleichung des Partizips
 * – reflexive Verben, Elision (j', n', m', t', s', qu'), „de“ nach Verneinung
 * – Fragen: Intonation, est-ce que, Inversion mit -t-
 */

export type Person = 'je' | 'tu' | 'il' | 'elle' | 'on' | 'nous' | 'vous' | 'ils' | 'elles'
export type Tense = 'pres' | 'pc' | 'imp' | 'fp' | 'fut' | 'cond'
export type Neg = 'none' | 'pas' | 'jamais' | 'plus'
export type QType = 'statement' | 'intonation' | 'estceque' | 'inversion'

export interface FrObj {
  /** Ergänzung im bejahten Satz */
  t: string
  /** Form nach Verneinung (z. B. „du pain“ → „de pain“) */
  neg?: string
  de: string
  /** Adjektiv, das sich ans Subjekt angleicht */
  adj?: boolean
  /** kurzes Adverb (bien, tout, beaucoup, souvent): steht in zusammengesetzten Zeiten vor Partizip/Infinitiv */
  adv?: boolean
}

export interface FrVerb {
  inf: string
  de: string
  pres: [string, string, string, string, string, string]
  pp: string
  aux: 'avoir' | 'être'
  fut: string
  /** Imparfait-Stamm, falls er nicht aus der nous-Form folgt */
  imp?: string
  refl?: boolean
  objects: FrObj[]
  level: 'A1' | 'A2'
}

export const PERSONS: { id: Person; de: string }[] = [
  { id: 'je', de: 'ich' },
  { id: 'tu', de: 'du' },
  { id: 'il', de: 'er' },
  { id: 'elle', de: 'sie (Sg.)' },
  { id: 'on', de: 'man / wir' },
  { id: 'nous', de: 'wir' },
  { id: 'vous', de: 'ihr / Sie' },
  { id: 'ils', de: 'sie (Pl., m)' },
  { id: 'elles', de: 'sie (Pl., w)' },
]

export const TENSES: { id: Tense; name: string; de: string }[] = [
  { id: 'pres', name: 'Présent', de: 'Gegenwart – was jetzt oder regelmäßig passiert' },
  { id: 'pc', name: 'Passé composé', de: 'Vergangenheit – abgeschlossene Handlung (beim Sprechen die wichtigste)' },
  { id: 'imp', name: 'Imparfait', de: 'Vergangenheit – Beschreibung, Hintergrund, Gewohnheit' },
  { id: 'fp', name: 'Futur proche', de: 'nahe Zukunft – „ich werde gleich …“ (aller + Infinitiv)' },
  { id: 'fut', name: 'Futur simple', de: 'Zukunft – Pläne, Versprechen, Vorhersagen' },
  { id: 'cond', name: 'Conditionnel', de: '„würde …“ – höflich, Wunsch, Hypothese' },
]

export const NEGS: { id: Neg; fr: string; de: string }[] = [
  { id: 'none', fr: '—', de: 'bejaht' },
  { id: 'pas', fr: 'ne … pas', de: 'nicht / kein' },
  { id: 'jamais', fr: 'ne … jamais', de: 'nie' },
  { id: 'plus', fr: 'ne … plus', de: 'nicht mehr' },
]

export const QTYPES: { id: QType; name: string; de: string }[] = [
  { id: 'statement', name: 'Aussage', de: 'normaler Satz' },
  { id: 'intonation', name: 'Frage (Stimme)', de: 'locker – nur die Stimme geht hoch' },
  { id: 'estceque', name: 'Est-ce que …?', de: 'neutral – passt immer' },
  { id: 'inversion', name: 'Inversion', de: 'gehoben – Verb vor das Pronomen' },
]

const IDX: Record<Person, number> = { je: 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 }
const REFL = ['me', 'te', 'se', 'nous', 'vous', 'se']
const AVOIR = ['ai', 'as', 'a', 'avons', 'avez', 'ont']
const ETRE = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont']
const ALLER = ['vais', 'vas', 'va', 'allons', 'allez', 'vont']
const FUT_END = ['ai', 'as', 'a', 'ons', 'ez', 'ont']
const IMP_END = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient']

/* ---------- Hilfen zum Erzeugen regelmäßiger Verben ---------- */

type Base = Omit<FrVerb, 'objects' | 'level' | 'de'>

function er(inf: string, opts: Partial<Base> = {}): Base {
  const st = inf.slice(0, -2)
  const nous = st.endsWith('g') ? `${st}eons` : st.endsWith('c') ? `${st.slice(0, -1)}çons` : `${st}ons`
  return { inf, pres: [`${st}e`, `${st}es`, `${st}e`, nous, `${st}ez`, `${st}ent`], pp: `${st}é`, aux: 'avoir', fut: inf, ...opts }
}
function ir(inf: string): Base {
  const st = inf.slice(0, -2)
  return { inf, pres: [`${st}is`, `${st}is`, `${st}it`, `${st}issons`, `${st}issez`, `${st}issent`], pp: `${st}i`, aux: 'avoir', fut: inf }
}
function re(inf: string, opts: Partial<Base> = {}): Base {
  const st = inf.slice(0, -2)
  return { inf, pres: [`${st}s`, `${st}s`, st, `${st}ons`, `${st}ez`, `${st}ent`], pp: `${st}u`, aux: 'avoir', fut: inf.slice(0, -1), ...opts }
}
function irr(inf: string, pres: string, pp: string, fut: string, aux: 'avoir' | 'être' = 'avoir', imp?: string): Base {
  const p = pres.split(' ') as Base['pres']
  return { inf, pres: p, pp, aux, fut, imp }
}
function v(base: Base, de: string, level: 'A1' | 'A2', objects: FrObj[]): FrVerb {
  return { ...base, de, level, objects: [{ t: '', de: '(ohne Ergänzung)' }, ...objects] }
}
const o = (t: string, de: string, neg?: string): FrObj => ({ t, de, neg })
const adj = (t: string, de: string): FrObj => ({ t, de, adj: true })
const adv = (t: string, de: string): FrObj => ({ t, de, adv: true })

/* ---------- Die Verben ---------- */

export const VERBS: FrVerb[] = [
  v(irr('être', 'suis es est sommes êtes sont', 'été', 'ser', 'avoir', 'ét'), 'sein', 'A1', [
    adj('fatigué', 'müde'),
    adj('content', 'zufrieden, froh'),
    adj('allemand', 'deutsch, Deutsche(r)'),
    o('à la maison', 'zu Hause'),
    o('en retard', 'zu spät'),
  ]),
  v(irr('avoir', 'ai as a avons avez ont', 'eu', 'aur'), 'haben', 'A1', [
    o('faim', 'Hunger'),
    o('soif', 'Durst'),
    o('le temps', 'die Zeit'),
    o('un frère', 'einen Bruder', 'de frère'),
    o('une voiture', 'ein Auto', 'de voiture'),
  ]),
  v(irr('aller', 'vais vas va allons allez vont', 'allé', 'ir', 'être'), 'gehen, fahren', 'A1', [
    o('au marché', 'zum Markt'),
    o('à la plage', 'an den Strand'),
    o('en France', 'nach Frankreich'),
    o('au travail', 'zur Arbeit'),
    o('chez des amis', 'zu Freunden'),
  ]),
  v(irr('faire', 'fais fais fait faisons faites font', 'fait', 'fer'), 'machen, tun', 'A1', [
    o('du sport', 'Sport', 'de sport'),
    o('la cuisine', 'das Essen (kochen)'),
    o('les courses', 'die Einkäufe'),
    o('une promenade', 'einen Spaziergang', 'de promenade'),
  ]),
  v(irr('venir', 'viens viens vient venons venez viennent', 'venu', 'viendr', 'être'), 'kommen', 'A1', [
    o('ce soir', 'heute Abend'),
    o('avec nous', 'mit uns'),
    o("d'Allemagne", 'aus Deutschland'),
    o('en bus', 'mit dem Bus'),
  ]),
  v(irr('prendre', 'prends prends prend prenons prenez prennent', 'pris', 'prendr'), 'nehmen', 'A1', [
    o('le bus', 'den Bus'),
    o('le train', 'den Zug'),
    o('un café', 'einen Kaffee', 'de café'),
    o('une photo', 'ein Foto', 'de photo'),
  ]),
  v(irr('apprendre', 'apprends apprends apprend apprenons apprenez apprennent', 'appris', 'apprendr'), 'lernen', 'A1', [
    o('le français', 'Französisch'),
    o("l'arabe", 'Arabisch'),
    o('vite', 'schnell'),
  ]),
  v(irr('comprendre', 'comprends comprends comprend comprenons comprenez comprennent', 'compris', 'comprendr'), 'verstehen', 'A1', [
    o('la question', 'die Frage'),
    o('le français', 'Französisch'),
    adv('tout', 'alles'),
  ]),
  v(irr('pouvoir', 'peux peux peut pouvons pouvez peuvent', 'pu', 'pourr'), 'können', 'A1', [
    o('venir demain', 'morgen kommen'),
    o('parler plus lentement', 'langsamer sprechen'),
    o('payer par carte', 'mit Karte zahlen'),
    o('entrer', 'hereinkommen'),
  ]),
  v(irr('vouloir', 'veux veux veut voulons voulez veulent', 'voulu', 'voudr'), 'wollen', 'A1', [
    o('partir', 'losgehen'),
    o('apprendre le français', 'Französisch lernen'),
    o('rester ici', 'hierbleiben'),
    o('un café', 'einen Kaffee', 'de café'),
  ]),
  v(irr('devoir', 'dois dois doit devons devez doivent', 'dû', 'devr'), 'müssen, sollen', 'A1', [
    o('travailler demain', 'morgen arbeiten'),
    o('partir maintenant', 'jetzt losgehen'),
    o('faire les devoirs', 'die Hausaufgaben machen'),
  ]),
  v(irr('savoir', 'sais sais sait savons savez savent', 'su', 'saur'), 'wissen, können (gelernt)', 'A1', [
    o('nager', 'schwimmen'),
    o('la réponse', 'die Antwort'),
    o('parler arabe', 'Arabisch sprechen'),
  ]),
  v(irr('connaître', 'connais connais connaît connaissons connaissez connaissent', 'connu', 'connaîtr'), 'kennen', 'A2', [
    o('Paris', 'Paris'),
    o('cette ville', 'diese Stadt'),
    o('un bon restaurant', 'ein gutes Restaurant', 'de bon restaurant'),
  ]),
  v(irr('voir', 'vois vois voit voyons voyez voient', 'vu', 'verr'), 'sehen', 'A1', [
    o('la mer', 'das Meer'),
    o('un film', 'einen Film', 'de film'),
    o('mes amis', 'meine Freunde'),
  ]),
  v(irr('boire', 'bois bois boit buvons buvez boivent', 'bu', 'boir'), 'trinken', 'A1', [
    o("de l'eau", 'Wasser', "d'eau"),
    o('du café', 'Kaffee', 'de café'),
    o('du thé', 'Tee', 'de thé'),
  ]),
  v(irr('lire', 'lis lis lit lisons lisez lisent', 'lu', 'lir'), 'lesen', 'A1', [
    o('un livre', 'ein Buch', 'de livre'),
    o('le journal', 'die Zeitung'),
    o('des messages', 'Nachrichten', 'de messages'),
  ]),
  v(irr('écrire', 'écris écris écrit écrivons écrivez écrivent', 'écrit', 'écrir'), 'schreiben', 'A1', [
    o('un message', 'eine Nachricht', 'de message'),
    o('une lettre', 'einen Brief', 'de lettre'),
    o('en français', 'auf Französisch'),
  ]),
  v(irr('dire', 'dis dis dit disons dites disent', 'dit', 'dir'), 'sagen', 'A1', [
    o('la vérité', 'die Wahrheit'),
    o('bonjour', '„bonjour“'),
    o('merci', '„danke“'),
  ]),
  v(irr('mettre', 'mets mets met mettons mettez mettent', 'mis', 'mettr'), 'legen, anziehen', 'A2', [
    o('une veste', 'eine Jacke', 'de veste'),
    o('la table', 'den Tisch (decken)'),
    o('du sucre', 'Zucker', 'de sucre'),
  ]),
  v(irr('partir', 'pars pars part partons partez partent', 'parti', 'partir', 'être'), 'abfahren, weggehen', 'A1', [
    o('demain', 'morgen'),
    o('en vacances', 'in den Urlaub'),
    o('à huit heures', 'um acht Uhr'),
  ]),
  v(irr('sortir', 'sors sors sort sortons sortez sortent', 'sorti', 'sortir', 'être'), 'ausgehen, hinausgehen', 'A2', [
    o('ce soir', 'heute Abend'),
    o('avec des amis', 'mit Freunden'),
    o('du travail', 'aus der Arbeit'),
  ]),
  v(irr('dormir', 'dors dors dort dormons dormez dorment', 'dormi', 'dormir'), 'schlafen', 'A1', [
    adv('bien', 'gut'),
    o('huit heures', 'acht Stunden'),
    o('chez des amis', 'bei Freunden'),
  ]),
  v(irr('ouvrir', 'ouvre ouvres ouvre ouvrons ouvrez ouvrent', 'ouvert', 'ouvrir'), 'öffnen', 'A2', [
    o('la porte', 'die Tür'),
    o('la fenêtre', 'das Fenster'),
    o('le magasin', 'den Laden'),
  ]),
  v(irr('acheter', 'achète achètes achète achetons achetez achètent', 'acheté', 'achèter'), 'kaufen', 'A1', [
    o('du pain', 'Brot', 'de pain'),
    o('des fruits', 'Obst', 'de fruits'),
    o('une voiture', 'ein Auto', 'de voiture'),
    o('un cadeau', 'ein Geschenk', 'de cadeau'),
  ]),
  v(irr('appeler', 'appelle appelles appelle appelons appelez appellent', 'appelé', 'appeller'), 'anrufen, rufen', 'A2', [
    o('ma mère', 'meine Mutter'),
    o('un taxi', 'ein Taxi', 'de taxi'),
    o('le médecin', 'den Arzt'),
  ]),
  v(er('parler'), 'sprechen', 'A1', [
    o('français', 'Französisch'),
    o('avec des amis', 'mit Freunden'),
    o('au téléphone', 'am Telefon'),
    o('lentement', 'langsam'),
  ]),
  v(er('aimer'), 'lieben, mögen', 'A1', [
    o('la musique', 'die Musik'),
    o('le chocolat', 'die Schokolade'),
    o('voyager', 'reisen'),
    o('danser', 'tanzen'),
  ]),
  v(er('habiter'), 'wohnen', 'A1', [
    o('à Berlin', 'in Berlin'),
    o('en France', 'in Frankreich'),
    o('ici', 'hier'),
  ]),
  v(er('travailler'), 'arbeiten', 'A1', [
    adv('beaucoup', 'viel'),
    o('à la maison', 'zu Hause'),
    o('dans un bureau', 'in einem Büro'),
  ]),
  v(er('manger'), 'essen', 'A1', [
    o('une pomme', 'einen Apfel', 'de pomme'),
    o('du pain', 'Brot', 'de pain'),
    o('de la viande', 'Fleisch', 'de viande'),
    o('au restaurant', 'im Restaurant'),
  ]),
  v(er('regarder'), 'anschauen', 'A1', [
    o('la télé', 'fern (den Fernseher)'),
    o('un film', 'einen Film', 'de film'),
    o('les photos', 'die Fotos'),
  ]),
  v(er('écouter'), 'zuhören, hören', 'A1', [
    o('de la musique', 'Musik', 'de musique'),
    o('la radio', 'Radio'),
    o('le professeur', 'dem Lehrer'),
  ]),
  v(er('chercher'), 'suchen', 'A1', [
    o('mes clés', 'meine Schlüssel'),
    o('un hôtel', 'ein Hotel', "d'hôtel"),
    o('du travail', 'Arbeit', 'de travail'),
  ]),
  v(er('trouver'), 'finden', 'A1', [
    o('la solution', 'die Lösung'),
    o('un appartement', 'eine Wohnung', "d'appartement"),
    o('mes clés', 'meine Schlüssel'),
  ]),
  v(er('jouer'), 'spielen', 'A1', [
    o('au foot', 'Fußball'),
    o('de la guitare', 'Gitarre'),
    o('avec les enfants', 'mit den Kindern'),
  ]),
  v(er('commencer'), 'anfangen', 'A2', [
    o('le travail', 'die Arbeit'),
    o('à huit heures', 'um acht Uhr'),
    o('un nouveau livre', 'ein neues Buch', 'de nouveau livre'),
  ]),
  v(er('étudier'), 'studieren, lernen', 'A1', [
    o('le français', 'Französisch'),
    o("à l'université", 'an der Uni'),
    o('la grammaire', 'die Grammatik'),
  ]),
  v(er('voyager'), 'reisen', 'A1', [
    o('en train', 'mit dem Zug'),
    o('au Maroc', 'nach Marokko'),
    adv('souvent', 'oft'),
  ]),
  v(er('visiter'), 'besichtigen', 'A2', [
    o('Paris', 'Paris'),
    o('le musée', 'das Museum'),
    o('la vieille ville', 'die Altstadt'),
  ]),
  v(er('demander'), 'fragen, bitten um', 'A2', [
    o("l'addition", 'die Rechnung'),
    o('le chemin', 'nach dem Weg'),
    o("de l'aide", 'Hilfe', "d'aide"),
  ]),
  v(er('penser'), 'denken', 'A2', [
    o('à mes parents', 'an meine Eltern'),
    o('à la France', 'an Frankreich'),
  ]),
  v(er('oublier'), 'vergessen', 'A2', [
    o('mes clés', 'meine Schlüssel'),
    o('le rendez-vous', 'den Termin'),
    o('le nom', 'den Namen'),
  ]),
  v(er('donner'), 'geben', 'A1', [
    o('un cadeau', 'ein Geschenk', 'de cadeau'),
    o("de l'argent", 'Geld', "d'argent"),
    o('des conseils', 'Ratschläge', 'de conseils'),
  ]),
  v(er('rester', { aux: 'être' }), 'bleiben', 'A1', [
    o('à la maison', 'zu Hause'),
    o('ici', 'hier'),
    o('une semaine', 'eine Woche'),
  ]),
  v(er('arriver', { aux: 'être' }), 'ankommen', 'A1', [
    o('à la gare', 'am Bahnhof'),
    o('en retard', 'zu spät'),
    o('demain', 'morgen'),
  ]),
  v(er('entrer', { aux: 'être' }), 'hineingehen', 'A2', [
    o('dans la maison', 'ins Haus'),
    o('dans le magasin', 'in den Laden'),
  ]),
  v(er('rentrer', { aux: 'être' }), 'nach Hause kommen', 'A2', [
    o('à la maison', 'nach Hause'),
    o('tard', 'spät'),
    o('demain', 'morgen'),
  ]),
  v(ir('finir'), 'beenden', 'A1', [
    o('le travail', 'die Arbeit'),
    o('les devoirs', 'die Hausaufgaben'),
    o('à six heures', 'um sechs Uhr'),
  ]),
  v(ir('choisir'), 'auswählen', 'A2', [
    o('un plat', 'ein Gericht', 'de plat'),
    o('le menu', 'das Menü'),
    o('la robe rouge', 'das rote Kleid'),
  ]),
  v(re('attendre'), 'warten (auf)', 'A1', [
    o('le bus', 'auf den Bus'),
    o('mon ami', 'auf meinen Freund'),
    o('longtemps', 'lange'),
  ]),
  v(re('répondre'), 'antworten', 'A2', [
    o('à la question', 'auf die Frage'),
    o('au message', 'auf die Nachricht'),
    o('vite', 'schnell'),
  ]),
  v(re('entendre'), 'hören', 'A2', [
    o('la musique', 'die Musik'),
    o('un bruit', 'ein Geräusch', 'de bruit'),
  ]),
  v(re('descendre', { aux: 'être' }), 'aussteigen, hinuntergehen', 'A2', [
    o('du bus', 'aus dem Bus'),
    o('à la prochaine station', 'an der nächsten Station'),
  ]),
  v({ ...irr('se lever', 'lève lèves lève levons levez lèvent', 'levé', 'lèver', 'être'), refl: true }, 'aufstehen', 'A2', [
    o('tôt', 'früh'),
    o('à sept heures', 'um sieben Uhr'),
    o('tard', 'spät'),
  ]),
  v({ ...er('coucher', { aux: 'être' }), inf: 'se coucher', refl: true }, 'schlafen gehen', 'A2', [
    o('tard', 'spät'),
    o('à onze heures', 'um elf Uhr'),
    o('tôt', 'früh'),
  ]),
  v({ ...er('habiller', { aux: 'être' }), inf: "s'habiller", refl: true }, 'sich anziehen', 'A2', [
    o('vite', 'schnell'),
    o('en noir', 'in Schwarz'),
  ]),
]

/* ---------- Konjugation ---------- */

function bareInf(vb: FrVerb): string {
  return vb.refl ? vb.inf.replace(/^se |^s'/, '') : vb.inf
}

function impStem(vb: FrVerb): string {
  if (vb.imp) return vb.imp
  return vb.pres[3].replace(/ons$/, '')
}

function impForm(vb: FrVerb, i: number): string {
  let st = impStem(vb)
  const end = IMP_END[i]
  if (end.startsWith('i')) {
    if (st.endsWith('ge')) st = st.slice(0, -1)
    if (st.endsWith('ç')) st = `${st.slice(0, -1)}c`
  }
  return st + end
}

/** Angleichung von Partizip / Adjektiv an das Subjekt */
export function agree(word: string, person: Person, fem: boolean): string {
  const female = person === 'elle' || person === 'elles' || (fem && ['je', 'tu', 'nous', 'vous'].includes(person))
  const plural = ['nous', 'vous', 'ils', 'elles'].includes(person)
  let w = word
  if (female && !w.endsWith('e')) w += 'e'
  if (plural && !/[sx]$/.test(w)) w += 's'
  return w
}

const VOWEL = /^[aeiouyhàâäéèêëîïôöûùœ]/i

/** Verkürzt je/ne/me/te/se/que vor Vokal oder stummem h */
function elide(tokens: string[]): string {
  const out: string[] = []
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    const next = tokens[i + 1]
    if (next && ['je', 'ne', 'me', 'te', 'se', 'que'].includes(t.toLowerCase()) && VOWEL.test(next)) {
      out.push(`${t.slice(0, -1)}'${next}`)
      i++
      continue
    }
    out.push(t)
  }
  return out.join(' ')
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export interface BuildInput {
  verb: FrVerb
  person: Person
  tense: Tense
  neg: Neg
  q: QType
  fem: boolean
  obj: FrObj
}

export interface BuildResult {
  text: string
  /** Hinweis, wenn etwas automatisch angepasst wurde */
  note?: string
}

export function finiteForm(vb: FrVerb, person: Person, tense: Exclude<Tense, 'pc' | 'fp'>): string {
  const i = IDX[person]
  if (tense === 'pres') return vb.pres[i]
  if (tense === 'imp') return impForm(vb, i)
  if (tense === 'fut') return vb.fut + FUT_END[i]
  return vb.fut + IMP_END[i]
}

export function buildSentence(inp: BuildInput): BuildResult {
  const { verb: vb, person, tense, neg, fem, obj } = inp
  let q = inp.q
  let note: string | undefined
  const i = IDX[person]

  let finite: string
  let rest: string[] = []
  let reflBeforeFinite: string | null = null

  if (tense === 'pc') {
    finite = (vb.aux === 'être' ? ETRE : AVOIR)[i]
    rest = [vb.aux === 'être' ? agree(vb.pp, person, fem) : vb.pp]
    if (vb.refl) reflBeforeFinite = REFL[i]
  } else if (tense === 'fp') {
    finite = ALLER[i]
    rest = vb.refl ? [REFL[i], bareInf(vb)] : [vb.inf]
  } else {
    finite = finiteForm(vb, person, tense)
    if (vb.refl) reflBeforeFinite = REFL[i]
  }

  let complement = obj.t
  if (complement && neg !== 'none' && obj.neg) complement = obj.neg
  if (complement && obj.adj) complement = agree(complement, person, fem)
  const comp = complement ? complement.split(' ') : []
  // kurze Adverbien stehen in zusammengesetzten Zeiten vor dem Partizip bzw. Infinitiv: j'ai bien dormi, je vais tout comprendre
  const tail = obj.adv && rest.length ? [...comp, ...rest] : [...rest, ...comp]
  const negWord = neg === 'none' ? null : neg

  if (q === 'inversion' && person === 'je') {
    q = 'estceque'
    note = 'Mit „je“ verwendet man im heutigen Französisch keine Inversion – Parlix nimmt „est-ce que“.'
  }

  if (q === 'inversion') {
    const needsT = ['il', 'elle', 'on'].includes(person) && /[ea]$/.test(finite)
    const inv = `${finite}${needsT ? '-t-' : '-'}${person}`
    const tokens = [...(negWord ? ['ne'] : []), ...(reflBeforeFinite ? [reflBeforeFinite] : []), inv, ...(negWord ? [negWord] : []), ...tail]
    return { text: `${cap(elide(tokens))} ?`, note }
  }

  const tokens = [person, ...(negWord ? ['ne'] : []), ...(reflBeforeFinite ? [reflBeforeFinite] : []), finite, ...(negWord ? [negWord] : []), ...tail]
  const statement = elide(tokens)

  if (q === 'statement') return { text: `${cap(statement)}.`, note }
  if (q === 'intonation') return { text: `${cap(statement)} ?`, note }
  // est-ce que
  return { text: cap(elide(['est-ce', 'que', ...statement.split(' ')])) + ' ?', note }
}

/** Konjugationstabelle (bejaht, ohne Ergänzung) für die Anzeige */
export function conjugationTable(vb: FrVerb, tense: Tense, fem: boolean): { person: string; form: string }[] {
  const ps: Person[] = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
  return ps.map((p) => ({
    person: p === 'il' ? 'il / elle / on' : p === 'ils' ? 'ils / elles' : p,
    form: buildSentence({ verb: vb, person: p, tense, neg: 'none', q: 'statement', fem, obj: { t: '', de: '' } }).text.replace(/\.$/, ''),
  }))
}
