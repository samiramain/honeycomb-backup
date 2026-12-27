// Die Nachrichten, die bei jedem Öffnen des Hubs zusammen erscheinen. Gleiche Form wie content/en/notice.mjs.
export default {
  tag: 'Vom QM-Team, {d}', t: 'Gerade wichtig', see: 'Zur Checkliste', go: 'Zum Beitrag', ok: 'Verstanden', last: '**Sieh dir bitte alle Bereiche dieses Hubs an**, vor der Arbeit und währenddessen.', foot: 'Diese Nachricht erscheint bei jedem Öffnen des Hubs.',
  items: {
    'ai-tools': {
      t: 'Neue Regel: Keine KI darf deinen Browser steuern', d: '**Streng verboten** bei Durchlauf und Aufnahme: KI-Assistenten und Erweiterungen, die deinen Browser steuern, etwa Claude in Chrome oder jede „Agent“-Erweiterung, und Automatisierungstools.',
      do: [{ t: '**Tipp jede Nachricht selbst.** Auch Durchlauf und Aufnahme machst du selbst.' }, { t: 'Zeigt deine Aufnahme so ein Tool, **kommt die Aufgabe zurück**. Wiederholte Fälle können zum Ausschluss aus dem Projekt führen. [Woran man es erkennt](run/agents)' }]
    },
    'critical-error': {
      t: 'Behoben: der „Critical“-Fehler in Schritt 9', d: 'Deine Aufgabe zeigt ihn noch? **Du kannst die Meldung jetzt verwerfen:** Klick daneben auf `Invalid`, den Daumen nach unten. Du hast deswegen eine Aufgabe auf Pause gelassen? Du kannst weitermachen.',
      now: 'Behoben: der „Critical“-Fehler in Schritt 9', nowD: 'Deine Aufgabe zeigt ihn noch? Klick neben der Meldung auf `Invalid`, den Daumen nach unten.', what: 'So sieht es aus'
    },
    'shared-account': {
      t: 'Kein Modell darf die Arbeit eines anderen finden', d: 'Mehrere Aufgaben mit drei Modellen kamen aus demselben Grund zurück: Die Modelle liefen mit **demselben Google-Konto**. Das nächste Modell fand den Entwurf oder den Termin des vorigen und änderte ihn, statt einen eigenen zu machen.',
      do: [{ t: '**Am sichersten:** ein eigenes Google-Konto für jedes Modell.' }, { t: '**Oder räum zwischen den Durchläufen auf:** Lösch alles, was das letzte Modell angelegt hat.' }, { t: 'Ein Modell sagt „Du hast dafür schon einen Entwurf“? **Brich ab, räum auf und starte dieses Modell neu.** [So geht es](accounts/clean)' }]
    },
    'sent-back': {
      t: 'Warum Aufgaben zurückkommen', d: 'Die meisten Aufgaben, die nach den letzten Prüfungen zurückkamen, hatten einen dieser acht Fehler. **Prüf sie, bevor du anfängst und bevor du abschickst.**', all: 'Alle acht im Detail'
    },
    'two-models': {
      t: 'Vorerst keine Aufgaben mit Neon und Shopping Research', d: 'Das sind die Aufgaben mit zwei Modellen. Sie sind für eine Weile abgeschaltet und nicht mehr in der Warteschlange.',
      now: 'Im Moment: keine Aufgaben mit Neon und Shopping Research', nowD: 'Sie sind für eine Weile abgeschaltet. Du hast noch eine offen, und eines von beiden geht nicht? Überspring die Aufgabe.', what: 'Was du tun kannst',
      more: {
        t: 'Du hast noch eine offen? Prüf zuerst das hier', d: 'Wenn eines von beiden nicht geht, **überspring die Aufgabe**.',
        items: [
          { t: 'Gemini: Neon fehlt oder ist gesperrt', d: 'Wenn das in beiden Google-Konten aus deiner Aufgabe so ist, im Hauptkonto und im Ersatzkonto:', no: '**Kauf es nicht.**', yes: '**Überspring die Aufgabe** und schreib das Problem in den Grund für das Überspringen.' },
          { t: 'GPT: Shopping Research fehlt', d: 'Öffne einen neuen Chat und tipp `/shoppingresearch` ein. Wenn GPT nur mit Text antwortet, wie auf den Bildern unten:', no: 'Du hast noch keinen Zugang und **kannst diese Art von Aufgabe** vorerst nicht machen.', yes: '**Überspring die Aufgabe.**' }
        ],
        bad: 'Kein Zugang: GPT antwortet nur mit Text, auch wenn dort „ready“ steht', good: 'Zugang: Nach deinem ersten Prompt fragt GPT mit Feldern zum Anklicken nach', alt: 'Kein Zugang, Beispiel {n}: GPT antwortet auf den Befehl mit einem Text',
        where: '**Bisher bestätigt:** Shopping Research geht in Deutschland und Kanada. In den USA und in Korea geht es nicht.',
        six: '**Du musst den Befehl in jedem Chat als Nachricht schicken?** Dann hättest du 6 statt 5 Nachrichten und kannst die Aufgabe nicht abgeben.',
        go: 'Zum Beitrag darüber'
      }
    }
  }
};
