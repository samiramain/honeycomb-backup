// Die Wörter der drei Werkzeuge auf Deutsch: Bewertungs-Check, Chat als PDF und Video-Teiler.
export default {
  check: {
    choose: 'Auswählen …', blank: '(leer lassen)', chars: 'Zeichen: {n} (50 bis 1.500)', sentences: 'Sätze: {n} (2 bis 4)', clear: 'Alles löschen',
    ph: 'Füge deinen Kommentar hier ein oder schreib ihn hier.', hint: 'Nur was die Chats zeigen. Keine Namen von Shops, Händlern, Marken oder Webseiten.',
    verdict: { empty: ['Trag deine Bewertung ein', 'Der Check läuft dabei mit.'], bad: ['Noch nicht', 'Zu korrigieren: {n}'], open: ['So weit, so gut', 'Noch offen: {n}'], review: ['Sieh dir das noch einmal an', 'Zu prüfen: {n}'], good: ['Keine Widersprüche gefunden', 'Das ist keine Garantie. Geh vor dem Abschicken die Checkliste durch.'] },
    say: {
      pref: { todo: 'Wähle die Präferenz.', ok: 'Präferenz gewählt.' },
      ranks: { todo: 'Gib allen drei Modellen einen Rang.', dup: '**{m}** hat zwei Ränge. Nimm jedes Modell genau einmal.', ok: 'Jedes Modell hat seinen eigenen Rang.' },
      outcome: { todo: 'Wähle das Outcome von **{m}**.', ok: 'Outcome gewählt.', failedWin: '**{m}** hat gewonnen, aber das Outcome ist `Failed`. Das ist erlaubt: der Beste unter schlechten Antworten.' },
      primary: {
        todo: 'Wähle den `Primary Driver`.', ok: 'Der Driver nennt ein echtes Problem.', none: 'Ein klarer Sieg: `None` ist richtig.',
        noneTie: 'Unentschieden ist kein Sieg. Wähle ein echtes Problem statt `None`.', noneLost: '**{m}** hat nicht gewonnen. Wähle ein echtes Problem statt `None`.', noneOutcome: '`None` geht nur mit dem Outcome `Goal met well`. Wähle ein echtes Problem.',
        clean: '**{m}** hat gewonnen und das Ziel gut erreicht. War dieses Problem wirklich wichtig? Wenn nicht, wähle `None`.'
      },
      secondary: { same: 'Der `Secondary Driver` wiederholt den ersten. Wähle ein anderes Problem oder lass das Feld leer.', withNone: 'Bei `None` bleibt der `Secondary Driver` leer.', ok: 'Secondary Driver: passt.' },
      comment: {
        todo: 'Schreib den Kommentar.', short: 'Zu kurz: mindestens 50 Zeichen.', long: 'Zu lang: höchstens 1.500 Zeichen.', few: 'Schreib mindestens 2 Sätze.', many: 'Bleib bei höchstens 4 Sätzen.', ok: 'Die Länge passt.',
        names: 'Ist klar, welches Modell du meinst? Nicht beim Namen genannt: {m}.', wait: 'Dein Driver ist `Latency / slow response`. Hing ein Modell, schreib, wie lange du gewartet hast, zum Beispiel „7 Minuten“.',
        claims: 'Du schreibst, dass etwas funktioniert oder bereit zum Senden ist. Hat das Modell das wirklich gezeigt? Wenn nicht, schreib, was gefehlt hat.',
        website: 'Ist **{m}** eine Webseite? Lass sie weg und beschreib den Unterschied ohne ihren Namen.'
      }
    }
  },
  pdf: {
    drag: 'Zieh diesen Knopf in deine Lesezeichenleiste', once: 'Einmal reicht, in Chrome oder Edge am Computer. Du siehst die Leiste nicht? Drück **Strg + Umschalt + B**, am Mac **⌘ + Umschalt + B**.', phone: 'Dafür brauchst du einen Computer mit Chrome oder Edge. Wie es geht, kannst du aber hier schon ausprobieren.', dont: 'Hier nicht klicken. Zieh ihn in die Lesezeichenleiste.',
    other: 'Das Ziehen klappt nicht?', otherText: 'Kopiere den Code des Knopfs. Klick mit der rechten Maustaste auf die Lesezeichenleiste, wähle „Seite hinzufügen“, schreib „{name}“ als Namen und füge den Code als Adresse ein.', code: 'Code kopieren',
    example: 'Beispielchat', try: 'Zum Ausprobieren hier klicken.', slip: 'Einen Fehler in die erste Kopie schmuggeln', again: 'Von vorn', made: 'Beide Chats sind erfunden.', saved: 'Auf der echten Seite öffnet sich jetzt das Fenster zum Speichern. Dateiname:',
    task: 'Aufgaben-ID', share: 'Freigabelink von ChatGPT oder Gemini', open: 'Chat öffnen', not: 'Das ist kein Freigabelink von ChatGPT oder Gemini.'
  },
  rec: {
    example: 'Ein erfundener Agent zum Ausprobieren', tab: 'Pip, ein erfundener Agent', try: 'Zum Ausprobieren hier klicken.', you: 'Du schickst:', wrong: 'Falscher Prompt', prompt: 'Erster Prompt', next: 'Nächste Nachricht', made: 'Pip ist erfunden, und hier wird nichts aufgenommen.', real: 'In einem echten Tab üben', saved: 'Auf der echten Seite wird das Video jetzt gespeichert. Dateiname:',
    allow: 'Darf {a} diesen Tab abrufen?', allowText: 'Die Website kann den Inhalt dieses Tabs abrufen', yes: 'Zulassen', no: 'Abbrechen',
    task: { title: 'Eine Aufgabe zum Üben', text: 'Alles hier ist erfunden. Geh einmal den ganzen Weg, mit einer echten Aufnahme.', copy: 'Kopieren', copied: 'Kopiert', then: 'Klick jetzt in deiner Lesezeichenleiste auf „{n}“.' }
  },
  splitter: {
    drop: 'Wähle deine Bildschirmaufnahme', dropFor: 'Jetzt die Aufnahme von {m}', opening: 'Die Aufnahme wird geöffnet …', sub: 'MP4, MOV, WebM oder MKV, beliebig groß.', choose: 'Aufnahme auswählen', orDrop: 'oder hier ablegen',
    size: 'Wie groß darf ein Teil sein?', sizeHint: 'Unsicher? Bleib bei {n}.', why: ['Gleiche Qualität', 'Klare Namen, der Reihe nach', 'Bleibt auf deinem Gerät'],
    yours: 'Deine Aufnahme', change: 'Ändern', fits: 'Sie passt schon', fitsText: '{a} ist weniger als {max}. Lade sie so hoch, wie sie ist.',
    cutting: 'Die Aufnahme wird geteilt', working: 'Die Aufnahme wird kleiner gemacht', ready: 'Es geht gleich los …', soon: 'Weniger als eine Minute.', left: 'Noch etwa {n} min.', work: 'Lass diese Seite offen und den Bildschirm an.', stop: 'Abbrechen', stopped: 'Abgebrochen. Es gibt noch keine Teile.', start: 'Neu starten', retry: 'Noch einmal',
    same: 'Originalqualität', near: 'Sieht gleich aus', sameParts: '**{k} Teile**, jeder unter {max}. Gleiches Bild, gleicher Ton.', exact: 'Dein Original ist zu groß, aber eine exakte Kopie passt in **eine Datei**. Speichere unten die Kopie und lade sie hoch, nicht das Original.', mkv: 'Deine Aufgabe nimmt keine MKV-Dateien an. Hier ist die Aufnahme darum als **{type}**, mit gleichem Bild und gleichem Ton. Lade diese Datei hoch, nicht das Original.', again: 'Wo es keine Stelle zum Teilen gab, wurde das Video neu gespeichert. Einen Unterschied siehst du nicht.',
    many: 'Das sind viele Dateien.', manyText: 'Nimmt deine Aufgabe auch größere Dateien an? Dann stell oben größere Teile ein. Oder mach die Aufnahme kleiner: Die Schrift bleibt scharf, aber Fotos verlieren ein paar Details.', fewer: 'Weniger Teile machen', less: 'Kleiner machen', smaller: 'Die kleinere zeigen ({k})', back: 'Zurück zur Originalqualität', parts: '**{k} Teile**, jeder unter {max}.', one: '**Eine Datei**, unter {max}.',
    which: 'Welches Modell ist es?', whichHint: 'Es steht dann im Dateinamen, damit du die Aufnahmen nicht verwechselst.', whichNow: 'Wähle eins aus. Dann kannst du speichern.',
    save: 'Speichern', saveParts: 'Die Teile speichern', all: 'Alle {k} Teile herunterladen', saving: 'Wird gespeichert: {k} von {n}', allSaved: 'Alle {k} Teile sind gespeichert', allHint: 'Fragt dein Browser nach mehreren Dateien? Wähle „Zulassen“.', download: 'Herunterladen', saved: 'Gespeichert', play: 'Abspielen', close: 'Schließen', part: 'Teil {k} von {n}', whole: 'Eine Datei', range: '{a} bis {b}', checked: 'Geprüft: Es fehlt nichts, insgesamt {t}.',
    upload: 'Hochladen', uploadText: 'Öffne in deiner Aufgabe `Conversation Evidence`. Wähle für dieses Modell `No shareable link — upload screen recording` und füge {what} hinzu.', theFile: 'die hier gespeicherte Datei', theParts: 'alle Teile, Teil 1 zuerst', leaveNone: 'Lass keinen Teil weg. Nimmt das Feld nur eine Datei an? Frag das Projektteam, bevor du abgibst.',
    next: 'Noch eine Aufnahme?', readyTitle: 'Deine Aufnahme ist fertig', readyText: 'Öffne den Video-Teiler und speichere sie',
    good: { h: 'Gut zu wissen', items: [
      ['Ändert sich die Qualität?', 'Nein. Deine Aufnahme wird nur geteilt: Jeder Teil hat genau ihr Bild und ihren Ton. Selten lässt sich ein Stück nirgends teilen. Dann wird es neu gespeichert, und diese Seite sagt es dir. Kleiner wird die Aufnahme nur, wenn du auf „Weniger Teile machen“ klickst: Die Schrift bleibt scharf, aber Fotos verlieren ein paar Details.'],
      ['Welche Größe nehme ich?', 'Bleib bei {usual}, außer deine Aufgabe nimmt größere Dateien an. Sagt der Upload, dass die Datei zu groß ist? Dann nimm kleinere Teile. Der Hub merkt sich deine Wahl.'],
      ['Wie viele Teile werden es?', 'So viele, wie es bei der gewählten Größe braucht. Passt die ganze Aufnahme in einen Teil, kannst du sie so hochladen, wie sie ist.'],
      ['Wohin geht meine Aufnahme?', 'Nirgendwohin. Diese Seite arbeitet auf deinem eigenen Gerät. Die Aufnahme verlässt es erst, wenn du sie in deine Aufgabe hochlädst.']
    ] },
    err: {
      'not-video': ['Der Hub kann diese Datei nicht öffnen', 'Wähle die Bildschirmaufnahme selbst: eine MP4-, MOV-, WebM- oder MKV-Datei.'], 'cut-short': ['Diese Datei ist nicht vollständig', 'Das Ende fehlt. Kopier die Aufnahme noch einmal und wähle sie dann hier.'], 'no-picture': ['Diese Datei enthält nur Ton', 'Wähle die Bildschirmaufnahme selbst.'],
      gone: ['Der Hub kann diese Datei nicht mehr öffnen', 'Vielleicht wurde sie verschoben, oder sie wird noch heruntergeladen. Wähle sie noch einmal.'], odd: ['Dieses Video lässt sich hier nicht öffnen', 'Es ist ungewöhnlich gespeichert. Wähle genau die Datei, die dein Computer gespeichert hat. Klappt es nicht? Frag das Projektteam.']
    },
    cant: { tools: ['Dieser Browser kann sie nicht in so kleine Teile teilen', 'Manche Stellen sind zu groß für einen Teil. Stell größere Teile ein, oder öffne den Hub in Chrome oder Edge an einem Computer.'], picture: ['Dieses Gerät kann sie nicht in so kleine Teile teilen', 'Manche Stellen sind zu groß für einen Teil. Stell größere Teile ein, oder versuch es an einem anderen Computer mit Chrome oder Edge.'], lean: ['Kleiner geht es nicht', 'Weniger Teile sind bei dieser Größe also nicht möglich.'], less: ['So wie sie ist, lässt sie sich nicht genau teilen', 'Stell größere Teile ein. Oder mach sie kleiner: Die Schrift bleibt scharf, aber Fotos verlieren ein paar Details.'], broke: ['Es wurde vorzeitig abgebrochen', 'Lass den Hub dabei offen und sichtbar, dann versuch es noch einmal. Oder stell größere Teile ein.'] },
    noPlay: 'Dieser Browser kann das Video nicht abspielen, aber die Datei selbst ist in Ordnung.', viewer: 'Diese Vorschau kann keine Dateien speichern. Öffne dafür die Website des Hubs.'
  }
};
