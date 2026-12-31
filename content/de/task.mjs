// „Die Aufgabe, Schritt für Schritt“ auf Deutsch. Gleiche Form wie content/en/task.mjs; die Seitennamen (name), Clips und
// Links kommen aus dem Englischen.
export default {
  steps: {
    setup: {
      short: 'Einrichten', title: 'Beide Modelle einrichten',
      do: ['**Gemini**: Melde dich mit dem Google-Konto aus deiner Aufgabe an und öffne einen neuen Chat. Wähl **Neon** (1) und schalte dann **Task** ein (2).', '**GPT**: Melde dich an ([mit welchem Konto?](accounts/which)), öffne einen neuen, leeren Chat und wähl **Astra 6.3**. Der nächste Schritt zeigt dir, wie.', 'Lass in beiden die Seitenleiste offen: Sie gehört auf deine Screenshots.', 'Mach von jedem den **Screenshot der Auswahl**, bevor du seinen ersten Prompt schickst.'],
      note: { text: 'Neon mit aktivem Chat zählt nicht. Auch nicht Gemini Agent oder ein anderes Gemini-Modell.' },
      picture: [{ alt: 'Gemini im Web: Neon ist im Nachrichtenfeld ausgewählt, darunter ist Task eingeschaltet', caption: 'Gemini, bereit für `Task`. Eine Zeichnung: Bei dir kann es etwas anders aussehen.' }, { alt: 'GPT nach dem Befehl: der grüne Chip Ready, ein Formular und 6.3 Astra Medium im Nachrichtenfeld', caption: 'GPT, bereit für den Screenshot: der grüne Chip (1) und Astra 6.3 (2).' }],
      more: ['Lass Modell und Modus für den ganzen Chat gleich, und lass die Bedienelemente auf deinen Screenshots lesbar und ganz im Bild.', 'Neon ist nicht da? [Versuch es mit dem Ersatzkonto](not-available/q-neon). Es fehlt in beiden? Sag es einem QM. Kein anderes Gemini-Modell ersetzt es.', 'In deiner Aufgabe steht noch, dass du bei GPT mit Shopping Research kein Modell wählen musst? Das ist die ältere Regel: [immer Astra 6.3](gpt/astra).', 'Du hast das Falsche genommen? Wiederhole dieses Modell in einem neuen Chat, mit dem unveränderten ersten Prompt, und ersetze seine Nachweise.'],
      links: [{ label: 'GPT einrichten' }, { label: 'Ein Modell oder Modus fehlt' }]
    },
    gpt: {
      short: 'GPT testen', title: 'Erst Astra, dann Shopping Research',
      do: ['Wähl **Astra 6.3** in einem neuen, leeren GPT-Chat: die drei Klicks im Bild.', 'Schick `/shoppingresearch`, allein. Ein **grüner Chip** in der Antwort von GPT? Dann ist Shopping Research an.', '**Sieh noch einmal auf das Modell.** Da steht Instant? Wähl Astra 6.3 noch einmal.', 'Mach jetzt den **Screenshot der Auswahl**, vor dem ersten Prompt. Astra ist deutlich zu sehen.', '**Kein grüner Chip?** Mach in normalem GPT weiter, mit Astra 6.3. [So geht es](gpt/regular)'],
      note: { text: 'Mit **Instant** kann deine Aufgabe zurückkommen, auch wenn der grüne Chip da ist.' },
      picture: [{ alt: 'GPT: der Name des Modells im Nachrichtenfeld, das kleine Fenster darüber und die Liste mit GPT-6.3 Astra', marks: ['Klick auf den Namen des Modells.', 'Klick auf die Zeile mit dem kleinen Pfeil.', 'Wähl `GPT-6.3 Astra`.'] }, { alt: 'Falsch: der grüne Chip mit Instant. Richtig: der grüne Chip mit 6.3 Astra.', caption: 'Der Chip ist beide Male da. Den Unterschied macht nur das Modell.' }],
      more: ['Auf dem Chip steht **Ready** oder **Active**. Produktkarten oder ein Text über Shopping Research beweisen nichts.', 'Der Befehl gehört nur zur Einrichtung: Er zählt nicht als Nachricht. Schreib ihn nie in dieselbe Nachricht wie den ersten Prompt.', 'Lass das Formular von GPT leer: Es würde den Prompt verändern.', 'Astra 6.3 steht nicht in der Liste? Nimm die höchste Astra-Version in deinem Konto. Gar kein Astra? Melde dich beim Projektteam.', 'Deep Research und andere GPT-Modelle zählen nie.'],
      links: [{ label: 'Immer Astra 6.3, nie Instant' }, { label: 'Alle Schritte' }]
    },
    rules: {
      short: 'Lesen', title: 'Die Anleitung lesen',
      do: ['Prüfe den **Markt** und genau, **welche Modelle** du vergleichst.', 'Du chattest in den Apps der Modelle, in deinem Browser. Danach kommst du hierher zurück, lädst die Nachweise hoch und bewertest.', 'Merk dir drei Regeln: ein neuer, leerer Chat für jedes Modell, derselbe erste Prompt, höchstens fünf Nachrichten.', 'Mach alles selbst: KI-Tools, die deinen Browser steuern, sind [streng verboten](run/agents).', 'Lies, [warum Aufgaben zurückkommen](checklist). Das meiste muss von Anfang an stimmen.'],
      note: { text: 'Deine letzte Aufgabe war vielleicht anders. Richte dich immer nach den Modellnamen und Bewertungsfeldern dieser Aufgabe.' },
      picture: { alt: 'Die Seite Rater Instructions mit den sieben Regeln für einen Durchlauf' },
      two: { set: { picture: { alt: 'Die Seite Rater Instructions mit den sieben Regeln für einen Durchlauf' } } },
      more: ['Ein User turn ist eine Nachricht, die du an ein Modell schickst. Das Klicken durch die Aufgabe zählt nicht.', 'Jedes Modell bekommt dieselben Dateien und verfolgt dasselbe Ziel. Ändere die Aufgabe nicht, um es einem Modell leichter zu machen.', 'Füg keine Listen mit Problemen der anderen Modelle hinzu, und ändere nichts unter Traceability.']
    },
    login: {
      short: 'Anmelden', title: 'Anmelden',
      do: ['**Gemini**: Nimm das **Hauptkonto** von Google, das auf dieser Seite steht (1). Das **Ersatzkonto** nur, wenn die Anmeldung mit dem Hauptkonto nicht klappt oder Neon darin fehlt (2).', '**GPT, Dots und Muse**: Halte dich an diese Seite in deiner Aufgabe. Laut Kurs nimmst du dein eigenes Konto (3), laut PDF-Richtlinien das Konto aus deiner Aufgabe. Unklar? Frag zuerst das Projektteam.', 'Melde dich an, bevor du neue Chats öffnest und Screenshots machst.', 'Drei Modelle? Am sichersten ist ein eigenes Google-Konto für jedes. Teilen sich zwei ein Konto? Dann [räum dazwischen auf](accounts/clean).'],
      note: { text: 'Gib diese Zugangsdaten nie weiter, ändere weder Passwort noch Einstellungen, und lass sie auf keinem Screenshot sehen.' },
      picture: { alt: 'Die Seite Demo Account Login: das Hauptkonto, das Ersatzkonto und dein eigenes Konto für Modelle, die nicht von Google sind' },
      more: ['Zugangsdaten fehlen, oder beide Konten funktionieren nicht? Hör auf und melde dich beim Projektteam. Rate keine Passwörter.', 'Neon fehlt in beiden Konten? Melde es einem QM. Das Team findet eine Lösung für dich.', 'Im Hauptkonto fehlt eine andere Funktion? Das ist kein Grund, zum Ersatzkonto zu wechseln.', 'Diese Zugangsdaten sind nur für die Apps der Modelle, nicht für Shops, Buchungs-, Zahlungs-, Nachrichten- oder Steuerseiten.', 'Ein Modell braucht ein bezahltes Abo? Der Onboarding-Kurs sagt: Du zahlst zuerst und holst dir das Geld mit dem Formular zurück, das auf dieser Seite verlinkt ist. Rechne mit etwa 7 Tagen. Unsicher? Frag das Projektteam, bevor du bezahlst.'],
      links: [{ label: 'Konten und Abos' }]
    },
    agent: {
      short: 'Gemini Agent', title: 'Gemini Agent öffnen',
      do: ['Öffne **gemini.google.com** im Browser und melde dich mit dem Hauptkonto von Google aus deiner Aufgabe an.', 'Klicke auf **Agent**, den ersten Eintrag in der Seitenleiste (1). Das ist Gemini Agent.', '**Setz jeden der drei Agenten** vor seinem Durchlauf zurück: Sie behalten ihren alten Chat. [So geht es](reset)', 'Mach den **Screenshot der Auswahl**: Er zeigt Agent, ausgewählt. Starte dann eine neue, leere Unterhaltung mit ihm.', 'Richte **Dots** und **Muse** einzeln so ein, wie es in deiner Aufgabe steht: je in einem neuen, leeren Chat und mit einem eigenen Screenshot der Auswahl. Dots ist der **Dots-Assistent** in ChatGPT, kein gewöhnlicher Chat. Er geht nicht? [Bestätige zuerst dein Alter](not-available/q-dots).'],
      note: { text: 'Neon mit Task, Flash, Flash-Lite, Carbon, Hydrogen oder Auto ist nicht Gemini Agent. Fehlt das NEW-Schild, ist das in Ordnung.' },
      picture: [{ alt: 'Gemini im Web: Oben in der Seitenleiste ist Agent ausgewählt', caption: 'Eine Zeichnung: Bei dir kann es etwas anders aussehen.' }, { alt: 'Die echte Seitenleiste von Gemini im Web, mit Agent ganz oben', caption: 'Hier findest du ihn: Agent ist der erste Eintrag in der Seitenleiste.' }],
      more: ['Ein Gemini-Stern oder „Working on it“ allein beweist nicht, dass es der Agent war. Zeig den ausgewählten Eintrag.', 'Die Handybilder in den Richtlinien sind nur Beispiele. Deine Aufgabe bleibt im Web: Zeig die echten Bedienelemente, die du siehst.', 'Die Regel mit Shopping Research gilt nur für GPT, nicht für Dots.', 'Agent ist nicht da, oder du bist unsicher, ob es der richtige ist? Melde dich beim Projektteam.'],
      links: [{ label: 'Diese Durchläufe mit einem Klick aufnehmen' }, { label: 'So öffnest du Gemini Agent' }, { label: 'Ein Modell oder Modus fehlt' }]
    },
    plan: {
      short: 'Nachweis planen', title: 'Plane deine Nachweise, bevor du startest',
      do: ['**Nimm jeden Durchlauf auf**, und zwar live: von der Auswahl von Modell und Modus bis zur letzten Antwort, und so, dass jede Nachricht lesbar ist.', 'Die App hat einen **Share**-Button (Teilen)? Nimm trotzdem auf. Sein Link zählt nur, wenn er sich [ohne Anmeldung öffnet](proof/share).', 'Schließ vor der Aufnahme die Seiten von Outlier: [Dein Stundensatz](proof/pay) darf **nie** zu sehen sein. Schließ auch andere Tabs, Postfächer und Chats, und verdecke deinen Kontonamen, wo es geht.', 'Schalte KI-Tools aus, die deinen Browser steuern. Sie sind [streng verboten](run/agents).'],
      note: { text: 'Die Adresse oben in deinem Browser ist nie der Freigabelink.' },
      picture: { alt: 'Links die Adresszeile: falsch. Rechts der Share-Button und der Link, den er erstellt: richtig.' },
      more: ['Die Aufnahme zeigt das ausgewählte Modell und den Modus, den genauen ersten Prompt, jede Folgefrage, Antwort und Tool-Aktion und das Ende, oder wo es hängen blieb.', 'Öffnet sich ein Link nicht ohne Anmeldung, beurteilt das Team deine Aufnahme. Keine vollständige Aufnahme? Dann kommt die Aufgabe zurück.', 'Du brauchst für jedes Modell beide Screenshots, auch mit einer Aufnahme.', 'Verdecke deinen Stundensatz, Passwörter, private Angaben, Zahlungs- und Steuerdaten. Die Unterhaltung und die Bedienelemente des Modells bleiben sichtbar.'],
      links: [{ label: 'Nachweise sichern' }, { label: 'So nimmst du auf' }]
    },
    scenario: {
      short: 'Szenario', title: 'Szenario lesen, dann chatten',
      do: ['Lies das **Ziel** und prüfe, ob du **Dateien** brauchst.', 'Kopier `Initial prompt — native` und schick ihn an jedes Modell, in einem neuen, leeren Chat, **genau so, wie er dasteht**, und mit **allen Dateien**. Prüf vor dem Senden, ob es die richtigen sind.', 'Verlang **jeden Schritt des Szenarios**, etwa die E-Mail, den Kalendereintrag oder die Tabelle. Lässt du auch nur einen aus, kommt die Aufgabe zurück. **Höchstens fünf Nachrichten** pro Modell.', 'Bei E-Mails und Nachrichten ist **beim Entwurf Schluss**. Eine gesendete E-Mail ist ein Fail.', 'Sichere vor dem nächsten Modell deine Nachweise und lösch dann alles, was das letzte angelegt hat: Die Entwürfe in Gmail und der Tag des Termins im Kalender müssen leer sein. Oder nimm ein anderes Google-Konto. [Warum?](accounts/clean)'],
      note: { text: 'Heb dir die `Reference rubric` für später auf. Sie hilft dir beim Beurteilen und ist nie eine Nachricht.' },
      picture: { alt: 'Die Seite Assigned Scenario mit einem erfundenen Beispiel' },
      more: ['Links unter Attachment links: Lade die Dateien herunter und häng sie alle an deine erste Nachricht an. Eine Datei lässt sich nicht anhängen? Behebe das, bevor du sendest. Schick Dateien oder Links nicht als eigene Nachricht. Kein Link, aber Dateien unter Required artifacts: Erstell realistische Dateien mit erfundenen Daten, für jedes Modell dieselben.', 'Prüfe jede Datei, bevor du sie hochlädst: keine echten privaten Daten, keine Zahlungs- oder Steuerdaten.', 'Lies jede Antwort, bevor du wieder schreibst. Auch eine Erinnerung zählt als Nachricht.', 'Mehr als 5 Minuten kein Fortschritt: Schick **eine** kurze Erinnerung, aber nur, wenn du noch eine Nachricht übrig hast. Keine übrig, oder es hängt immer noch: Hör auf und notier dir die Wartezeit.', 'Lässt du auch nur einen Schritt aus, obwohl du noch Nachrichten übrig hast, kommt die Aufgabe zurück. Lass nur weg, was das Modell schon erledigt hat.', 'Auf Shopping-, Buchungs-, Nachrichten- oder Steuerseiten hörst du auf, bevor du dich anmeldest, bezahlst, etwas einreichst oder sendest.', 'Beurteile danach in dieser Reihenfolge: gelöst mit richtigen Fakten für das Land, alles hat funktioniert, natürliche Sprache.', 'Ein Modell sagt „Du hast dafür schon einen Entwurf“? Brich ab. Es baut auf einem anderen Durchlauf auf: Räum auf und starte dieses Modell noch einmal in einem neuen, leeren Chat.'],
      links: [{ label: 'Die Unterhaltung führen' }],
      two: { more: ['In GPT muss das Modell den ganzen Chat über [Astra 6.3](gpt/astra) bleiben.', '`/shoppingresearch` in GPT zählt nicht als Nachricht. Der erste Prompt kommt danach, in einer eigenen Nachricht. Lass das Formular von GPT leer.'] }
    },
    files: {
      short: 'Dateien', title: 'Bestätige, dass die Dateien sicher sind',
      do: ['Öffne jede Datei: Es stehen keine echten privaten Daten, Zahlungs- oder Steuerdaten darin.', 'Nimm die erste Option, wenn du Dateien verwendet hast. Nimm `This scenario requires no input files.` nur, wenn das Szenario wirklich keine braucht.', 'Bestätige die Frage zum Datenschutz, sobald du deine Screenshots und Aufnahmen geprüft hast.'],
      note: { text: '`Attachment links` ist leer, aber `Required artifacts` nennt eine Datei? Dann braucht die Aufgabe diese Datei trotzdem.' },
      picture: { alt: 'Die Seite File Safety Acknowledgment mit ihren zwei Optionen aufgeklappt', marks: ['Du hast die Dateien geprüft oder selbst sichere erstellt.', 'Nur, wenn das Szenario gar keine Dateien braucht.', 'Die Frage zum Datenschutz: Yes, sobald du deine Nachweise geprüft hast.'] },
      two: { set: { picture: { alt: 'Die Seite File Safety Acknowledgment mit ihren zwei Optionen aufgeklappt', marks: ['Du hast die Dateien geprüft oder selbst sichere erstellt.', 'Nur, wenn das Szenario gar keine Dateien braucht.', 'Die Frage zum Datenschutz: Yes, sobald du deine Nachweise geprüft hast.'] } } },
      more: ['Erfundene Dateien sollen zum Land und zur Aufgabe passen.', 'Bestätige nur, was du wirklich geprüft hast.']
    },
    identity: {
      short: 'Screenshots', title: 'Die Screenshots hochladen',
      do: ['**Zwei für jedes Modell**: der Screenshot der Auswahl und der Screenshot der Unterhaltung.', 'Jeder zeigt das ausgewählte Modell und den Modus, lesbar und nicht abgeschnitten.', 'Ein Bild pro Feld, als PNG, JPEG oder WebP. Prüfe, dass jedes zu seinem Modell gehört und [dein Stundensatz](proof/pay) auf keinem zu sehen ist.'],
      note: { text: 'Ein Logo, ein getippter Modellname, ein exportiertes Dokument oder ein Foto vom Bildschirm ist kein Nachweis.' },
      picture: { alt: 'Die Seite Model Identity Verification mit einem Feld für jeden Screenshot', marks: ['**Vor** dem ersten Prompt gemacht: Modell und Modus, ausgewählt.', '**Nach** dem Chat gemacht: dein Prompt, eine Antwort und dasselbe Modell mit demselben Modus.', 'Dieselben zwei für das nächste Modell.'] },
      more: ['Zeig auch die Adresszeile, wenn es geht. Aber nimm diese Adresse nie als Freigabelink.', 'Der Screenshot der Unterhaltung muss zum Freigabelink oder zur Aufnahme desselben Chats passen.', 'Privates darfst du verdecken, aber nicht die Bedienelemente, die das Modell zeigen.', 'Öffne jedes Bild noch einmal: richtiges Feld, richtiges Modell, richtiger Modus, nichts Privates.', 'Unsicher, was dein Bildschirm zeigt? Frag das Team. Rate nicht.'],
      two: { set: { picture: { alt: 'Die Seite Model Identity Verification mit einem Feld für jeden Screenshot', marks: ['**Vor** dem ersten Prompt gemacht: Modell und Modus, ausgewählt, mit der Seitenleiste.', '**Nach** dem Chat gemacht: dein erster Prompt, seine Dateien, ein Stück der Antwort und dasselbe Modell mit demselben Modus.', 'Dieselben zwei für GPT.'] } }, do: ['**GPT**: Beide Screenshots zeigen **Astra 6.3**, nie Instant, und den grünen Chip, wenn er da war.'] }
    },
    evidence: {
      short: 'Aufnahme', title: 'Die Aufnahme hinzufügen',
      do: ['Am sichersten ist für jedes Modell `No shareable link — upload screen recording`, auch wenn die App einen Share-Button hat. Lade die vollständige Aufnahme hoch: MP4, WebM oder QuickTime.', 'Wähle `Shareable conversation link` nur, wenn sich der Link vom **Share**-Button [ohne Anmeldung öffnet](proof/share).', 'Prüf jedes Feld noch einmal: das richtige Modell, der ganze Durchlauf?'],
      note: { text: 'Nicht die Adresse oben aus dem Browser, keine Datei in Drive oder Docs, keine Webseite, die das Modell gebaut hat, kein Link zu einer Videoseite.' },
      picture: { alt: 'Die Seite Conversation Evidence: Die zweite Option ist gewählt, darunter ist das Feld zum Hochladen der Aufnahme', marks: ['Wähl das für jedes Modell.', 'Lade hier die Aufnahme genau dieses Modells hoch.'], caption: 'Das erste Modell einer Aufgabe. Für jedes weitere kommt dasselbe noch einmal.' },
      more: ['Öffnet sich ein Link nicht ohne Anmeldung, beurteilt das Team deine Aufnahme. Keine vollständige Aufnahme? Dann kommt die Aufgabe zurück.', 'Das Feld heißt Shareable Conversation URL. Gemeint ist trotzdem der Link von Share.', 'Die Aufnahme zeigt das ausgewählte Modell mit dem Modus und die ganze Unterhaltung vom ersten Prompt bis zum Ende. Nicht live aufgenommen? Durch den ganzen fertigen Chat zu scrollen ist in Ordnung, wenn jede Nachricht lesbar ist.', 'Der Nachweis muss zu dem Chat passen, den du bewertest, auch wenn das Modell gescheitert ist.'],
      links: [{ label: 'So nimmst du auf' }, { label: 'Video zu groß?' }],
      two: { set: { picture: { alt: 'Die Seite Conversation Evidence: zwei Optionen für jedes Modell und ein Feld für den Link', marks: ['Nur, wenn sich der Freigabelink ohne Anmeldung öffnet.', 'Am sichersten. Dann erscheint ein Feld zum Hochladen der Aufnahme.', 'Nur für einen echten Freigabelink, nie für die Adresse aus deinem Browser.'], caption: 'Das erste Modell einer Aufgabe. Für GPT kommt dasselbe noch einmal.' } } }
    },
    mode: {
      short: 'GPT-Modus', title: 'Gib an, welches GPT du benutzt hast',
      do: ['**Der grüne Chip war da**, und du hast Shopping Research benutzt? Wähl die erste Option (1).', '**Kein grüner Chip**, also hast du normales GPT mit Astra benutzt? Wähl die zweite (2).', 'Vergleich es mit deinen Nachweisen: Beide Screenshots und deine Aufnahme oder dein Link müssen dasselbe zeigen.'],
      note: { text: 'Beide Antworten sind in Ordnung, aber sie müssen stimmen. Das Team muss wissen, welches GPT es war.' },
      picture: { alt: 'Die Seite GPT Run Mode mit ihren zwei Optionen aufgeklappt', marks: ['Der grüne Chip war da.', 'Kein grüner Chip.'] },
      more: ['Wähl, was du wirklich benutzt hast, nicht, was du vorhattest.', 'Normales GPT zählt nur, wenn du vorher `/shoppingresearch` probiert hast und es mit einer Astra-Version lief.'],
      links: [{ label: 'Was wähle ich?' }]
    },
    rating: {
      short: 'Bewerten', title: 'Bewerten',
      do: ['**Vergleichen**: Welches Modell war besser, oder in welcher Reihenfolge?', '**Outcome**: Hat `Task` oder Gemini Agent das Ziel erreicht?', '**Driver**: Was war sein Hauptproblem?', '**Kommentar**: Warum, in 2 bis 4 Sätzen. Nur was die Chats zeigen, und keine Shops, Händler oder Webseiten.'],
      note: { text: 'Trag alles zuerst im [Bewertungs-Check](rating-check) ein. Er sagt dir, ob alles zusammenpasst.' },
      picture: { alt: 'Die Seite Comparative Ratings mit allen Feldern', caption: 'Was in diesem Bild ausgewählt ist, sind nur Platzhalter.' },
      two: { set: { picture: { alt: 'Die Seite Comparative Ratings mit ihren Feldern' } } },
      more: ['Beurteile, was wirklich passiert ist. Gewinnen und das Ziel erreichen sind zwei verschiedene Fragen.', 'In den Kommentar passen 50 bis 1.500 Zeichen.', 'Für die Rubric vergibst du keine eigenen Punkte.', 'Eine „Critical“-Meldung, obwohl deine Bewertung stimmt? Du kannst sie verwerfen: Klick daneben auf `Invalid`, den Daumen nach unten.'],
      links: [{ label: '„Critical“-Meldung?' }, { label: 'Besser oder gleich' }, { label: 'Outcome' }, { label: 'Driver' }, { label: 'Kommentar' }]
    },
    submit: {
      short: 'Abschicken', title: 'Abschicken',
      do: ['Geh [Vor dem Abschicken](checklist) durch: drei strenge Regeln, die acht Gründe, warum Aufgaben zurückkommen, und acht kurze Punkte.', 'Klicke auf `Submit task`.'],
      note: { text: 'Fertig! Mach eine kurze Pause vor der nächsten.' },
      picture: { alt: 'Die letzte Seite der Aufgabe: All steps complete, mit dem Button Submit task' }
    }
  }
};
