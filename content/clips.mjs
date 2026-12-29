// The walkthrough, cut into short clips. This one file is the cut list (scripts/clips.mjs makes the videos from it) and
// the subtitles (scripts/build.mjs works out when each line shows).
//
// clip:  { id, poster: seconds into the clip for its still picture, parts: [part, …] }
// part:  [ sound, picture, English, German, Korean ]
//   sound    seconds of the original recording to keep, [from, to] or several: [[from, to], [from, to]]
//   picture  'scene:<name>'  one of the drawn scenes (scripts/scenes.mjs)
//            [view, at]      a still of the recording at that second
//            [view, 'play', from]  the recording itself, from that second
//            [view, …, scroll]  for a view with thumbs: how far its page is scrolled, in pixels, or a list of
//                            [picture, pixels] while it moves (20 pictures a second)
// view:  what to show of the 3972 × 2160 picture: box [x, y, width, height], covers [x, y, width, height, words] (areas
//        painted over, saying what they hide), ring (an outline), thumbs [x, y, drawing, width, height] (small drawn
//        screenshots over the ones that were uploaded while recording, where they sit before the page is scrolled) and
//        pane [x, y, width, height] (the part of the picture that scrolls)
// size:  a clip's own width and height, when its pages have another shape than 16:9
//
// Left out on purpose: the pages with real logins, the real scenario and the real chat (drawn scenes stand in for them),
// the names of test models in Gemini's picker (covered), the screenshots uploaded while recording (drawn ones stand in for
// them), long pauses, and the passage at 6:06 to 6:27 about exporting the chat or asking the model for a PDF. The
// guidelines ask for a real screenshot there, not an export, and a question to the model would count as one of the five
// messages.
export const SOURCE = { w: 3972, h: 2160 };
export const VIEWS = {
  page: { box: [1125, 196, 1700, 640] },
  rules2: { box: [1125, 1010, 1700, 956] },
  gemini: { box: [1490, 650, 1500, 844], covers: [[2284, 1044, 396, 68, 'test model']] },
  picker: { box: [1560, 972, 2080, 1170], covers: [[2284, 1034, 446, 1018, 'other test models']] },
  sidebar: { box: [0, 0, 1500, 844], ring: [14, 102, 492, 64] },
  shots: { box: [1125, 190, 1700, 956] },
  uploaded: { box: [1125, 190, 1700, 956], pane: [1125, 204, 1700, 942], thumbs: [[1837, 430, 'gemini', 277, 165], [1175, 620, 'gemini', 276, 166], [1945, 1096, 'chat', 62, 167], [1174, 1287, 'chat', 62, 167], [1837, 1761, 'gpt', 277, 165]] },
  shots2: { box: [1125, 190, 1700, 956], ring: [1146, 502, 1662, 250] },
  files: { box: [1125, 196, 1700, 420] },
  link: { box: [1125, 196, 1700, 1140], covers: [[1176, 496, 900, 48, 'the link from the Share button'], [1176, 1060, 900, 48, 'the link from the Share button']] },
  recording: { box: [1125, 196, 1700, 1140], covers: [[1176, 946, 900, 48, 'the link from the Share button']] },
  rate: { box: [1125, 196, 1700, 1200] },
  done: { box: [1412, 700, 1134, 800] }
};
/* The upload page moves in one place: from the first upload field to the next ones. */
const MOVES = [[0, 27], [21, 30], [22, 62], [23, 305], [24, 467], [25, 651], [26, 699], [27, 767], [28, 772], [29, 773], [34, 775], [35, 773], [37, 772], [39, 776], [40, 779], [41, 780], [43, 779], [44, 776], [45, 773], [47, 772]];
export const CLIPS = [
  { id: 'overview', poster: 1, parts: [
    [[0.4, 3.35], 'scene:title', 'Hey everyone, welcome to the Honeycomb task walkthrough.', 'Hallo zusammen und willkommen zum Honeycomb-Rundgang durch eine Aufgabe.', '안녕하세요. Honeycomb 작업 안내 영상입니다.'],
    [[3.72, 8.72], 'scene:title', 'Today we go through a task from start to finish: the assigned scenario, the model setup,', 'Heute gehen wir eine Aufgabe von Anfang bis Ende durch: das Szenario, das Einrichten der Modelle,', '오늘은 작업 하나를 처음부터 끝까지 살펴봅니다. 배정된 시나리오, 모델 설정,'],
    [[8.72, 13.15], 'scene:title', 'the conversation, collecting the evidence and the comparative evaluation.', 'die Unterhaltung, das Sammeln der Nachweise und die vergleichende Bewertung.', '대화 진행, 증빙 자료 모으기, 비교 평가 순서입니다.'],
    [[13.62, 16.7], 'scene:types', 'For today’s demonstration, we look at a two-way task.', 'Heute zeigen wir eine Aufgabe mit zwei Modellen.', '오늘은 두 모델을 비교하는 작업으로 보여 드립니다.'],
    [[17.08, 22.85], 'scene:types', 'Some of you may get a three-way task instead, so I’ll point out the differences along the way.', 'Manche bekommen stattdessen eine Aufgabe mit drei Modellen. Auf die Unterschiede weise ich unterwegs hin.', '세 모델을 비교하는 작업을 받는 분도 있어서, 다른 점은 중간중간 짚어 드리겠습니다.'],
    [[41.62, 46.78], 'scene:types', 'On the first page, we have an overview of our assigned task, including the target market,', 'Auf der ersten Seite steht ein Überblick über unsere Aufgabe: der Zielmarkt,', '첫 페이지에는 배정된 작업의 개요가 있습니다. 대상 시장,'],
    [[47.78, 50.34], 'scene:types', 'the models we are comparing and the project requirements.', 'die Modelle, die wir vergleichen, und die Anforderungen des Projekts.', '비교할 모델, 프로젝트 요건이 나와 있습니다.'],
    [[50.94, 56.05], 'scene:types-two', 'A two-way task compares Gemini Neon with Task active against GPT Shopping Research.', 'Zwei Modelle heißt: Gemini Neon mit aktivem Task gegen GPT Shopping Research.', '두 모델 작업은 Task를 켠 Gemini Neon과 GPT Shopping Research를 비교합니다.'],
    [[56.54, 59.88], 'scene:types-three', 'A three-way task compares Gemini Agent, Dots and Muse.', 'Drei Modelle heißt: Gemini Agent, Dots und Muse.', '세 모델 작업은 Gemini Agent, Dots, Muse를 비교합니다.'],
    [[59.9, 64.3], 'scene:same-prompt', 'Each model must receive the exact same native initial prompt, in a fresh conversation.', 'Jedes Modell bekommt genau denselben nativen ersten Prompt, in einer neuen Unterhaltung.', '모든 모델에 똑같은 원어 첫 프롬프트를, 새 대화에서 보내야 합니다.'],
    [[64.8, 71.25], 'scene:turns', 'We have a maximum of five user turns per model, and we can stop earlier if the user’s goal is achieved.', 'Pro Modell sind höchstens fünf Nachrichten erlaubt. Ist das Ziel früher erreicht, hören wir früher auf.', '모델마다 메시지는 최대 다섯 개입니다. 사용자의 목표가 이루어지면 더 일찍 멈춰도 됩니다.'],
    [[71.68, 77.05], ['rules2', 'play', 71.7], 'You’ll also find the evidence requirements and the evaluation criteria here. More on those later.', 'Hier stehen auch die Anforderungen an die Nachweise und die Bewertungskriterien. Dazu später mehr.', '증빙 자료 요건과 평가 기준도 여기 있습니다. 자세한 내용은 뒤에서 다룹니다.']
  ] },
  { id: 'accounts', poster: 4, parts: [
    [[79.42, 80.92], 'scene:acc-main', 'Accounts and subscriptions.', 'Konten und Abos.', '계정과 구독입니다.'],
    [[81.36, 83.98], 'scene:acc-main', 'Next, we have our assigned Google demo accounts.', 'Als Nächstes kommen die zugewiesenen Google-Demokonten.', '다음은 배정된 Google 데모 계정입니다.'],
    [[85.18, 88.18], 'scene:acc-main', 'As you see here, for Gemini, always use the main account first,', 'Für Gemini gilt: immer zuerst das Hauptkonto,', 'Gemini에는 항상 기본(main) 계정을 먼저 쓰고,'],
    [[88.18, 91.02], 'scene:acc-backup', 'and only use the backup if the main account cannot log in.', 'und das Ersatzkonto nur, wenn sich das Hauptkonto nicht anmelden lässt.', '기본 계정으로 로그인이 안 될 때만 예비(backup) 계정을 씁니다.'],
    [[91.58, 94.5], 'scene:acc-own', 'For non-Google models, use your personal account.', 'Für alle Modelle, die nicht von Google sind, nimmst du dein eigenes Konto.', 'Google 이외의 모델에는 본인 계정을 쓰세요.'],
    [[94.5, 98.88], 'scene:acc-money', 'If a subscription is required, follow the reimbursement process outlined here.', 'Ist ein Abo nötig, folge der hier beschriebenen Erstattung.', '구독이 필요하면 여기 안내된 환급 절차를 따르세요.'],
    [[100.95, 104.15], 'scene:acc-money', 'Payment processing may take around seven days.', 'Die Bearbeitung kann rund sieben Tage dauern.', '지급 처리에는 7일 정도 걸릴 수 있습니다.']
  ] },
  { id: 'evidence', poster: 3, size: [1600, 602], parts: [
    [[107.4, 111.82], ['page', 'play', 107.5], 'Evidence requirements. This page explains what evidence we need for every model:', 'Die Nachweise. Diese Seite erklärt, was wir für jedes Modell brauchen:', '증빙 자료 요건입니다. 모델마다 필요한 자료를 설명하는 페이지입니다.'],
    [[112.22, 117.25], ['page', 'play', 112.2], 'a selection screenshot, a conversation screenshot, and either a shareable conversation link', 'einen Screenshot der Auswahl, einen Screenshot der Unterhaltung und entweder einen Freigabelink', '선택 화면 스크린샷, 대화 스크린샷, 그리고 대화 공유 링크.'],
    [[117.78, 120.42], ['page', 'play', 117.8], 'or a full screen recording when sharing is unavailable.', 'oder, wenn Teilen nicht geht, eine vollständige Bildschirmaufnahme.', '공유가 안 되면 전체 화면 녹화를 올립니다.'],
    [[121, 123.95], ['page', 'play', 121], 'We’ll show later where these are collected and uploaded.', 'Wo du sie sammelst und hochlädst, zeigen wir später.', '어디에서 모으고 올리는지는 뒤에서 보여 드립니다.']
  ] },
  { id: 'scenario', poster: 10, parts: [
    [[125.85, 129.1], 'scene:sc-all', 'Assigned scenario. Now we’re getting into our actual task.', 'Das Szenario. Jetzt geht es an die eigentliche Aufgabe.', '배정된 시나리오입니다. 이제 실제 작업으로 들어갑니다.'],
    [[129.1, 133.35], 'scene:sc-goal', 'Start with the user’s goal, so you understand what they are trying to accomplish.', 'Lies zuerst das Ziel des Nutzers, damit du verstehst, was erreicht werden soll.', '먼저 사용자의 목표를 읽고 무엇을 이루려는지 파악하세요.'],
    [[136.7, 140.25], 'scene:sc-prompt', 'The initial native prompt is what we copy and send, exactly as written.', 'Den nativen ersten Prompt kopieren und senden wir genau so, wie er dasteht.', '원어 첫 프롬프트는 적힌 그대로 복사해서 보냅니다.'],
    [[143.18, 145.7], 'scene:sc-follow', 'Use the suggested follow-ups naturally, as needed.', 'Die vorgeschlagenen Folgefragen nutzt du natürlich und nur bei Bedarf.', '추천 후속 질문은 필요할 때 자연스럽게 쓰세요.'],
    [[147.1, 151.65], 'scene:sc-follow', 'We don’t need to send every follow-up if the user’s goal has already been achieved.', 'Ist das Ziel schon erreicht, müssen wir nicht jede Folgefrage senden.', '목표가 이미 이루어졌다면 후속 질문을 모두 보낼 필요는 없습니다.'],
    [[152.36, 156.15], 'scene:sc-files', 'Always check both the attachment links and the required artifacts.', 'Prüfe immer beides: Attachment links und Required artifacts.', 'Attachment links와 Required artifacts를 항상 둘 다 확인하세요.'],
    [[157.28, 161.95], 'scene:sc-files', 'If the links are blank but files are listed, prepare realistic synthetic substitutes.', 'Sind die Links leer, aber Dateien aufgeführt, erstelle realistische Ersatzdateien.', '링크는 비어 있는데 파일이 적혀 있으면, 그럴듯한 가상 파일을 준비하세요.'],
    [[162.5, 165.85], 'scene:sc-rubric', 'The reference rubric is used to evaluate the results afterwards,', 'Die Reference rubric hilft dir danach beim Bewerten der Ergebnisse,', 'Reference rubric은 나중에 결과를 평가할 때 쓰는 것이지,'],
    [[168.32, 170.62], 'scene:sc-rubric', 'and not to guide the model toward a particular answer.', 'nicht dabei, das Modell zu einer bestimmten Antwort zu lenken.', '모델을 특정한 답으로 이끌기 위한 것이 아닙니다.'],
    [[171.35, 174.65], 'scene:sc-trace', 'We also leave all traceability information unchanged.', 'Auch alle Angaben unter Traceability bleiben unverändert.', 'Traceability 정보도 그대로 둡니다.']
  ] },
  { id: 'files', poster: 12, size: [1600, 396], parts: [
    [[181.5, 182.88], ['files', 'play', 182], 'File safety acknowledgment.', 'Die Bestätigung zur Dateisicherheit.', '파일 안전 확인입니다.'],
    [[183.36, 188.2], ['files', 'play', 183.4], 'Before you go on, confirm that the input files contain no real sensitive information.', 'Bestätige zuerst, dass die Dateien keine echten sensiblen Daten enthalten.', '계속하기 전에 입력 파일에 실제 민감 정보가 없는지 확인하세요.'],
    [[188.82, 192.5], ['files', 'play', 189.4], 'If your task needs no input files, select the “no input files” option.', 'Braucht deine Aufgabe keine Dateien, wähle die Option ohne Dateien.', '입력 파일이 필요 없는 작업이면 “입력 파일 없음” 옵션을 고르세요.'],
    [[[194.6, 196.5], [196.86, 200.08]], ['files', 'play', 195.2], 'Otherwise, confirm that you checked the files and prepared safe substitutes where needed.', 'Sonst bestätigst du, dass du die Dateien geprüft und, wo nötig, sichere Ersatzdateien erstellt hast.', '그 밖에는 파일을 확인했고, 필요한 경우 안전한 가상 파일을 준비했다고 표시하세요.'],
    [[200.55, 205.2], ['files', 'play', 200.6], 'We also need to protect personal or confidential information in our screenshots and recordings.', 'Auch in Screenshots und Aufnahmen schützen wir persönliche und vertrauliche Daten.', '스크린샷과 녹화에 나오는 개인 정보와 기밀 정보도 보호해야 합니다.']
  ] },
  { id: 'setup', poster: 2, parts: [
    [[[23.96, 25.36], [25.86, 28.62]], 'scene:neon', 'Neon is currently unavailable throughout this walkthrough,', 'Neon ist in diesem Rundgang gerade nicht verfügbar.', '이 영상을 찍을 때는 Neon을 쓸 수 없었습니다.'],
    [[28.62, 31.98], 'scene:neon', 'so I’ll show the workflow without completing a live Gemini run.', 'Deshalb zeige ich den Ablauf ohne einen echten Durchlauf mit Gemini.', '그래서 Gemini를 실제로 실행하지 않고 순서만 보여 드립니다.'],
    [[32.46, 38.55], 'scene:neon', 'If this happens in a real task, contact the project team. Don’t switch to another model.', 'Passiert dir das in einer echten Aufgabe, melde dich beim Projektteam. Nimm kein anderes Modell.', '실제 작업에서 이런 일이 생기면 다른 모델로 바꾸지 말고 프로젝트 팀에 연락하세요.'],
    [[219.08, 224.28], ['gemini', 245], 'For a two-way task, we need to select Neon and activate Task with the Chat / Task control.', 'Bei zwei Modellen wählen wir Neon und schalten Task über Chat / Task ein.', '두 모델 작업에서는 Neon을 선택하고 Chat / Task 버튼에서 Task를 켜야 합니다.'],
    [[224.9, 228.5], ['gemini', 'play', 225.1], 'Once you’ve signed into your demo account, you select Task.', 'Sobald du mit dem Demokonto angemeldet bist, wählst du Task.', '데모 계정으로 로그인한 뒤 Task를 선택합니다.'],
    [[229.42, 231.15], ['picker', 'play', 229.9], 'And then you must select Neon as well.', 'Danach musst du auch Neon auswählen.', '그다음 Neon도 반드시 선택해야 합니다.'],
    [[231.92, 236.55], ['picker', 'play', 232], 'It’s not available for this account at the moment, so I’ll show this with a different one.', 'Für dieses Konto ist es gerade nicht verfügbar, darum zeige ich es mit einem anderen.', '지금 이 계정에서는 쓸 수 없어서 다른 것으로 보여 드리겠습니다.'],
    [[[237.12, 238.52], [239.94, 240.66], [241.1, 241.85]], 'scene:neon', 'Always remember: Neon is the correct model to choose.', 'Denk immer daran: Neon ist das richtige Modell.', '꼭 기억하세요. 골라야 할 모델은 Neon입니다.'],
    [[[243.04, 245.6], [246.2, 248.1]], ['sidebar', 245], 'In a three-way task, use Gemini Agent instead: the Agent in Gemini’s sidebar.', 'Bei drei Modellen nimmst du stattdessen Gemini Agent: den Agent in der Seitenleiste von Gemini.', '세 모델 작업에서는 그 대신 Gemini 사이드바에 있는 Agent, 즉 Gemini Agent를 씁니다.'],
    [[251.96, 256.95], 'scene:neon', 'In real tasks, don’t substitute another model, and don’t pretend that you completed the run.', 'Nimm in echten Aufgaben kein anderes Modell, und tu nicht so, als hättest du den Durchlauf gemacht.', '실제 작업에서는 다른 모델로 대신하거나, 하지 않은 실행을 한 것처럼 꾸미지 마세요.']
  ] },
  { id: 'selection', poster: 16, parts: [
    [[[260.7, 263.5], [264.86, 266.32]], ['shots', 'play', 219.2], 'In this section, you provide screenshots for all models.', 'In diesem Abschnitt lädst du Screenshots für alle Modelle hoch.', '이 단계에서는 모든 모델의 스크린샷을 올립니다.'],
    [[[267.8, 268.6], [269.2, 272.26]], ['shots', 222], 'For the Gemini task, for example, you have a selection screenshot.', 'Für Gemini Task gibt es zum Beispiel den Screenshot der Auswahl.', '예를 들어 Gemini Task에는 선택 화면 스크린샷이 있습니다.'],
    [[[272.3, 273.12], [275.12, 276.12], [277.8, 278.62]], ['gemini', 'play', 276.3], 'You must select the appropriate model, and Task.', 'Du musst das passende Modell auswählen, und Task.', '알맞은 모델과 Task를 선택해야 합니다.'],
    [[280.06, 284.32], ['picker', 'play', 280.6], 'So this would be Neon. Just for the demonstration, we’ll have Flash for now.', 'Das wäre also Neon. Nur zur Demonstration nehmen wir hier Flash.', '원래는 Neon이어야 합니다. 여기서는 시연을 위해 Flash로 두겠습니다.'],
    [[285, 288.42], 'scene:neon-shot', 'Then you take a screenshot of this page,', 'Dann machst du einen Screenshot von dieser Seite,', '그런 다음 이 페이지를 스크린샷으로 찍습니다.'],
    [[288.9, 291.12], 'scene:neon-shot', 'with the address bar, if possible.', 'wenn möglich mit der Adresszeile.', '가능하면 주소창도 함께 나오게 하세요.'],
    [[[292.2, 294.52], [295.2, 296.08], [297.44, 298.12]], ['uploaded', 'play', 293.7], 'And you upload that screenshot into this field.', 'Diesen Screenshot lädst du in dieses Feld hoch.', '그리고 그 스크린샷을 이 칸에 올립니다.']
  ] },
  { id: 'conversation', poster: 38, parts: [
    [[299, 301.58], ['shots2', 222], 'The second one is a conversation screenshot.', 'Der zweite ist der Screenshot der Unterhaltung.', '두 번째는 대화 스크린샷입니다.'],
    [[[303.76, 304.52], [306.04, 311.55]], ['shots2', 222], 'It must show the same Gemini Neon Task conversation as the share link or the uploaded recording,', 'Er zeigt dieselbe Unterhaltung mit Gemini Neon und Task wie der Freigabelink oder die Aufnahme,', '공유 링크나 업로드한 녹화와 같은 Gemini Neon Task 대화여야 합니다.'],
    [[311.55, 316.5], ['shots2', 222], 'with a user prompt, a reply and uncropped controls that show Neon with Task on.', 'mit einem Prompt, einer Antwort und nicht abgeschnittenen Bedienelementen: Neon, Task an.', '프롬프트, 답변, 그리고 Neon과 켜진 Task가 잘리지 않고 보여야 합니다.'],
    [[318.1, 320.3], ['shots2', 222], 'Chat and the sidebar Agent do not count.', 'Chat und der Agent in der Seitenleiste zählen nicht.', 'Chat과 사이드바 Agent는 인정되지 않습니다.'],
    [[320.36, 326.3], ['shots2', 222], 'Wrong model or mode? Run it again from the exact native first prompt, and replace that run’s screenshots and evidence.', 'Falsches Modell oder falscher Modus? Wiederhole den Durchlauf mit dem exakten ersten Prompt und ersetze Screenshots und Nachweise.', '모델이나 모드가 틀렸다면 원어 첫 프롬프트 그대로 다시 실행하고, 그 실행의 스크린샷과 증빙을 교체하세요.'],
    [[[326.78, 327.86], [328.2, 331.3], [332.56, 333.72]], ['shots2', 222], 'Keep the controls readable, and redact unrelated personal details without hiding the identity.', 'Halte die Bedienelemente lesbar. Schwärze Privates, aber nicht, was das Modell zeigt.', '화면 버튼은 읽을 수 있게 두고, 관련 없는 개인 정보만 가리세요. 모델 표시는 가리면 안 됩니다.'],
    [[[337.2, 338.52], [339.56, 341.45]], 'scene:chat-first', 'This is what it looks like after you send your initial prompt,', 'So sieht es aus, nachdem du den ersten Prompt gesendet hast,', '첫 프롬프트를 보내면 이런 모습입니다.'],
    [[[342.9, 343.78], [344.14, 345.58]], 'scene:chat-prompt', 'verbatim from the page before.', 'wortwörtlich von der Seite davor.', '앞 페이지의 프롬프트를 글자 그대로 보냈습니다.'],
    [[353.34, 357.78], 'scene:chat-all', 'Then you carry on the conversation naturally, up to five turns.', 'Dann führst du die Unterhaltung natürlich weiter, mit höchstens fünf Nachrichten.', '그다음 자연스럽게 대화를 이어 가되, 메시지는 최대 다섯 개입니다.'],
    [[[358.96, 360.42], [361.12, 363.12], [364.46, 365.24]], 'scene:chat-shot', 'Once you’re done, you take a screenshot of the whole page.', 'Wenn du fertig bist, machst du einen Screenshot der ganzen Seite.', '끝나면 페이지 전체를 스크린샷으로 찍습니다.'],
    [[[389.32, 391.2], [391.98, 393.28]], ['uploaded', 'play', 389.6], 'You upload it into this field.', 'Den lädst du in dieses Feld hoch.', '그것을 이 칸에 올립니다.'],
    [[398.1, 401.08], ['uploaded', 'play', 398.1, MOVES], 'And then you repeat those steps for the other models as well.', 'Diese Schritte wiederholst du für die anderen Modelle.', '다른 모델도 같은 순서로 반복합니다.'],
    [[401.94, 403.2], ['uploaded', 401, 772], 'Once that is done, you click Next.', 'Danach klickst du auf Next.', '다 되면 Next를 누르세요.']
  ] },
  { id: 'link', poster: 3, size: [1600, 1072], parts: [
    [[407.95, 411.88], ['link', 409], 'This is for the shareable conversation link, if the model offers one.', 'Hier geht es um den Freigabelink, falls das Modell einen anbietet.', '모델에서 대화 공유 링크를 만들 수 있을 때 쓰는 페이지입니다.'],
    [[[412.56, 415.42], [418.18, 419.16]], ['link', 'play', 413], 'You click Share, and put the URL in this field.', 'Du klickst auf Teilen und fügst die URL in dieses Feld ein.', '공유를 누르고 만들어진 주소를 이 칸에 넣으세요.'],
    [[419.6, 421.88], ['link', 'play', 419.7], 'If no shareable link is available,', 'Gibt es keinen Freigabelink,', '공유 링크를 만들 수 없으면,'],
    [[[422.78, 424.68], [425.74, 427.02]], ['recording', 'play', 424.6], 'please upload a screen recording here,', 'lade hier bitte eine Bildschirmaufnahme hoch,', '여기에 화면 녹화를 올려 주세요.'],
    [[428.66, 432.6], ['recording', 'play', 428.7], 'of the complete conversation that you ran.', 'und zwar von der gesamten Unterhaltung.', '대화 전체가 담긴 녹화여야 합니다.'],
    [[434.32, 436.05], ['link', 'play', 434.4], 'Once that is done for both models, click Next.', 'Ist das für beide Modelle erledigt, klicke auf Next.', '두 모델 모두 끝나면 Next를 누르세요.']
  ] },
  { id: 'ratings', poster: 8, size: [1600, 1130], parts: [
    [[439.7, 442.4], ['rate', 'play', 439.8], 'You then have a two-way side-by-side preference.', 'Jetzt kommt die Präferenz: beide Modelle im direkten Vergleich.', '이제 두 모델을 나란히 비교해 선호도를 고릅니다.'],
    [[[443.32, 444.48], [447.44, 450.24]], ['rate', 'play', 443.4], 'You decide which model is better, or if it’s a tie.', 'Du entscheidest, welches Modell besser ist oder ob es unentschieden steht.', '어느 모델이 더 나은지, 아니면 비슷한지 정하세요.'],
    [[[451.12, 451.68], [452.02, 453.08], [454.06, 455.46], [455.86, 458.25]], ['rate', 'play', 451.2], 'The guidelines explain what counts as a tie and what counts as better.', 'In den Richtlinien steht, was als unentschieden und was als besser gilt.', '무엇이 비슷한 것이고 무엇이 더 나은 것인지는 가이드라인에서 확인하세요.'],
    [[459.92, 462.18], ['rate', 'play', 460], 'Then select the Task Outcome.', 'Wähle dann das Task Outcome.', '그다음 Task Outcome을 고르세요.'],
    [[462.95, 466.35], ['rate', 'play', 463], 'Was the goal met? Was it partially met, or did it fail?', 'Wurde das Ziel erreicht, teilweise erreicht oder verfehlt?', '목표를 이루었나요, 일부만 이루었나요, 아니면 실패했나요?'],
    [[[467.62, 468.32], [468.82, 469.92]], ['rate', 'play', 468], 'For the primary driver,', 'Beim Primary Driver', 'Primary Driver에는'],
    [[471.1, 476.12], ['rate', 'play', 471.1], 'name the main problem when Task did not win outright, or its outcome is not “Goal met well”.', 'nennst du das Hauptproblem, wenn Task nicht klar gewonnen hat oder das Ergebnis nicht „Goal met well“ ist.', 'Task가 확실히 이기지 못했거나 결과가 “Goal met well”이 아닐 때, 가장 큰 문제를 고르세요.'],
    [[477.62, 480.22], ['rate', 'play', 477.4], 'Select the category that fits.', 'Wähle die passende Kategorie.', '맞는 항목을 선택하세요.'],
    [[483.86, 485.56], ['rate', 'play', 483.9], 'Then you can select a secondary driver,', 'Danach kannst du einen Secondary Driver wählen,', '그다음 Secondary Driver를 고를 수 있습니다.'],
    [[486.06, 488.34], ['rate', 'play', 486.1], 'or leave it blank for a clean win.', 'oder du lässt ihn bei einem klaren Sieg leer.', '흠 없이 이겼다면 비워 두세요.'],
    [[[490.86, 492.68], [493.2, 495.58]], ['rate', 'play', 491], 'It’s okay to have just one. A secondary driver may not always apply.', 'Nur einer ist auch in Ordnung. Einen zweiten gibt es nicht immer.', '하나만 골라도 괜찮습니다. 두 번째 문제가 항상 있는 것은 아닙니다.'],
    [[496.82, 500.6], ['rate', 'play', 496.9], 'Then you write two to four concrete sentences:', 'Dann schreibst du zwei bis vier konkrete Sätze:', '그런 다음 구체적인 문장을 두 개에서 네 개 씁니다.'],
    [[500.6, 503.98], ['rate', 'play', 500.6], 'why the winner won or why they tied, and what held Task back.', 'warum der Gewinner gewonnen hat oder warum es unentschieden steht, und was Task gefehlt hat.', '이긴 모델이 왜 이겼는지, 또는 왜 비슷한지, 그리고 Task에 무엇이 부족했는지요.'],
    [[[505.2, 508.06], [509.28, 510.82]], ['rate', 'play', 505.3], 'Note stall times, exact errors and broken deliverables, where relevant.', 'Nenne Wartezeiten, genaue Fehler und kaputte Dateien, wo es wichtig ist.', '해당된다면 멈춘 시간, 정확한 오류, 깨진 결과물도 적으세요.'],
    [[[511.5, 512.45], [515.84, 519.3]], ['done', 516.5], 'Once all the steps are completed, you can submit your task.', 'Sind alle Schritte erledigt, kannst du deine Aufgabe abschicken.', '모든 단계가 끝나면 작업을 제출할 수 있습니다.']
  ] }
];

// The guide clips: short, without sound, and drawn from the first picture to the last (scripts/guides.mjs films the hub's own
// drawings). No real account, chat or task is in them. The words in the picture are the apps' own, so one film fits all three
// languages.
// part:  [ seconds, the scene in scripts/film.mjs, English, German, Korean ]
export const GUIDES = [
  { id: 'gpt-astra', poster: 17, parts: [
    [3, 'new', 'Open a new, empty GPT chat. Keep the sidebar open.', 'Öffne einen neuen, leeren GPT-Chat. Lass die Seitenleiste offen.', '비어 있는 새 GPT 대화를 여세요. 사이드바는 열어 두세요.'],
    [6.4, 'pick', 'Choose the model yourself: click its name, then the line with the arrow, then GPT-6.3 Astra.', 'Wähl das Modell selbst: Klick auf seinen Namen, dann auf die Zeile mit dem Pfeil, dann auf GPT-6.3 Astra.', '모델을 직접 고르세요. 모델 이름, 화살표가 있는 줄, GPT-6.3 Astra를 차례로 누르세요.'],
    [4.4, 'command', 'Now type /shoppingresearch, without your prompt, and send it.', 'Tipp jetzt /shoppingresearch ein, ohne deinen Prompt, und schick es ab.', '이제 프롬프트 없이 /shoppingresearch만 입력해서 보내세요.'],
    [6, 'instant', 'Look at the model again. GPT may have switched to Instant by itself. Then the task gets sent back, even with the green chip.', 'Sieh noch einmal auf das Modell. GPT kann von selbst auf Instant wechseln. Dann kommt die Aufgabe zurück, auch mit grünem Chip.', '모델을 다시 보세요. GPT가 저절로 Instant로 바뀌었을 수 있습니다. 그러면 초록색 칩이 있어도 작업이 반려됩니다.'],
    [6, 'again', 'It says Instant? Choose GPT-6.3 Astra again, the same way.', 'Da steht Instant? Wähl GPT-6.3 Astra noch einmal, genauso wie vorher.', 'Instant라고 나오나요? 같은 방법으로 GPT-6.3 Astra를 다시 고르세요.'],
    [5, 'shot', 'Take the selection screenshot now, before the first prompt. The green chip and Astra are both in it.', 'Mach jetzt den Screenshot der Auswahl, vor dem ersten Prompt. Der grüne Chip und Astra sind beide im Bild.', '첫 프롬프트를 보내기 전에 지금 선택 화면 스크린샷을 찍으세요. 초록색 칩과 Astra가 모두 나와야 합니다.'],
    [6, 'versus', 'Wrong: Shopping Research with Instant. Right: Shopping Research with Astra 6.3.', 'Falsch: Shopping Research mit Instant. Richtig: Shopping Research mit Astra 6.3.', '잘못된 예: Shopping Research와 Instant. 올바른 예: Shopping Research와 Astra 6.3.']
  ] },
  { id: 'gpt-chip', poster: 16.4, parts: [
    [3, 'new', 'Open a new, empty GPT chat.', 'Öffne einen neuen, leeren GPT-Chat.', '비어 있는 새 GPT 대화를 여세요.'],
    [6, 'pick', 'Choose GPT-6.3 Astra first.', 'Wähl zuerst GPT-6.3 Astra.', '먼저 GPT-6.3 Astra를 고르세요.'],
    [4.4, 'command', 'Type /shoppingresearch, without your prompt, and send it.', 'Tipp /shoppingresearch ein, ohne deinen Prompt, und schick es ab.', '프롬프트 없이 /shoppingresearch만 입력해서 보내세요.'],
    [6, 'chip', 'Look at GPT’s answer. A green chip beside “Shopping Research”? Then it’s on.', 'Sieh dir die Antwort von GPT an. Ein grüner Chip neben „Shopping Research“? Dann ist es an.', 'GPT의 답변을 보세요. “Shopping Research” 옆에 초록색 칩이 있나요? 그러면 켜진 것입니다.'],
    [4.4, 'ready', 'Check the model again. It still has to say 6.3 Astra. If not, choose it again.', 'Prüf das Modell noch einmal. Da muss immer noch 6.3 Astra stehen. Wenn nicht, wähl es noch einmal.', '모델을 다시 확인하세요. 여전히 6.3 Astra여야 합니다. 아니면 다시 고르세요.'],
    [4.4, 'shot', 'Take the selection screenshot now, with the chip and Astra in it.', 'Mach jetzt den Screenshot der Auswahl, mit dem Chip und Astra im Bild.', '지금 선택 화면 스크린샷을 찍으세요. 칩과 Astra가 모두 나와야 합니다.'],
    [6, 'prompt', 'Leave the form empty. Paste the first prompt into the message box, exactly as it is, and attach its files.', 'Lass das Formular leer. Füg den ersten Prompt genau so, wie er ist, ins Nachrichtenfeld ein und häng seine Dateien an.', '양식은 비워 두세요. 첫 프롬프트를 메시지 입력칸에 그대로 붙여 넣고 파일을 첨부하세요.'],
    [4.6, 'answer', 'Then go on with the next steps of your scenario.', 'Mach dann mit den nächsten Schritten deines Szenarios weiter.', '그다음 시나리오의 다음 단계로 계속하세요.'],
    [4.4, 'shot2', 'Take the conversation screenshot: first prompt, files, a piece of the answer, chip and Astra.', 'Mach den Screenshot der Unterhaltung: erster Prompt, Dateien, ein Stück der Antwort, Chip und Astra.', '대화 스크린샷을 찍으세요. 첫 프롬프트, 파일, 답변의 일부, 칩과 Astra가 보여야 합니다.'],
    [6, 'mode-chip', 'At the end, after Conversation Evidence, choose this in GPT Run Mode.', 'Wähl am Ende, nach Conversation Evidence, das hier in GPT Run Mode.', '마지막에 Conversation Evidence 다음, GPT Run Mode에서 이것을 고르세요.']
  ] },
  { id: 'gpt-regular', poster: 16.4, parts: [
    [3, 'new', 'Open a new, empty GPT chat.', 'Öffne einen neuen, leeren GPT-Chat.', '비어 있는 새 GPT 대화를 여세요.'],
    [6, 'pick', 'Choose GPT-6.3 Astra first, or the highest Astra version in your account.', 'Wähl zuerst GPT-6.3 Astra oder die höchste Astra-Version in deinem Konto.', '먼저 GPT-6.3 Astra를 고르세요. 없으면 계정에서 쓸 수 있는 가장 높은 Astra 버전을 고르세요.'],
    [4.4, 'command', 'Type /shoppingresearch, without your prompt, and send it.', 'Tipp /shoppingresearch ein, ohne deinen Prompt, und schick es ab.', '프롬프트 없이 /shoppingresearch만 입력해서 보내세요.'],
    [6, 'text', 'Only text comes back, without a green chip? Then Shopping Research isn’t on, whatever the text says.', 'Es kommt nur Text zurück, ohne grünen Chip? Dann ist Shopping Research nicht an, egal was im Text steht.', '초록색 칩 없이 글만 오나요? 글에 뭐라고 적혀 있든 Shopping Research는 켜지지 않은 것입니다.'],
    [4.6, 'text-ready', 'You go on with regular GPT. Check that the model still says 6.3 Astra.', 'Du machst mit normalem GPT weiter. Prüf, ob beim Modell immer noch 6.3 Astra steht.', '일반 GPT로 계속합니다. 모델이 여전히 6.3 Astra인지 확인하세요.'],
    [4.4, 'text-shot', 'Take the selection screenshot now, with Astra in it.', 'Mach jetzt den Screenshot der Auswahl, mit Astra im Bild.', '지금 선택 화면 스크린샷을 찍으세요. Astra가 나와야 합니다.'],
    [5.4, 'text-prompt', 'Paste the first prompt exactly as it is, and attach its files.', 'Füg den ersten Prompt genau so ein, wie er ist, und häng seine Dateien an.', '첫 프롬프트를 그대로 붙여 넣고 파일을 첨부하세요.'],
    [4.4, 'text-reply', 'Keep Astra for the whole run, and go on with the next steps.', 'Bleib den ganzen Durchlauf über bei Astra und mach mit den nächsten Schritten weiter.', '실행이 끝날 때까지 Astra를 유지하면서 다음 단계로 계속하세요.'],
    [6, 'mode-regular', 'At the end, after Conversation Evidence, choose this in GPT Run Mode.', 'Wähl am Ende, nach Conversation Evidence, das hier in GPT Run Mode.', '마지막에 Conversation Evidence 다음, GPT Run Mode에서 이것을 고르세요.']
  ] },
  { id: 'pay-rate', poster: 2.6, parts: [
    [5.4, 'pay-see', 'Look at your screen first. Is a page of Outlier open? It can show your pay rate.', 'Sieh dir zuerst deinen Bildschirm an. Ist eine Seite von Outlier offen? Dort kann dein Stundensatz stehen.', '먼저 화면을 보세요. Outlier 페이지가 열려 있나요? 거기에 시급이 나올 수 있습니다.'],
    [5.2, 'pay-close', 'Close it before you record or take a screenshot.', 'Schließ sie, bevor du etwas aufnimmst oder einen Screenshot machst.', '녹화하거나 스크린샷을 찍기 전에 닫으세요.'],
    [4.8, 'pay-shot', 'Only the window with the model belongs in the picture.', 'Nur das Fenster mit dem Modell gehört ins Bild.', '모델 창만 화면에 나와야 합니다.'],
    [6, 'pay-check', 'Never show your pay rate: not in a screenshot, not in a recording, not in a post or a call.', 'Zeig nie deinen Stundensatz: nicht im Screenshot, nicht in der Aufnahme, nicht im Beitrag und nicht im Call.', '시급은 절대 보여 주지 마세요. 스크린샷, 녹화, 게시글, 통화 어디에서도 안 됩니다.']
  ] }
];

/* When each line shows, in seconds: [[from, to, text], …] for one clip and language (0 en, 1 de, 2 ko). */
const spans = (s) => (typeof s === 'number' ? [[0, s]] : Array.isArray(s[0]) ? s : [s]);
/* A part lasts a whole number of pictures, so sound and picture never drift apart. */
export const FPS = 20;
/* A part of the second walkthrough can last a moment longer than its words (its sixth entry). */
export const lengthOf = (part) => Math.round((spans(part[0]).reduce((n, [a, b]) => n + b - a, 0) + (part[5] || 0)) * FPS) / FPS;
export const captions = (clip, k) => { let t = 0; return clip.parts.map((p) => { const a = t; t += lengthOf(p); return [+a.toFixed(2), +t.toFixed(2), p[2 + k]]; }); };
export const sizeOf = (clip) => clip.size || [1600, 900];
export const secondsOf = (clip) => +clip.parts.reduce((n, p) => n + lengthOf(p), 0).toFixed(2);
export { spans };

/* Screenshots from the recording (scripts/stills.mjs makes media/shots/<name>.webp from them): at which second, what part of
   the picture, and where its numbered markers sit, in percent of the finished picture. */
export const STILLS = {
  rules: { at: 50, box: [1125, 322, 1700, 700] },
  sidebar: { at: 245, box: [0, 0, 1000, 560], ring: [14, 102, 492, 64] },
  files: { at: 193.5, box: [1125, 196, 1700, 420], marks: [[93, 36.5], [32, 47], [11.5, 71.5]] },
  identity: { at: 222, box: [1125, 196, 1700, 1010], marks: [[27.5, 4.2], [28.5, 32.2], [31, 60.5]] },
  evidence: { at: 426.87, box: [1125, 196, 1700, 456], marks: [[31.5, 24.7], [20.5, 69.8]] },
  rating: { at: 440, box: [1125, 196, 1700, 1200] },
  done: { at: 516.5, box: [1412, 760, 1134, 560] }
};

/* Said in the recording, but silent in the clips (in the recording's own seconds): an old name for Gemini Agent. The subtitles
   say which model it is. */
export const QUIET = [[57.665, 58.6], [245.35, 246.2]];
