// Die Wörter der Oberfläche auf Deutsch. Gleiche Form wie content/en/ui.mjs.
export default {
  name: 'Honeycomb Hub', skip: 'Zum Inhalt springen', newTab: '(öffnet in einem neuen Tab)', soon: 'Link folgt bald',
  sections: { home: 'Start', onboarding: 'Onboarding', start: 'Loslegen', task: 'Aufgabe', rate: 'Bewerten', quality: 'Qualität', troubleshooting: 'Problemlösung', help: 'Hilfe' },
  isNew: 'Neu hier?', pages: 'Seiten in diesem Bereich', hubSections: 'Bereiche', menu: 'Menü', close: 'Schließen', language: 'Sprache',
  themeDark: 'Zum dunklen Design wechseln', themeLight: 'Zum hellen Design wechseln',
  selfHelp: 'Schnellhilfe', selfHelpTip: 'Problem eintippen, Antwort bekommen (Strg+F auf jeder Seite)',
  feedback: 'Feedback', feedbackTip: 'Etwas ist unklar, falsch oder fehlt? Sag es uns',
  tour: {
    start: 'Rundgang machen', time: '1 Min.', end: 'Rundgang beenden', stop: '{a} von {n}',
    hello: { t: 'Willkommen im Honeycomb Hub', d: 'Mach einen Rundgang von einer Minute. Er zeigt dir, wo alles ist.', go: 'Rundgang starten', no: 'Jetzt nicht' },
    stops: [
      { t: 'Alles hat seinen Platz', d: 'Hier findest du alle Seiten, nach Bereichen sortiert.' },
      { t: 'Neu hier? Beginn mit dem Onboarding', d: 'Sieben kurze Schritte: die Plattform, wo du Hilfe bekommst, deine Konten und deine erste Aufgabe.' },
      { t: 'Zwei Modelle oder drei?', d: 'Wähl aus, was deine Aufgabe vergleicht. Der Hub zeigt dir dann überall die richtigen Schritte.' },
      { t: 'Du kommst nicht weiter?', d: 'Tipp dein Problem ein und du bekommst die Antwort. Das geht auf jeder Seite.' },
      { t: 'Deine Aufgabe, Schritt für Schritt', d: 'Lass diese Seite neben deiner Aufgabe offen und geh sie Schritt für Schritt durch.' },
      { t: 'Prüf deine Bewertung', d: 'Gib sie ein, bevor du abschickst. Du siehst sofort, ob alles zusammenpasst.' },
      { t: 'Sprich mit einem Menschen', d: 'Sieh nach, welcher QM gerade da ist, auf deiner Uhr. Der War Room ist ein Live-Call mit dem Team.' },
      { t: 'Sag uns, was fehlt', d: 'Etwas ist unklar oder falsch? Feedback kannst du von jeder Seite aus schicken.' }
    ],
    bye: { t: 'Das war’s!', d: 'Du bist neu hier? Mach mit dem Onboarding weiter. Du hast schon eine Aufgabe? Geh sie Schritt für Schritt durch.', go: 'Onboarding starten', task: 'Zu meiner Aufgabe' }
  },
  search: 'Im Hub suchen', searchPh: 'Suchen oder Problem eintippen', searchShort: 'Suchen', answer: 'Antwort', nothing: 'Nichts gefunden für „{q}“. Versuch es mit weniger oder anderen Wörtern.',
  copy: 'Kopieren', copied: 'Kopiert', copyFail: 'Markieren und kopieren', enlarge: 'Vergrößern',
  do: 'Mach das', dont: 'Lass das', next: 'Weiter', back: 'Zurück', nextUp: 'Als Nächstes', steps: 'Schritte', stepOf: 'Schritt {a} von {n}',
  ticked: '{a} von {n} erledigt', untick: 'Alle Häkchen löschen', again: 'Von vorn', done: 'Erledigt', fullRule: 'Die ganze Regel', where: 'In deiner Aufgabe',
  watch: 'Abspielen', showMe: 'Zeig es mir', stopShow: 'Stopp', watchStep: 'Schritt ansehen', showPicture: 'Bild zeigen', clipFail: 'Dieser Clip lässt sich hier nicht abspielen.', clipOf: 'Clip {a} von {n}', nextClip: 'Nächster Clip', autoNext: 'Der nächste Clip startet von selbst.', clipCount: '{n} Clips', contents: 'Auf dieser Seite',
  type: { label: 'Wie viele Modelle vergleicht deine Aufgabe?', two: 'Zwei Modelle', three: 'Drei Modelle' },
  share: { no: 'Nie so: Die Adresse oben im Browser öffnet sich nur bei dir.', yes: 'So: der Link, den der Share-Button erstellt.' },
  shared: { one: 'Ein Google-Konto', own: 'Konto {n}', draft: 'Entwurf', event: 'Termin', no: 'Muse findet, was Dots gemacht hat, und ändert es, statt selbst etwas zu machen.', yes: 'Jedes Modell hat ein eigenes Konto und macht seinen eigenen Entwurf und Termin.' },
  reset: { empty: 'Der Chat ist leer' }, gpt: { none: 'Kein grüner Chip' },
  turns: { first: 'Der erste Prompt', mid: 'Folgefrage', last: 'Die letzte', stop: 'Keine sechste Nachricht' },
  foot: 'Aktualisiert am {d}', footRule: 'Im Zweifel gelten die offiziellen Richtlinien.', footOpen: 'Richtlinien öffnen', footFb: 'Etwas unklar? Sag es uns', footBy: 'Erstellt von {n}',
  helpful: { q: 'War diese Seite hilfreich?', where: 'Geht über Google Forms an das Honeycomb-Team.', yes: 'Ja', no: 'Eher nicht', more: 'Was hat gefehlt? (keine Namen oder IDs)', send: 'Senden', thanks: 'Danke!', fail: 'Das hat nicht geklappt. Bitte versuch es noch einmal.' },
  faq: {
    ph: 'z. B. Freigabelink, Neon fehlt, Modell hängt', label: 'Beschreibe dein Problem', topics: 'Nach Thema suchen', clear: 'Leeren', tryOne: 'Zum Beispiel:',
    most: 'Am häufigsten gefragt', all: '{n} Antworten insgesamt', count: '{n} Antworten', one: '1 Antwort', closest: 'ähnlichste Treffer', fixed: 'Ergebnisse für „{q}“', more: 'Alle {n} zeigen', less: 'Weniger zeigen',
    none: 'Dazu gibt es noch keine Antwort', noneText: 'Versuch es mit weniger oder anderen Wörtern, oder [frag das Projektteam](help).', pages: 'Seiten im Hub', copyLink: 'Link zu dieser Antwort kopieren', still: 'Immer noch ein Problem? Hol dir Hilfe',
    title: 'Schnellhilfe', keys: ['auswählen', 'öffnen', 'schließen', 'noch einmal: Suche deines Browsers']
  },
  scenarioTip: 'Tippe auf ein Feld und du siehst, wofür es da ist.',
  finder: { label: 'Was lief schief?', ph: 'Was lief schief? z. B. falscher Preis, langsam, Datei öffnet nicht', none: 'Nichts gefunden. Versuch ein anderes Wort, oder leere das Feld und sieh dir alle sechs an.' },
  home: { artAlt: 'Ein Prompt geht an zwei Modelle, dann an drei. Jedes füllt seine Wabe unterschiedlich voll mit Honig, und die beste ist markiert.' }
};
