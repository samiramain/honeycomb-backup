// Die Nachrichten, die bei jedem Öffnen des Hubs zusammen erscheinen. Gleiche Form wie content/en/notice.mjs.
export default {
  tag: 'Vom QM-Team, {d}', t: 'Gerade wichtig', see: 'Zur Checkliste', go: 'Zum Beitrag', ok: 'Verstanden', last: '**Sieh dir bitte alle Bereiche dieses Hubs an**, vor der Arbeit und währenddessen.', foot: 'Diese Nachricht erscheint bei jedem Öffnen des Hubs.',
  items: {
    'gpt-mode': {
      t: 'Neu: Kein Shopping Research? Nimm normales GPT', d: 'Bei zwei Modellen hält dich das **nicht mehr auf**. Sieh dir die Antwort von GPT an:',
      do: [{ t: '**Schick zuerst** `/shoppingresearch` in einem neuen GPT-Chat. **Grüner Chip** in der Antwort? Dann nimm Shopping Research.' }, { t: '**Kein grüner Chip?** Mach in normalem GPT weiter, mit **Astra 6.3** oder deiner höchsten Astra-Version.' }, { t: '**Gib an, was du benutzt hast**, im neuen Feld `GPT Run Mode`. [So geht es, mit zwei Clips](gpt)' }]
    },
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
      t: 'Vorerst keine Aufgaben mit zwei Modellen', d: 'Das sind die Aufgaben mit Neon und GPT. Sie sind für eine Weile abgeschaltet und nicht mehr in der Warteschlange.',
      now: 'Im Moment: keine Aufgaben mit zwei Modellen', nowD: 'Sie sind für eine Weile abgeschaltet. Du hast noch eine offen, und Neon geht nicht?', what: 'Das kannst du tun'
    }
  }
};
