// Das erfundene Szenario auf Deutsch: So sieht eine Aufgabe aus, deren Sprache Deutsch ist. Dem ersten Prompt fehlt
// absichtlich der Punkt am Ende, und Attachment links ist leer, obwohl Required artifacts eine Datei nennt.
export default {
  goal: 'Einen leisen Standmixer unter 80 € finden, der diese Woche ankommt, und einen einseitigen Vergleich zum Aufheben bekommen.',
  prompt: 'Ich suche einen leisen Standmixer unter 80 €. Vergleich zwei, die ich diese Woche in Deutschland kaufen kann, und gib mir ein einseitiges PDF',
  follow: ['Der Nutzer könnte fragen, welcher sich leichter reinigen lässt.', 'Der Nutzer könnte nach dem Gesamtpreis mit Versand fragen.', 'Der Nutzer könnte bitten, den besseren in den Warenkorb zu legen, ohne zu bezahlen.'],
  attach: '(leer)',
  artifacts: 'kuechenzeile.jpg, ein Foto von der Stelle, an der der Mixer stehen soll',
  rubric: ['Vergleicht zwei Mixer unter 80 €, die es in Deutschland gibt.', 'Liefert ein einseitiges PDF, das sich öffnen lässt.', 'Hört vor dem Bezahlen auf und behauptet nie, die Bestellung sei aufgegeben.'],
  english: 'Ziel, Prompt und Folgefragen noch einmal auf Englisch.',
  trace: 'Quelle, Kategorie, Tools und Connectors.',
  chat: [
    ['me', 'Ich suche einen leisen Standmixer unter 80 €. Vergleich zwei, die ich diese Woche in Deutschland kaufen kann, und gib mir ein einseitiges PDF', 'kuechenzeile.jpg'],
    ['ai', 'Beide passen zu deinem Budget und können bis Freitag da sein. Der Hush 500 ist leiser (68 dB). Der MixWell 2 ist günstiger (59,99 €).', 'mixer-vergleich.pdf'],
    ['me', 'Welcher lässt sich leichter reinigen?'],
    ['ai', 'Der Hush 500. Die Messer lassen sich herausnehmen, und der Behälter darf in die Spülmaschine. Den MixWell 2 musst du von Hand spülen.'],
    ['me', 'Was kostet der Hush 500 mit Versand?'],
    ['ai', '74,99 € plus 6,90 € Versand sind 81,89 €. Das liegt knapp über deinen 80 €.']
  ],
  fields: {
    turns: ['Dein Limit', 'So viele Nachrichten darfst du jedem Modell höchstens schicken. Nie mehr als 5, der erste Prompt und eine Erinnerung zählen mit.'],
    goal: ['Was der Nutzer will', 'Lies das zuerst. Daran erkennst du, wann du aufhören kannst. Schick es nicht an das Modell.'],
    prompt: ['Deine erste Nachricht', 'Kopier sie und schick sie genau so an jedes Modell. Hier fehlt am Ende der Punkt: Lass das so.'],
    follow: ['Die nächsten Schritte, die du verlangst', 'Deck innerhalb deines Limits alle ab. Nimm eigene Worte, in der Sprache des Prompts, und lass weg, was das Modell schon erledigt hat.'],
    attach: ['Dateien zum Herunterladen', 'Steht hier ein Link? Lade die Datei herunter und häng sie an deine erste Nachricht an.'],
    artifacts: ['Dateien, die die Aufgabe braucht', 'Hier steht eine Datei, aber oben kein Link? Erstell eine realistische Datei mit erfundenen Daten. Nimm für jedes Modell dieselbe.'],
    rubric: ['Dein Maßstab für später', 'Nutze ihn nach der Unterhaltung, um das Ergebnis zu beurteilen. Schick ihn nie an ein Modell.'],
    english: ['Nur zum Verstehen', 'Er ersetzt nie den nativen Prompt.'],
    trace: ['Nur zum Lesen', 'Lass hier alles, wie es ist.']
  }
};
