import type { Pattern, Root, VerbForm } from './types'

/*
 * Arabische Wurzeln (Fuṣḥā).
 * Jede Wurzel trägt eine Grundbedeutung; Muster (awzān) formen daraus Wörter.
 * p = Muster mit der Modellwurzel f-ʿ-l.
 */
export const ROOTS: Root[] = [
  {
    id: 'ktb', r: 'ك-ت-ب', tr: 'k-t-b', meaning: 'schreiben',
    words: [
      { t: 'كَتَبَ', tr: 'kataba', de: 'er schrieb', p: 'faʿala' },
      { t: 'كِتَاب', tr: 'kitāb', de: 'Buch', p: 'fiʿāl' },
      { t: 'كُتُب', tr: 'kutub', de: 'Bücher', p: 'fuʿul' },
      { t: 'كَاتِب', tr: 'kātib', de: 'Schriftsteller, Schreiber', p: 'fāʿil' },
      { t: 'مَكْتُوب', tr: 'maktūb', de: 'geschrieben; Brief', p: 'mafʿūl' },
      { t: 'مَكْتَب', tr: 'maktab', de: 'Büro, Schreibtisch', p: 'mafʿal' },
      { t: 'مَكْتَبَة', tr: 'maktaba', de: 'Bibliothek, Buchhandlung', p: 'mafʿala' },
    ],
  },
  {
    id: 'drs', r: 'د-ر-س', tr: 'd-r-s', meaning: 'lernen, studieren',
    words: [
      { t: 'دَرَسَ', tr: 'darasa', de: 'er studierte', p: 'faʿala' },
      { t: 'دَرْس', tr: 'dars', de: 'Lektion, Unterricht', p: 'faʿl' },
      { t: 'مَدْرَسَة', tr: 'madrasa', de: 'Schule', p: 'mafʿala' },
      { t: 'دَرَّسَ', tr: 'darrasa', de: 'er unterrichtete', p: 'faʿʿala (II)' },
      { t: 'مُدَرِّس', tr: 'mudarris', de: 'Lehrer', p: 'mufaʿʿil' },
      { t: 'دِرَاسَة', tr: 'dirāsa', de: 'Studium, Studie', p: 'fiʿāla' },
    ],
  },
  {
    id: 'Elm', r: 'ع-ل-م', tr: 'ʿ-l-m', meaning: 'wissen',
    words: [
      { t: 'عَلِمَ', tr: 'ʿalima', de: 'er wusste', p: 'faʿila' },
      { t: 'عِلْم', tr: 'ʿilm', de: 'Wissen, Wissenschaft', p: 'fiʿl' },
      { t: 'عَالِم', tr: 'ʿālim', de: 'Gelehrter, Wissenschaftler', p: 'fāʿil' },
      { t: 'عَلَّمَ', tr: 'ʿallama', de: 'er lehrte', p: 'faʿʿala (II)' },
      { t: 'مُعَلِّم', tr: 'muʿallim', de: 'Lehrer', p: 'mufaʿʿil' },
      { t: 'تَعَلَّمَ', tr: 'taʿallama', de: 'er lernte', p: 'tafaʿʿala (V)' },
      { t: 'تَعْلِيم', tr: 'taʿlīm', de: 'Bildung, Unterricht', p: 'tafʿīl' },
      { t: 'مَعْلُومَات', tr: 'maʿlūmāt', de: 'Informationen', p: 'mafʿūl + āt' },
    ],
  },
  {
    id: 'fth', r: 'ف-ت-ح', tr: 'f-t-ḥ', meaning: 'öffnen',
    words: [
      { t: 'فَتَحَ', tr: 'fataḥa', de: 'er öffnete', p: 'faʿala' },
      { t: 'مِفْتَاح', tr: 'miftāḥ', de: 'Schlüssel', p: 'mifʿāl' },
      { t: 'مَفْتُوح', tr: 'maftūḥ', de: 'offen, geöffnet', p: 'mafʿūl' },
      { t: 'اِفْتِتَاح', tr: 'iftitāḥ', de: 'Eröffnung', p: 'iftiʿāl (VIII)' },
      { t: 'فَاتِحَة', tr: 'fātiḥa', de: 'Anfang; die erste Sure', p: 'fāʿila' },
    ],
  },
  {
    id: 'Eml', r: 'ع-م-ل', tr: 'ʿ-m-l', meaning: 'arbeiten, tun',
    words: [
      { t: 'عَمِلَ', tr: 'ʿamila', de: 'er arbeitete', p: 'faʿila' },
      { t: 'عَمَل', tr: 'ʿamal', de: 'Arbeit', p: 'faʿal' },
      { t: 'عَامِل', tr: 'ʿāmil', de: 'Arbeiter', p: 'fāʿil' },
      { t: 'مَعْمَل', tr: 'maʿmal', de: 'Werkstatt, Labor', p: 'mafʿal' },
      { t: 'اِسْتَعْمَلَ', tr: 'istaʿmala', de: 'er benutzte', p: 'istafʿala (X)' },
      { t: 'تَعَامُل', tr: 'taʿāmul', de: 'Umgang (miteinander)', p: 'tafāʿul (VI)' },
    ],
  },
  {
    id: 'sfr', r: 'س-ف-ر', tr: 's-f-r', meaning: 'reisen; offenlegen',
    words: [
      { t: 'سَفَر', tr: 'safar', de: 'Reise', p: 'faʿal' },
      { t: 'سَافَرَ', tr: 'sāfara', de: 'er reiste', p: 'fāʿala (III)' },
      { t: 'مُسَافِر', tr: 'musāfir', de: 'Reisender, Passagier', p: 'mufāʿil' },
      { t: 'سَفِير', tr: 'safīr', de: 'Botschafter', p: 'faʿīl' },
      { t: 'سِفَارَة', tr: 'sifāra', de: 'Botschaft', p: 'fiʿāla' },
    ],
  },
  {
    id: 'skn', r: 'س-ك-ن', tr: 's-k-n', meaning: 'wohnen, ruhig sein',
    words: [
      { t: 'سَكَنَ', tr: 'sakana', de: 'er wohnte', p: 'faʿala' },
      { t: 'سَكَن', tr: 'sakan', de: 'Unterkunft', p: 'faʿal' },
      { t: 'مَسْكَن', tr: 'maskan', de: 'Wohnung', p: 'mafʿal' },
      { t: 'سَاكِن', tr: 'sākin', de: 'Bewohner; ruhig', p: 'fāʿil' },
      { t: 'سُكَّان', tr: 'sukkān', de: 'Einwohner', p: 'fuʿʿāl' },
    ],
  },
  {
    id: 'tbx', r: 'ط-ب-خ', tr: 'ṭ-b-kh', meaning: 'kochen',
    words: [
      { t: 'طَبَخَ', tr: 'ṭabakha', de: 'er kochte', p: 'faʿala' },
      { t: 'طَبْخ', tr: 'ṭabkh', de: 'das Kochen', p: 'faʿl' },
      { t: 'مَطْبَخ', tr: 'maṭbakh', de: 'Küche', p: 'mafʿal' },
      { t: 'طَبَّاخ', tr: 'ṭabbākh', de: 'Koch', p: 'faʿʿāl' },
      { t: 'مَطْبُوخ', tr: 'maṭbūkh', de: 'gekocht', p: 'mafʿūl' },
    ],
  },
  {
    id: 'lEb', r: 'ل-ع-ب', tr: 'l-ʿ-b', meaning: 'spielen',
    words: [
      { t: 'لَعِبَ', tr: 'laʿiba', de: 'er spielte', p: 'faʿila' },
      { t: 'لُعْبَة', tr: 'luʿba', de: 'Spiel, Spielzeug', p: 'fuʿla' },
      { t: 'لَاعِب', tr: 'lāʿib', de: 'Spieler', p: 'fāʿil' },
      { t: 'مَلْعَب', tr: 'malʿab', de: 'Stadion, Spielplatz', p: 'mafʿal' },
    ],
  },
  {
    id: 'jls', r: 'ج-ل-س', tr: 'j-l-s', meaning: 'sitzen',
    words: [
      { t: 'جَلَسَ', tr: 'jalasa', de: 'er saß', p: 'faʿala' },
      { t: 'جَلْسَة', tr: 'jalsa', de: 'Sitzung', p: 'faʿla' },
      { t: 'مَجْلِس', tr: 'majlis', de: 'Rat, Versammlung, Wohnzimmer', p: 'mafʿil' },
      { t: 'جَالِس', tr: 'jālis', de: 'sitzend', p: 'fāʿil' },
    ],
  },
  {
    id: 'dxl', r: 'د-خ-ل', tr: 'd-kh-l', meaning: 'hineingehen',
    words: [
      { t: 'دَخَلَ', tr: 'dakhala', de: 'er trat ein', p: 'faʿala' },
      { t: 'دُخُول', tr: 'dukhūl', de: 'Eintritt', p: 'fuʿūl' },
      { t: 'مَدْخَل', tr: 'madkhal', de: 'Eingang', p: 'mafʿal' },
      { t: 'دَاخِل', tr: 'dākhil', de: 'innen, drinnen', p: 'fāʿil' },
      { t: 'أَدْخَلَ', tr: 'adkhala', de: 'er brachte hinein', p: 'afʿala (IV)' },
    ],
  },
  {
    id: 'xrj', r: 'خ-ر-ج', tr: 'kh-r-j', meaning: 'hinausgehen',
    words: [
      { t: 'خَرَجَ', tr: 'kharaja', de: 'er ging hinaus', p: 'faʿala' },
      { t: 'خُرُوج', tr: 'khurūj', de: 'das Hinausgehen', p: 'fuʿūl' },
      { t: 'مَخْرَج', tr: 'makhraj', de: 'Ausgang', p: 'mafʿal' },
      { t: 'خَارِج', tr: 'khārij', de: 'außen; Ausland', p: 'fāʿil' },
      { t: 'أَخْرَجَ', tr: 'akhraja', de: 'er holte heraus; führte Regie', p: 'afʿala (IV)' },
      { t: 'مُخْرِج', tr: 'mukhrij', de: 'Regisseur', p: 'mufʿil' },
    ],
  },
  {
    id: 'shrb', r: 'ش-ر-ب', tr: 'sh-r-b', meaning: 'trinken',
    words: [
      { t: 'شَرِبَ', tr: 'shariba', de: 'er trank', p: 'faʿila' },
      { t: 'شَرَاب', tr: 'sharāb', de: 'Getränk, Sirup', p: 'faʿāl' },
      { t: 'مَشْرُوب', tr: 'mashrūb', de: 'Getränk', p: 'mafʿūl' },
      { t: 'شَارِب', tr: 'shārib', de: 'Trinkender; Schnurrbart', p: 'fāʿil' },
    ],
  },
  {
    id: 'akl', r: 'أ-ك-ل', tr: 'ʾ-k-l', meaning: 'essen',
    words: [
      { t: 'أَكَلَ', tr: 'akala', de: 'er aß', p: 'faʿala' },
      { t: 'أَكْل', tr: 'akl', de: 'Essen', p: 'faʿl' },
      { t: 'مَأْكُول', tr: 'maʾkūl', de: 'essbar; Speise', p: 'mafʿūl' },
      { t: 'آكِل', tr: 'ākil', de: 'Essender', p: 'fāʿil' },
    ],
  },
  {
    id: 'qra', r: 'ق-ر-أ', tr: 'q-r-ʾ', meaning: 'lesen, rezitieren',
    words: [
      { t: 'قَرَأَ', tr: 'qaraʾa', de: 'er las', p: 'faʿala' },
      { t: 'قِرَاءَة', tr: 'qirāʾa', de: 'das Lesen', p: 'fiʿāla' },
      { t: 'قَارِئ', tr: 'qāriʾ', de: 'Leser', p: 'fāʿil' },
      { t: 'مَقْرُوء', tr: 'maqrūʾ', de: 'gelesen, lesbar', p: 'mafʿūl' },
      { t: 'قُرْآن', tr: 'qurʾān', de: 'Koran („das Vorgetragene“)', p: 'fuʿlān' },
    ],
  },
  {
    id: 'smE', r: 'س-م-ع', tr: 's-m-ʿ', meaning: 'hören',
    words: [
      { t: 'سَمِعَ', tr: 'samiʿa', de: 'er hörte', p: 'faʿila' },
      { t: 'سَمَاع', tr: 'samāʿ', de: 'das Hören', p: 'faʿāl' },
      { t: 'سَامِع', tr: 'sāmiʿ', de: 'Hörer', p: 'fāʿil' },
      { t: 'مَسْمُوع', tr: 'masmūʿ', de: 'hörbar', p: 'mafʿūl' },
      { t: 'اِسْتَمَعَ', tr: 'istamaʿa', de: 'er hörte zu', p: 'iftaʿala (VIII)' },
      { t: 'مُسْتَمِع', tr: 'mustamiʿ', de: 'Zuhörer', p: 'muftaʿil' },
    ],
  },
  {
    id: 'nZr', r: 'ن-ظ-ر', tr: 'n-ẓ-r', meaning: 'schauen',
    words: [
      { t: 'نَظَرَ', tr: 'naẓara', de: 'er schaute', p: 'faʿala' },
      { t: 'نَظَر', tr: 'naẓar', de: 'Blick, Sehkraft', p: 'faʿal' },
      { t: 'نَظَّارَة', tr: 'naẓẓāra', de: 'Brille', p: 'faʿʿāla' },
      { t: 'مَنْظَر', tr: 'manẓar', de: 'Aussicht, Anblick', p: 'mafʿal' },
      { t: 'اِنْتَظَرَ', tr: 'intaẓara', de: 'er wartete', p: 'iftaʿala (VIII)' },
    ],
  },
  {
    id: 'hbb', r: 'ح-ب-ب', tr: 'ḥ-b-b', meaning: 'lieben',
    words: [
      { t: 'حُبّ', tr: 'ḥubb', de: 'Liebe', p: 'fuʿl' },
      { t: 'حَبِيب', tr: 'ḥabīb', de: 'Liebling, Geliebter', p: 'faʿīl' },
      { t: 'أَحَبَّ', tr: 'aḥabba', de: 'er liebte', p: 'afʿala (IV)' },
      { t: 'مَحْبُوب', tr: 'maḥbūb', de: 'beliebt', p: 'mafʿūl' },
      { t: 'مَحَبَّة', tr: 'maḥabba', de: 'Zuneigung', p: 'mafʿala' },
    ],
  },
  {
    id: 'kbr', r: 'ك-ب-ر', tr: 'k-b-r', meaning: 'groß sein',
    words: [
      { t: 'كَبِير', tr: 'kabīr', de: 'groß', p: 'faʿīl' },
      { t: 'أَكْبَر', tr: 'akbar', de: 'größer, am größten', p: 'afʿal' },
      { t: 'كِبَار', tr: 'kibār', de: 'die Großen, Erwachsenen', p: 'fiʿāl' },
      { t: 'كَبَّرَ', tr: 'kabbara', de: 'er vergrößerte', p: 'faʿʿala (II)' },
      { t: 'تَكَبَّرَ', tr: 'takabbara', de: 'er war hochmütig', p: 'tafaʿʿala (V)' },
    ],
  },
  {
    id: 'Sgr', r: 'ص-غ-ر', tr: 'ṣ-gh-r', meaning: 'klein sein',
    words: [
      { t: 'صَغِير', tr: 'ṣaghīr', de: 'klein', p: 'faʿīl' },
      { t: 'أَصْغَر', tr: 'aṣghar', de: 'kleiner, am kleinsten', p: 'afʿal' },
      { t: 'صِغَار', tr: 'ṣighār', de: 'die Kleinen, Kinder', p: 'fiʿāl' },
      { t: 'صَغَّرَ', tr: 'ṣaghghara', de: 'er verkleinerte', p: 'faʿʿala (II)' },
    ],
  },
  {
    id: 'jml', r: 'ج-م-ل', tr: 'j-m-l', meaning: 'schön sein; zusammenfassen',
    words: [
      { t: 'جَمِيل', tr: 'jamīl', de: 'schön', p: 'faʿīl' },
      { t: 'جَمَال', tr: 'jamāl', de: 'Schönheit', p: 'faʿāl' },
      { t: 'أَجْمَل', tr: 'ajmal', de: 'schöner, am schönsten', p: 'afʿal' },
      { t: 'جُمْلَة', tr: 'jumla', de: 'Satz (eigentlich „Gesamtheit“)', p: 'fuʿla' },
    ],
  },
  {
    id: 'hkm', r: 'ح-ك-م', tr: 'ḥ-k-m', meaning: 'urteilen, herrschen',
    words: [
      { t: 'حُكْم', tr: 'ḥukm', de: 'Urteil, Herrschaft', p: 'fuʿl' },
      { t: 'حَاكِم', tr: 'ḥākim', de: 'Herrscher', p: 'fāʿil' },
      { t: 'حُكُومَة', tr: 'ḥukūma', de: 'Regierung', p: 'fuʿūla' },
      { t: 'مَحْكَمَة', tr: 'maḥkama', de: 'Gericht', p: 'mafʿala' },
      { t: 'حَكِيم', tr: 'ḥakīm', de: 'weise', p: 'faʿīl' },
    ],
  },
  {
    id: 'Erf', r: 'ع-ر-ف', tr: 'ʿ-r-f', meaning: 'kennen, wissen',
    words: [
      { t: 'عَرَفَ', tr: 'ʿarafa', de: 'er kannte', p: 'faʿala' },
      { t: 'مَعْرِفَة', tr: 'maʿrifa', de: 'Kenntnis', p: 'mafʿila' },
      { t: 'مَعْرُوف', tr: 'maʿrūf', de: 'bekannt', p: 'mafʿūl' },
      { t: 'تَعْرِيف', tr: 'taʿrīf', de: 'Definition, Vorstellung', p: 'tafʿīl' },
      { t: 'تَعَارَفَ', tr: 'taʿārafa', de: 'sie lernten sich kennen', p: 'tafāʿala (VI)' },
      { t: 'اِعْتَرَفَ', tr: 'iʿtarafa', de: 'er gestand', p: 'iftaʿala (VIII)' },
    ],
  },
  {
    id: 'qwl', r: 'ق-و-ل', tr: 'q-w-l', meaning: 'sagen',
    words: [
      { t: 'قَالَ', tr: 'qāla', de: 'er sagte', p: 'faʿala (hohl)' },
      { t: 'قَوْل', tr: 'qawl', de: 'Aussage', p: 'faʿl' },
      { t: 'مَقَال', tr: 'maqāl', de: 'Artikel', p: 'mafʿal' },
      { t: 'مَقَالَة', tr: 'maqāla', de: 'Aufsatz, Artikel', p: 'mafʿala' },
    ],
  },
  {
    id: 'nwm', r: 'ن-و-م', tr: 'n-w-m', meaning: 'schlafen',
    words: [
      { t: 'نَامَ', tr: 'nāma', de: 'er schlief', p: 'faʿala (hohl)' },
      { t: 'نَوْم', tr: 'nawm', de: 'Schlaf', p: 'faʿl' },
      { t: 'نَائِم', tr: 'nāʾim', de: 'schlafend', p: 'fāʿil' },
      { t: 'مَنَام', tr: 'manām', de: 'Traum; Schlafplatz', p: 'mafʿal' },
    ],
  },
  {
    id: 'shrk', r: 'ش-ر-ك', tr: 'sh-r-k', meaning: 'teilen, beteiligt sein',
    words: [
      { t: 'شَرِكَة', tr: 'sharika', de: 'Firma', p: 'faʿila' },
      { t: 'شَرِيك', tr: 'sharīk', de: 'Partner', p: 'faʿīl' },
      { t: 'اِشْتَرَكَ', tr: 'ishtaraka', de: 'er nahm teil', p: 'iftaʿala (VIII)' },
      { t: 'مُشْتَرَك', tr: 'mushtarak', de: 'gemeinsam', p: 'muftaʿal' },
      { t: 'مُشَارَكَة', tr: 'mushāraka', de: 'Teilnahme', p: 'mufāʿala (III)' },
    ],
  },
  {
    id: 'Shh', r: 'ص-ح-ح', tr: 'ṣ-ḥ-ḥ', meaning: 'gesund, richtig sein',
    words: [
      { t: 'صَحِيح', tr: 'ṣaḥīḥ', de: 'richtig, korrekt', p: 'faʿīl' },
      { t: 'صِحَّة', tr: 'ṣiḥḥa', de: 'Gesundheit', p: 'fiʿla' },
      { t: 'صَحَّحَ', tr: 'ṣaḥḥaḥa', de: 'er korrigierte', p: 'faʿʿala (II)' },
      { t: 'تَصْحِيح', tr: 'taṣḥīḥ', de: 'Korrektur', p: 'tafʿīl' },
    ],
  },
  {
    id: 'Tlb', r: 'ط-ل-ب', tr: 'ṭ-l-b', meaning: 'verlangen, suchen',
    words: [
      { t: 'طَلَبَ', tr: 'ṭalaba', de: 'er verlangte, bestellte', p: 'faʿala' },
      { t: 'طَلَب', tr: 'ṭalab', de: 'Bestellung, Antrag', p: 'faʿal' },
      { t: 'طَالِب', tr: 'ṭālib', de: 'Student („Suchender“)', p: 'fāʿil' },
      { t: 'مَطْلُوب', tr: 'maṭlūb', de: 'gesucht, erforderlich', p: 'mafʿūl' },
    ],
  },
  {
    id: 'fhm', r: 'ف-ه-م', tr: 'f-h-m', meaning: 'verstehen',
    words: [
      { t: 'فَهِمَ', tr: 'fahima', de: 'er verstand', p: 'faʿila' },
      { t: 'فَهْم', tr: 'fahm', de: 'Verständnis', p: 'faʿl' },
      { t: 'مَفْهُوم', tr: 'mafhūm', de: 'Begriff; verständlich', p: 'mafʿūl' },
      { t: 'تَفَاهُم', tr: 'tafāhum', de: 'Verständigung', p: 'tafāʿul (VI)' },
      { t: 'اِسْتَفْهَمَ', tr: 'istafhama', de: 'er fragte nach', p: 'istafʿala (X)' },
    ],
  },
  {
    id: 'Hrk', r: 'ح-ر-ك', tr: 'ḥ-r-k', meaning: 'bewegen',
    words: [
      { t: 'حَرَكَة', tr: 'ḥaraka', de: 'Bewegung; Vokalzeichen', p: 'faʿala' },
      { t: 'تَحَرَّكَ', tr: 'taḥarraka', de: 'er bewegte sich', p: 'tafaʿʿala (V)' },
      { t: 'مُحَرِّك', tr: 'muḥarrik', de: 'Motor', p: 'mufaʿʿil' },
    ],
  },
]

export const PATTERNS: Pattern[] = [
  {
    id: 'faail', t: 'فَاعِل', tr: 'fāʿil', meaning: 'Wer etwas tut (Täter, aktives Partizip)',
    examples: [
      { t: 'كَاتِب', tr: 'kātib', de: 'Schreiber' },
      { t: 'لَاعِب', tr: 'lāʿib', de: 'Spieler' },
      { t: 'طَالِب', tr: 'ṭālib', de: 'Student' },
    ],
  },
  {
    id: 'mafuul', t: 'مَفْعُول', tr: 'mafʿūl', meaning: 'Womit etwas getan wurde (passives Partizip)',
    examples: [
      { t: 'مَكْتُوب', tr: 'maktūb', de: 'geschrieben' },
      { t: 'مَفْتُوح', tr: 'maftūḥ', de: 'geöffnet' },
      { t: 'مَعْرُوف', tr: 'maʿrūf', de: 'bekannt' },
    ],
  },
  {
    id: 'mafal', t: 'مَفْعَل / مَفْعَلَة', tr: 'mafʿal / mafʿala', meaning: 'Ort, an dem etwas passiert',
    examples: [
      { t: 'مَكْتَب', tr: 'maktab', de: 'Büro (Ort des Schreibens)' },
      { t: 'مَدْرَسَة', tr: 'madrasa', de: 'Schule (Ort des Lernens)' },
      { t: 'مَطْبَخ', tr: 'maṭbakh', de: 'Küche (Ort des Kochens)' },
    ],
  },
  {
    id: 'mifaal', t: 'مِفْعَال / مِفْعَل', tr: 'mifʿāl / mifʿal', meaning: 'Werkzeug, Instrument',
    examples: [
      { t: 'مِفْتَاح', tr: 'miftāḥ', de: 'Schlüssel (Werkzeug zum Öffnen)' },
      { t: 'مِقَصّ', tr: 'miqaṣṣ', de: 'Schere (zum Schneiden)' },
      { t: 'مِنْشَار', tr: 'minshār', de: 'Säge' },
    ],
  },
  {
    id: 'faaal', t: 'فَعَّال', tr: 'faʿʿāl', meaning: 'Beruf, jemand, der etwas ständig tut',
    examples: [
      { t: 'طَبَّاخ', tr: 'ṭabbākh', de: 'Koch' },
      { t: 'خَبَّاز', tr: 'khabbāz', de: 'Bäcker' },
      { t: 'نَجَّار', tr: 'najjār', de: 'Tischler' },
    ],
  },
  {
    id: 'faiil', t: 'فَعِيل', tr: 'faʿīl', meaning: 'Eigenschaft (Adjektiv)',
    examples: [
      { t: 'كَبِير', tr: 'kabīr', de: 'groß' },
      { t: 'جَمِيل', tr: 'jamīl', de: 'schön' },
      { t: 'صَغِير', tr: 'ṣaghīr', de: 'klein' },
    ],
  },
  {
    id: 'afal', t: 'أَفْعَل', tr: 'afʿal', meaning: 'Steigerung (größer, am größten) – oder Farbe',
    examples: [
      { t: 'أَكْبَر', tr: 'akbar', de: 'größer' },
      { t: 'أَجْمَل', tr: 'ajmal', de: 'schöner' },
      { t: 'أَحْمَر', tr: 'aḥmar', de: 'rot' },
    ],
  },
  {
    id: 'mufaail', t: 'مُفَعِّل', tr: 'mufaʿʿil', meaning: 'Täter zum Verbstamm II (oft Berufe)',
    examples: [
      { t: 'مُعَلِّم', tr: 'muʿallim', de: 'Lehrer' },
      { t: 'مُدَرِّس', tr: 'mudarris', de: 'Lehrer, Dozent' },
      { t: 'مُحَرِّك', tr: 'muḥarrik', de: 'Motor („Beweger“)' },
    ],
  },
  {
    id: 'tafiil', t: 'تَفْعِيل', tr: 'tafʿīl', meaning: 'Tätigkeit zum Verbstamm II (Verbalnomen)',
    examples: [
      { t: 'تَعْلِيم', tr: 'taʿlīm', de: 'Bildung, Unterricht' },
      { t: 'تَصْحِيح', tr: 'taṣḥīḥ', de: 'Korrektur' },
      { t: 'تَعْرِيف', tr: 'taʿrīf', de: 'Definition' },
    ],
  },
  {
    id: 'mustafil', t: 'مُسْتَفْعِل / مُسْتَفْعَل', tr: 'mustafʿil / mustafʿal', meaning: 'Partizipien zum Verbstamm X',
    examples: [
      { t: 'مُسْتَعْمِل', tr: 'mustaʿmil', de: 'Benutzer' },
      { t: 'مُسْتَقْبَل', tr: 'mustaqbal', de: 'Zukunft („das, was empfangen wird“)' },
      { t: 'مُسْتَشْفًى', tr: 'mustashfan', de: 'Krankenhaus („Ort, wo man Heilung sucht“)' },
    ],
  },
]

export const VERB_FORMS: VerbForm[] = [
  { n: 'I', past: 'فَعَلَ', present: 'يَفْعَلُ', masdar: 'verschieden', tr: 'faʿala', meaning: 'Grundbedeutung', example: { t: 'كَتَبَ – يَكْتُبُ', tr: 'kataba – yaktubu', de: 'schreiben' } },
  { n: 'II', past: 'فَعَّلَ', present: 'يُفَعِّلُ', masdar: 'تَفْعِيل', tr: 'faʿʿala', meaning: 'machen lassen, verstärken', example: { t: 'عَلَّمَ – يُعَلِّمُ', tr: 'ʿallama – yuʿallimu', de: 'lehren (wissen lassen)' } },
  { n: 'III', past: 'فَاعَلَ', present: 'يُفَاعِلُ', masdar: 'مُفَاعَلَة', tr: 'fāʿala', meaning: 'mit jemandem tun, sich bemühen', example: { t: 'سَاعَدَ – يُسَاعِدُ', tr: 'sāʿada – yusāʿidu', de: 'helfen' } },
  { n: 'IV', past: 'أَفْعَلَ', present: 'يُفْعِلُ', masdar: 'إِفْعَال', tr: 'afʿala', meaning: 'veranlassen (kausativ)', example: { t: 'أَخْرَجَ – يُخْرِجُ', tr: 'akhraja – yukhriju', de: 'herausbringen' } },
  { n: 'V', past: 'تَفَعَّلَ', present: 'يَتَفَعَّلُ', masdar: 'تَفَعُّل', tr: 'tafaʿʿala', meaning: 'reflexiv zu II', example: { t: 'تَعَلَّمَ – يَتَعَلَّمُ', tr: 'taʿallama – yataʿallamu', de: 'lernen (sich wissen machen)' } },
  { n: 'VI', past: 'تَفَاعَلَ', present: 'يَتَفَاعَلُ', masdar: 'تَفَاعُل', tr: 'tafāʿala', meaning: 'gegenseitig', example: { t: 'تَعَاوَنَ – يَتَعَاوَنُ', tr: 'taʿāwana – yataʿāwanu', de: 'zusammenarbeiten' } },
  { n: 'VII', past: 'اِنْفَعَلَ', present: 'يَنْفَعِلُ', masdar: 'اِنْفِعَال', tr: 'infaʿala', meaning: 'passiv / mit sich geschehen lassen', example: { t: 'اِنْكَسَرَ – يَنْكَسِرُ', tr: 'inkasara – yankasiru', de: 'zerbrechen (intransitiv)' } },
  { n: 'VIII', past: 'اِفْتَعَلَ', present: 'يَفْتَعِلُ', masdar: 'اِفْتِعَال', tr: 'iftaʿala', meaning: 'reflexiv / für sich tun', example: { t: 'اِسْتَمَعَ – يَسْتَمِعُ', tr: 'istamaʿa – yastamiʿu', de: 'zuhören' } },
  { n: 'IX', past: 'اِفْعَلَّ', present: 'يَفْعَلُّ', masdar: 'اِفْعِلَال', tr: 'ifʿalla', meaning: 'Farben, Zustände werden', example: { t: 'اِحْمَرَّ – يَحْمَرُّ', tr: 'iḥmarra – yaḥmarru', de: 'rot werden, erröten' } },
  { n: 'X', past: 'اِسْتَفْعَلَ', present: 'يَسْتَفْعِلُ', masdar: 'اِسْتِفْعَال', tr: 'istafʿala', meaning: 'erbitten, für etwas halten', example: { t: 'اِسْتَعْمَلَ – يَسْتَعْمِلُ', tr: 'istaʿmala – yastaʿmilu', de: 'benutzen (in Dienst nehmen)' } },
]
