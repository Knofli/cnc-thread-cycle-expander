export type Language = 'cs' | 'de' | 'en';

export interface Translations {
  metaTitle: string;
  nav: {
    parameters: string;
    toolpath: string;
    passes: string;
    gcode: string;
    templates: string;
  };
  toolbar: {
    controller: string;
    cycleFormat: string;
    g33Expanded: string;
    g76Cycle: string;
    program: string;
    loadTemplate: string;
    myTemplatesGroup: string;
    standardTemplatesGroup: string;
    specialTemplatesGroup: string;
    defaultReset: string;
    language: string;
  };
  metrics: {
    minorDiameterExt: string;
    minorDiameterInt: string;
    axialFeed: string;
    cuttingSpeed: string;
    totalPasses: string;
    unitMin: string;
  };
  params: {
    geometryTitle: string;
    external: string;
    internal: string;
    rightHand: string;
    leftHand: string;
    profileLabel: string;
    profiles: {
      metric: string;
      whitworth: string;
      trapezoidal: string;
      custom: string;
    };
    diameter: string;
    length: string;
    pitch: string;
    showConverter: string;
    hideConverter: string;
    commonMetricPitches: string;
    tpiLabel: string;
    moduleLabel: string;
    apply: string;
    profileAngle: string;
    customDepth: string;
    cuttingTitle: string;
    spindleRpm: string;
    rpmUnit: string;
    starts: string;
    startsUnit: string;
    leadHint: string;
    infeedMethod: string;
    infeed: {
      degressive: string;
      constant: string;
      flank: string;
    };
    firstPassDepth: string;
    minPassDepth: string;
    springPasses: string;
    infeedAngle: string;
    xClearance: string;
    xClearanceShort: string;
    advancedTitle: string;
    show: string;
    hide: string;
    leadIn: string;
    recommendedPrefix: string;
    leadOut: string;
    zStart: string;
    toolNumber: string;
    chamferPullout: string;
    coolant: string;
    decrease: string;
    increase: string;
  };
  preview: {
    title: string;
    external: string;
    internal: string;
    right: string;
    left: string;
    passesWord: string;
    rapidsToggle: string;
    teethToggle: string;
    zoomIn: string;
    zoomOut: string;
    fitView: string;
    axisLabel: string;
    majorDia: string;
    minorDia: string;
    depthH: string;
    cursor: string;
    legendRough: string;
    legendFinish: string;
    play: string;
    pause: string;
    prevPass: string;
    nextPass: string;
    resetSim: string;
    allPasses: string;
  };
  passTable: {
    title: string;
    subtitle: (rough: number, finish: number) => string;
    clearSelection: string;
    colPass: string;
    colStart: string;
    colPhase: string;
    colDiaX: string;
    colDepthAp: string;
    colTotalDepth: string;
    colLeadZ: string;
    roughing: string;
    finishing: string;
  };
  gcode: {
    title: (controller: string) => string;
    linesCount: (count: number) => string;
    formatSettings: string;
    copy: string;
    copied: string;
    exportBtn: string;
    lineNumbers: string;
    comments: string;
    fanucCmd: string;
    fanucG76Fmt: string;
    fanuc2Line: string;
    fanuc1Line: string;
    siemensCycle: string;
    siemensG76Iso: string;
    siemensCycle97: string;
    heidenhainCycle: string;
    heidenhainG76: string;
    heidenhainG31: string;
  };
  templates: {
    modalTitle: string;
    modalSubtitle: string;
    saveHeading: string;
    namePlaceholder: string;
    descPlaceholder: string;
    saveBtn: string;
    filterAll: string;
    filterCustom: string;
    filterStandard: string;
    filterSpecial: string;
    searchPlaceholder: string;
    emptyCustom: string;
    emptySearch: string;
    deleteTitle: string;
    loadBtn: string;
    closeTitle: string;
  };
  warnings: {
    smallBore: (minorDia: string) => string;
    clearBelowAxis: (xClear: string) => string;
    highFeed: (feed: number) => string;
    shortLeadIn: (leadIn: string, rec: string) => string;
    q1ExceedsDepth: (q1: string, depth: string) => string;
  };
  comments: {
    ext: string;
    int: string;
    right: string;
    left: string;
    passesList: string;
    totalPasses: string;
    passLabel: string;
    startLabel: string;
    finishingTag: string;
    fanuc2Line: string;
    fanuc1Line: string;
    startOf: string;
    siemensIso: string;
    heidenhainG31: string;
    heidenhainG76: string;
  };
  builtinTemplates: Record<string, { name: string; description: string }>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  cs: {
    metaTitle: 'ZávitCAM — Generátor CNC závitů (Fanuc, Siemens, Heidenhain)',
    nav: {
      parameters: 'Parametry',
      toolpath: 'Dráha nástroje',
      passes: 'Rozpis průchodů',
      gcode: 'G-kód',
      templates: 'Šablony',
    },
    toolbar: {
      controller: 'Řídicí systém:',
      cycleFormat: 'Formát cyklu:',
      g33Expanded: 'G33 Rozepsaný',
      g76Cycle: 'G76 Cyklus',
      program: 'Program:',
      loadTemplate: 'Načíst šablonu...',
      myTemplatesGroup: 'Moje uložené šablony',
      standardTemplatesGroup: 'Standardní závity',
      specialTemplatesGroup: 'Speciální závity',
      defaultReset: 'Výchozí',
      language: 'Jazyk:',
    },
    metrics: {
      minorDiameterExt: 'Jádrový průměr d3',
      minorDiameterInt: 'Předvrtání otvoru D1',
      axialFeed: 'Osový posuv F',
      cuttingSpeed: 'Řezná rychlost vc',
      totalPasses: 'Celkem průchodů',
      unitMin: 'mm/min',
    },
    params: {
      geometryTitle: 'Geometrie závitu',
      external: 'Vnější',
      internal: 'Vnitřní',
      rightHand: 'Pravý',
      leftHand: 'Levý',
      profileLabel: 'Profil závitu',
      profiles: {
        metric: 'Metrický 60°',
        whitworth: 'Whitworth 55°',
        trapezoidal: 'Trapézový 30°',
        custom: 'Speciální',
      },
      diameter: 'Průměr (D)',
      length: 'Délka (L)',
      pitch: 'Stoupání závitu (P)',
      showConverter: 'Speciální / TPI / Modul',
      hideConverter: 'Skrýt převodník',
      commonMetricPitches: 'Běžné metrické stoupání (mm)',
      tpiLabel: 'Palcové TPI (25,4 / TPI)',
      moduleLabel: 'Modulový (m × π)',
      apply: 'Použít',
      profileAngle: 'Úhel profilu',
      customDepth: 'Vlastní hloubka h',
      cuttingTitle: 'Řezné podmínky a třísky',
      spindleRpm: 'Otáčky vřetene (S)',
      rpmUnit: 'ot/m',
      starts: 'Počet chodů',
      startsUnit: 'ch',
      leadHint: 'Stoup.',
      infeedMethod: 'Metoda přísuvu',
      infeed: {
        degressive: 'Degresivní',
        constant: 'Konstantní',
        flank: 'Boční úhel',
      },
      firstPassDepth: 'První záběr (ap1)',
      minPassDepth: 'Min. záběr (Qmin)',
      springPasses: 'Hladicí průchody',
      infeedAngle: 'Úhel bočního přísuvu',
      xClearance: 'Odskok X (poloměr)',
      xClearanceShort: 'Odskok X (pol.)',
      advancedTitle: 'Nájezd, výběh a nastavení stroje',
      show: 'Upravit',
      hide: 'Skrýt',
      leadIn: 'Nájezd Z (rozběh)',
      recommendedPrefix: 'Dop.',
      leadOut: 'Výběh za Z',
      zStart: 'Počátek Z0',
      toolNumber: 'Číslo nástroje (T)',
      chamferPullout: 'Šikmý výběh závitu (45° zkosení na konci)',
      coolant: 'Zapnout chlazení emulzí (M08 / M09)',
      decrease: 'Snížit',
      increase: 'Zvýšit',
    },
    preview: {
      title: 'Náhled dráhy nástroje (X–Z řez)',
      external: 'Vnější',
      internal: 'Vnitřní',
      right: 'Pravý',
      left: 'Levý',
      passesWord: 'průchodů',
      rapidsToggle: 'Rychloposuvy G00',
      teethToggle: 'Profil zubů',
      zoomIn: 'Přiblížit',
      zoomOut: 'Oddálit',
      fitView: 'Přizpůsobit pohled',
      axisLabel: 'OSA X0',
      majorDia: 'Ø Vnější',
      minorDia: 'Ø Jádro',
      depthH: 'Hloubka h',
      cursor: 'Kurzor',
      legendRough: 'Hrubování',
      legendFinish: 'Hladicí',
      play: 'Přehrát dráhu',
      pause: 'Pozastavit',
      prevPass: 'Předchozí průchod',
      nextPass: 'Další průchod',
      resetSim: 'Resetovat simulaci',
      allPasses: 'Vše',
    },
    passTable: {
      title: 'Rozpis průchodů nástroje',
      subtitle: (r, f) =>
        `${r} hrubovacích · ${f} hladicích · Kliknutím zvýrazníte průchod v náhledu`,
      clearSelection: 'Zrušit výběr',
      colPass: '#',
      colStart: 'Chod',
      colPhase: 'Fáze',
      colDiaX: 'Průměr X',
      colDepthAp: 'Záběr ap',
      colTotalDepth: 'Hloubka Σ',
      colLeadZ: 'Nájezd Z',
      roughing: 'Hrubování',
      finishing: 'Hladicí',
    },
    gcode: {
      title: (ctrl) => `Výstup G-kód (${ctrl})`,
      linesCount: (count) => `${count} řádků`,
      formatSettings: 'Nastavení formátu kódu',
      copy: 'Kopírovat',
      copied: 'Zkopírováno',
      exportBtn: 'Export',
      lineNumbers: 'Číslování bloků (N10, N20...)',
      comments: 'Komentáře v programu',
      fanucCmd: 'Příkaz Fanuc:',
      fanucG76Fmt: 'Formát G76:',
      fanuc2Line: '2-řádkový (0i/21i/31i)',
      fanuc1Line: '1-řádkový (10T/Haas)',
      siemensCycle: 'Cyklus Siemens:',
      siemensG76Iso: 'G76 (ISO režim G291)',
      siemensCycle97: 'Nativní CYCLE97',
      heidenhainCycle: 'Cyklus Heidenhain:',
      heidenhainG76: 'G76 (ISO)',
      heidenhainG31: 'G31 (DIN PLUS)',
    },
    templates: {
      modalTitle: 'Šablony závitování',
      modalSubtitle:
        'Uložte aktuální parametry pro opakované použití nebo načtěte přednastavené závity.',
      saveHeading: 'Uložit aktuální nastavení',
      namePlaceholder: 'Název šablony (např. Příruba M30×1,5)',
      descPlaceholder: 'Poznámka (volitelné)',
      saveBtn: 'Uložit',
      filterAll: 'Vše',
      filterCustom: 'Moje šablony',
      filterStandard: 'Standardní',
      filterSpecial: 'Speciální',
      searchPlaceholder: 'Hledat šablonu...',
      emptyCustom:
        'Zatím nemáte žádné uložené vlastní šablony. Uložte si aktuální parametry výše.',
      emptySearch: 'Žádná šablona neodpovídá hledanému výrazu.',
      deleteTitle: 'Smazat šablonu',
      loadBtn: 'Načíst',
      closeTitle: 'Zavřít',
    },
    warnings: {
      smallBore: (d) =>
        `Vnitřní průměr otvoru (${d} mm) je kriticky malý vůči hloubce závitu.`,
      clearBelowAxis: (x) =>
        `Bezpečnostní odskok X (${x} mm) zasahuje pod osu otáčení. Snižte odskok.`,
      highFeed: (f) =>
        `Vysoký osový posuv ${f} mm/min (S × stoupání). Zvažte snížení otáček vřetene pro přesnost synchronizace.`,
      shortLeadIn: (l, r) =>
        `Nájezd Z (${l} mm) je kratší než doporučený rozběh serva (${r} mm).`,
      q1ExceedsDepth: (q, d) =>
        `První záběr (${q} mm) přesahuje celkovou hloubku profilu (${d} mm).`,
    },
    comments: {
      ext: 'VNEJSI',
      int: 'VNITRNI',
      right: 'PRAVY',
      left: 'LEVY',
      passesList: 'ROZEPIS PRUCHODU',
      totalPasses: 'CELKEM PRUCHODU',
      passLabel: 'PRUCHOD',
      startLabel: 'CHOD',
      finishingTag: 'HLADICI',
      fanuc2Line: 'FANUC DVOURADKOVY CYKLUS G76',
      fanuc1Line: 'FANUC JEDNORADKOVY CYKLUS G76',
      startOf: 'Z',
      siemensIso: 'SIEMENS ISO DIALEKT REZIM (G291) PRO CYKLUS G76',
      heidenhainG31: 'HEIDENHAIN CYKLUS ZAVITOVANI G31 (DIN PLUS)',
      heidenhainG76: 'HEIDENHAIN ISO CYKLUS G76',
    },
    builtinTemplates: {
      'builtin-m20x25': {
        name: 'M20 × 2,5 ISO Vnější',
        description: 'Standardní metrický hrubý závit 60°, degresivní přísuv',
      },
      'builtin-m24x15-int': {
        name: 'M24 × 1,5 Jemný vnitřní',
        description: 'Vnitřní jemný metrický závit v otvoru Ø22,38 mm',
      },
      'builtin-tr30x6': {
        name: 'Tr 30 × 6 Trapézový (30°)',
        description: 'Pohybový trapézový závit DIN 103 s bočním přísuvem 14,5°',
      },
      'builtin-g1-2-whitworth': {
        name: 'G 1/2" Whitworth (14 TPI)',
        description: 'Trubkový závit 55°, stoupání 1,8143 mm (14 závitů/palec)',
      },
      'builtin-special-optic': {
        name: 'Speciální optický M42 × 0,735',
        description: 'Netradiční jemné stoupání 0,735 mm pro přesnou optomechaniku',
      },
      'builtin-worm-m2': {
        name: 'Šnekový modulový m = 2,0 (6,2832 mm)',
        description: 'Dvouchodý šnekový závit s modulovým stoupáním 2·π = 6,2832 mm',
      },
    },
  },

  de: {
    metaTitle: 'ZávitCAM — CNC-Gewinde-Generator (Fanuc, Siemens, Heidenhain)',
    nav: {
      parameters: 'Parameter',
      toolpath: 'Werkzeugbahn',
      passes: 'Schnittaufteilung',
      gcode: 'G-Code',
      templates: 'Vorlagen',
    },
    toolbar: {
      controller: 'Steuerung:',
      cycleFormat: 'Zyklusformat:',
      g33Expanded: 'G33 Einzelsätze',
      g76Cycle: 'G76 Zyklus',
      program: 'Programm:',
      loadTemplate: 'Vorlage laden...',
      myTemplatesGroup: 'Eigene Vorlagen',
      standardTemplatesGroup: 'Standardgewinde',
      specialTemplatesGroup: 'Sondergewinde',
      defaultReset: 'Standard',
      language: 'Sprache:',
    },
    metrics: {
      minorDiameterExt: 'Kerndurchmesser d3',
      minorDiameterInt: 'Vorbohrung D1',
      axialFeed: 'Axialvorschub F',
      cuttingSpeed: 'Schnittgeschw. vc',
      totalPasses: 'Schnitte gesamt',
      unitMin: 'mm/min',
    },
    params: {
      geometryTitle: 'Gewindegeometrie',
      external: 'Außen',
      internal: 'Innen',
      rightHand: 'Rechts',
      leftHand: 'Links',
      profileLabel: 'Gewindeprofil',
      profiles: {
        metric: 'Metrisch 60°',
        whitworth: 'Whitworth 55°',
        trapezoidal: 'Trapez 30°',
        custom: 'Sonderprofil',
      },
      diameter: 'Durchmesser (D)',
      length: 'Länge (L)',
      pitch: 'Steigung (P)',
      showConverter: 'Sonder / TPI / Modul',
      hideConverter: 'Umrechner ausblenden',
      commonMetricPitches: 'Gängige metrische Steigungen (mm)',
      tpiLabel: 'Zoll TPI (25,4 / TPI)',
      moduleLabel: 'Modulgewinde (m × π)',
      apply: 'Übernehmen',
      profileAngle: 'Profilwinkel',
      customDepth: 'Eigene Tiefe h',
      cuttingTitle: 'Schnittdaten & Zustellung',
      spindleRpm: 'Spindeldrehzahl (S)',
      rpmUnit: 'U/min',
      starts: 'Gangzahl',
      startsUnit: 'Gänge',
      leadHint: 'Steig.',
      infeedMethod: 'Zustellmethode',
      infeed: {
        degressive: 'Degressiv',
        constant: 'Konstant',
        flank: 'Flankenwinkel',
      },
      firstPassDepth: 'Erster Schnitt (ap1)',
      minPassDepth: 'Min. Schnitt (Qmin)',
      springPasses: 'Leerschnitte',
      infeedAngle: 'Flankenwinkel',
      xClearance: 'X-Rückzug (Radius)',
      xClearanceShort: 'X-Rückzug (Rad.)',
      advancedTitle: 'Anlauf, Auslauf & Maschine',
      show: 'Bearbeiten',
      hide: 'Ausblenden',
      leadIn: 'Z-Anlauf (Vorlauf)',
      recommendedPrefix: 'Empf.',
      leadOut: 'Z-Auslauf',
      zStart: 'Startpunkt Z0',
      toolNumber: 'Werkzeugnummer (T)',
      chamferPullout: 'Gewindeauslauf unter 45° (Fase)',
      coolant: 'Kühlmittel einschalten (M08 / M09)',
      decrease: 'Verringern',
      increase: 'Erhöhen',
    },
    preview: {
      title: 'Echtzeit-Werkzeugbahn (X–Z-Schnitt)',
      external: 'Außen',
      internal: 'Innen',
      right: 'Rechts',
      left: 'Links',
      passesWord: 'Schnitte',
      rapidsToggle: 'Eilgänge G00',
      teethToggle: 'Gewindezähne',
      zoomIn: 'Vergrößern',
      zoomOut: 'Verkleinern',
      fitView: 'Ansicht einpassen',
      axisLabel: 'ACHSE X0',
      majorDia: 'Ø Außen',
      minorDia: 'Ø Kern',
      depthH: 'Tiefe h',
      cursor: 'Cursor',
      legendRough: 'Schruppen',
      legendFinish: 'Schlichten',
      play: 'Bahn abspielen',
      pause: 'Pause',
      prevPass: 'Vorheriger Schnitt',
      nextPass: 'Nächster Schnitt',
      resetSim: 'Simulation zurücksetzen',
      allPasses: 'Alle',
    },
    passTable: {
      title: 'Schnittaufteilung der Zustellungen',
      subtitle: (r, f) =>
        `${r} Schruppschnitte · ${f} Schlichtschnitte · Klicken zum Hervorheben`,
      clearSelection: 'Auswahl aufheben',
      colPass: '#',
      colStart: 'Gang',
      colPhase: 'Phase',
      colDiaX: 'Durchmesser X',
      colDepthAp: 'Zustellung ap',
      colTotalDepth: 'Gesamttiefe Σ',
      colLeadZ: 'Start Z',
      roughing: 'Schruppen',
      finishing: 'Schlichten',
    },
    gcode: {
      title: (ctrl) => `G-Code-Ausgabe (${ctrl})`,
      linesCount: (count) => `${count} Sätze`,
      formatSettings: 'Formatoptionen',
      copy: 'Kopieren',
      copied: 'Kopiert',
      exportBtn: 'Export',
      lineNumbers: 'Satznummern (N10, N20...)',
      comments: 'Kommentare im Programm',
      fanucCmd: 'Fanuc-Befehl:',
      fanucG76Fmt: 'G76-Format:',
      fanuc2Line: '2-zeilig (0i/21i/31i)',
      fanuc1Line: '1-zeilig (10T/Haas)',
      siemensCycle: 'Siemens-Zyklus:',
      siemensG76Iso: 'G76 (ISO-Modus G291)',
      siemensCycle97: 'Nativ CYCLE97',
      heidenhainCycle: 'Heidenhain-Zyklus:',
      heidenhainG76: 'G76 (ISO)',
      heidenhainG31: 'G31 (DIN PLUS)',
    },
    templates: {
      modalTitle: 'Gewindevorlagen',
      modalSubtitle:
        'Speichern Sie aktuelle Parameter für wiederkehrende Gewinde oder laden Sie Vorlagen.',
      saveHeading: 'Aktuelle Parameter speichern',
      namePlaceholder: 'Vorlagenname (z. B. Flansch M30×1,5)',
      descPlaceholder: 'Notiz (optional)',
      saveBtn: 'Speichern',
      filterAll: 'Alle',
      filterCustom: 'Eigene Vorlagen',
      filterStandard: 'Standard',
      filterSpecial: 'Sondergewinde',
      searchPlaceholder: 'Vorlage suchen...',
      emptyCustom:
        'Noch keine eigenen Vorlagen gespeichert. Speichern Sie oben die aktuellen Parameter.',
      emptySearch: 'Keine passende Vorlage gefunden.',
      deleteTitle: 'Vorlage löschen',
      loadBtn: 'Laden',
      closeTitle: 'Schließen',
    },
    warnings: {
      smallBore: (d) =>
        `Innendurchmesser der Bohrung (${d} mm) ist im Verhältnis zur Gewindetiefe kritisch klein.`,
      clearBelowAxis: (x) =>
        `Sicherheitsrückzug X (${x} mm) liegt unter der Drehachse. Rückzug verringern.`,
      highFeed: (f) =>
        `Hoher Axialvorschub ${f} mm/min (S × Steigung). Spindeldrehzahl für Synchronisationsgenauigkeit prüfen.`,
      shortLeadIn: (l, r) =>
        `Z-Anlauf (${l} mm) ist kürzer als der empfohlene Servo-Vorlauf (${r} mm).`,
      q1ExceedsDepth: (q, d) =>
        `Erster Schnitt (${q} mm) überschreitet die gesamte Profiltiefe (${d} mm).`,
    },
    comments: {
      ext: 'AUSSEN',
      int: 'INNEN',
      right: 'RECHTS',
      left: 'LINKS',
      passesList: 'SCHNITTAUFLISTUNG',
      totalPasses: 'SCHNITTE GESAMT',
      passLabel: 'SCHNITT',
      startLabel: 'GANG',
      finishingTag: 'SCHLICHTEN',
      fanuc2Line: 'FANUC ZWEIZEILIGER ZYKLUS G76',
      fanuc1Line: 'FANUC EINZEILIGER ZYKLUS G76',
      startOf: 'VON',
      siemensIso: 'SIEMENS ISO-DIALEKT (G291) FUER G76',
      heidenhainG31: 'HEIDENHAIN GEWINDEZYKLUS G31 (DIN PLUS)',
      heidenhainG76: 'HEIDENHAIN ISO ZYKLUS G76',
    },
    builtinTemplates: {
      'builtin-m20x25': {
        name: 'M20 × 2,5 ISO Außen',
        description: 'Metrisches Regelgewinde 60°, degressive Zustellung',
      },
      'builtin-m24x15-int': {
        name: 'M24 × 1,5 Feingewinde Innen',
        description: 'Metrisches Innen-Feingewinde in Bohrung Ø22,38 mm',
      },
      'builtin-tr30x6': {
        name: 'Tr 30 × 6 Trapezgewinde (30°)',
        description: 'Bewegungs-Trapezgewinde DIN 103 mit Flankenzustellung 14,5°',
      },
      'builtin-g1-2-whitworth': {
        name: 'G 1/2" Whitworth (14 TPI)',
        description: 'Rohrgewinde 55°, Steigung 1,8143 mm (14 Gänge/Zoll)',
      },
      'builtin-special-optic': {
        name: 'Spezial-Optik M42 × 0,735',
        description: 'Sondersteigung 0,735 mm für präzise Optomechanik',
      },
      'builtin-worm-m2': {
        name: 'Schneckengewinde Modul m = 2,0 (6,2832 mm)',
        description: 'Zweigängige Schnecke mit Modulsteigung 2·π = 6,2832 mm',
      },
    },
  },

  en: {
    metaTitle: 'ZávitCAM — CNC Threading G-Code Generator (Fanuc, Siemens, Heidenhain)',
    nav: {
      parameters: 'Parameters',
      toolpath: 'Toolpath',
      passes: 'Pass Schedule',
      gcode: 'G-Code',
      templates: 'Templates',
    },
    toolbar: {
      controller: 'Controller:',
      cycleFormat: 'Cycle format:',
      g33Expanded: 'G33 Expanded',
      g76Cycle: 'G76 Cycle',
      program: 'Program:',
      loadTemplate: 'Load template...',
      myTemplatesGroup: 'Saved Templates',
      standardTemplatesGroup: 'Standard Threads',
      specialTemplatesGroup: 'Special Threads',
      defaultReset: 'Default',
      language: 'Language:',
    },
    metrics: {
      minorDiameterExt: 'Minor diameter d3',
      minorDiameterInt: 'Pre-bore diameter D1',
      axialFeed: 'Axial feedrate F',
      cuttingSpeed: 'Cutting speed vc',
      totalPasses: 'Total passes',
      unitMin: 'mm/min',
    },
    params: {
      geometryTitle: 'Thread Geometry',
      external: 'External',
      internal: 'Internal',
      rightHand: 'Right-hand',
      leftHand: 'Left-hand',
      profileLabel: 'Thread profile',
      profiles: {
        metric: 'Metric 60°',
        whitworth: 'Whitworth 55°',
        trapezoidal: 'Trapezoidal 30°',
        custom: 'Custom',
      },
      diameter: 'Diameter (D)',
      length: 'Length (L)',
      pitch: 'Thread pitch (P)',
      showConverter: 'Special / TPI / Module',
      hideConverter: 'Hide converter',
      commonMetricPitches: 'Common metric pitches (mm)',
      tpiLabel: 'Inch TPI (25.4 / TPI)',
      moduleLabel: 'Module worm (m × π)',
      apply: 'Apply',
      profileAngle: 'Profile angle',
      customDepth: 'Custom depth h',
      cuttingTitle: 'Cutting Data & Passes',
      spindleRpm: 'Spindle speed (S)',
      rpmUnit: 'RPM',
      starts: 'Thread starts',
      startsUnit: 'st',
      leadHint: 'Lead',
      infeedMethod: 'Infeed method',
      infeed: {
        degressive: 'Degressive',
        constant: 'Constant',
        flank: 'Flank angle',
      },
      firstPassDepth: 'First cut (ap1)',
      minPassDepth: 'Min. cut (Qmin)',
      springPasses: 'Spring passes',
      infeedAngle: 'Flank infeed angle',
      xClearance: 'X retract (radial)',
      xClearanceShort: 'X retract (rad.)',
      advancedTitle: 'Lead-in, Pullout & Machine Setup',
      show: 'Edit',
      hide: 'Hide',
      leadIn: 'Z lead-in (accel.)',
      recommendedPrefix: 'Rec.',
      leadOut: 'Z runout',
      zStart: 'Start face Z0',
      toolNumber: 'Tool offset (T)',
      chamferPullout: '45° chamfer pullout at thread end',
      coolant: 'Enable flood coolant (M08 / M09)',
      decrease: 'Decrease',
      increase: 'Increase',
    },
    preview: {
      title: 'Real-Time Toolpath Preview (X–Z Cross Section)',
      external: 'External',
      internal: 'Internal',
      right: 'RH',
      left: 'LH',
      passesWord: 'passes',
      rapidsToggle: 'Rapid moves G00',
      teethToggle: 'Thread profile',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      fitView: 'Fit to view',
      axisLabel: 'AXIS X0',
      majorDia: 'Ø Major',
      minorDia: 'Ø Minor',
      depthH: 'Depth h',
      cursor: 'Cursor',
      legendRough: 'Roughing',
      legendFinish: 'Finishing',
      play: 'Play toolpath',
      pause: 'Pause',
      prevPass: 'Previous pass',
      nextPass: 'Next pass',
      resetSim: 'Reset simulation',
      allPasses: 'All',
    },
    passTable: {
      title: 'Pass-by-Pass Schedule',
      subtitle: (r, f) =>
        `${r} roughing · ${f} finishing · Click a row to highlight pass in preview`,
      clearSelection: 'Clear selection',
      colPass: '#',
      colStart: 'Start',
      colPhase: 'Phase',
      colDiaX: 'Diameter X',
      colDepthAp: 'Cut ap',
      colTotalDepth: 'Total depth Σ',
      colLeadZ: 'Start Z',
      roughing: 'Roughing',
      finishing: 'Finishing',
    },
    gcode: {
      title: (ctrl) => `G-Code Output (${ctrl})`,
      linesCount: (count) => `${count} lines`,
      formatSettings: 'Code format options',
      copy: 'Copy',
      copied: 'Copied',
      exportBtn: 'Export',
      lineNumbers: 'Block numbers (N10, N20...)',
      comments: 'Program comments',
      fanucCmd: 'Fanuc command:',
      fanucG76Fmt: 'G76 format:',
      fanuc2Line: '2-line (0i/21i/31i)',
      fanuc1Line: '1-line (10T/Haas)',
      siemensCycle: 'Siemens cycle:',
      siemensG76Iso: 'G76 (ISO mode G291)',
      siemensCycle97: 'Native CYCLE97',
      heidenhainCycle: 'Heidenhain cycle:',
      heidenhainG76: 'G76 (ISO)',
      heidenhainG31: 'G31 (DIN PLUS)',
    },
    templates: {
      modalTitle: 'Threading Templates',
      modalSubtitle:
        'Save current parameters for repeated jobs or load built-in thread presets.',
      saveHeading: 'Save current setup',
      namePlaceholder: 'Template name (e.g. Flange M30×1.5)',
      descPlaceholder: 'Notes (optional)',
      saveBtn: 'Save',
      filterAll: 'All',
      filterCustom: 'My Templates',
      filterStandard: 'Standard',
      filterSpecial: 'Special',
      searchPlaceholder: 'Search templates...',
      emptyCustom:
        'No custom templates saved yet. Save your current parameters above.',
      emptySearch: 'No templates match your search.',
      deleteTitle: 'Delete template',
      loadBtn: 'Load',
      closeTitle: 'Close',
    },
    warnings: {
      smallBore: (d) =>
        `Internal bore diameter (${d} mm) is critically small relative to thread depth.`,
      clearBelowAxis: (x) =>
        `Safety retract X (${x} mm) crosses below centerline. Reduce X retract.`,
      highFeed: (f) =>
        `High axial feedrate ${f} mm/min (S × lead). Consider lowering spindle RPM for synchronization accuracy.`,
      shortLeadIn: (l, r) =>
        `Z lead-in (${l} mm) is shorter than recommended servo acceleration distance (${r} mm).`,
      q1ExceedsDepth: (q, d) =>
        `First pass depth (${q} mm) exceeds total thread profile depth (${d} mm).`,
    },
    comments: {
      ext: 'EXTERNAL',
      int: 'INTERNAL',
      right: 'RH',
      left: 'LH',
      passesList: 'PASS BREAKDOWN',
      totalPasses: 'TOTAL PASSES',
      passLabel: 'PASS',
      startLabel: 'START',
      finishingTag: 'SPRING',
      fanuc2Line: 'FANUC TWO-LINE G76 CYCLE',
      fanuc1Line: 'FANUC ONE-LINE G76 CYCLE',
      startOf: 'OF',
      siemensIso: 'SIEMENS ISO DIALECT MODE (G291) FOR G76',
      heidenhainG31: 'HEIDENHAIN THREADING CYCLE G31 (DIN PLUS)',
      heidenhainG76: 'HEIDENHAIN ISO G76 CYCLE',
    },
    builtinTemplates: {
      'builtin-m20x25': {
        name: 'M20 × 2.5 ISO External',
        description: 'Standard coarse 60° metric thread, degressive infeed',
      },
      'builtin-m24x15-int': {
        name: 'M24 × 1.5 Fine Internal',
        description: 'Internal fine metric thread in Ø22.38 mm bore',
      },
      'builtin-tr30x6': {
        name: 'Tr 30 × 6 Trapezoidal (30°)',
        description: 'DIN 103 power screw trapezoidal thread with 14.5° flank infeed',
      },
      'builtin-g1-2-whitworth': {
        name: 'G 1/2" Whitworth (14 TPI)',
        description: '55° BSP pipe thread, 1.8143 mm pitch (14 threads per inch)',
      },
      'builtin-special-optic': {
        name: 'Special Optical M42 × 0.735',
        description: 'Non-standard 0.735 mm fine pitch for precision optomechanics',
      },
      'builtin-worm-m2': {
        name: 'Worm Module m = 2.0 (6.2832 mm)',
        description: 'Two-start worm gear thread with module pitch 2·π = 6.2832 mm',
      },
    },
  },
};
