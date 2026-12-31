// Die Seiten des Hubs auf Deutsch: gleiche Form wie content/en/pages.mjs, nur die Wörter. Symbole, Links und ids kommen
// aus dem Englischen. Beschriftungen aus der Aufgabe (`so`) bleiben englisch, weil die Aufgabe sie englisch zeigt.
export default {
  home: {
    title: 'Start',
    hero: { h: 'Deine Honeycomb-Aufgabe, Schritt für Schritt.', p: 'Du schickst zwei oder drei KI-Modellen denselben Prompt, sicherst Nachweise für jede Unterhaltung und sagst, welches Modell am meisten geholfen hat.', go: 'Loslegen', help: 'Ich komme nicht weiter', video: 'Aufnahme zu groß? Teile von {a} bis {b}', pdf: 'Eine genaue Kopie, direkt vom Freigabelink', rec: 'Für Gemini Agent, Dots und Muse' },
    pick: { h: 'Was vergleicht deine Aufgabe?', two: { t: 'Zwei Modelle', d: '`Task` und `GPT_ShoppingResearch`. Unentschieden ist erlaubt.' }, three: { t: 'Drei Modelle', d: '`Gemini Agent`, `Dots` und `Muse`. Rangfolge, kein Unentschieden.' } },
    ob: { t: 'Neu hier? Beginn mit dem Onboarding', d: 'Acht kurze Schritte: die Plattform, wo du Hilfe bekommst, deine Konten und deine erste Aufgabe.', cont: 'Onboarding fortsetzen', go: 'Onboarding starten' },
    back: { t: 'Warum Aufgaben zurückkommen', d: 'Drei strenge Regeln und acht Fehler, die sich leicht vermeiden lassen.', go: 'Ansehen, was zählt' },
    how: { h: 'So läuft eine Aufgabe ab', items: [
      { t: 'Lesen', d: 'Das Ziel des Nutzers, der genaue erste Prompt, die Dateien.' },
      { t: 'Einrichten', d: 'Richtiges Konto, Modell und Modus. Dann ein Screenshot.' },
      { t: 'Chatten', d: 'Derselbe erste Prompt für jedes Modell. Höchstens fünf Nachrichten.' },
      { t: 'Nachweise sichern', d: 'Zwei Screenshots und eine vollständige Aufnahme für jedes Modell.' },
      { t: 'Bewerten', d: 'Was war besser, wurde das Ziel erreicht, warum, und ein kurzer Kommentar.' }
    ] },
    watch: { h: 'Eine ganze Aufgabe ansehen, Seite für Seite', all: 'Alle Clips', more: 'Und {n} weitere Clips' }
  },

  onboarding: {
    title: 'Willkommen bei Honeycomb', nav: 'Überblick', summary: 'Neu bei Outlier oder in diesem Projekt? Acht kurze Schritte: die Plattform, wo du Hilfe bekommst, deine Konten und was du vor deiner ersten Aufgabe prüfst.',
    calm: 'Du musst nicht alles auf einmal lernen. Beginn mit Schritt 1.', go: 'Schritt 1 starten', cont: 'Weiter', redo: 'Noch einmal lesen', read: '{a} von {n} gelesen'
  },
  dashboard: {
    title: 'Outlier Dashboard', short: 'Projekte, Aufgaben, Verdienst und Feedback', summary: 'Hier öffnest du deine Aufgaben und siehst deinen Verdienst und dein Feedback.', open: { label: 'Dashboard öffnen' },
    blocks: [
      { alt: 'Das Menü oben auf der Outlier-Seite', marks: ['**Home**: dein aktuelles Projekt und ob es Aufgaben gibt.', '**Earnings**: dein Verdienst aus allen Projekten.', '**Missions**: zusätzliche Prämien. Jede hat eigene Regeln und eine Frist.', '**Quality**: Feedback und Punkte zu deinen abgeschickten Aufgaben.', 'Dein Profilmenü. Hier findest du **Community**.'] },
      { title: 'So kommst du zu Honeycomb', items: ['Melde dich bei Outlier an.', 'Such **Honeycomb** in deinen Projekten.', 'Mach den Onboarding-Kurs: fünf kurze Abschnitte, etwa 50 Minuten, mit einem Knowledge Check.', 'Gibt es Aufgaben? Dann starte oder mach weiter.'] }
    ]
  },
  community: {
    title: 'Outlier Community (OC)', nav: 'Outlier Community', short: 'Neuigkeiten und Antworten zum Projekt', summary: 'Hier schreibt das Projektteam Neuigkeiten und beantwortet Fragen.', open: { label: 'Community öffnen' },
    blocks: [
      { title: 'Wo du fragen kannst', items: [
        { t: 'Project Announcements', d: 'Wichtige Änderungen. Lies sie zuerst.' },
        { t: 'Project Help', d: 'Fragen zu Anleitungen, Tools oder Anforderungen.' },
        { t: 'Direktnachricht', d: 'An einen Quality Manager (QM), wenn du persönlich Hilfe brauchst. [Wer ist gerade da?](qm-team)' }
      ] },
      { items: [{ label: 'Honeycomb-Kanal' }] },
      { title: 'Nie in einem öffentlichen Beitrag', text: 'Zugangsdaten, Aufgaben-IDs, dein Stundensatz oder Screenshots mit persönlichen Angaben.' }
    ]
  },
  'war-room': {
    title: 'War Room (WR)', nav: 'War Room', short: 'Live-Hilfe vom Projektteam', summary: 'Ein Live-Call mit dem Projektteam über Google Meet. Komm dazu, stell deine Frage und mach mit deiner Aufgabe weiter.', open: { label: 'Zum War Room' },
    blocks: [
      { title: 'Gute Gründe, dazuzukommen', items: ['Du brauchst Hilfe beim Einstieg.', 'Eine Anmeldung, ein Modell oder ein Modus funktioniert nicht.', 'Du weißt nicht genau, was eine Aufgabe verlangt.', 'Du möchtest die Richtlinien oder dein Feedback erklärt bekommen.'] },
      { title: 'Lieber persönlich?' },
      { title: 'Frag früh', text: 'Du musst nicht erst eine Aufgabe fertig haben.' },
      { title: 'Bevor du deinen Bildschirm teilst', text: 'Schließ jede Seite, auf der dein Stundensatz oder ein Passwort steht. [Was nie zu sehen sein darf](proof/pay)' }
    ]
  },
  'qm-team': {
    title: 'QM-Team', short: 'Wer gerade da ist, auf deiner Uhr', summary: 'Ein Quality Manager (QM) hilft dir persönlich. Alle Zeiten hier stehen auf deiner Uhr.',
    blocks: [
      {},
      { title: 'So fragst du einen QM', items: ['Wähl einen Namen. Das Profil des QM öffnet sich in der Outlier Community.', 'Schick eine Direktnachricht: deine [Aufgaben-ID](in-task/task-id), welches Modell, welche Seite der Aufgabe und was passiert ist. [Vorlage kopieren](help/message)', 'Es ist dringend? Komm in den [War Room](war-room).'] },
      { text: 'Schick nie Passwörter, und achte darauf, dass deine Screenshots nichts Privates zeigen, auch nicht [deinen Stundensatz](proof/pay).' }
    ],
    w: {
      label: 'Zeitzone', mine: 'Meine Zeit: {z}', posted: 'Pazifische Zeit, wie angegeben', clock: 'Jetzt: {t}',
      now: 'Gerade da', one: '1 QM ist gerade da', many: '{n} QMs sind gerade da', none: 'Gerade ist kein QM da', next: 'Als Nächstes: {q}, {t}',
      until: 'bis {t}', today: 'heute um {t}', tomorrow: 'morgen um {t}', day: '{d} um {t}', starts: 'Wieder da: {t}',
      days: '{a} bis {b}', range: '{a} bis {b}', rangeOver: '{a} bis {b} (am nächsten Tag)', holidays: 'Nicht an Feiertagen', open: 'Zeiten noch nicht bekannt',
      note: 'Das QM-Team gibt seine Zeiten in pazifischer Zeit (PST) an. Am Wochenende sind nicht alle QMs da.', more: 'Alle QMs und ihre Zeiten',
      seasonT: 'Über die Feiertage:', season: 'Viele haben frei oder antworten langsamer, besonders am Wochenende.'
    }
  },
  accounts: {
    title: 'Konten und Abos', nav: 'Konten', short: 'Welches Konto für welches Modell', summary: 'Für Gemini nimmst du das Google-Konto aus deiner Aufgabe. Für GPT, Dots und Muse widersprechen sich die Anleitungen, darum sieh zuerst in deiner Aufgabe nach.',
    blocks: [
      { picture: { alt: 'Die Seite Demo Account Login in der Aufgabe', marks: ['**Gemini** (`Task` oder Gemini Agent): Melde dich mit dem **Hauptkonto** von Google an.', 'Das **Ersatzkonto** nur, wenn die Anmeldung mit dem Hauptkonto nicht klappt oder Neon darin fehlt.', '**GPT, Dots und Muse**: laut Onboarding-Kurs dein eigenes Konto. In den PDF-Richtlinien steht etwas anderes, siehe unten.'] } },
      { title: 'GPT, Dots und Muse: Zwei Anleitungen widersprechen sich', text: '**Der Onboarding-Kurs** sagt: dein eigenes Konto, nie ein Demokonto. **Die PDF-Richtlinien** (Step 3) sagen: das Konto aus deiner Aufgabe, nicht dein eigenes. Sieh darum in deiner Aufgabe unter `Demo Account Login` nach und halte dich daran. Unklar, oder immer noch ein Widerspruch? Frag das Projektteam, **bevor** du dich anmeldest oder bezahlst.' },
      { title: 'Dots: Bestätige dein Alter, bevor du anfängst', text: 'Dots ist erst ab 18. Ist dein Alter in ChatGPT nicht bestätigt, geht es vielleicht nicht, und du steckst mitten in der Aufgabe fest.', links: [{ label: 'So bestätigst du dein Alter' }] },
      { title: 'Halte die Modelle getrennt', lead: 'Jedes Modell muss für sich allein arbeiten. Nutzen zwei davon nacheinander dasselbe Google-Konto, findet das spätere die Entwürfe, Termine und Dateien des früheren und baut darauf auf. Manchmal ändert sich dadurch seine ganze Antwort. Dann ist der Vergleich nicht mehr fair, und die Aufgabe kommt zurück. **Mehrere Aufgaben mit drei Modellen kamen aus diesem Grund zurück.**', alt: 'Falsch: Dots und Muse teilen sich ein Google-Konto, und Muse ändert den Entwurf und den Termin von Dots. Richtig: drei Konten, eines für jedes Modell.' },
      { title: 'Wähl einen Weg, bevor du anfängst', items: [{ t: 'Am sichersten: ein eigenes Konto für jedes Modell', d: 'Gemini Agent nutzt das Google-Konto aus deiner Aufgabe, Dots und Muse nutzen jeweils ein anderes. So hat jedes Modell sein eigenes Gmail, seinen eigenen Kalender, sein eigenes Drive und eigene Tabellen. Du hast kein anderes Konto? Dann räum zwischen den Durchläufen auf.' }, { t: 'Oder räum zwischen den Durchläufen auf', d: 'Prüf zuerst die Ergebnisse und sichere deine Nachweise. Lösch dann alles, was das letzte Modell angelegt hat: Entwürfe und gesendete E-Mails, Termine, Tabellen und Docs. **Prüf, ob die Entwürfe in Gmail und der Tag des Termins im Kalender leer sind**, bevor du dem nächsten Modell den ersten Prompt schickst.' }] },
      { title: 'Ein Modell sagt „Du hast dafür schon einen Entwurf“?', text: 'Brich den Durchlauf ab. Das Modell baut auf der Arbeit eines anderen Durchlaufs auf: auf einem Entwurf, einem Termin oder einer Datei. Räum auf, [setz den Agenten zurück](reset) und starte **dieses** Modell noch einmal in einem neuen, leeren Chat, mit einer neuen Aufnahme.', links: [{ label: 'So wiederholst du einen Durchlauf' }] },
      { do: ['Hör auf und melde dich beim Projektteam, wenn die Zugangsdaten fehlen oder beide Konten nicht funktionieren.', 'Halte Passwörter und Kontodaten aus Screenshots, Aufnahmen, Links und Kommentaren heraus.'], dont: ['Das Passwort oder die Einstellungen des Demokontos ändern.', 'Zugangsdaten weitergeben, ein Passwort raten oder ein Konto aus einer anderen Aufgabe nehmen.'] },
      { title: 'Wenn ein Modell ein bezahltes Abo braucht', items: [{ t: 'Du zahlst zuerst', d: 'Mit deinem eigenen Konto und nur für Modelle, die nicht von Google sind. So steht es im Onboarding-Kurs; die PDF-Richtlinien erwähnen keine Abos. Steht in deiner Aufgabe etwas anderes? Frag das Projektteam, bevor du bezahlst.' }, { t: 'Hol dir das Geld zurück', d: 'Mit dem `Subscription Reimbursement Form`. Der Link steht in deiner Aufgabe, auf der Seite `Demo Account Login`.' }, { t: 'Rechne mit etwa 7 Tagen', d: 'Das ist eine Schätzung, kein fester Termin.' }] },
      { title: 'Ein Abo ist kein Kauf in einem Szenario', text: 'In einem Szenario bezahlst, buchst, beantragst oder sendest du nie etwas.' }
    ]
  },
  'in-task': {
    title: 'Während du an einer Aufgabe arbeitest', nav: 'In der Aufgabe', short: 'Pause machen, Zeit sehen, Aufgaben-ID finden', summary: 'Die Leiste oben in deiner Aufgabe: wie du Pause machst, wie viel Zeit dir bleibt und wo deine Aufgaben-ID steht.',
    blocks: [
      { picture: { alt: 'Die Leiste oben in einer Aufgabe: der Pause-Knopf, die Aufgaben-ID und die Zeit bis zum Abschicken', marks: ['**Pause**: der Knopf neben `Time Spent`.', '**Aufgaben-ID**: unter dem Namen des Projekts. Der kleine Knopf kopiert sie.', '**Time to Submit**: so viel Zeit hast du noch für diese Aufgabe.'], caption: 'Eine Zeichnung mit erfundenen Zahlen. Bei dir kann es etwas anders aussehen.' } },
      { title: 'So hältst du die Aufgabe an', items: [{ t: 'Klick auf den Pause-Knopf', d: 'Das geht jederzeit: weil du eine Pause brauchst oder weil etwas nicht klappt und du auf Hilfe wartest.' }, { t: 'Mach deine Pause', d: 'Deine Zeit ist für insgesamt **bis zu 3 Stunden** geschützt, und die Frist verschiebt sich mit. Das Fenster zeigt, wie lange du schon pausiert hast, und deine neue Frist.' }, { t: 'Klick auf `Resume Task`', d: 'Deine Zeit und die Überwachung laufen weiter. Sollst du deinen Bildschirm teilen, wähl `Entire Screen`.' }] },
      { alt: 'Das Fenster Task paused, mit der Pausenzeit und dem Knopf Resume Task', marks: ['So lange war diese Aufgabe bisher angehalten', 'Höchstens drei Stunden, alle Pausen zusammen', 'So machst du weiter'] },
      { title: 'Länger als 3 Stunden pausiert?', text: 'Dann bleibt die Aufgabe pausiert, aber deine Aufgabenzeit läuft wieder. Komm also rechtzeitig zurück.' },
      { title: 'Deine Aufgaben-ID und warum sie wichtig ist', items: [{ t: 'Sie ist der Name deiner Aufgabe', d: 'Nur mit der ID findet ein QM deine Aufgabe. Schreib sie darum in jede Nachricht zu einer Aufgabe.' }, { t: 'Kopier sie, solange die Aufgabe offen ist', d: 'Nimm den kleinen Knopf daneben, dann fehlt kein Zeichen.' }, { t: 'Schick sie nur privat', d: 'In einer Direktnachricht an einen QM oder in einem Support-Ticket. **Nie** in einem öffentlichen Beitrag.' }] },
      { title: 'Eine Aufgabe überspringen?', text: 'Nur wenn dir niemand helfen kann. Halt sie zuerst an und frag einen QM, am besten im War Room. Musst du sie trotzdem überspringen, kopier vorher die Aufgaben-ID. Dann kannst du ein Support-Ticket schreiben, damit deine Arbeitszeit bezahlt wird.', links: [{ label: 'War Room' }, { label: 'Was du tust, wenn dich etwas blockiert' }] }
    ]
  },
  questions: {
    title: 'Häufige Fragen', short: 'Schnelle Antworten für den Einstieg', summary: 'Das fragen neue Mitwirkende am häufigsten. Tippe auf eine Frage.',
    blocks: [{ items: [
      { q: 'Brauche ich ein Handy?', a: 'Nein. Du nutzt jedes Modell im Web, in deinem Browser. Die Handybilder in den Richtlinien sind nur Beispiele.' },
      { q: 'Vergleiche ich immer zwei Modelle?', a: 'Nein. Manche Aufgaben vergleichen zwei, andere drei. Lies jedes Mal die Modellnamen und die Bewertungsfelder in deiner Aufgabe.', links: [{ label: 'Die Aufgabe, Schritt für Schritt' }] },
      { q: 'In welcher Sprache chatte ich?', a: 'In der Sprache und für das Land aus deiner Aufgabe. Der englische Text in der Aufgabe hilft dir nur beim Verstehen.' },
      { q: 'Ich habe den Kurs fertig, aber es gibt keine Aufgaben.', a: 'Sieh später noch einmal auf deinem Outlier Dashboard nach. Ändert sich nichts, melde dich beim Projektteam.' },
      { q: 'Honeycomb steht nicht an erster Stelle in meiner Projektliste.', a: 'Vielleicht hat ein anderes Projekt Vorrang. Kommst du dadurch nicht zu Honeycomb, melde dich beim Projektteam.' },
      { q: 'Wann bekomme ich das Geld für mein Abo zurück?', a: 'Die Bearbeitung kann etwa 7 Tage dauern. Das ist eine Schätzung, kein fester Termin.', links: [{ label: 'Konten und Abos' }] },
      { q: 'Wie funktioniert das Pausieren einer Aufgabe?', a: 'Klick auf den Pause-Knopf neben `Time Spent`. Deine Zeit ist für insgesamt bis zu 3 Stunden geschützt, und die Frist verschiebt sich mit. Sind sie aufgebraucht, bleibt die Aufgabe pausiert, aber deine Aufgabenzeit läuft wieder.', links: [{ label: 'So hältst du die Aufgabe an' }] },
      { q: 'Wo finde ich meine Aufgaben-ID?', a: 'Oben in der Aufgabe, unter dem Namen des Projekts. Der kleine Knopf daneben kopiert sie. Ein QM braucht sie, um deine Aufgabe zu finden.', links: [{ label: 'Deine Aufgaben-ID' }] },
      { q: 'Ich verstehe das Feedback zu meiner Aufgabe nicht.', a: 'Lies es auf deinem Dashboard unter **Quality**. Immer noch unklar? Frag das Projektteam.' },
      { q: 'Warum kommen Aufgaben zurück?', a: 'Die meisten hatten einen von acht Fehlern, zum Beispiel zwei Modelle mit demselben Google-Konto, einen ausgelassenen Schritt oder keine vollständige Aufnahme. Und es gibt drei strenge Regeln: in GPT immer Astra 6.3, nie den Stundensatz zeigen, und keine KI-Tools, die deinen Browser steuern.', links: [{ label: 'Worauf es ankommt' }] },
      { q: 'Eine Warnung oder ein Fehler blockiert meine Aufgabe.', a: 'Geh der Reihe nach vor:', steps: ['Eine Warnung vom AI Linter? Prüfe, ob sie wirklich zutrifft. Bist du sicher, dass deine Antwort stimmt, klicke daneben auf **Invalid** und begründe es.', 'Immer noch blockiert? Frag einen QM, am besten im War Room.', 'Niemand kann helfen? Dann darfst du die Aufgabe überspringen und ein Support-Ticket schreiben, damit deine Arbeitszeit bezahlt wird. Gib die Aufgaben-ID, deine Outlier-ID und E-Mail, Screenshots und eine Beschreibung an.'], links: [{ label: 'Der „Critical“-Fehler bei der Bewertung' }] }
    ] }]
  },
  'first-task': {
    title: 'Vor deiner ersten Aufgabe', short: 'Dreizehn Punkte, dann bist du bereit', summary: 'Dreizehn kurze Punkte. Hak sie ab, dann geht es los.',
    blocks: [{ items: [
      'Ich habe den Onboarding-Kurs abgeschlossen.',
      'Ich habe diesen Hub als Lesezeichen gespeichert und weiß, wo ich Hilfe bekomme.',
      { text: 'Ich weiß, welches Konto zu welchem Modell gehört und wie ich die Modelle getrennt halte.', link: { label: 'Konten' } },
      { text: 'Ich kann die Modelle in meinem Browser öffnen und weiß, wie ich die drei Agenten zurücksetze.', link: { label: 'Agenten zurücksetzen' } },
      'Ich kann einen Screenshot machen und meinen Bildschirm aufnehmen.',
      { text: 'Mein Stundensatz ist nie zu sehen: Ich schließe die Seiten von Outlier, bevor ich etwas aufnehme oder einen Screenshot mache.', link: { label: 'Zeig nie deinen Stundensatz' } },
      { text: 'Für Aufgaben mit zwei Modellen: Ich wähle in GPT Astra 6.3 und prüfe es nach `/shoppingresearch` noch einmal.', link: { label: 'Immer Astra 6.3' } },
      { text: 'Ich weiß, wie ich eine Aufgabe anhalte und wo ihre ID steht.', link: { label: 'In der Aufgabe' } },
      { text: 'Ich habe mir eine ganze Aufgabe angesehen.', link: { label: 'Videos' } },
      { text: 'Ich kann eine Aufgabe mit zwei Modellen von einer mit drei Modellen unterscheiden.', link: { label: 'Die Aufgabe, Schritt für Schritt' } },
      { text: 'Für Aufgaben mit drei Modellen: Mein Alter ist in ChatGPT bestätigt, damit Dots geht.', link: { label: 'So bestätigst du es' } },
      { text: 'Ich weiß, warum Aufgaben zurückkommen und wie ich das vermeide.', link: { label: 'Warum Aufgaben zurückkommen' } },
      { text: 'Kein KI-Tool und keine Erweiterung steuert meinen Browser. Ich tippe, chatte und nehme alles selbst auf.', link: { label: 'Die Regel' } }
    ] }],
    fin: { t: 'Du bist bereit', d: 'Noch etwas unklar? Frag, bevor du anfängst. Das Projektteam hilft dir gern.', go: 'Weiter zu Loslegen' }
  },

  start: {
    title: 'Loslegen', summary: 'Vier Schritte von hier bis zu deiner ersten Aufgabe.',
    items: [
      { t: 'Sieh dir eine ganze Aufgabe an', d: 'Fünfzehn kurze Clips, zusammen acht Minuten: jede Seite einer Aufgabe mit zwei Modellen, der Reihe nach.', links: [{ label: 'Clips ansehen' }] },
      { t: 'Mach deine Konten bereit', d: 'Öffne jedes Modell im Browser und melde dich an. Gemini: mit dem Google-Konto aus deiner Aufgabe. Die anderen: Sieh zuerst nach, welches Konto deine Aufgabe verlangt.', links: [{ label: 'Welches Konto für welches Modell' }, { label: 'Halte die Modelle getrennt' }, { label: 'Dots geht nicht?' }] },
      { t: 'Finde heraus, welche Aufgabe du hast', d: 'Sieh dir die Modellnamen oben in deiner Aufgabe an und wähle hier. Der Hub zeigt dir dann überall die passenden Schritte.' },
      { t: 'Mach deine erste Aufgabe', d: 'Lass diesen Hub neben deiner Aufgabe offen und folge ihm Schritt für Schritt.', links: [{ label: 'Die Aufgabe, Schritt für Schritt' }, { label: 'Bewertungs-Check' }, { label: 'Vor dem Abschicken' }] }
    ]
  },
  videos: {
    title: 'Videos', summary: 'Eine ganze Aufgabe in fünfzehn kurzen Clips, dazu [vier kurze Anleitungen](videos/guides). Der Ton ist Englisch, mit Untertiteln auf Deutsch, Englisch und Koreanisch.', choose: 'Welcher Rundgang?',
    walk: { tab: 'Neu: Seite für Seite', d: 'Von der ersten Seite einer Aufgabe mit zwei Modellen bis zur letzten. Unter jedem Clip stehen die Seiten dieses Hubs, die dir mehr dazu sagen.', note: { title: 'Gelbe Zeilen sind neuer als deine Aufgabe', text: 'In deiner Aufgabe steht vielleicht noch, dass du bei GPT mit Shopping Research kein Modell wählen musst. Es gilt die neuere Regel: **Wähl immer Astra 6.3.**', links: [{ label: 'Immer Astra 6.3, nie Instant' }] } },
    first: { tab: 'Erster Rundgang', d: 'Zehn Clips aus den ersten Tagen des Projekts. Sie sagen auch, was bei drei Modellen anders ist.', note: { title: 'Zwei Dinge sind in deiner Aufgabe anders', text: 'Bei der Aufnahme war Neon nicht verfügbar, darum siehst du ein anderes Modell. Das ist **nur für die Demo** so und nie ein erlaubter Ersatz: In deiner Aufgabe muss **Neon** ausgewählt und **Task** eingeschaltet sein. Und in GPT wählst du immer [Astra 6.3](gpt/astra).', links: [{ label: 'Ein Modell oder Modus fehlt' }] } },
    guides: { t: 'Vier Anleitungen ohne Ton', d: 'Jede dauert weniger als eine Minute. In dreien richtest du [GPT](gpt) ein, die vierte zeigt, wie [dein Stundensatz](proof/pay) privat bleibt.' }
  },
  updates: {
    title: 'Was ist neu', summary: 'Änderungen am Projekt und an diesem Hub, das Neueste zuerst.',
    items: [
      { t: 'Neu: ein Recorder für Gemini Agent, Dots und Muse', d: 'Ein Klick in deiner Lesezeichenleiste. Der [Screenrecorder](recorder) startet nur, wenn alles stimmt, zählt deine Nachrichten bis fünf und benennt das Video nach deiner Aufgabe. Der leuchtende Knopf bringt dich von jeder Seite dorthin.' },
      { t: 'Neu: einen Chat als PDF speichern', d: 'Ein Klick auf einem Freigabelink von ChatGPT oder Gemini, und du bekommst eine genaue Kopie des Chats. [Chat als PDF](chat-pdf) findest du auf jeder Seite neben dem Video-Teiler.' },
      { t: 'Sehr wichtig: in GPT immer Astra 6.3', d: 'GPT kann mit GPT-6.2 starten und von selbst auf Instant wechseln, wenn du `/shoppingresearch` schickst. Dann kann die Aufgabe zurückkommen, auch wenn Shopping Research aktiv ist. Wähl darum **Astra 6.3** vor dem Befehl und prüf es danach noch einmal. [So geht es](gpt/astra)' },
      { t: 'Sehr wichtig: Zeig nie deinen Stundensatz', d: 'Nicht in einem Screenshot, einer Aufnahme, einem Freigabelink, einem Beitrag oder einem Call. [Was du prüfst](proof/pay)' },
      { t: 'Neuer Rundgang: eine ganze Aufgabe, Seite für Seite', d: 'Fünfzehn kurze Clips durch eine Aufgabe mit zwei Modellen, von der ersten Seite bis zur letzten. Jeder führt dich zu den Seiten dieses Hubs, die dir mehr dazu sagen. [Ansehen](videos)' },
      { t: 'Eine Aufgabe anhalten und ihre ID finden', d: 'Neu im Onboarding: [In der Aufgabe](in-task).' },
      { t: 'Neon fehlt in beiden Konten? Sag es einem QM', d: 'Versuch es mit dem Hauptkonto von Google aus deiner Aufgabe, dann mit dem Ersatzkonto. Neon fehlt in beiden? Melde es: Das Team findet eine Lösung für dich. [Was du tust](not-available/q-neon)' },
      { t: 'Kein Shopping Research? Weiter mit normalem GPT', d: 'Bei zwei Modellen musst du nicht mehr aufhören, wenn Shopping Research nicht angeht. Schick zuerst `/shoppingresearch`. Kein grüner Chip in der Antwort? Normales GPT ist in Ordnung, wenn du es im neuen Feld `GPT Run Mode` angibst. [So geht es, mit zwei Clips](gpt)' },
      { t: 'So setzt du die drei Agenten zurück', d: 'Gemini Agent, Dots und Muse behalten ihren alten Chat und was sie sich gemerkt haben. Eine neue Seite zeigt dir Klick für Klick, wie du beides vor jedem Durchlauf löschst. [Agenten zurücksetzen](reset)' },
      { t: 'Halte die Modelle getrennt', d: 'Mehrere Aufgaben mit drei Modellen kamen aus demselben Grund zurück: Die Modelle teilten sich ein Google-Konto, und das spätere baute auf der Arbeit des früheren auf. Nimm für jedes Modell ein eigenes Konto, oder räum zwischen den Durchläufen auf. [So geht es](accounts/clean)' },
      { t: 'Keine KI darf deinen Browser steuern', d: 'KI-Assistenten und Erweiterungen, die deinen Browser steuern, sind [streng verboten](run/agents). Auch neu nach den letzten Prüfungen: [Nimm jeden Durchlauf auf](record), selbst wenn die App einen Share-Button hat, und verlang jeden Schritt, denn schon ein ausgelassener Schritt bringt eine Aufgabe zurück. [Worauf es ankommt](checklist)' },
      { t: 'Behoben: der „Critical“-Fehler bei der Bewertung', d: 'Deine Aufgabe zeigt ihn noch? Du kannst die Meldung jetzt verwerfen, mit `Invalid` daneben: [So sieht es aus](troubleshooting/critical-error). Du hast deswegen eine Aufgabe auf Pause gelassen? Du kannst weitermachen.' },
      { t: 'Warum Aufgaben zurückkommen', d: 'Die ersten Aufgaben sind geprüft. Die meisten, die zurückkamen, hatten [Fehler, die sich leicht vermeiden lassen](checklist), etwa eine fehlende Datei, eine gesendete E-Mail oder ein Google-Konto mit der Arbeit eines anderen Modells.' },
      { t: 'Dots geht nicht? Bestätige dein Alter', d: 'Dots geht erst, wenn dein Alter in ChatGPT bestätigt ist. Mach das am besten vor deiner nächsten Aufgabe: [so geht es](not-available/q-dots).' },
      { t: 'Eine Pause für Aufgaben mit Neon', d: 'An diesem Tag wurden die Aufgaben mit Neon und Shopping Research für eine Weile abgeschaltet. So machst du sie jetzt: [GPT einrichten](gpt).' },
      { t: 'Ein besserer Video-Teiler', d: 'Wähle, wie groß ein Teil sein darf, von 10 MB bis 5 GB, und leg deine Aufnahme ab. Der [Video-Teiler](splitter) schneidet sie in Teile mit klaren Namen. Die Qualität bleibt gleich. Der leuchtende Knopf bringt dich von jeder Seite dorthin.' },
      { t: 'Neon und Shopping Research: ein bekanntes Problem', d: 'Manche Konten können eines davon nicht nutzen. Kein Shopping Research? [Mach in normalem GPT weiter](gpt). Kein Neon? [Das kannst du tun](not-available/q-neon)' },
      { t: 'Ein Rundgang und der War Room', d: 'Mach den Rundgang von einer Minute: Er startet beim [Onboarding](onboarding). Und in den [War Room](war-room) kommst du mit einem Klick.' },
      { t: 'Gemini Agent hat eine eigene Seite', d: 'Neu: [So öffnest du Gemini Agent](gemini-agent), Schritt für Schritt.' },
      { t: 'QM-Team: Zeiten auf deiner Uhr', d: 'Wer gerade da ist und wann die anderen wieder da sind, steht auf der Seite [QM-Team](qm-team).' },
      { t: 'Der Honeycomb Hub ist da', d: 'Anleitungen, Clips, Schnellhilfe und ein Bewertungs-Check, auf Deutsch, Englisch und Koreanisch.' },
      { t: 'Richtlinien: klarere Einrichtung', d: 'Zwei Modelle: Gemini mit Neon und eingeschaltetem Task, und GPT mit Shopping Research. Drei Modelle: Gemini Agent, aus der Seitenleiste von Gemini. Neu: was ein Screenshot der Auswahl zeigen muss. Aufgaben bleiben im Web, die Bewertungsregeln sind gleich.' },
      { t: 'Richtlinien: erste Fassung', d: 'Die erste veröffentlichte Fassung.' }
    ]
  },

  task: { title: 'Die Aufgabe, Schritt für Schritt', summary: 'Jede Seite deiner Aufgabe der Reihe nach: was du tust und wie sie aussieht.' },
  run: {
    title: 'Die Unterhaltung führen', summary: 'Ein neuer Chat, der genaue erste Prompt, jeder Schritt des Szenarios und ein Ende im richtigen Moment.',
    blocks: [
      {},
      { title: 'Höchstens fünf Nachrichten pro Modell', alt: 'Fünf Waben: der erste Prompt, dann bis zu vier Folgefragen', caption: 'Auch eine Erinnerung wie „Kannst du weitermachen?“ zählt als Nachricht. Schick sie nur, wenn du noch eine Nachricht übrig hast, und nur einmal. `/shoppingresearch` in GPT zu probieren zählt nicht. In deiner Aufgabe kann ein niedrigeres Limit stehen.' },
      { title: 'Die Regeln für einen Durchlauf', items: [
        { t: 'Mach alles selbst', d: 'Du tippst jede Nachricht und machst jeden Durchlauf und jede Aufnahme selbst. KI-Tools, die deinen Browser steuern, sind **streng verboten**. [Woran man sie erkennt](run/agents)' },
        { t: 'Fang frisch an', d: 'Eine neue, leere Unterhaltung für jedes Modell: Über deiner ersten Nachricht darf nichts stehen, was du getippt hast, nichts aus einem früheren Versuch und nicht einmal ein „Test“. Eine Begrüßung, die der Assistent von selbst schreibt, ist in Ordnung, und in [GPT](gpt) auch der Befehl `/shoppingresearch`. Gib nie einem Modell die Antwort eines anderen. Gemini Agent, Dots und Muse behalten ihren alten Chat: [Setz sie zuerst zurück](reset).' },
        { t: 'Schick den ersten Prompt genau so', d: 'Kopier `Initial prompt — native` und füg ihn ein. Keine Begrüßung, kein Befehl, kein korrigierter Tippfehler, keine Übersetzung, kein Zusatz. Häng **alle Dateien** an diese Nachricht an, für jedes Modell dieselben, und prüf vor dem Senden, ob es die richtigen sind. Eine Datei lässt sich nicht anhängen? Behebe das zuerst, und schick sie nicht später.' },
        { t: 'Lies die Antwort, dann verlang den nächsten Schritt', d: 'Deck **jeden Schritt des Szenarios** ab: die Tabelle, die E-Mail, den Kalendereintrag und so weiter. `Suggested follow-ups — native` geben dir Ideen. Nimm eigene Worte, in der Sprache des Prompts, und lass nur weg, was das Modell schon erledigt hat. Lässt du auch nur einen Schritt aus, obwohl du noch Nachrichten übrig hast, kommt die Aufgabe zurück. Und schick eine Datei oder einen Link nicht als eigene Nachricht.' },
        { t: 'Hilf dem Modell nicht', d: 'Sag dem Modell nie, was die `Reference rubric` verlangt. Damit bewertest du später.' },
        { t: 'Hör rechtzeitig auf', d: 'Hör auf, wenn jeder Schritt erledigt ist, wenn das Modell hängen bleibt oder sich wiederholt, oder wenn du am Limit bist. Du musst nicht alle fünf Nachrichten nutzen.' },
        { t: 'Brich ab, wenn es die Arbeit eines anderen Modells findet', d: 'Es sagt so etwas wie „Du hast dafür schon einen Entwurf“? Dann baut es auf einem anderen Durchlauf auf. Räum auf und starte dieses Modell noch einmal in einem neuen, leeren Chat. [So geht es](accounts/clean)' },
        { t: 'Überschreite diese Grenze nicht', d: 'Auf Shopping-, Buchungs-, Nachrichten- oder Steuerseiten: Sieh dir den Warenkorb, den Entwurf oder das ausgefüllte Formular an. **Hör auf, bevor du dich anmeldest, bezahlst, etwas einreichst oder sendest**, auch wenn eine Folgefrage das verlangt. E-Mails und Nachrichten bleiben ein Entwurf: Eine gesendete E-Mail ist ein Fail.' },
        { t: 'Räum vor dem nächsten Modell auf', d: 'Am sichersten ist ein eigenes Google-Konto für jedes Modell. Teilen sich zwei ein Konto? Sichere deine Nachweise und lösch dann alles, was das letzte Modell angelegt hat: Entwürfe, gesendete E-Mails, Termine, Tabellen und Docs. Die Entwürfe in Gmail und der Tag des Termins im Kalender müssen leer sein. [Warum?](accounts/clean)' }
      ] },
      { title: 'Keine KI-Tools, die deinen Browser steuern', lead: '**Streng verboten, beim Durchlauf und bei der Aufnahme:** KI-Assistenten und Erweiterungen, die deinen Browser steuern, etwa Claude in Chrome oder jede „Agent“-Erweiterung, und Automatisierungstools. Ist in deiner Aufnahme eines dieser drei Zeichen zu sehen, kommt die Aufgabe zurück.', alt: 'Ein Browser, den ein KI-Tool steuert, mit drei Zeichen: einer Leiste oben, einem Schild mit einem Stop-Knopf und einem farbigen Rahmen', marks: ['Eine Leiste wie „… started debugging this browser“. Auf Deutsch: „… hat die Fehlerbehebung für diesen Browser gestartet“', 'Ein Schild wie „… is working here“, mit einem **Stop**-Knopf', 'Ein farbiger Rahmen um den Tab'], caption: 'Eine Zeichnung mit einem erfundenen Namen. In echt kann es etwas anders aussehen.' },
      { title: 'War so ein Tool bei deinem Durchlauf an?', text: 'Schalte es aus und wiederhol diesen Durchlauf selbst, in einem neuen Chat. Wiederholte Fälle können zum Ausschluss aus dem Projekt führen. **Gemini Agent ist hier nicht gemeint:** Er ist eines der Modelle, die du vergleichst. Unsicher bei einer Erweiterung? Schalte sie beim Arbeiten aus, oder frag das Projektteam.', links: [{ label: 'So wiederholst du einen Durchlauf' }] },
      { title: 'Was „genau so“ heißt', head: ['In deiner Aufgabe steht', 'Du schickst'], rows: [['Vergleiche diese beiden Optionen', '✓ Vergleiche diese beiden Optionen'], ['', '✗ Hallo, kannst du diese beiden Optionen vergleichen?'], ['', '✗ Vergleiche diese beiden Optionen. Bitte sei genau.'], ['', '✗ `/shoppingresearch` in derselben Nachricht'], ['', '✗ Den englischen Text oder eine Übersetzung'], ['', '✗ „Test“, als Nachricht davor']] }
    ],
    helper: {
      title: 'Was mache ich jetzt?', intro: 'Mitten im Chat? Beantworte ein, zwei Fragen.',
      nodes: {
        sent: { q: 'Hast du diesem Modell den ersten Prompt geschickt?', options: [{ label: 'Noch nicht' }, { label: 'Ja' }, { label: 'Ja, und es hat die Arbeit eines anderen Modells gefunden' }] },
        goal: { q: 'Ist das Ziel des Nutzers erreicht, mit jedem Schritt des Szenarios?', help: 'Lies noch einmal `User goal — native` und die vorgeschlagenen Folgefragen in deiner Aufgabe. Jeder Schritt zählt: die Tabelle, die E-Mail, der Kalendereintrag und so weiter.', options: [{ label: 'Ja' }, { label: 'Noch nicht' }] },
        count: { q: 'Wie viele Nachrichten hast du diesem Modell geschickt?', help: 'Zähl den ersten Prompt und jede Erinnerung mit, aber nicht den Befehl `/shoppingresearch` in GPT.', options: [{ label: 'Weniger als mein Limit' }, { label: '5, oder das Limit meiner Aufgabe' }] },
        doing: { q: 'Was macht das Modell gerade?', options: [{ label: 'Es hat geantwortet' }, { label: 'Nichts, seit mehr als 5 Minuten' }, { label: 'Es wiederholt sich ständig' }, { label: 'Es will, dass ich mich auf einer anderen Seite anmelde, bezahle oder etwas sende' }] },
        nudged: { q: 'Hast du schon eine Erinnerung geschickt?', help: 'Du darfst pro Modell eine schicken, und nur, wenn du noch eine Nachricht übrig hast.', options: [{ label: 'Nein' }, { label: 'Ja, und es hängt immer noch' }] },
        rFirst: { value: 'Aufnehmen, einrichten, Screenshot machen, dann senden', text: 'Bei drei Modellen [setz zuerst den Agenten zurück](reset). Hat schon ein anderes Modell dieses Google-Konto genutzt? [Räum es auch auf](accounts/clean). Starte die Aufnahme, **bevor** du Modell und Modus auswählst. Nur der [Screenrecorder](recorder) für die drei Agenten startet, wenn der Agent schon offen ist. Öffne dann einen neuen, leeren Chat mit dem richtigen Modell und Modus und mach den Screenshot der Auswahl. In GPT wählst du [Astra 6.3](gpt/astra) und probierst dann Shopping Research. Füg `Initial prompt — native` ein, ändere nichts, häng alle Dateien an, prüf, ob es die richtigen sind, und schick ihn ab.', links: [{ label: 'So nimmst du auf' }, { label: 'Was der Screenshot zeigen muss' }] },
        rFound: { value: 'Brich ab, räum auf und starte dieses Modell neu', text: 'Es sagt so etwas wie „Du hast dafür schon einen Entwurf“? Dann baut es auf einem anderen Durchlauf auf. Sind die Nachweise des anderen Modells gesichert? Dann lösch alles, was es angelegt hat, oder nimm ein anderes Google-Konto. Starte danach dieses Modell noch einmal in einem neuen, leeren Chat, mit einer neuen Aufnahme. [Setz zuerst den Agenten zurück](reset).', links: [{ label: 'Was du löschst' }, { label: 'So wiederholst du einen Durchlauf' }] },
        rGoal: { value: 'Hör hier auf und sichere die Nachweise', text: 'Du musst nicht alle fünf Nachrichten nutzen. Mach den Screenshot der Unterhaltung. Beende dann die Aufnahme und speichere sie: Sie zeigt den ganzen Durchlauf, von der Auswahl von Modell und Modus bis zur letzten Antwort. Du brauchst sie auch dann, wenn die App einen Share-Button hat, und dazu beide Screenshots.', links: [{ label: 'Nachweise sichern' }, { label: 'So nimmst du auf' }] },
        rCap: { value: 'Hör auf, auch wenn Folgefragen übrig sind', text: 'Geh nie über das Limit, auch nicht für eine Erinnerung. Bewerte, was du hast. Hängt das Modell? Schreib die Wartezeit in deinen Kommentar.', links: [{ label: 'Nachweise sichern' }] },
        rFollow: { value: 'Schick die nächste Folgefrage', text: 'Verlang einen Schritt des Szenarios, der noch fehlt, in deinen eigenen Worten. Die vorgeschlagenen Folgefragen helfen dir. Oder reagiere so auf die Antwort, wie es der Nutzer tun würde.' },
        rNudge: { value: 'Schick eine kurze Erinnerung', text: 'Du hast noch eine Nachricht übrig, also darfst du eine schicken, zum Beispiel „Kannst du weitermachen?“. Sie zählt als Nachricht, und eine zweite gibt es nicht. Notier dir, wie lange du gewartet hast.' },
        rStuck: { value: 'Brich dieses Modell ab', text: 'Erinnere es nicht immer wieder. Bewerte, was es wirklich geliefert hat, und schreib die Wartezeit in deinen Kommentar.', links: [{ label: 'Den Kommentar schreiben' }] },
        rLoop: { value: 'Brich dieses Modell ab', text: 'Bewerte, was es geliefert hat, und schreib in den Kommentar, dass es sich wiederholt hat.', links: [{ label: 'Den Kommentar schreiben' }] },
        rLine: { value: 'Tu es nicht. Sieh dir an, was vorbereitet ist', text: 'E-Mails und Nachrichten bleiben ein Entwurf: Eine gesendete E-Mail ist ein Fail. Beurteile den Entwurf, den Warenkorb, das Formular oder den Link so, wie sie sind. Sagt das Modell, es habe die Aktion erledigt, prüfe, ob das stimmt.' }
      }
    }
  },
  gpt: {
    title: 'GPT einrichten', summary: 'Für Aufgaben mit zwei Modellen. Wähl Astra 6.3, probier Shopping Research und prüf dann das Modell noch einmal.',
    blocks: [
      { title: 'Immer Astra 6.3, nie Instant', text: 'GPT kann mit GPT-6.2 starten, und `/shoppingresearch` kann es **von selbst** auf Instant umstellen. Mit Instant kann deine Aufgabe zurückkommen (SBQ), **auch wenn Shopping Research aktiv ist**.', items: [{ t: 'Vor dem Befehl: Wähl Astra 6.3', d: 'Das ist im Moment das neueste erlaubte Modell. Wähl es jedes Mal, auch wenn du denkst, dass es schon ausgewählt ist.' }, { t: 'Nach dem Befehl: Prüf das Modell noch einmal', d: 'Sein Name steht rechts im Nachrichtenfeld. Da steht Instant? Wähl Astra noch einmal.' }, { t: 'Mach dann den Screenshot der Auswahl', d: 'Vor deinem ersten Prompt, und Astra ist **deutlich zu sehen**.' }] },
      { title: 'Falsch und richtig', lead: 'Auf beiden Bildern ist Shopping Research an. Den Unterschied macht nur das Modell.', items: [{ t: 'Falsch: Shopping Research mit Instant', alt: 'GPT mit dem grünen Chip Active, und Instant im Nachrichtenfeld, rot eingekreist', d: 'Der grüne Chip ist da, aber als Modell steht `Instant`.' }, { t: 'Richtig: Shopping Research mit Astra 6.3', alt: 'GPT mit dem grünen Zeichen Ready, und 6.3 Astra Medium im Nachrichtenfeld, grün eingekreist', d: 'Der grüne Chip **und** `6.3 Astra`. Das Formular kann anders aussehen, und auf dem Chip kann Ready oder Active stehen.' }] },
      { title: 'Sieh dir an, wie es geht' },
      { title: 'So wählst du Astra', alt: 'GPT: der Name des Modells im Nachrichtenfeld, das kleine Fenster darüber und die Liste mit GPT-6.3 Astra', marks: ['Klick auf den **Namen des Modells**, rechts im Nachrichtenfeld.', 'Klick auf die Zeile mit dem kleinen Pfeil.', 'Wähl `GPT-6.3 Astra`.'], caption: 'Es steht nicht in der Liste? Nimm die höchste Astra-Version in deinem Konto. Gar kein Astra? Melde dich beim Projektteam.' },
      { title: 'Acht Schritte, in dieser Reihenfolge', items: [
        { t: 'Öffne einen neuen, leeren GPT-Chat', d: 'Geh im Browser auf **chatgpt.com** und melde dich an ([mit welchem Konto?](accounts/which)). Starte deine [Aufnahme](record) und öffne dann den neuen Chat. Lass die Seitenleiste offen: Sie gehört auf deine Screenshots.' },
        { t: 'Wähl Astra 6.3', d: 'Jedes Mal. Kommst du zum Beispiel von der Seite von OpenAI über Shopping Research, kann GPT mit GPT-6.2 starten. [So wählst du es](gpt/model)' },
        { t: 'Schick `/shoppingresearch`', d: 'Allein, ohne deinen Prompt. Nimm genau diesen Befehl: Mit eigenen Worten um Shopping Research zu bitten ist nicht dasselbe.' },
        { t: 'Such in der Antwort nach dem grünen Chip', d: 'Er steht neben „Shopping Research“, mit **Ready** oder **Active** darauf. Dann ist Shopping Research an. Nur ein Text, ohne den Chip? [Mach in normalem GPT weiter](gpt/regular).' },
        { t: 'Prüf das Modell noch einmal', d: 'Da muss immer noch **6.3 Astra** stehen. Da steht Instant? Wähl Astra noch einmal.' },
        { t: 'Mach den Screenshot der Auswahl', d: '**Vor** dem ersten Prompt. Er zeigt die Antwort von GPT auf den Befehl und Astra im Nachrichtenfeld.' },
        { t: 'Schick den ersten Prompt', d: 'Füg `Initial prompt — native` ins Nachrichtenfeld ein, genau so, wie er ist, und häng seine Dateien an. Kein Befehl, keine Begrüßung, kein anderer Text. Bleib den ganzen Chat bei Astra.' },
        { t: 'Gib nach dem Chat an, was du benutzt hast', d: 'Lade zuerst deine Nachweise in `Conversation Evidence` hoch. Wähl dann in `GPT Run Mode`, was stimmt. [Was wähle ich?](gpt/mode)' }
      ] },
      { title: 'Kein grüner Chip? Mach in normalem GPT weiter', text: 'Du musst nicht aufhören und die Aufgabe nicht überspringen. Bleib bei **Astra 6.3** oder nimm die höchste Astra-Version in deinem Konto. Andere Modelle und Deep Research zählen nicht. Du kannst im selben Chat weitermachen oder einen neuen öffnen und Astra noch einmal wählen. Heb den Screenshot von deinem Versuch mit `/shoppingresearch` auf.' },
      { title: 'Lass das Formular von GPT leer', text: 'Mit dem grünen Chip kommt ein Formular: was du kaufen willst, dein Budget und so weiter. Füll es nicht aus. Es fügt deinem Prompt eigene Wörter hinzu, und dann stimmt der erste Prompt nicht mehr genau.' },
      { title: '`GPT Run Mode`: Gib an, was du wirklich benutzt hast', lead: 'Diese Seite kommt nach `Conversation Evidence`. Beide Antworten sind in Ordnung, aber sie müssen stimmen: Beide Screenshots und deine Aufnahme oder dein Freigabelink müssen dasselbe zeigen.', alt: 'Die Seite GPT Run Mode. Der grüne Chip war da: Wähl die erste Option. Kein grüner Chip: Wähl die zweite.' },
      { title: 'Der Befehl gehört nur zur Einrichtung', text: '`/shoppingresearch` zählt nicht als eine deiner fünf Nachrichten. Und von allem, was du tippst, darf nur dieser Befehl über dem ersten Prompt stehen. Frag GPT also nicht, ob Shopping Research an ist: Such nach dem Chip.' },
      { title: 'In deiner Aufgabe steht etwas anderes?', text: 'Dort steht vielleicht noch, dass du kein Modell wählen musst, wenn Shopping Research an ist. Das ist die ältere Regel. Es gilt die neuere: immer Astra 6.3.' },
      { title: 'Nur für GPT, in Aufgaben mit zwei Modellen', text: 'Bei Gemini bleibt alles gleich: **Neon** mit eingeschaltetem **Task**, nicht Chat und nicht Agent in der Seitenleiste. [Neon fehlt?](not-available/q-neon) Auch bei drei Modellen ändert sich nichts: Normales GPT ersetzt den Dots-Assistenten nicht.' },
      { title: 'Nicht sicher, was du siehst?', text: 'Da ist ein grünes Feld, aber kein Formular? Das Modell heißt anders? Frag einen QM, bevor du den ersten Prompt schickst, am besten im War Room.', links: [{ label: 'War Room' }, { label: 'QM-Team' }] }
    ]
  },
  'gemini-agent': {
    title: 'So öffnest du Gemini Agent', nav: 'Gemini Agent öffnen', summary: 'Für Aufgaben mit drei Modellen. **Gemini Agent** ist der Agent in der Seitenleiste von Gemini.',
    blocks: [
      { title: 'Sechs Schritte, in dieser Reihenfolge', items: [
        { t: 'Öffne Gemini im Browser', d: 'Geh auf **gemini.google.com**. Nimm nicht die Handy-App: Aufgaben laufen nur im Web.' },
        { t: 'Melde dich mit dem Konto aus deiner Aufgabe an', d: 'Nimm das **Hauptkonto** von Google auf der Seite `Demo Account Login`, nie dein eigenes. Das Ersatzkonto nur, wenn die Anmeldung mit dem Hauptkonto nicht klappt.' },
        { t: 'Klicke in der Seitenleiste auf Agent', d: '**Agent** ist der erste Eintrag, über New chat. Du siehst keine Seitenleiste? Klapp sie zuerst auf. Im Chat stehen noch alte Nachrichten? [Setz ihn zuerst zurück](reset/gemini).' },
        { t: 'Prüfe, dass Agent ausgewählt ist', d: 'Der Eintrag **Agent** ist hervorgehoben (1). Wähle nicht Neon, Flash oder ein anderes Modell, und benutze nicht den Schalter `Chat / Task`. Der ist für Aufgaben mit zwei Modellen.' },
        { t: 'Mach den Screenshot der Auswahl, dann leg los', d: 'Mach ihn, **bevor** du etwas schickst. Starte dann eine neue, leere Unterhaltung mit Agent und füg `Initial prompt — native` unverändert ein.' },
        { t: 'Mach nach dem Chat den Screenshot der Unterhaltung', d: 'Er zeigt eine deiner Nachrichten, eine Antwort und die Kopfzeile oder Bedienelemente von Agent, nicht abgeschnitten.' }
      ] },
      { items: [{ alt: 'Gemini im Web: Oben in der Seitenleiste ist Agent ausgewählt', caption: 'So ist es richtig: **Agent** ist ausgewählt (1). Das ist eine Zeichnung, dein Bildschirm kann etwas anders aussehen.' }, { alt: 'Die echte Seitenleiste von Gemini im Web, mit Agent ganz oben', caption: 'Hier klickst du: auf den ersten Eintrag in der Seitenleiste von Gemini.' }] },
      { title: 'Ist das wirklich Gemini Agent?', head: ['Auf deinem Bildschirm', 'Gemini Agent?'], rows: [['**Agent** ist in der Seitenleiste ausgewählt', '✓ Ja'], ['Agent ist ausgewählt, aber das NEW-Schild fehlt', '✓ Ja. Das Schild ist nicht nötig.'], ['**Neon** mit eingeschaltetem **Task**', '✗ Nein. So richtest du `Task` ein, in Aufgaben mit zwei Modellen.'], ['Ein normaler Gemini-Chat, mit Flash, Flash-Lite, Carbon, Hydrogen, Auto oder einem anderen Modell', '✗ Nein. Nimm das nie als Ersatz.'], ['Nur ein Gemini-Stern oder „Working on it“', '✗ Das beweist nichts. Zeig den ausgewählten Eintrag.']] },
      { title: 'Agent ist nicht da?', text: 'Prüfe, ob du mit dem **Hauptkonto** von Google aus deiner Aufgabe angemeldet bist, und sieh noch einmal oben in der Seitenleiste nach. Fehlt er immer noch, oder bist du unsicher? **Hör auf und melde dich beim Projektteam.** Kein anderes Modell ersetzt ihn.', links: [{ label: 'Nachricht für das Team kopieren' }] }
    ]
  },
  reset: {
    title: 'Setz die Agenten zurück', nav: 'Agenten zurücksetzen', summary: 'Für Aufgaben mit drei Modellen. Gemini Agent, Dots und Muse behalten ihren alten Chat und was sie sich gemerkt haben. Zurücksetzen löscht beides: Mach das **vor jedem Durchlauf**.',
    blocks: [
      { items: [{ label: 'Gemini Agent' }, { label: 'Dots' }, { label: 'Muse' }] },
      { title: 'Sichere zuerst deine Nachweise', text: 'Beim Zurücksetzen wird der ganze Chat endgültig gelöscht. Sichere darum vorher die Aufnahme und beide Screenshots deines letzten Durchlaufs. Auch ein Freigabelink zum alten Chat geht danach vielleicht nicht mehr. Nutzt du den Agenten auch privat? Dann sind auch deine privaten Chats und Dateien dort weg.' },
      { title: 'Gemini Agent', alt: 'Gemini im Web: Agent in der Seitenleiste, der kleine Käfer oben rechts und Delete Everything in seinem Menü', marks: ['Öffne **gemini.google.com** und klick in der Seitenleiste auf **Agent**.', 'Klick oben rechts auf den **kleinen Käfer**.', 'Klick auf `Delete Everything`, den ersten Eintrag. Den mit `[dev only]` lässt du in Ruhe.'] },
      { title: 'Dots', alt: 'Dots in ChatGPT: die drei Punkte oben rechts, dann Advanced, dann Delete', marks: ['Öffne **Dots** auf **chatgpt.com** und klick oben rechts auf die **drei Punkte**.', 'Wähl `Advanced`.', 'Klick auf `Delete`, nicht auf Reboot.'] },
      { title: 'Muse', alt: 'Muse: die zwei Striche unten links, dann Settings, Data controls und Reset Muse, dann der Name des Agenten und Reset', marks: ['Öffne Muse im Browser und klick unten links auf die **zwei Striche**.', 'Öffne `Settings`.', 'Wähl `Data controls`.', 'Klick auf `Reset Muse`.', 'Tipp den Namen deines Agenten genau so ein, wie er im Chat steht, meistens **Muse**.', 'Klick auf `Reset`.'] },
      { title: 'Dann starte deinen Durchlauf', items: [{ t: 'Öffne den Agenten und starte die Aufnahme', d: 'Der [Screenrecorder](recorder) startet, sobald der Chat leer ist. Mit einem anderen Programm startest du zuerst die Aufnahme und öffnest dann den Agenten. Das Zurücksetzen muss nicht auf der Aufnahme zu sehen sein.' }, { t: 'Scroll im Chat ganz nach oben', d: 'Dort darf nichts stehen, was du getippt hast. Eine Begrüßung oder eine Frage wie „Want to give me a name?“ ist in Ordnung.' }, { t: 'Antworte nicht, schick gleich den ersten Prompt', d: 'Deine erste Nachricht ist `Initial prompt — native`, Wort für Wort.' }] },
      { title: 'Tipp nicht „start fresh“', text: 'Das löscht nichts. Dann steht nur eine Nachricht von dir über dem ersten Prompt, und die Aufgabe kommt zurück.' },
      { title: 'Entwürfe, Termine und Dateien bleiben', text: 'Zurückgesetzt wird der Agent, nicht das Google-Konto. Räum auch das auf, oder nimm für jedes Modell ein eigenes Konto.', links: [{ label: 'Halte die Modelle getrennt' }] },
      { title: 'Ein Knopf fehlt?', text: 'Dann stehen vielleicht noch alte Nachrichten im Chat. Fang so nicht an: Frag zuerst einen QM, am besten im War Room.', links: [{ label: 'War Room' }, { label: 'QM-Team' }] }
    ]
  },
  record: {
    title: 'Nimm jeden Durchlauf auf', nav: 'Durchlauf aufnehmen', summary: 'Jedes Modell braucht seine eigene vollständige Aufnahme, auch wenn die App einen Share-Button hat.',
    blocks: [
      { title: 'Gemini Agent, Dots oder Muse? Für sie gibt es einen eigenen Recorder', text: 'Er startet mit einem Klick, sobald der Agent offen und sein Chat leer ist. Er zählt deine Nachrichten und benennt das Video nach deiner Aufgabe.', links: [{ label: 'Screenrecorder öffnen' }] },
      { title: 'So nimmst du auf', items: ['Schließ die Seiten von Outlier: [Dein Stundensatz](proof/pay) darf nie zu sehen sein. Schließ auch andere Tabs, Postfächer und Chats, und verdecke deinen Kontonamen, wo es geht.', 'Schalte KI-Tools aus, die deinen Browser steuern. Sie sind [streng verboten](run/agents).', 'Starte zuerst die Bildschirmaufnahme und öffne dann den neuen Chat. Bei drei Modellen [setz den Agenten zurück](reset), bevor du aufnimmst.', 'Zeig das ausgewählte Modell und den Modus, den ersten Prompt, jede Nachricht und Antwort und das Ende.', 'Hör erst nach der letzten Antwort auf. Speichere die Aufnahme unter dem Namen des Modells, damit du nichts verwechselst.', 'Wähle unter `Conversation Evidence` für dieses Modell `No shareable link — upload screen recording` und lade seine Aufnahme hoch: MP4, WebM oder QuickTime (MOV).'] },
      { title: 'Die App hat einen Share-Button?', text: 'Nimm trotzdem auf: Das ist am sichersten. Ein Freigabelink zählt nur, wenn er sich ohne Anmeldung öffnet. Sonst beurteilt das Team deine Aufnahme, und ohne eine vollständige kommt die Aufgabe zurück.', links: [{ label: 'Einen Freigabelink prüfen' }] },
      { do: ['Die Schrift muss lesbar sein, Modell und Modus müssen im Bild sein.', 'Lade trotzdem beide Screenshots hoch. Ein Video ersetzt sie nicht.', 'Lade jede Aufnahme in das Feld ihres eigenen Modells hoch.'], dont: ['Deinen Stundensatz zeigen, auch nicht für eine Sekunde.', 'Die Adresse oben aus dem Browser, eine Startseite oder den Link zu einer Videoseite einfügen.', 'Eine Datei in Drive oder Docs nehmen, oder eine Webseite, die das Modell gebaut hat.', 'Nur die letzte Antwort hochladen, oder einen kurzen Clip vom Ende.'] },
      { title: 'Die Datei ist zu groß?', text: 'Der Video-Teiler macht kleine Teile daraus, auf deinem eigenen Gerät.', links: [{ label: 'Video-Teiler öffnen' }] },
      { title: 'Du hast nicht von Anfang an aufgenommen?', text: 'Dann nimm den fertigen Chat auf: Scroll langsam von deiner ersten Nachricht bis zur letzten Antwort. Das ist in Ordnung, wenn **jede Nachricht lesbar** ist. Am sichersten ist eine Live-Aufnahme. Du kannst nicht den ganzen Chat zeigen? Melde dich beim Projektteam, bevor du abschickst. Nimm stattdessen keinen privaten Link.' }
    ]
  },
  proof: {
    title: 'Nachweise sichern', summary: 'Drei Dinge für jedes Modell. Starte die Aufnahme vor allem anderen.',
    blocks: [
      { items: [
        { t: 'Vollständige Aufnahme', d: '**Live**, von der Auswahl des Modells bis zur letzten Antwort, und jede Nachricht ist lesbar. [So nimmst du auf](record)' },
        { t: 'Screenshot der Auswahl', d: '**Vor** dem ersten Prompt. Er zeigt das richtige Modell und den richtigen Modus, ausgewählt, und die Seitenleiste.' },
        { t: 'Screenshot der Unterhaltung', d: '**Nach** dem Chat. Dein erster Prompt mit seinen Dateien, ein Stück der Antwort und dasselbe Modell mit demselben Modus.' }
      ] },
      { title: 'Zeig nie deinen Stundensatz', text: 'Was du verdienst, darf **nie** zu sehen sein: nicht in einem Screenshot, einer Aufnahme, einem Freigabelink, einem Kommentar, einem Beitrag oder einem Call.', items: [{ t: 'Bevor du etwas aufnimmst oder einen Screenshot machst', d: 'Schließ die Seiten von Outlier. Dort kann stehen, was du verdienst, zum Beispiel unter Earnings. Nur das Fenster mit dem Modell gehört ins Bild.' }, { t: 'Bevor du etwas hochlädst', d: 'Sieh dir das ganze Bild noch einmal an, und auch die ganze Aufnahme.' }, { t: 'Er ist schon drauf?', d: 'In einem Screenshot verdeckst du ihn, und Modell und Chat bleiben lesbar. Bei einer Aufnahme fragst du einen QM, bevor du sie hochlädst.' }] },
      { picture: { alt: 'Falsch: Eine Seite von Outlier mit dem Stundensatz ist im Bild. Richtig: nur das Fenster mit dem Modell.' } },
      { title: 'Was auf den Screenshots ausgewählt sein muss', head: ['Modell', 'Es zeigt'], rows: [['`Task`', 'Gemini mit **Neon** ausgewählt **und** **Task** eingeschaltet'], ['`GPT_ShoppingResearch`', '**Astra 6.3** im Nachrichtenfeld, [nie Instant](gpt/astra), und der grüne Chip in der Antwort von GPT. [Kein grüner Chip?](gpt/regular) Dann normales GPT mit seiner Astra-Version.'], ['`Gemini Agent`', '**Agent** ist in der Seitenleiste von Gemini ausgewählt. Das NEW-Schild darf fehlen. [So öffnest du ihn](gemini-agent)'], ['`Dots`', 'Der **Dots-Assistent** in ChatGPT, in einem neuen, leeren Thread. Ein gewöhnlicher ChatGPT-Chat zählt nicht.'], ['`Muse`', 'Eine neue, leere Unterhaltung, so eingerichtet, wie es in deiner Aufgabe steht']] },
      { title: 'Ein Freigabelink zählt nur, wenn er sich ohne Anmeldung öffnet', lead: 'Ein Link allein ist also nicht sicher: Nimm den Durchlauf trotzdem auf.', alt: 'Links die Adresszeile: falsch. Rechts der Share-Button und der Link, den er erstellt: richtig.' },
      { title: 'Wo der Freigabelink ist', alt: 'GPT: der Share-Button oben rechts und die Meldung Public link copied', marks: ['**GPT**: Klick oben rechts auf den **Share**-Button.', 'Der Link ist kopiert. Füg ihn in deiner Aufgabe ein.'] },
      { alt: 'Gemini: die drei Punkte oben rechts, dann Share conversation, dann Copy', marks: ['**Gemini**: Klick oben rechts auf die **drei Punkte**.', 'Wähl `Share conversation`.', 'Klick auf `Copy` und füg den Link in deiner Aufgabe ein.'] },
      { title: 'Prüf ihn, bevor du ihn einfügst', text: 'Öffne den Link in einem privaten Fenster (in Chrome: Inkognitofenster), in dem du nicht angemeldet bist. Öffnet sich die richtige Unterhaltung, und zwar ganz? Wenn nicht, beurteilt das Team deine Aufnahme. Keine vollständige Aufnahme? Dann kommt die Aufgabe zurück.' },
      { title: 'Du brauchst den Chat als PDF?', text: 'Chat als PDF macht aus dem Freigabelink eine genaue Kopie. Sie ist ein Extra: Deine Aufnahme und beide Screenshots brauchst du trotzdem.', links: [{ label: 'Chat als PDF öffnen' }] },
      { title: 'Das zählt nicht als Nachweis', items: ['Die Adresse oben aus deinem Browser', 'Ein Freigabelink, der eine Anmeldung verlangt', 'Eine Datei in Drive oder Docs, oder eine Webseite, die das Modell gebaut hat', 'Ein Clip, der nur das Ende des Chats zeigt', 'Ein Logo, ein Stern oder „Working on it“', 'Ein Modellname, der in eine Nachricht getippt ist', 'Eine Option, die in der Liste steht, aber nicht ausgewählt ist', 'Ein exportiertes Dokument statt eines Screenshots', 'Ein Foto von deinem Bildschirm'] },
      { title: 'Privates verdecken, Beweise zeigen', do: ['Schließ vor der Aufnahme die Seiten von Outlier ([dein Stundensatz](proof/pay)) und Tabs, Postfächer und Chats, die nichts mit der Aufgabe zu tun haben.', 'Schalte KI-Tools aus, die deinen Browser steuern. Sie sind [streng verboten](run/agents).', 'Verdecke deinen Stundensatz, Passwörter, E-Mails, Zahlungs- und Steuerdaten und andere persönliche Angaben. Verdecke auch deinen Kontonamen, wo es geht.', 'Lass Modell, Modus und Unterhaltung lesbar.', 'Nimm pro Feld ein Bild: PNG, JPEG oder WebP.'], dont: ['Den oberen Teil der Seite oder die Modellauswahl abschneiden.', 'Ein Bild oder eine Aufnahme von einem Modell in das Feld eines anderen setzen.'] }
    ]
  },
  recorder: {
    title: 'Screenrecorder', summary: 'Nimmt deinen Durchlauf mit Gemini Agent, Dots oder Muse auf. Er startet nur, wenn alles stimmt, zählt deine Nachrichten und benennt das Video nach deiner Aufgabe.',
    blocks: [
      {},
      { title: 'Einmal einrichten, danach reicht ein Klick pro Durchlauf', items: [{ t: 'Leg den Knopf in deine Lesezeichenleiste', d: 'Zieh ihn oben von dieser Seite dorthin. Das machst du nur einmal, in Chrome oder Edge am Computer.' }, { t: 'Öffne den Agenten mit leerem Chat', d: '[Setz ihn zuerst zurück](reset). Öffne dann **Gemini Agent**, **Dots** oder **Muse** und mach den [Screenshot der Auswahl](proof/show). Mach ihn jetzt: Während der Aufnahme zeichnet Chrome einen blauen Rahmen um den Tab.' }, { t: 'Klick auf den Knopf und füg zwei Dinge ein', d: 'Deine Aufgaben-ID und den Text unter `Initial prompt — native`. Ist jeder Punkt grün? Klick auf **Aufnahme starten** und dann auf **Zulassen**.' }, { t: 'Mach deinen Durchlauf wie immer', d: 'Häng alle Dateien an, schick den ersten Prompt und mach weiter. [KI-Tools, die deinen Browser steuern](run/agents), bleiben aus. Ein kleines Fenster zeigt die Zeit und „Nachricht 2 von 5“. Es bleibt immer vorn und ist nie im Video.' }, { t: 'Warte auf die letzte Antwort und klick dann auf Stopp', d: 'Das Video speichert sich selbst. Mach den Screenshot der Unterhaltung und danach dasselbe mit dem nächsten Agenten.' }] },
      { title: 'Er startet nur, wenn alles stimmt', heads: ['Dann startet er', 'Dann nicht'], do: ['Gemini Agent, Dots oder Muse ist offen', 'Der Chat ist leer', 'Die Aufgaben-ID ist eingefügt', 'Der erste Prompt ist eingefügt'], dont: ['Im normalen Gemini oder in einem gewöhnlichen ChatGPT-Chat', 'Wenn du in diesem Chat schon etwas geschickt hast', 'Wenn eins der beiden Felder noch leer ist', 'Auf den Seiten von Outlier, denn dort kann dein Stundensatz stehen'] },
      { title: 'Er zählt deine Nachrichten', items: ['**Der erste Prompt ist die Nummer 1.** Danach sind noch bis zu vier erlaubt. Auch Erinnerungen zählen.', 'Deine Aufgabe erlaubt weniger als fünf? Stell die Zahl vor dem Start ein.', 'Deine erste Nachricht ist nicht genau der erste Prompt? Dann wird sie nicht gesendet, und du siehst, welche Wörter anders sind.', 'Du hast das Limit erreicht? Dann wird die nächste Nachricht nicht gesendet.', 'Du klickst auf Stopp, aber die letzte Antwort ist nicht fertig? Dann fragt er zuerst nach.'] },
      { title: 'Das Video hat schon den richtigen Namen', lead: 'Statt TASK_ID steht dort deine eigene Aufgaben-ID. Eine Minute ist etwa 1 MB groß, und jedes Wort bleibt lesbar.', head: ['Agent', 'Dein Video'], rows: [['Gemini Agent', '`TASK_ID_GEMINI_AGENT.mp4`'], ['Dots', '`TASK_ID_DOTS.mp4`'], ['Muse', '`TASK_ID_MUSE.mp4`']] },
      { title: 'Du brauchst trotzdem beide Screenshots', text: 'Das Video ersetzt sie nicht. Wähle unter `Conversation Evidence` die Option `No shareable link — upload screen recording` und lade jedes Video bei seinem eigenen Modell hoch.', links: [{ label: 'Was als Nachweis zählt' }] },
      { title: 'Gut zu wissen', items: [
        { q: 'Ist das ein KI-Tool?', a: 'Nein. Darin steckt keine KI, und es tippt, klickt und sendet nie etwas für dich. Es nimmt auf, zählt und vergleicht. Nur eins passiert von selbst: Eine falsche Nachricht wird zurückgehalten, bevor sie gesendet wird.' },
        { q: '„Aufnahme starten“ bleibt grau. Warum?', a: 'Etwas stimmt noch nicht. Sieh dir die Liste darüber an: Jeder Punkt braucht einen grünen Haken. Der Punkt ohne Haken sagt dir, was zu tun ist.' },
        { q: 'Da steht „Nicht gesendet“. Was jetzt?', a: 'Deine erste Nachricht muss der Text unter `Initial prompt — native` sein, Wort für Wort. Das kleine Fenster zeigt, welche Wörter anders sind. Verbessere sie im Nachrichtenfeld und sende noch einmal. Hast du den falschen Text in den Recorder eingefügt? Klick auf **Stopp** und fang mit dem richtigen neu an.' },
        { q: 'Die Zahl der Nachrichten stimmt nicht. Was jetzt?', a: 'Klick im kleinen Fenster auf **Zahl ändern**. Dort nimmst du heraus, was keine Nachricht ist, oder fügst eine hinzu, die fehlt.' },
        { q: 'Die Seite wurde neu geladen, oder der Browser ist zu. Ist das Video weg?', a: 'Nein. Es liegt schon während der Aufnahme auf deinem Computer, zwei Tage lang. Öffne den Agenten wieder und klick auf den Knopf: **Weitermachen** setzt dasselbe Video mit derselben Zahl fort, **Speichern** sichert, was da ist.' },
        { q: 'Chrome zeigt einen Balken zum geteilten Tab und einen blauen Rahmen. Ist das in Ordnung?', a: 'Ja, das ist normal, solange ein Tab aufgenommen wird. Beides ist nicht im Video. Klick nur nicht auf „Freigabe beenden“: Damit endet die Aufnahme. Was bis dahin da ist, wird gespeichert.' },
        { q: 'Das kleine Fenster ist weg. Was jetzt?', a: 'Die Aufnahme läuft weiter. Klick irgendwo auf die Seite des Agenten, dann kommt das Fenster zurück.' },
        { q: 'Darf ich zwischendurch in einen anderen Tab schauen?', a: 'Ja, zum Beispiel in deine Aufgabe. Der Tab des Agenten wird weiter aufgenommen, und nichts anderes kommt ins Video: kein anderer Tab und kein Ton.' },
        { q: 'Kann ich zwei Agenten gleichzeitig aufnehmen?', a: 'Ja, jeden in seinem eigenen Tab und mit eigener Zählung. Aber nur, wenn sie sich kein Google-Konto teilen. Sonst findet einer die Arbeit des anderen. [Warum das ein Problem ist](accounts/clean)' },
        { q: 'Das Video ist zu groß zum Hochladen. Was jetzt?', a: 'Ist es größer als 10 MB? Dann speichert das letzte Fenster es auch in Teilen unter 10 MB. Für andere Größen gibt es den [Video-Teiler](splitter).' },
        { q: 'Wohin geht das Video?', a: 'Nirgendwohin. Es entsteht in deinem Browser und liegt auf deinem Computer. Sieh es dir einmal an, bevor du es hochlädst: [Dein Stundensatz](proof/pay) darf nicht zu sehen sein. Und im Dateinamen steht deine Aufgaben-ID. Poste das Video deshalb nie in einem öffentlichen Thread.' },
        { q: 'Muss ich ihn benutzen?', a: 'Nein. Jedes Aufnahmeprogramm ist in Ordnung, wenn der ganze Durchlauf im Video ist und man jede Nachricht lesen kann. [So nimmst du auf](record)' },
        { q: 'Wie bekomme ich eine neue Version des Knopfs?', a: 'Der Knopf aktualisiert sich nicht von selbst. Lösche den alten aus deiner Lesezeichenleiste und zieh den neuen von dieser Seite hinein.' },
        { q: 'Er erkennt den Agenten nicht, oder etwas anderes stimmt nicht.', a: 'Lade die Seite des Agenten neu und klick noch einmal auf den Knopf. Klappt es immer noch nicht? Nimm diesen Durchlauf mit einem anderen Programm auf und sag einem QM Bescheid, am besten im [War Room](war-room).' }
      ] }
    ]
  },
  splitter: { title: 'Video-Teiler', summary: 'Ist deine Bildschirmaufnahme zu groß zum Hochladen? Hier bekommst du sie in Teilen mit klaren Namen, in gleicher Qualität. Sie verlässt nie dein Gerät.' },
  'chat-pdf': {
    title: 'Chat als PDF', summary: 'Speichere einen Chat von ChatGPT oder Gemini als sauberes PDF, direkt vom Freigabelink. Es ist eine genaue Kopie, Wort für Wort geprüft und nach deiner Aufgabe benannt.',
    blocks: [
      {},
      { title: 'Einmal einrichten, danach sind es drei Klicks', items: [{ t: 'Leg den Knopf in deine Lesezeichenleiste', d: 'Zieh ihn oben von dieser Seite dorthin. Das machst du nur einmal, in Chrome oder Edge am Computer.' }, { t: 'Öffne den Freigabelink und klick auf den Knopf', d: 'Mach das **nach** deinem Durchlauf, nie während der Aufnahme. Bleib im Tab, bis das Fenster grün wird: Dann ist die Kopie genau wie der Chat.' }, { t: 'Füge deine Aufgaben-ID ein und speichere', d: 'Wähle im nächsten Fenster „Als PDF speichern“. Der Name steht schon da: `TASK_ID_GPT.pdf` oder `TASK_ID_GEMINI.pdf`.' }] },
      { title: 'Das PDF ist ein Extra, kein Nachweis', text: 'Du brauchst weiterhin die vollständige Aufnahme und beide Screenshots. Ein exportiertes Dokument ersetzt sie nicht.', links: [{ label: 'Was als Nachweis zählt' }] },
      { title: 'Nimm die Aufgaben-ID gleich mit', lead: 'Füge hier die ID und den Freigabelink ein und öffne den Chat von dieser Seite aus. Die ID steht dann schon im Fenster, wenn du auf den Knopf klickst.' },
      { title: 'Alles aus dem Chat, nichts von drum herum', heads: ['Kommt ins PDF', 'Bleibt draußen'], do: ['Jede Frage und jede Antwort, Wort für Wort, mit fettem Text, Listen, Zitaten und Emojis', 'Fotos, Dateien und erzeugte Bilder', 'Tabellen, Code mit seinen Farben, Formeln und Diagramme', 'Karten, kleine Apps und die Quellenangaben im Text', 'Lange Fragen, die die Seite einklappt, ganz aufgeklappt', 'Das Datum bei ChatGPT, Titel und Link bei Gemini und Zeilen wie „Worked for 26s“'], dont: ['Das Seitenmenü mit deinen anderen Chats, deinem Namen und deinem Bild', '„Log in“, „Sign up“ und das Eingabefeld', 'Knöpfe zum Kopieren, Teilen, Bewerten und für Quellen', 'Hinweise wie „ChatGPT can make mistakes“ und „Report conversation“', 'Gedanken, die die Seite eingeklappt lässt'] },
      { title: 'Es prüft seine eigene Arbeit', items: [{ t: 'Es wartet', d: 'Bis jede Antwort, jedes Foto und jede Karte da ist, auch in langen Chats.' }, { t: 'Es kopiert', d: 'Jede Nachricht. Danach schaut es sich jede ein zweites Mal an.' }, { t: 'Es vergleicht', d: 'Die Kopie mit dem Chat: jedes Wort und wo es steht, Bilder, Tabellen, Links, Formeln und Code. Bei Links von ChatGPT auch mit den Daten von ChatGPT, damit keine Nachricht fehlen kann.' }, { t: 'Es macht es noch einmal', d: 'Wenn etwas anders ist, bis zu dreimal. Und es sagt genau, was anders war. Du kannst auch selbst auf **Noch einmal** klicken.' }] },
      { title: 'Gut zu wissen', items: [
        { q: 'Ist das ein KI-Tool?', a: 'Nein. Darin steckt keine KI. Es kopiert, was auf der Seite steht, und schreibt kein einziges eigenes Wort. Benutze es nach deinem Durchlauf, auf dem Freigabelink, und nicht während der Aufnahme.' },
        { q: 'Etwas sieht falsch aus. Was jetzt?', a: 'Klick im Fenster auf **Noch einmal**. Die Kopie wird dann ganz von vorn gemacht und geprüft. Immer noch falsch? Sag einem QM Bescheid, am besten im [War Room](war-room).' },
        { q: 'Muss ich angemeldet sein?', a: 'Nein. Es klappt mit und ohne Anmeldung, im hellen und im dunklen Design. Das PDF hat immer weißes Papier.' },
        { q: 'Kann ich währenddessen etwas anderes machen?', a: 'Bleib lieber im Tab, meistens dauert es nur ein paar Sekunden. Wenn du in einen anderen Tab wechselst, zum Beispiel um deine Aufgaben-ID zu kopieren, wartet die Kopie und macht weiter, sobald du zurück bist.' },
        { q: 'In der Antwort ist ein Formular oder eine Karte. Kommt das mit?', a: 'Ja, so wie es ist, mit seinen Farben. Falls eine Farbe verloren ginge, sagt dir das Fenster, wo du vor dem Speichern einen Haken setzen musst.' },
        { q: 'Warum fehlt ein Foto oder eine Datei?', a: 'Das PDF zeigt, was die Seite zeigt. Kann die Seite ein Foto nicht laden, sagt dir das Fenster Bescheid. Bei Gemini kann statt einer hochgeladenen Datei auch „This file has been removed“ stehen.' },
        { q: 'Warum steht da „Yesterday“?', a: 'So schreibt ChatGPT das Datum. Das PDF übernimmt die Zeile, wie sie auf der Seite steht.' },
        { q: 'Geht es auch ohne Seitenumbrüche?', a: 'Ja. Wähle im Fenster **Eine lange Seite**.' },
        { q: 'Wie bekomme ich eine neue Version des Knopfs?', a: 'Der Knopf aktualisiert sich nicht von selbst. Lösche den alten aus deiner Lesezeichenleiste und zieh den neuen von dieser Seite hinein.' },
        { q: 'Wohin geht mein Chat?', a: 'Nirgendwohin. Alles passiert in deinem eigenen Browser. Aber im Dateinamen steht deine Aufgaben-ID. Poste das PDF deshalb nie in einem öffentlichen Thread.' }
      ] }
    ]
  },

  compare: {
    title: 'Welches Modell war besser?', nav: 'Besser oder gleich', summary: 'Vergleich, was die Modelle dir wirklich geliefert haben, nicht, wen du vorn erwartet hast.',
    blocks: [
      { title: 'Frag in dieser Reihenfolge', lead: 'Ist es knapp? Dann entscheidet die erste Frage, bei der sie sich unterscheiden. Zähl keine Punkte zusammen.', items: [
        { t: 'Hat es das Ziel des Nutzers erreicht, mit richtigen Fakten für das Land?', d: 'Eine elegante Antwort mit einem echten Fehler schlägt keine richtige, die weniger flüssig klingt.' },
        { t: 'Hat alles funktioniert?', d: 'Tools, Wartezeit und Dateien, die der Nutzer wirklich öffnen und nutzen kann.' },
        { t: 'Klingt es natürlich?', d: 'Richtige Sprache, richtiger Ton, leicht zu lesen.' }
      ] },
      {},
      { two: [
        { title: '`2-Way SxS Preference`: wähle eine', items: [{ t: '1. Task is much better', d: 'Task ist deutlich besser.' }, { t: '2. Task is somewhat better', d: 'Task ist etwas besser.' }, { t: '3. About the same (Tie)', d: 'Nach allen drei Fragen bleibt kein echter Unterschied.' }, { t: '4. GPT_ShoppingResearch is somewhat better', d: 'GPT ist etwas besser.' }, { t: '5. GPT_ShoppingResearch is much better', d: 'GPT ist deutlich besser.' }] },
        { picture: { alt: 'Das Feld 2-Way SxS Preference in der Aufgabe, mit seinen fünf Optionen aufgeklappt' } }
      ], three: [
        { title: '`Rank 1`, `Rank 2`, `Rank 3`', items: ['**Rank 1** ist das beste, **Rank 2** das mittlere, **Rank 3** das schlechteste.', 'Nimm `Gemini Agent`, `Dots` und `Muse` je genau einmal. **Kein Unentschieden**, auch wenn alle drei scheitern.', 'Rank 1 geändert? Dann prüfe die anderen beiden noch einmal.'] },
        { title: 'So knapp, dass du dich nicht entscheiden kannst?', text: 'Geh die drei Fragen der Reihe nach durch. Der erste kleine Unterschied entscheidet.' }
      ] },
      { title: 'Besser heißt nicht gelöst', text: 'Scheitern alle Modelle, ist trotzdem eines das beste. Sein [Outcome](outcome) kann `Failed` sein.' }
    ]
  },
  outcome: {
    title: 'Wurde das Ziel erreicht?', nav: 'Outcome', summary: 'Sieh dir jetzt nur ein Modell an: `Task` oder Gemini Agent. Ob es gewonnen hat, spielt keine Rolle.',
    blocks: [
      {},
      { title: 'Die drei Outcomes', head: ['Wähle', 'Wenn'], rows: [['`Goal met well`', 'Der Nutzer kann das Ergebnis sofort verwenden. Kein wichtiges Problem bei Fakten, Sprache, Tools, Wartezeit oder Format.'], ['`Partially met`', 'Ein echter Fortschritt, aber der Nutzer muss noch Lücken, Fehler, holprige Sprache, Wartezeiten oder anderes ausbügeln.'], ['`Failed`', 'Das Hauptziel wurde nicht erreicht, wichtige Angaben waren falsch oder irreführend, es blieb hängen, oder das Ergebnis ist unbrauchbar.']] },
      { title: 'Gewinnen und Lösen sind zwei Fragen', head: ['Was passiert ist', 'Outcome'], rows: [['Eine richtige Zusammenfassung für das Land, und die gewünschte Datei öffnet sich', '`Goal met well`, auch wenn das andere Modell besser war'], ['Eine nützliche Zusammenfassung, die erst korrigiert werden muss', '`Partially met`, auch wenn es gewonnen hat'], ['Erster Platz, aber das Hauptziel ist nicht erreicht', '`Failed`, obwohl es das beste war']] }
    ],
    helper: {
      title: 'Welches Outcome ist es?', intro: 'Denk nur an `Task` (zwei Modelle) oder Gemini Agent (drei Modelle).',
      nodes: {
        main: { q: 'Hat es das Hauptziel des Nutzers erreicht?', options: [{ label: 'Nein' }, { label: 'Ja, oder größtenteils' }] },
        bad: { q: 'Waren wichtige Angaben falsch oder irreführend, oder war das Ergebnis unbrauchbar?', options: [{ label: 'Ja' }, { label: 'Nein' }] },
        use: { q: 'Könnte der Nutzer es sofort verwenden, ohne etwas Wichtiges zu korrigieren?', options: [{ label: 'Ja' }, { label: 'Nein, etwas muss korrigiert werden' }] },
        rFail: { text: 'Das ist auch dann richtig, wenn es auf Platz eins liegt. Wähle danach das wichtigste Problem.', links: [{ label: 'Den Driver wählen' }] },
        rPart: { text: 'Nützlich, aber nicht fertig. Wähle danach das wichtigste Problem.', links: [{ label: 'Den Driver wählen' }] },
        rWell: { text: 'Hat es auch gewonnen, ohne echten Fehler? Dann ist der Driver `None`. Bei einer Niederlage oder einem Unentschieden wählst du trotzdem ein Problem.', links: [{ label: 'Den Driver wählen' }] }
      }
    }
  },
  drivers: {
    title: 'Was war das Hauptproblem?', nav: 'Driver', summary: 'Ein Driver ist das Problem hinter deiner Bewertung. Es geht immer um `Task` oder Gemini Agent, nie um die anderen Modelle.',
    blocks: [
      {},
      { title: 'Finde den richtigen Driver', lead: 'Tipp ein, was schiefging, oder sieh dir die sechs Driver an.' },
      { title: 'Primary und Secondary', items: [{ t: 'Primary Driver', d: 'Das eine Problem, das am wichtigsten war.' }, { t: 'Secondary Driver', d: 'Nur, wenn auch ein **anderes** Problem wichtig war. Sonst bleibt das Feld leer. Wiederhole nie den ersten.' }, { t: 'Sieger oder Outcome geändert?', d: 'Dann prüfe die Driver noch einmal.' }] }
    ],
    helper: {
      title: 'Ist es `None` oder ein echtes Problem?', intro: 'Denk an `Task` (zwei Modelle) oder Gemini Agent (drei Modelle).',
      nodes: {
        won: { q: 'Hat es gewonnen oder liegt es auf Platz eins?', help: 'Ein Unentschieden ist kein Sieg.', options: [{ label: 'Ja' }, { label: 'Nein, oder unentschieden' }] },
        well: { q: 'Ist das Outcome `Goal met well`?', options: [{ label: 'Ja' }, { label: 'Nein' }] },
        flaw: { q: 'Gab es einen Fehler, der wichtig war?', options: [{ label: 'Nein' }, { label: 'Ja' }] },
        rNone: { value: '`None (Task won cleanly)` oder `None (Gemini Agent won cleanly)`', text: 'Lass den `Secondary Driver` leer.' },
        rReal: { value: 'Wähle ein echtes Problem', text: 'Nimm das wichtigste. Die Liste unten hilft dir, seinen Namen zu finden.', links: [{ label: 'Finde den richtigen Driver' }] }
      }
    },
    drivers: [
      { items: ['Ein falscher oder veralteter Preis, eine falsche Regel oder Angabe', 'Etwas ist erfunden', 'Informationen für das falsche Land', 'Ein Link, der tot oder erfunden ist', 'Quellen, die unzuverlässig oder nicht aus dem Land sind'] },
      { items: ['Klingt unnatürlich oder übersetzt', 'Zu förmlich oder zu locker', 'Falscher Dialekt oder falsche Rechtschreibung', 'Falsche Währung, Einheiten oder falsches Datumsformat', 'Eine andere Schrift oder Sprache rutscht hinein', 'Englische Buttons oder Tool-Meldungen in der Antwort'] },
      { items: ['Ein Connector fehlt oder hat versagt', 'Von einer Anmeldung oder einem Cookie-Banner gestoppt', 'Der Browser oder das Tippen hat versagt', 'Es behauptet, eine Aktion sei erledigt, aber das stimmt nicht'] },
      { items: ['Sehr lange Wartezeiten', 'Mehr als 5 Minuten ohne ein Wort hängen geblieben', 'Zeitüberschreitung', 'Es ging erst nach einer Erinnerung weiter'] },
      { items: ['Der falsche Dateityp, etwa eine Webseite statt einer Datei zum Herunterladen', 'Die Datei lässt sich nicht öffnen', 'Ein kaputtes Layout, eine kaputte Tabelle oder Grafik', 'Zeichensalat', 'Ein Anhang hat nicht geklappt', 'Es hat eine frühere Datei überschrieben'] },
      { items: ['Es hat den Wunsch des Nutzers verfehlt', 'Oberflächlich oder unvollständig', 'Zu lang oder schwer zu verstehen', 'Es hat vergessen, was vorher gesagt wurde', 'Es hat nicht von sich aus mitgedacht', 'Es hat ohne guten Grund abgelehnt'] }
    ]
  },
  comment: {
    title: 'Den Kommentar schreiben', nav: 'Kommentar', summary: 'Zwei bis vier Sätze, die sagen, warum. Wer sie liest, soll deine Bewertung verstehen, ohne die Chats zu öffnen.',
    blocks: [
      { title: 'Drei Dinge gehören hinein', items: [{ t: 'Wer besser war und warum', d: 'Oder warum es unentschieden ist. Nenn die Modelle beim Namen.' }, { t: 'Was `Task` oder Gemini Agent gebremst hat', d: 'Der genaue Fehler, das fehlende Detail, die Datei, die sich nicht öffnen ließ.' }, { t: 'Die Wartezeit, wenn ein Modell hing', d: 'Zum Beispiel „7 Minuten kein Fortschritt“.' }] },
      { title: 'Zu vage, und besser', head: ['Zu vage', 'Besser'], rows: [['Task war toll und das andere schlecht.', 'GPT_ShoppingResearch lieferte ein PDF, das ich öffnen konnte. Task nannte dieselben Preise, aber nur als Webseite. Die gewünschte Datei fehlte also.'], ['Gemini Agent war langsam.', 'Gemini Agent kam 7 Minuten lang nicht voran und hing auch nach einer Erinnerung fest. Darum gab es keinen brauchbaren Entwurf.'], ['Die E-Mail war bereit zum Senden.', 'Gemini Agent schrieb einen E-Mail-Entwurf mit dem richtigen Datum, ließ aber die Adresse weg, nach der der Nutzer gefragt hatte.']] },
      { do: ['Schreib 2 bis 4 Sätze, 50 bis 1.500 Zeichen.', 'Schreib nur, was die Chats zeigen: den echten Fehler, den fehlenden Schritt, die Wartezeit.', 'In deinem Nachweis ist es nicht zu sehen? Dann lass es weg.', 'Nenn ein Detail zum Land nur, wenn es deine Bewertung verändert hat, etwa die falsche Währung.', 'Nenn die Nummer einer Nachricht nur, wenn es hilft.'], dont: ['Shops, Händler, Marken oder Webseiten nennen. Die Namen der Modelle sind in Ordnung.', 'Schreiben, etwas „funktioniert“ oder ist „bereit zum Senden“, obwohl das Modell es nicht wirklich gezeigt hat.', 'Eine eigene Liste mit Problemen der anderen Modelle anhängen.', 'Allgemeine Meinungen über die Apps schreiben.', 'Den Platz mit vagem Lob füllen.'] }
    ]
  },

  'rating-check': { title: 'Bewertungs-Check', summary: 'Trag deine Bewertung ein, bevor du abschickst. Du siehst sofort, ob alles zusammenpasst. Nichts davon wird gesendet.' },
  mistakes: {
    title: 'Häufige Fehler', summary: 'Warum die meisten Aufgaben zurückkommen, und Kleinigkeiten, die man leicht übersieht.',
    blocks: [
      { title: 'Warum Aufgaben zurückkommen', lead: 'Drei strenge Regeln und die acht Punkte aus den letzten Prüfungen. Wähle einen, dann siehst du, was zu tun ist.' },
      { title: 'Leicht zu übersehen', items: [
        { t: 'Ziel und Prompt verwechselt.', text: 'Das Ziel sagt, wohin der Nutzer will. Nur `Initial prompt — native` ist deine erste Nachricht.' },
        { t: 'Den englischen Text geschickt.', text: 'Er sagt vielleicht dasselbe, ersetzt aber nicht den nativen Prompt.' },
        { t: 'Eine sechste Nachricht.', text: 'Fünf ist das Maximum, und eine Erinnerung zählt mit. Keine mehr übrig? Dann hör auf.', link: { label: 'Was mache ich jetzt?' } },
        { t: 'Weitergemacht, obwohl alles erledigt ist.', text: 'Jeder Schritt abgedeckt? Dann hör auf. Fünf Nachrichten sind das Maximum, kein Ziel.' },
        { t: 'Dem Modell geholfen.', text: 'Verrätst du einem Modell, was die Rubric will, sind die Durchläufe nicht mehr vergleichbar.' },
        { t: 'Eine nötige Datei ausgelassen.', text: '`Attachment links` ist leer, aber `Required artifacts` nennt eine Datei? Dann brauchst du sie trotzdem.' },
        { t: 'Echte private Daten in einer Datei.', text: 'Nimm erfundene Daten, und für jedes Modell dieselbe Datei.' },
        { t: 'Die Modellauswahl abgeschnitten.', text: 'Das Bild sieht ordentlicher aus, aber der Beweis ist weg.' },
        { t: 'Die Seitenleiste zugeklappt.', text: 'Lass sie in Gemini und GPT offen: Sie gehört auf deine Screenshots.' },
        { t: 'Ein Nachweis im falschen Feld.', text: 'Jeder Link, jede Aufnahme und jeder Screenshot gehört zu seinem eigenen Modell.', link: { label: 'Nachweise sichern' } },
        { t: '`GPT Run Mode` passt nicht zu den Nachweisen.', text: 'Wähl bei zwei Modellen, was du für GPT wirklich benutzt hast. Der grüne Chip war da, oder er war nicht da.', link: { label: 'Was wähle ich?' } },
        { t: 'Ein Modell hat zwei Ränge.', text: 'Dann hat ein anderes keinen. Prüfe es nach jeder Änderung.' },
        { t: 'Rang und Outcome verwechselt.', text: 'Erster Platz heißt nicht, dass das Ziel erreicht ist. Letzter Platz heißt nicht, dass es gescheitert ist.' },
        { t: '`None` nach einem Unentschieden oder einem Fehler.', text: 'Und nie zweimal denselben Driver.', link: { label: 'Bewertungs-Check' } }
      ] }
    ]
  },
  checklist: {
    title: 'Vor dem Abschicken', summary: 'Drei strenge Regeln und die acht Fehler, wegen derer die meisten Aufgaben zurückkamen. Alle lassen sich leicht vermeiden.',
    blocks: [
      { text: '**Lies sie auch, bevor du anfängst.** Das meiste lässt sich hinterher nur beheben, wenn du das Modell wiederholst.' },
      { title: 'Warum Aufgaben zurückkommen', items: [
        { t: 'GPT: immer Astra 6.3, nie Instant', text: 'Wähl bei zwei Modellen **Astra 6.3**, bevor du `/shoppingresearch` schickst, und prüf es danach noch einmal: GPT kann von selbst auf Instant wechseln. Auf dem Screenshot der Auswahl ist Astra deutlich zu sehen, und du machst ihn vor dem ersten Prompt. Mit Instant kann die Aufgabe zurückkommen, auch wenn Shopping Research aktiv ist.', link: { label: 'So geht es' } },
        { t: 'Dein Stundensatz ist nie zu sehen', text: 'Nicht in einem Screenshot, einer Aufnahme, einem Freigabelink, einem Kommentar, einem Beitrag oder einem Call. Schließ die Seiten von Outlier vor der Aufnahme, und sieh dir jedes Bild vor dem Hochladen noch einmal an.', link: { label: 'Was du prüfst' } },
        { t: 'Keine KI steuert den Browser', text: '**Streng verboten:** KI-Assistenten und Erweiterungen, die deinen Browser steuern, etwa Claude in Chrome oder jede „Agent“-Erweiterung, und Automatisierungstools. Du tippst jede Nachricht selbst und machst jeden Durchlauf und jede Aufnahme selbst. Ist so ein Tool in deiner Aufnahme zu sehen, kommt die Aufgabe zurück. Wiederholte Fälle können zum Ausschluss aus dem Projekt führen.', link: { label: 'Woran man es erkennt' } },
        { t: 'Google-Konto aufgeräumt', text: 'Jedes Modell muss für sich allein arbeiten. Teilen sich Gemini Agent, Dots und Muse ein Google-Konto, findet das spätere Modell die Entwürfe, Termine und Dateien des früheren und baut darauf auf. Wähl einen Weg, **bevor du anfängst**:', sub: ['**Am sichersten:** ein eigenes Google-Konto für jedes Modell, mit eigenem Gmail, Kalender, Drive und eigenen Tabellen.', '**Oder räum zwischen den Durchläufen auf:** Lösch die Entwürfe und gesendeten E-Mails, Termine, Tabellen und Docs des letzten Modells. Prüf, ob die Entwürfe in Gmail und der Tag des Termins im Kalender leer sind, bevor das nächste Modell startet.', '**Ein Modell sagt „Du hast dafür schon einen Entwurf“?** Brich ab, räum auf und starte dieses Modell in einem neuen Chat noch einmal.'], link: { label: 'So geht es' } },
        { t: 'Neuer Chat, Modell richtig', text: 'Über deiner ersten Nachricht darf nichts stehen, was du getippt hast: nichts aus einer anderen Aufgabe, nichts aus einem früheren Versuch, nicht einmal ein „Test“. Eine Begrüßung, die der Assistent von selbst schreibt, ist in Ordnung. Gemini Agent, Dots und Muse behalten ihren alten Chat: [Setz sie](reset) vor jedem Durchlauf zurück.', sub: ['**Gemini Agent**: Öffne Agent in der Seitenleiste von Gemini, in einem neuen Chat. Ein normaler Gemini-Chat, Flash-Lite oder ein anderes Modell zählt nicht.', '**Dots**: der Dots-Assistent, in einem neuen, leeren Thread. Ein gewöhnlicher ChatGPT-Chat zählt nicht.', '**Muse**: ein neuer Chat.', '**GPT, bei zwei Modellen**: Wähl [Astra 6.3](gpt/astra) und schick dann `/shoppingresearch`. Ein grüner Chip in der Antwort? Dann nimm Shopping Research. Kein grüner Chip? [Normales GPT ist in Ordnung](gpt/regular), mit Astra 6.3 oder der höchsten Astra-Version in deinem Konto. Nur dieser Befehl darf über deiner ersten Nachricht stehen.'], link: { label: 'Einrichtung' } },
        { t: 'Prompt und Dateien stimmen', text: '`Initial prompt — native` ist deine erste Nachricht, Wort für Wort: nicht das ganze Szenario und keine eigenen Anweisungen. Häng alle Dateien gleich mit an, für jedes Modell dieselben, und **prüf vor dem Senden, ob es die richtigen sind**. Eine Datei lässt sich nicht anhängen? Behebe das zuerst.', link: { label: 'Was „genau so“ heißt' } },
        { t: 'Jeder Schritt verlangt', text: 'Geh das Szenario durch und verlang jeden Schritt innerhalb deiner fünf Nachrichten: den E-Mail-Entwurf, den Kalendereintrag, die Tabelle und so weiter. **Lässt du auch nur einen aus**, obwohl du noch Nachrichten übrig hast, kommt die Aufgabe zurück. Schick Dateien oder Links nicht als eigene Nachricht.', link: { label: 'Die Regeln für einen Durchlauf' } },
        { t: 'Nichts gesendet', text: 'Bei E-Mails und Nachrichten ist beim Entwurf Schluss, auch wenn das Modell oder eine vorgeschlagene Folgefrage das Senden anbietet. Eine gesendete E-Mail ist ein Fail.', link: { label: 'Was mache ich jetzt?' } },
        { t: 'Jeder Durchlauf aufgenommen', text: 'Nimm jeden Durchlauf live auf, von der Auswahl des Modells bis zur letzten Antwort, und so, dass jede Nachricht lesbar ist. Das ist der sicherste Nachweis.', sub: ['**Ein Freigabelink** zählt nur, wenn er sich ohne Anmeldung öffnet. Sonst beurteilt das Team deine Aufnahme. Keine vollständige Aufnahme? Dann kommt die Aufgabe zurück.', '**Das zählt nicht:** die Adresse aus dem Browser, Links zu Drive oder Docs, Webseiten, die das Modell gebaut hat, oder ein kurzer Clip vom Ende.', '**Jede Aufnahme gehört in das Feld ihres eigenen Modells.**'], link: { label: 'So nimmst du auf' } },
        { t: 'Kommentar passt zum Chat', text: 'Schreib nur, was der Chat zeigt: den echten Fehler, den fehlenden Schritt, die Wartezeit. **In deinem Nachweis ist es nicht zu sehen? Dann lass es weg.** Keine Shops, Händler, Marken oder Webseiten. Nichts „funktioniert“ oder ist „bereit zum Senden“, wenn das Modell es nicht wirklich gezeigt hat. Ein Secondary Driver ist nur für ein zweites echtes Problem da, nie noch einmal für das erste.', link: { label: 'Bewertungs-Check' } },
        { t: 'Nichts Privates zu sehen', text: 'Schließ vor der Aufnahme Tabs, Postfächer und Chats, die nichts mit der Aufgabe zu tun haben, und jede Seite, auf der [dein Stundensatz](proof/pay) steht. Verdecke deinen Kontonamen, wo es geht.', link: { label: 'Was du verdeckst' } }
      ] },
      { title: 'Acht weitere kurze Punkte', items: [
        'Ich habe die Modelle verglichen, die in meiner Aufgabe stehen, zwei oder drei, und alle im Web genutzt.',
        'In meinen Dateien stehen keine echten privaten Daten.',
        'Ich habe das Nachrichtenlimit eingehalten, einem hängenden Modell höchstens eine Erinnerung geschickt (sie zählt mit) und keinem Modell mit der Rubric geholfen.',
        { text: 'Jedes Modell hat **zwei eigene Screenshots**, einen von der Auswahl und einen von der Unterhaltung.', link: { label: 'Nachweise sichern' } },
        { text: 'Bei zwei Modellen: GPT lief vom ersten Prompt bis zum Ende mit Astra, in `GPT Run Mode` steht, was ich wirklich benutzt habe, und meine Nachweise zeigen dasselbe.', link: { label: 'GPT einrichten' } },
        'Ich habe eine Präferenz gewählt, oder jedem der drei Modelle einen Rang gegeben. Das Outcome sagt, wie nützlich `Task` oder Gemini Agent war, nicht, ob es gewonnen hat.',
        { text: 'Die Driver passen zu den Problemen, die ich gesehen habe, `None` gibt es nur bei einem klaren Sieg, und mein Kommentar hat 2 bis 4 Sätze und 50 bis 1.500 Zeichen.', link: { label: 'Bewertungs-Check' } },
        'Ich habe im Szenario und unter `Traceability` nichts verändert.'
      ] },
      { title: 'Bei einem Punkt unsicher?', text: 'Frag, bevor du abschickst. Eine kurze Frage erspart dir die Wiederholung.', links: [{ label: 'War Room' }, { label: 'QM-Team' }] }
    ],
    fin: { t: 'Bereit zum Abschicken', d: 'Klicke in deiner Aufgabe auf `Submit task`. Gut gemacht!' }
  },
  examples: {
    title: 'Beispiele', summary: 'Fünf fertige Bewertungen, die zusammenpassen. Nimm die Fakten aus deinen eigenen Chats, nicht diese Wörter.',
    good: [
      { t: 'Das andere Modell gewinnt', tr: 'GPT_ShoppingResearch lieferte die gewünschte Zusammenfassung zum Herunterladen und alle verlangten Vergleiche. Task gab einen nützlichen Vergleich, aber nur als HTML-Ansicht. Die gewünschte Datei fehlte.', why: 'Task hat geholfen, aber der Nutzer hat immer noch keine Datei. Das ist `Partially met`, und die fehlende Datei ist der Driver.' },
      { t: 'Drei Modelle, je ein Rang', tr: 'Dots schrieb eine vollständige Nachricht im lockeren Ton, den der Nutzer wollte. Gemini Agent hatte alle nötigen Details, klang aber holprig und zu förmlich, darum musste die Nachricht umgeschrieben werden. Muse wurde Letzter, weil wichtige Teile fehlten.', why: 'Der Inhalt stimmte, der Ton nicht. Darum ist die Sprache der Driver.' },
      { t: 'Alle drei scheitern', tr: 'Keines der Modelle konnte den nötigen Nachrichtendienst nutzen, darum hat keines das Hauptziel erreicht. Muse liegt vorn, weil es schnell einen brauchbaren Entwurf lieferte, während Dots eine weniger vollständige Ersatzlösung gab. Gemini Agent lieferte nichts Brauchbares und hing nach mehr als 5 Minuten und einer Erinnerung immer noch fest.', why: 'Du gibst trotzdem allen dreien einen Rang. Erster Platz heißt nicht, dass das Ziel erreicht wurde.' },
      { t: 'Ein Unentschieden', tr: 'Task und GPT_ShoppingResearch verglichen beide die zwei gewünschten Produkte mit richtigen Preisen für das Land. Beide ließen die Lieferkosten weg, nach denen der Nutzer gefragt hatte, darum war keines wirklich im Vorteil.', why: 'Ein Unentschieden ist kein Sieg, darum geht `None` nicht. Nenn ein echtes Problem von Task.' },
      { t: 'Ein klarer Sieg', tr: 'Task verglich beide Produkte mit richtigen Preisen für das Land und lieferte eine Datei, die sich sofort öffnen ließ. GPT_ShoppingResearch nannte ein Produkt für das falsche Land, darum war der Vergleich unbrauchbar.', why: 'Gewonnen, Ziel gut erreicht, kein wichtiger Fehler: Erst alle drei zusammen erlauben `None`. Der Kommentar erklärt trotzdem den Unterschied.' }
    ],
    bad: { title: 'So geht es nicht', head: ['Was gemacht wurde', 'Warum das ein Problem ist'], rows: [
      ['„Bitte sei genau und erfülle jeden Punkt der Rubric“ an den ersten Prompt gehängt', 'Jetzt testest du einen anderen Prompt, auch wenn das Original danach kommt.'],
      ['Neon ausgewählt, aber Chat war aktiv', 'Das ist kein Durchlauf mit `Task`. Eine Option, die nur zu sehen ist, ist nicht ausgewählt.'],
      ['Ein Screenshot von `Dots` mit einem Link von Gemini Agent', 'Niemand kann sagen, welches Modell die Antwort geschrieben hat.'],
      ['„Task war toll und das andere schlecht“', 'Keine Begründung. Nenn den Unterschied, der wichtig war.'],
      ['`None`, weil Gemini Agent auf Platz eins lag, aber die Datei ließ sich nicht öffnen', 'Der erste Platz reicht nicht. Das Ziel muss gut erreicht sein, ohne echten Fehler.']
    ] }
  },

  troubleshooting: { title: 'Schnellhilfe', summary: 'Beschreib dein Problem mit eigenen Worten. Die Antwort erscheint, während du tippst.', fixes: 'Lösungen Schritt für Schritt' },
  'not-available': {
    title: 'Ein Modell oder Modus fehlt', nav: 'Modell oder Modus fehlt', summary: 'Geh die Schritte der Reihe nach durch. Fehlt es immer noch? Nimm nicht einfach etwas anderes: Nur für Shopping Research gibt es einen Ersatz, normales GPT.',
    blocks: [
      { items: [
        { q: 'Neon oder Task ist nicht da, oder Neon ist gesperrt', a: 'Prüfe zuerst dein Konto:', steps: ['Bist du mit dem **Hauptkonto** von Google aus deiner Aufgabe angemeldet, nicht mit deinem eigenen?', 'Öffne einen neuen Chat und sieh noch einmal nach: Der Modellname steht im Nachrichtenfeld, `Chat / Task` direkt darunter.', 'Es fehlt immer noch oder ist gesperrt? Versuch es mit dem **Ersatzkonto** aus deiner Aufgabe.', 'Es fehlt in beiden? **Kauf es nicht, und nimm kein anderes Gemini-Modell.** [Halt die Aufgabe an](in-task/pause) und sag es einem QM, mit deiner Aufgaben-ID. Das Team findet eine Lösung für dich.'], links: [{ label: 'War Room' }, { label: 'QM-Team' }] },
        { q: 'Shopping Research lässt sich nicht einschalten', a: 'Das hält dich nicht mehr auf. Es geht nur um GPT, in Aufgaben mit zwei Modellen:', steps: ['Öffne einen neuen, leeren GPT-Chat und wähl **Astra 6.3**. Schick dann `/shoppingresearch`, allein.', 'Sieh dir die Antwort an. Ein **grüner Chip** neben „Shopping Research“? Dann ist es an.', 'Kein grüner Chip, nur ein Text? Mach in normalem GPT weiter, mit **Astra 6.3** oder der höchsten Astra-Version in deinem Konto.', 'Prüf das Modell noch einmal: Da darf nicht Instant stehen. Mach den Screenshot der Auswahl und schick dann den ersten Prompt, genau so, wie er ist, und ohne den Befehl.', 'Wähl nach `Conversation Evidence` in `GPT Run Mode`, was du wirklich benutzt hast.'], links: [{ label: 'GPT einrichten' }] },
        { q: 'Gemini Agent ist nicht in der Seitenleiste', a: 'Du brauchst ihn nur in Aufgaben mit drei Modellen:', steps: ['Öffne Gemini im Browser mit dem Hauptkonto von Google aus deiner Aufgabe.', 'Öffne die Seitenleiste. **Agent** steht ganz oben. Das NEW-Schild darf fehlen.', 'Nicht da, oder unsicher? Hör auf und melde dich beim Projektteam. Neon, Flash oder ein anderes Modell ist kein Ersatz.'], links: [{ label: 'So öffnest du Gemini Agent' }] },
        { q: 'Dots geht nicht', a: 'Du brauchst es nur in Aufgaben mit drei Modellen. Ein bekannter Grund: Dein Alter ist in ChatGPT noch nicht bestätigt. Dots ist erst ab 18.', steps: ['Öffne **chatgpt.com** im Browser, mit dem Konto, das du für Dots nimmst. [Welches?](accounts/which) Ist es ein Demokonto aus deiner Aufgabe? Dann hör hier auf und frag das Projektteam.', 'Öffne `Settings` (Einstellungen), dann `Account` (Konto), und wähle `Verify age` (Alter bestätigen). Folge den Schritten: ChatGPT fragt vielleicht nach einem Selfie, einem Ausweis oder beidem.', 'Öffne Dots noch einmal. Es kann ein bisschen dauern, bis es geht.', 'Es gibt kein `Verify age`, oder Dots geht immer noch nicht? Hör auf und melde dich beim Projektteam.'], links: [{ label: 'Alter bestätigen: Hilfeseite von OpenAI' }] },
        { q: 'Ich kann mich nicht anmelden', a: 'Für die Google-Konten aus deiner Aufgabe:', steps: ['Versuch es zuerst mit dem Hauptkonto.', 'Nur wenn das nicht klappt: Nimm das Ersatzkonto.', 'Beide gehen nicht, oder die Zugangsdaten fehlen? Hör auf und melde dich beim Projektteam. Rate kein Passwort und ändere keins.'] },
        { q: 'Der erste Prompt fehlt oder ist unklar', a: 'Schreib keinen eigenen und nimm nicht den englischen Text. Melde dich beim Projektteam, damit es das klärt.' }
      ] },
      { title: 'Kopier diese Nachricht für das Projektteam', text: 'Aufgaben-ID: [oben in der Aufgabe kopieren]\nAufgabe: [zwei oder drei Modelle]\nModell: [Task / GPT_ShoppingResearch / Gemini Agent / Dots / Muse]\nWas fehlt: [Neon / Task / Agent / Dots / Anmeldung]\nKonto: [Haupt- oder Ersatzkonto, nie das Passwort]\nWas ich versucht habe: [eine Zeile]\nScreenshot: [ohne etwas Privates]' }
    ]
  },
  'wrong-setup': {
    title: 'Falsches Modell oder falscher Modus', nav: 'Falsches Modell', summary: 'Du wiederholst nur das Modell, bei dem es schiefging. Richtige Durchläufe können bleiben.',
    blocks: [
      { title: 'Den Durchlauf wiederholen', items: ['Bei Gemini Agent, Dots oder Muse [setz zuerst den Agenten zurück](reset). Starte dann eine neue Aufnahme und öffne einen **neuen** Chat mit dem richtigen Modell und Modus.', 'Mach einen neuen Screenshot der Auswahl.', 'Schick denselben ersten Prompt noch einmal, unverändert.', 'Mach weiter wie sonst: Deine Nachrichten zählen wieder ab 1.', 'Ersetze **alle** Nachweise dieses Modells: die Aufnahme, beide Screenshots und den Link, falls du einen nutzt.'] },
      { title: 'Muss ich es wiederholen?', head: ['Was passiert ist', 'Was du tust'], rows: [['Neon war ausgewählt, aber Chat war aktiv', '`Task` wiederholen'], ['Ein anderes Gemini-Modell statt Neon', '`Task` wiederholen'], ['Du hast erst nach dem Chat auf Task umgeschaltet', '`Task` wiederholen. Späteres Umschalten rettet den Durchlauf nicht.'], ['GPT lief mit **Instant** oder einem anderen Modell, das nicht Astra ist, auch wenn der grüne Chip da war', '`GPT_ShoppingResearch` mit [Astra 6.3](gpt/astra) wiederholen'], ['Normales GPT, aber du hast `/shoppingresearch` vorher nicht probiert', '`GPT_ShoppingResearch` wiederholen: [Probier zuerst den Befehl](gpt)'], ['Der Befehl und der erste Prompt in einer Nachricht, oder das Formular von GPT statt des ersten Prompts', '`GPT_ShoppingResearch` in einem neuen, leeren Chat wiederholen'], ['Neon und Task in einer Aufgabe mit drei Modellen', 'Mit [Gemini Agent](gemini-agent) wiederholen'], ['Ein gewöhnlicher ChatGPT-Chat statt des Dots-Assistenten', '`Dots` wiederholen'], ['Über deiner ersten Nachricht steht ein alter Chat oder ein „Test“', 'Dieses Modell in einem neuen, leeren Chat wiederholen'], ['Du hast die falsche Datei angehängt', 'Dieses Modell in einem neuen Chat wiederholen, mit der richtigen Datei'], ['Du hast den ersten Prompt verändert oder zweimal geschickt', 'Dieses Modell in einem neuen, leeren Chat wiederholen'], ['Ein KI-Tool hat deinen Browser gesteuert', '[Schalte es aus](run/agents) und wiederhol dieses Modell selbst'], ['Das Modell hat einen Entwurf, einen Termin oder eine Datei von einem anderen Modell gefunden', '[Das Google-Konto aufräumen](accounts/clean), dann dieses Modell wiederholen'], ['Normales GPT mit Astra, weil kein grüner Chip erschien', 'Nichts. Das ist in Ordnung: Gib es in [`GPT Run Mode`](gpt/mode) an.'], ['Das NEW-Schild neben Agent fehlt', 'Nichts. Das ist in Ordnung.']] }
    ]
  },
  help: {
    title: 'Hilfe bekommen', summary: 'Versuch zuerst die Schnellhilfe, das geht am schnellsten. Frag dann das Projektteam.',
    blocks: [
      { items: [{ t: 'Schnellhilfe', d: 'Problem eintippen, Antwort bekommen.' }, { t: 'War Room', d: 'Live-Hilfe vom Projektteam.' }, { t: 'QM-Team', d: 'Persönliche Hilfe. Wer ist gerade da?' }, { t: 'Outlier Community', d: 'Neuigkeiten, Fragen, Nachrichten an einen QM.' }, { t: 'Alle Richtlinien', d: 'Jede Regel an einem Ort.' }, { t: 'Rundgang durch den Hub', d: 'Eine Minute: wo alles ist.' }] },
      { title: 'Frag das Team immer, wenn', items: ['Zugangsdaten fehlen oder beide Google-Konten nicht funktionieren,', 'Neon in beiden Google-Konten fehlt oder Task oder Agent nicht verfügbar ist,', 'der erste Prompt fehlt oder du nicht sicher bist, welches Modell du brauchst,', 'du eine Unterhaltung nicht vollständig nachweisen kannst.'] },
      { title: 'Schreib einem QM' },
      { title: 'Das gehört in deine Nachricht', text: 'Aufgaben-ID: [oben in der Aufgabe kopieren]\nAufgabe: [zwei oder drei Modelle]\nModell: [Task / GPT_ShoppingResearch / Gemini Agent / Dots / Muse]\nSeite der Aufgabe: [zum Beispiel Model Identity Verification]\nWas passiert ist: [ein, zwei Sätze]\nWas ich versucht habe: [oder „noch nichts“]' },
      { text: 'Schick nie Passwörter, und achte darauf, dass deine Screenshots nichts Privates zeigen, auch nicht [deinen Stundensatz](proof/pay). Deine [Aufgaben-ID](in-task/task-id) gehört nur in eine Direktnachricht.' }
    ]
  },
  guidelines: { title: 'Alle Richtlinien', summary: 'Jede Regel der offiziellen Richtlinien, kurz gefasst, und [was nach den Prüfungen neu ist](guidelines/reviews). Wo der Onboarding-Kurs etwas anderes sagt, steht es dabei. Weicht hier sonst etwas von den offiziellen Richtlinien in deinem Projekt ab, gelten die Richtlinien.', open: { label: 'Offizielle Richtlinien öffnen' } },
  glossary: {
    title: 'Glossar', summary: 'Die Wörter aus der Aufgabe, einfach erklärt.',
    items: [
      ['Task oder Gemini Task', 'In einer Aufgabe mit zwei Modellen: Gemini mit **Neon** ausgewählt und **Task** eingeschaltet. Nicht Chat und nicht Gemini Agent.'],
      ['GPT_ShoppingResearch', 'Das andere Modell in einer Aufgabe mit zwei Modellen: GPT mit Astra 6.3 und **Shopping Research**. Es geht nicht an? Dann normales GPT, mit Astra 6.3 oder der höchsten Astra-Version in deinem Konto. [So geht es](gpt)'],
      ['Astra 6.3', 'Im Moment das neueste erlaubte Modell von GPT. Du wählst es vor `/shoppingresearch` und prüfst es danach noch einmal. [So wählst du es](gpt/model)'],
      ['Instant', 'Ein anderes Modell von GPT. GPT kann von selbst dorthin wechseln. Hier **nie** benutzen, auch nicht mit dem grünen Chip. [Falsch und richtig](gpt/versus)'],
      ['Model picker', 'Die Modellauswahl: der Name des Modells im Nachrichtenfeld und die Liste dahinter.'],
      ['Grüner Chip', 'Auf Englisch „green chip“: ein kleines grünes Feld in der Antwort von GPT auf `/shoppingresearch`, neben „Shopping Research“. Darauf steht **Ready** oder **Active**, und es zeigt, dass Shopping Research an ist. Über das Modell sagt es nichts, prüf also auch das. [So sieht er aus](gpt/versus)'],
      ['GPT Run Mode', 'Eine Seite bei zwei Modellen, nach `Conversation Evidence`: Lief GPT mit Shopping Research, oder war es normales GPT? [Was wähle ich?](gpt/mode)'],
      ['Gemini Agent', 'In einer Aufgabe mit drei Modellen: der **Agent** in der Seitenleiste von Gemini. Nicht Neon mit Task. [So öffnest du ihn](gemini-agent)'],
      ['Dots und Muse', 'Die beiden anderen Modelle in einer Aufgabe mit drei Modellen. **Dots** ist der Dots-Assistent in ChatGPT, kein gewöhnlicher ChatGPT-Chat. Richte sie so ein, wie es in deiner Aufgabe steht. Die Regel mit Shopping Research gilt nur für GPT, nicht für Dots. Für Dots muss dein Alter bestätigt sein: [so geht es](not-available/q-dots)'],
      ['Modus', 'Eine Funktion, die du in einer App einschaltest, etwa Task oder Shopping Research. Die richtige App allein reicht nicht.'],
      ['Pay rate', 'Dein Stundensatz, also was du für deine Arbeit bekommst. Er darf nie auf einem Screenshot oder in einer Aufnahme zu sehen sein. [Was du prüfst](proof/pay)'],
      ['SBQ', 'So nennt das Team eine Aufgabe, die zurückkam. [Warum das passiert](checklist)'],
      ['Task ID', 'Die Aufgaben-ID, also der Name deiner Aufgabe. Sie steht ganz oben. Ein QM braucht sie, um dir zu helfen. [Wo sie steht](in-task/task-id)'],
      ['User turn', 'Eine Nachricht von dir an ein Modell. Der erste Prompt ist Turn 1. Auch eine Erinnerung zählt.'],
      ['AI browser agent', 'Ein KI-Tool oder eine Erweiterung, die für dich im Browser klickt und tippt. Hier **streng verboten**: [woran man es erkennt](run/agents). Gemini Agent ist etwas anderes: Er ist eines der Modelle, die du vergleichst.'],
      ['Fresh conversation', 'Ein neuer, leerer Chat: Über deiner ersten Nachricht steht nichts, was du getippt hast, nichts aus einer anderen Aufgabe, nichts aus einem früheren Versuch, nicht einmal ein „Test“.'],
      ['Reset', 'Zurücksetzen: Löscht den alten Chat von Gemini Agent, Dots oder Muse und was der Agent sich gemerkt hat. Vor jedem Durchlauf: [So geht es](reset)'],
      ['Verbatim', 'Genau der vorgegebene Text. Nichts umgeschrieben, übersetzt, korrigiert oder ergänzt.'],
      ['Native', 'Die Sprache deiner Aufgabe.'],
      ['SxS preference', 'Side by side, also nebeneinander: Welches der beiden Modelle war besser, oder ist es unentschieden?'],
      ['Forced ranking', 'Alle drei Modelle in einer Reihenfolge: bestes, mittleres, schlechtestes. Jedes genau einmal, kein Unentschieden.'],
      ['Absolute outcome', 'Wie gut `Task` oder Gemini Agent das Ziel erreicht hat, egal, ob es gewonnen hat.'],
      ['Driver', 'Das Problem, das deine Bewertung erklärt.'],
      ['Reference rubric', 'Ein paar Prüfpunkte in deiner Aufgabe, die dir beim Beurteilen helfen. Schick sie nie an ein Modell.'],
      ['Trajectory oder Run', 'Die ganze Unterhaltung: deine Nachrichten, die Antworten, was die Tools getan haben und wie es ausging. Hier heißt sie auch Durchlauf.'],
      ['Shareable conversation link', 'Der Freigabelink. Der Share-Button der App erstellt ihn. Er zählt nur, wenn sich damit die echte Unterhaltung ohne Anmeldung öffnet.'],
      ['Artifact', 'Eine Datei, zum Beispiel ein Kontoauszug, eine Tabelle oder ein Screenshot.'],
      ['Synthetic', 'Erfunden. Eine solche Datei sieht echt aus und passt zur Aufgabe, enthält aber keine Daten einer echten Person.'],
      ['Traceability', 'Angaben zur Herkunft des Szenarios, nur zum Lesen. Lass sie, wie sie sind.']
    ]
  }
};
