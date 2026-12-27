// Die Nachrichten, die bei jedem Öffnen des Hubs zusammen erscheinen. Gleiche Form wie content/en/notice.mjs.
export default {
  tag: 'Vom QM-Team, {d}', t: 'Gerade wichtig', go: 'Zum Beitrag', ok: 'Verstanden', last: '**Sieh dir bitte alle Bereiche dieses Hubs an**, vor der Arbeit und währenddessen.', foot: 'Diese Nachricht erscheint bei jedem Öffnen des Hubs, bis alles behoben ist.',
  items: {
    'critical-error': {
      t: '„Critical“-Fehler in Schritt 9', d: 'Die Seite `Comparative Ratings` kann diesen Fehler zeigen:',
      known: 'Das Team hat ihn den Admins gemeldet. Bis er behoben ist:',
      do: [{ t: '**Lass deine Aufgabe auf Pause**, auch wenn die geschützte Pausenzeit vorbei ist.' }, { t: '**Ist deine Aufgabe deswegen abgelaufen?** Schreib **einem** QM im Chat und nenn deine **Aufgaben-ID**. [Wer ist gerade da?](qm-team)' }],
      now: 'Im Moment: ein bekannter „Critical“-Fehler in Schritt 9', nowD: 'Du bekommst ihn auch? Lass deine Aufgabe auf Pause, auch wenn die geschützte Pausenzeit vorbei ist.', what: 'Was du tun kannst'
    },
    'sent-back': {
      t: 'Warum Aufgaben zurückkommen', d: 'Die meisten Aufgaben, die nach den ersten Prüfungen zurückkamen, hatten einen dieser neun Fehler. **Prüf sie, bevor du anfängst und bevor du abschickst.** [Alle neun im Detail](checklist)'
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
