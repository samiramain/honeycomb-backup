// The second walkthrough: a task with two models from its first page to the last, recorded on 29 December and cut into short clips
// in the order of the task's own pages. This file is its cut list and its subtitles, like content/clips.mjs for the first one.
//
// clip:  { id, poster: seconds into the clip for its still picture, go: [pages of the hub that say more], parts: [part, …] }
//   go also works the other way round: those pages show a button that leads to the clip
// part:  [ sound, picture, English, German, Korean, a moment more ]
//   sound    seconds of the recording to keep, [from, to] or several: [[from, to], [from, to]]
//   picture  'page:<name>'   a page of the recording (PAGES below), at that second and under its covers
//            'hub:<name>'    the hub itself (HUB below), as it is when the clips are made
//            '<scene>'       one of the drawn scenes in scripts/film.mjs
//   a moment more: seconds of quiet after the words, where the picture has more to show than the sentence is long
//
// Left out on purpose: the pages with real logins, the real scenario and the real chats (drawn scenes stand in for them), names,
// addresses and other browser windows, long pauses, and what isn't right for everyone or has changed: Instant as an example of a
// model, how long a task may take, a rule about drivers that the guidelines word differently. The task's own pages still say that
// GPT with Shopping Research needs no choice of a model. That is older than the team's rule of 29 December, so the new rule is
// painted over those sentences.
export const SOURCE2 = { w: 1506, h: 856 };
const NEW1 = 'New: choose Astra 6.3 before the command, and check it again.', NEW2 = 'Never Instant, not even with the green chip.', JOURNEY = [303, 183, 92, 22], JOURNEY2 = [303, 694, 92, 23];
const SETUP = [[830, 366, 500, 25, NEW1], [206, 387, 514, 25, NEW2]], ALL = [146, 72, 1200];
/* at: the second of the recording. box: [x, y, width] of what to show, the height follows from the picture's shape. ring: what counts
   right now. covers: [x, y, width, height, words]. All in the recording's own pixels. */
export const PAGES = {
  's1-hub': { at: 10, box: [140, 72, 960], ring: [152, 172, 830, 98], covers: [[830, 554, 500, 25, NEW1], [206, 575, 514, 25, NEW2]] },
  s1: { at: 50, box: ALL, covers: SETUP }, 's1-gemini': { at: 50, box: ALL, ring: [190, 301, 1146, 42], covers: SETUP }, 's1-gpt': { at: 50, box: ALL, ring: [190, 347, 1146, 63], covers: SETUP },
  's1-shots': { at: 50, box: ALL, ring: [190, 414, 1146, 88], covers: SETUP }, 's1-google': { at: 50, box: ALL, ring: [190, 255, 1146, 42], covers: SETUP }, 's1-money': { at: 50, box: ALL, ring: [158, 564, 1178, 90], covers: SETUP },
  's2-command': { at: 180, box: ALL, ring: [190, 112, 810, 25], covers: [JOURNEY2] }, 's2-chip': { at: 180, box: ALL, ring: [190, 138, 960, 25], covers: [JOURNEY2] }, 's2-regular': { at: 180, box: ALL, ring: [190, 163, 1146, 65], covers: [JOURNEY2] }, 's2-prompt': { at: 180, box: ALL, ring: [190, 231, 1146, 42], covers: [JOURNEY2] },
  s3: { at: 201, box: ALL, covers: [JOURNEY] }, 's3-market': { at: 201, box: [140, 72, 860], ring: [156, 182, 350, 24], covers: [JOURNEY] }, 's3-models': { at: 201, box: ALL, ring: [158, 258, 1178, 85], covers: [JOURNEY] },
  's3-turns': { at: 201, box: ALL, ring: [190, 429, 1146, 42], covers: [JOURNEY] }, 's3-files': { at: 201, box: ALL, ring: [190, 474, 1146, 64], covers: [JOURNEY] },
  's3-rate': { at: 249, box: ALL, ring: [156, 72, 1180, 84] }, 's3-goal': { at: 249, box: [140, 86, 900], ring: [172, 210, 750, 74] },
  paused: { at: 341, box: [376, 180, 753] }, 'paused-go': { at: 341, box: [376, 180, 753], ring: [889, 520, 119, 32] },
  s5: { at: 356, box: ALL, covers: [[1084, 436, 240, 24, 'New: always Astra 6.3,'], [154, 457, 302, 24, 'also with the green chip.']] },
  's5-link': { at: 356, box: ALL, ring: [170, 232, 1166, 42], covers: [[1084, 436, 240, 24, 'New: always Astra 6.3,'], [154, 457, 302, 24, 'also with the green chip.']] }, 's5-record': { at: 356, box: ALL, ring: [170, 278, 1166, 42], covers: [[1084, 436, 240, 24, 'New: always Astra 6.3,'], [154, 457, 302, 24, 'also with the green chip.']] },
  s7: { at: 524, box: ALL }, 's7-open': { at: 530.5, box: ALL, ring: [156, 316, 1175, 112] }, 's7-yes': { at: 533, box: ALL, ring: [156, 474, 80, 30] },
  s8: { at: 943, box: ALL, covers: [[505, 530, 502, 25, 'New: Astra 6.3 has to be in it, also with the green chip.']] }, s9: { at: 950, box: ALL, ring: [160, 208, 400, 76] }, 's9-url': { at: 950, box: ALL, ring: [160, 320, 1180, 274] },
  s10: { at: 1041.5, box: ALL }, 's10-open': { at: 1044, box: [140, 190, 960], ring: [164, 396, 620, 66] },
  s11: { at: 1066, box: ALL }, 's11-better': { at: 1075, box: [140, 90, 900], ring: [168, 322, 420, 158] }, 's11-outcome': { at: 1097, box: [140, 236, 900], ring: [160, 460, 420, 98] }, 's11-driver': { at: 1108, box: [140, 230, 900], ring: [160, 382, 420, 224] },
  's11-comment': { at: 1142, box: ALL, ring: [158, 432, 1170, 268] }, 's11-end': { at: 1142, box: ALL }
};
/* route: the page of the hub. pan: where the picture goes while the words are said, and how many seconds that takes. hide: what is only
   there for a few days. */
export const HUB = {
  home: { route: 'home', hide: '.xmas', box: [0, 0, 1180], pan: [0, 600, 1180, 5] }, help: { route: 'troubleshooting', box: [0, 0, 1180] }, comment: { route: 'examples', box: [0, 0, 1180], pan: [0, 420, 1180, 3] }
};
/* Still pictures of the task's pages, for tasks with two models (scripts/walk.mjs makes media/shots/<name>.webp from them). box:
   [x, y, width, height]. marks: where the numbers sit, in percent of the finished picture. */
export const WALK_STILLS = {
  'two-rules': { at: 201, box: [146, 74, 1200, 656], covers: [JOURNEY] },
  'two-files': { at: 530.5, box: [146, 180, 1200, 416], marks: [[92.5, 48], [24.8, 56], [8.2, 74.4]] },
  'two-identity': { at: 537, box: [146, 72, 1200, 620], marks: [[29.4, 18.4], [27.6, 57.8], [20.6, 97]] },
  'two-evidence': { at: 950, box: [146, 104, 1200, 624], marks: [[22.5, 23.2], [32.5, 27.2], [23.6, 36.4]] },
  'two-mode': { at: 1041.5, box: [146, 158, 1200, 312], marks: [[40.8, 81.6], [30.2, 92]] },
  'two-preference': { at: 1075, box: [146, 82, 1200, 416] },
  'two-rating': { at: 1066, box: [146, 80, 1200, 655] },
  paused: { at: 341, box: [472, 195, 562, 383], marks: [[69.4, 31.8], [92.6, 48], [68, 89]], corner: 'top' }
};
/* Screenshots of the team as they are (media/shots/<name>.webp): the model picker, wrong and right. */
export const PHOTOS = ['gpt-instant', 'gpt-astra'];
export const WALK = [
  { id: 'w-hub', poster: 2, go: ['troubleshooting', 'updates', 'onboarding'], parts: [
    [[2.84, 5.42], 'title', 'So this is our task.', 'Das ist also unsere Aufgabe.', '자, 이것이 우리가 할 작업입니다.', 0.6],
    [[[6.63, 7.57], [8.29, 9.4], [10.13, 12.36]], 'page:s1-hub', 'When you first get to a task, you always find our hub there,', 'Wenn du in eine Aufgabe kommst, findest du dort immer unseren Hub,', '작업에 들어가면 항상 우리 허브가 있습니다.'],
    [[[12.79, 13.95], [17.65, 23.39]], 'hub:home', 'with all the details about the project, project updates, and help if you run into issues.', 'mit allen Infos zum Projekt, den Neuigkeiten und Hilfe, wenn etwas nicht klappt.', '프로젝트에 대한 정보와 새 소식, 문제가 생겼을 때 볼 도움말이 모두 있습니다.'],
    [[[25.8, 27.4], [29.66, 34.03]], 'hub:help', 'Use the hub to find information before you escalate something critical to us.', 'Such zuerst im Hub, bevor du dich mit etwas Wichtigem an uns wendest.', '중요한 문제를 저희에게 알리기 전에 먼저 허브에서 찾아보세요.']
  ] },
  { id: 'w-setup', poster: 3, go: ['task/setup', 'accounts', 'proof/show'], parts: [
    [[[35.04, 37.09], [38.38, 38.82], [41.3, 43.9]], 'page:s1', 'Here you have the instructions about the models used in this task.', 'Hier stehen die Anleitungen zu den Modellen in dieser Aufgabe.', '여기에는 이 작업에서 쓰는 모델에 대한 안내가 있습니다.'],
    [[[45.27, 46.84], [46.99, 47.35], [47.91, 48.42], [51.25, 51.97], [52.69, 53.52], [53.93, 54.66]], 'page:s1-gemini', 'As I said, this is a two-way task: we have Gemini Neon with Task', 'Wie gesagt, das ist eine Aufgabe mit zwei Modellen: Gemini Neon mit Task', '말씀드린 대로 두 모델 작업입니다. Task를 켠 Gemini Neon과'],
    [[55.29, 57.78], 'page:s1-gpt', 'and GPT with Shopping Research.', 'und GPT mit Shopping Research.', 'Shopping Research를 쓰는 GPT입니다.'],
    [[[57.77, 60.1], [60.48, 61.56]], 'page:s1-gemini', 'Here it says how to get to Gemini Task,', 'Hier steht, wie du zu Gemini Task kommst,', '여기에는 Gemini Task를 여는 방법이 있고,'],
    [[[64.73, 69.01], [69.79, 70.86], [72.86, 73.73]], 'page:s1-gpt', 'and here how to start Shopping Research: you type the command into the chat', 'und hier, wie du Shopping Research startest: Du tippst den Befehl in den Chat', '여기에는 Shopping Research를 시작하는 방법이 있습니다. 대화에 명령어를 입력하고'],
    [[[74.28, 76.97], [79.49, 80.29]], 'page:s1-gpt', 'and see whether the green chip appears or not.', 'und siehst nach, ob der grüne Chip erscheint oder nicht.', '초록색 칩이 나타나는지 확인합니다.'],
    [[[83.72, 84.63], [86.89, 88.26], [90.33, 91.55], [92.34, 95.1]], 'page:s1-shots', 'Take the screenshot before you start the run, as proof that you’re using the right model,', 'Mach den Screenshot, bevor du den Durchlauf startest, als Beweis für das richtige Modell,', '실행을 시작하기 전에 스크린샷을 찍으세요. 올바른 모델을 쓴다는 증거이고,'],
    [[[95.98, 96.31], [96.39, 99.98]], 'page:s1-shots', 'because you have to upload it later.', 'denn du musst ihn später hochladen.', '나중에 업로드해야 합니다.'],
    [[[104.81, 106.86], [108.17, 108.58], [109.33, 112.23], [113.14, 115.15]], 'page:s1-google', 'For Google models, don’t use a personal account: we provide the accounts in the task.', 'Nimm für Google-Modelle kein eigenes Konto: Die Konten stehen in der Aufgabe.', 'Google 모델에는 개인 계정을 쓰지 마세요. 계정은 작업에 나와 있습니다.'],
    [[116.76, 122.1], 'page:s1-money', 'And here is the reimbursement form for your ChatGPT subscription.', 'Und hier ist das Formular für die Erstattung deines ChatGPT-Abos.', '그리고 여기에는 ChatGPT 구독료를 돌려받는 양식이 있습니다.']
  ] },
  { id: 'w-chip', poster: 1, go: ['gpt', 'gpt/regular', 'gpt/mode'], parts: [
    [[[124.78, 126.36], [128.66, 133.68]], 'page:s2-command', 'Here it also tells you: always try Shopping Research before your very first run,', 'Hier steht auch: Probier vor deinem ersten Durchlauf immer Shopping Research,', '여기에도 나와 있듯이, 첫 실행 전에 항상 Shopping Research를 시도하세요.'],
    [[[135.93, 137.22], [138.06, 138.57], [140.85, 142.55]], 'page:s2-command', 'by sending this command as the first message', 'indem du diesen Befehl als erste Nachricht schickst', '이 명령어를 첫 메시지로 보내고'],
    [[142.55, 144.86], 'page:s2-command', 'and seeing what it replies.', 'und nachsiehst, was es antwortet.', '어떤 답이 오는지 보면 됩니다.'],
    [[[145.2, 148.79], [151.21, 152.67]], 'chip-see', 'If it gives you the sign that it’s working, the green chip,', 'Bekommst du das Zeichen, dass es geht, also den grünen Chip,', '된다는 표시, 즉 초록색 칩이 나오면'],
    [[153.73, 154.61], 'check', 'you’re good to go.', 'kann es losgehen.', '시작할 수 있습니다.', 1.9],
    [[[154.61, 155.64], [158.38, 160.83]], 'page:s2-regular', 'If it doesn’t, use regular GPT with the latest model.', 'Wenn nicht, nimm normales GPT mit dem neuesten Modell.', '나오지 않으면 최신 모델의 일반 GPT를 쓰세요.'],
    [[[173.35, 174.86], [175.44, 176.86]], 'page:s2-prompt', 'Send the initial prompt exactly as written.', 'Schick den ersten Prompt genau so, wie er dasteht.', '첫 프롬프트는 적힌 그대로 보내세요.'],
    [[[177.27, 177.73], [178.43, 179.34], [179.78, 181.16]], 'page:s2-prompt', 'Don’t add anything, not even a full stop:', 'Füg nichts hinzu, nicht einmal einen Punkt:', '아무것도 덧붙이지 마세요. 마침표 하나도 안 됩니다.'],
    [[184.93, 186.76], 'page:s2-prompt', 'copy and paste it as it is.', 'Kopier ihn und füg ihn so ein, wie er ist.', '그대로 복사해서 붙여 넣으세요.']
  ] },
  { id: 'w-rules', poster: 4, go: ['task/rules', 'run/rules', 'outcome/three'], parts: [
    [[[192.62, 193.58], [195.46, 196.96], [198.47, 198.9], [199.31, 201.91]], 'page:s3', 'This is the page with the instructions, where you find all the information about the task.', 'Das ist die Seite mit der Anleitung. Hier steht alles über die Aufgabe.', '작업 안내 페이지입니다. 작업에 대한 모든 정보가 있습니다.'],
    [[[206.59, 208.26], [208.26, 209.39]], 'page:s3-market', 'This is your journey, and this is your locale.', 'Das ist deine Journey, und das ist dein Land.', '이것이 여정(Journey)이고, 이것이 지역입니다.'],
    [[[210.41, 212.0], [214.0, 214.94]], 'page:s3-models', 'It tells you what you’re going to compare,', 'Hier steht, was du vergleichst,', '무엇을 비교하는지 나와 있고,'],
    [[[217.57, 218.65], [220.91, 221.26], [221.81, 223.2]], 'page:s3-turns', 'and it gives you the rules, such as the five-turns rule,', 'und hier stehen die Regeln, etwa höchstens fünf Nachrichten,', '메시지 다섯 개 같은 규칙이 있습니다.'],
    [[[227.56, 231.41], [233.33, 235.61]], 'page:s3-files', 'and that the files you make must not contain IDs or personal data.', 'und dass deine erstellten Dateien keine Ausweise oder persönlichen Daten enthalten dürfen.', '직접 만든 파일에 신분증이나 개인정보가 있으면 안 된다는 것도 나와 있습니다.'],
    [[[237.93, 238.74], [239.85, 240.55], [243.56, 244.05], [244.16, 244.76], [245.26, 246.76]], 'page:s3-rate', 'It also explains how to rate the models at the end:', 'Es erklärt auch, wie du die Modelle am Ende bewertest:', '마지막에 모델을 평가하는 방법도 설명합니다.'],
    [[[255.09, 256.43], [256.7, 259.95]], 'page:s3-goal', 'was the goal met well, partially met, or did it fail?', 'Wurde das Ziel gut erreicht, teilweise erreicht, oder ist es gescheitert?', '목표를 잘 이루었는지, 일부만 이루었는지, 실패했는지입니다.']
  ] },
  { id: 'w-accounts', poster: 1, go: ['accounts', 'not-available/q-neon', 'qm-team'], parts: [
    [[[262.12, 263.11], [263.83, 266.56]], 'acc-all', 'Here is the page with the demo accounts for this task,', 'Hier ist die Seite mit den Demokonten für diese Aufgabe.', '이 작업에 쓰는 데모 계정이 있는 페이지입니다.'],
    [[[270.38, 273.35], [273.83, 275.0]], 'acc-main', 'the ones you should use for your Gemini runs.', 'Die nimmst du für deine Durchläufe in Gemini.', 'Gemini를 실행할 때 이 계정을 쓰세요.'],
    [[275.94, 277.97], 'acc-main', 'You have the main account', 'Du hast das Hauptkonto', '기본(main) 계정이 있고'],
    [[278.17, 279.67], 'acc-backup', 'and a backup account.', 'und ein Ersatzkonto.', '예비(backup) 계정이 있습니다.'],
    [[279.65, 284.92], 'neon-ok', 'Sign in to them and check whether Neon is available.', 'Melde dich an und sieh nach, ob Neon verfügbar ist.', '로그인해서 Neon을 쓸 수 있는지 확인하세요.'],
    [[287.97, 290.61], 'acc-backup', 'If it isn’t, try the backup account.', 'Wenn nicht, probier das Ersatzkonto.', '없으면 예비 계정으로 해 보세요.'],
    [[292.49, 298.66], 'acc-help', 'If neither account has Neon, report it to us, and we’ll find a solution for you.', 'Hat keins der beiden Konten Neon, melde es uns. Wir finden eine Lösung.', '두 계정 모두 Neon이 없으면 저희에게 알려 주세요. 해결 방법을 찾아 드리겠습니다.']
  ] },
  { id: 'w-pause', poster: 3, go: ['in-task'], parts: [
    [[[315.42, 316.28], [318.41, 320.27], [322.39, 323.43]], 'bar', 'Some people don’t know that you can pause a task while you’re working.', 'Manche wissen nicht, dass man eine Aufgabe während der Arbeit anhalten kann.', '작업하는 도중에 일시 정지할 수 있다는 것을 모르는 분들이 있습니다.'],
    [[[323.44, 325.1], [325.55, 326.58]], 'bar', 'You have three hours of pause time.', 'Du hast drei Stunden Pausenzeit.', '일시 정지할 수 있는 시간은 세 시간입니다.'],
    [[326.91, 331.08], 'bar-pause', 'You can always pause to take a break, or if you run into issues.', 'Du kannst jederzeit anhalten, um Pause zu machen oder wenn etwas nicht klappt.', '쉬고 싶거나 문제가 생기면 언제든 일시 정지하세요.'],
    [[338.45, 340.95], 'bar-pause', 'You use the pause button, like this,', 'Du nimmst den Pause-Knopf, so,', '이렇게 일시 정지 버튼을 누르면'],
    [[341.52, 342.66], 'page:paused', 'and the task pauses.', 'und sie hält an.', '작업이 멈춥니다.', 0.4],
    [[[342.65, 343.15], [343.75, 344.42], [344.97, 346.22]], 'page:paused-go', 'And then you can continue.', 'Und dann kannst du weitermachen.', '그리고 다시 이어서 할 수 있습니다.']
  ] },
  { id: 'w-links', poster: 6, go: ['proof/share', 'record', 'splitter'], parts: [
    [[[351.41, 352.06], [352.62, 353.96]], 'page:s5', 'This is the rule for share links:', 'Das ist die Regel für Freigabelinks:', '공유 링크에 대한 규칙입니다.'],
    [[[356.04, 356.45], [356.68, 358.3]], 'page:s5-link', 'if it’s possible for you to share a link', 'Kannst du einen Link teilen,', '링크를 공유할 수 있으면,'],
    [[[358.71, 361.38], [362.25, 363.36]], 'page:s5-link', 'with the Share function, not from the address bar, then submit it here.', 'und zwar über Share, nicht aus der Adresszeile? Dann gib ihn hier an.', '주소창이 아니라 공유(Share) 기능으로 만든 링크를 여기에 제출하세요.'],
    [[363.36, 366.44], 'page:s5-record', 'If not, record the whole run and upload it.', 'Wenn nicht, nimm den ganzen Durchlauf auf und lade ihn hoch.', '그렇지 않으면 실행 전체를 녹화해서 업로드하세요.'],
    [[[975.26, 978.08], [978.7, 980.15]], 'link-gpt', 'How to share a link, for example in ChatGPT:', 'So teilst du einen Link, zum Beispiel in ChatGPT:', '링크를 공유하는 방법입니다. ChatGPT에서는'],
    [[980.67, 983.65], 'link-gpt', 'there’s a little button for a public link, right here.', 'Genau hier ist der kleine Knopf für einen öffentlichen Link.', '바로 여기에 공개 링크를 만드는 작은 버튼이 있습니다.'],
    [[[983.65, 984.97], [986.13, 989.95]], 'link-gpt-ok', 'Click it, and it copies the link. Then go to the task and paste it.', 'Klick darauf, und der Link ist kopiert. Füg ihn dann in der Aufgabe ein.', '누르면 링크가 자동으로 복사됩니다. 작업으로 가서 붙여 넣으세요.'],
    [[[990.35, 991.22], [993.42, 995.18]], 'link-gemini', 'In Gemini, it’s behind the three dots here.', 'In Gemini ist es hier hinter den drei Punkten.', 'Gemini에서는 여기 점 세 개 안에 있습니다.', 0.6],
    [[[996.66, 998.37], [1001.0, 1001.75]], 'link-gemini-ok', 'Click here to share, and that’s it.', 'Klick hier zum Teilen, und das war’s.', '여기를 눌러 공유하면 끝입니다.']
  ] },
  { id: 'w-scenario', poster: 2, go: ['task/scenario', 'run/exact', 'run'], parts: [
    [[368.73, 371.28], 'sc-all', 'In this section, we have the assigned scenario.', 'In diesem Abschnitt steht das zugewiesene Szenario.', '이 부분에는 배정된 시나리오가 있습니다.'],
    [[[371.27, 372.2], [373.93, 375.83]], 'sc-prompt', 'This is where you find the initial prompt', 'Hier findest du den ersten Prompt', '여기에 첫 프롬프트가 있고,'],
    [[[375.83, 376.09], [376.62, 377.71], [377.92, 380.34]], 'sc-goal', 'and the goals that should be met during the run,', 'und die Ziele, die im Durchlauf erreicht werden sollen,', '실행 중에 이루어야 할 목표와'],
    [[381.47, 385.18], 'sc-files', 'with the files you need to generate.', 'mit den Dateien, die du erstellen musst.', '만들어야 하는 파일이 있습니다.'],
    [[396.29, 400.19], 'sc-files', 'You can give this to an AI and tell it to create them for you.', 'Du kannst das einer KI geben und sie die Dateien erstellen lassen.', '이 내용을 AI에게 주고 만들어 달라고 해도 됩니다.'],
    [[407.26, 410.39], 'sc-goal', 'This is the user goal. This is not the initial prompt.', 'Das ist das Ziel des Nutzers. Es ist nicht der erste Prompt.', '이것은 사용자 목표입니다. 첫 프롬프트가 아닙니다.'],
    [[[410.39, 411.63], [412.2, 413.28], [414.02, 415.37]], 'sc-goal', 'Please don’t copy it and send it: that would fail immediately.', 'Bitte kopier es nicht und schick es nicht ab: Das würde sofort scheitern.', '이것을 복사해서 보내지 마세요. 바로 실패합니다.'],
    [[[415.37, 416.73], [417.22, 418.8]], 'sc-prompt', 'This is your initial prompt. It’s in your local language:', 'Das ist dein erster Prompt. Er ist in deiner Sprache:', '이것이 첫 프롬프트입니다. 여러분의 언어로 되어 있습니다.'],
    [[[418.95, 420.72], [421.27, 424.5]], 'sc-prompt', 'for me, it’s German right now, and for you, it’s Korean or English.', 'Bei mir ist das gerade Deutsch, bei euch Koreanisch oder Englisch.', '저는 지금 독일어이고, 여러분은 한국어나 영어입니다.'],
    [[[427.39, 429.87], [430.75, 431.76], [432.58, 433.48]], 'sc-goal', 'The goal is in your language too, so you know what you need to do during the run.', 'Auch das Ziel ist in deiner Sprache, damit du weißt, was im Durchlauf zu tun ist.', '목표도 여러분의 언어로 되어 있어서, 실행 중에 무엇을 할지 알 수 있습니다.'],
    [[[436.19, 438.08], [438.23, 438.96], [439.32, 440.75], [441.23, 443.15]], 'sc-english', 'Here is an English reference of this section, just translated into English.', 'Hier steht dasselbe auf Englisch, nur zum Nachlesen.', '여기에는 같은 내용이 참고용 영어로 번역되어 있습니다.'],
    [[[445.23, 446.39], [447.43, 448.82], [449.48, 449.88], [452.74, 455.22]], 'sc-trace', 'And here is some more information, for example which tools are used.', 'Und hier stehen noch mehr Infos, zum Beispiel welche Tools benutzt werden.', '그리고 어떤 도구를 쓰는지 같은 추가 정보가 있습니다.']
  ] },
  { id: 'w-files', poster: 1, go: ['task/files', 'proof/private'], parts: [
    [[[501.48, 502.48], [502.98, 503.61], [507.62, 508.53], [509.23, 509.44], [510.43, 511.6], [514.66, 516.22]], 'page:s7', 'In this section: look at the file you generated with AI once more', 'In diesem Abschnitt: Sieh dir die Datei, die du mit KI erstellt hast, noch einmal an', '이 부분에서는 AI로 만든 파일을 다시 살펴보고'],
    [[[520.46, 521.13], [523.38, 527.15]], 'page:s7-open', 'and check whether it leaks any personal information or data.', 'und prüf, ob persönliche Informationen oder Daten darin stehen.', '개인정보나 데이터가 들어 있지 않은지 확인하세요.'],
    [[527.87, 531.84], 'page:s7-open', 'If you’re sure that it doesn’t, you can confirm it,', 'Bist du sicher, dass das nicht so ist, bestätige es,', '없다고 확신하면 확인 표시를 하고,'],
    [[[532.17, 533.63], [533.62, 534.69]], 'page:s7-yes', 'choose Yes here, and continue.', 'wähl hier Yes und mach weiter.', '여기서 Yes를 고른 다음 계속하세요.', 0.5]
  ] },
  { id: 'w-gemini', poster: 2, go: ['task/identity', 'proof', 'not-available/q-neon'], parts: [
    [[[614.89, 615.67], [616.64, 617.32], [618.73, 620.36]], 'gem-new', 'In Gemini, we go to New chat here.', 'In Gemini gehen wir hier auf New chat.', 'Gemini에서 여기 New chat으로 갑니다.'],
    [[[623.12, 624.8], [627.45, 628.05], [629.93, 631.2]], 'neon', 'For Neon with Task: switch on Task, and then select Neon.', 'Für Neon mit Task: Schalte Task ein und wähl dann Neon.', 'Task를 켜고, 그다음 Neon을 고릅니다.', 1.0],
    [[[633.26, 633.67], [634.86, 636.6], [636.96, 637.75], [641.14, 642.34]], 'neon-shot', 'And then we take a screenshot from this point of view: the first screenshot.', 'Und dann machen wir von dieser Ansicht einen Screenshot: den ersten.', '그리고 이 화면에서 스크린샷을 찍습니다. 첫 번째 스크린샷입니다.'],
    [[[642.88, 644.47], [650.52, 650.97], [652.85, 654.1]], 'sc-prompt', 'For the second screenshot, copy the initial prompt.', 'Für den zweiten Screenshot kopierst du den ersten Prompt.', '두 번째 스크린샷을 위해 첫 프롬프트를 복사합니다.'],
    [[[662.09, 665.1], [667.46, 668.52]], 'gem-prompt', 'I just copied it, I’m going to paste it here, and I let it run.', 'Ich habe ihn kopiert, füge ihn hier ein und lasse ihn laufen.', '방금 복사한 것을 여기에 붙여 넣고 실행합니다.'],
    [[[679.14, 680.5], [680.85, 682.34], [682.51, 684.3]], 'gem-answer', 'After it runs, it gives you the answer, and you take your second screenshot.', 'Danach bekommst du die Antwort und machst deinen zweiten Screenshot.', '실행이 끝나면 답이 나오고, 두 번째 스크린샷을 찍습니다.'],
    [[[684.94, 686.4], [686.58, 690.46]], 'neon-ok', 'So you have two screenshots: one without anything typed, which shows the sidebar', 'Du hast also zwei Screenshots: einen, ohne etwas zu tippen, mit der Seitenleiste', '그래서 스크린샷은 두 장입니다. 하나는 아무것도 입력하지 않은 화면으로, 사이드바와'],
    [[[690.8, 691.6], [692.65, 693.16], [693.59, 694.29]], 'neon-ok', 'and that you selected the right model,', 'und dem richtigen Modell,', '올바른 모델이 선택된 것이 보여야 합니다.'],
    [[[694.29, 695.18], [695.48, 697.02], [697.89, 698.15], [699.58, 700.4]], 'gem-both', 'and the second one with the initial prompt and also the files.', 'und den zweiten mit dem ersten Prompt und auch den Dateien.', '두 번째는 첫 프롬프트와 파일이 보이는 화면입니다.'],
    [[[705.67, 707.34], [708.75, 710.48]], 'gem-file', 'Always upload the files in the first turn, with the initial prompt.', 'Lade die Dateien immer gleich mit dem ersten Prompt hoch.', '파일은 항상 첫 메시지에, 첫 프롬프트와 함께 올려야 합니다.'],
    [[712.65, 716.29], 'gem-shot', 'And when it answers, you take another screenshot and submit it,', 'Und wenn es antwortet, machst du noch einen Screenshot und gibst ihn ab.', '그리고 답이 오면 스크린샷을 한 장 더 찍어서 제출하세요.'],
    [[[717.12, 718.97], [719.13, 721.43]], 'gem-shot', 'where the initial prompt and a little bit of the answer are visible.', 'Darauf sind der erste Prompt und ein Stück der Antwort zu sehen.', '첫 프롬프트와 답변의 일부가 보여야 합니다.']
  ] },
  { id: 'w-gpt', poster: 6, go: ['gpt/astra', 'gpt/steps', 'proof'], parts: [
    [[[834.83, 835.46], [835.8, 838.68]], 'pick', 'You select the latest version: for me, that’s 6.3 Astra.', 'Du wählst die neueste Version: Bei mir ist das 6.3 Astra.', '최신 버전을 고르세요. 저는 6.3 Astra입니다.', 1.6],
    [[[839.95, 841.0], [841.92, 843.27]], 'effort', 'You can select medium effort.', 'Du kannst dabei Medium nehmen.', '강도는 Medium을 고르면 됩니다.'],
    [[[749.86, 752.26], [756.45, 756.84]], 'command', 'Then try the Shopping Research command.', 'Probier dann den Befehl für Shopping Research.', '그다음 Shopping Research 명령어를 시도하세요.', 0.9],
    [[[759.73, 761.21], [762.4, 763.44]], 'side', 'And you should always have the sidebar open.', 'Und die Seitenleiste sollte immer offen sein.', '사이드바는 항상 열어 두어야 합니다.'],
    [[[875.29, 876.6], [876.85, 878.32]], 'instant', 'But here you should check. Always check the model.', 'Aber hier solltest du nachsehen. Prüf immer das Modell.', '그런데 여기서 확인해야 합니다. 항상 모델을 확인하세요.'],
    [[[893.21, 896.4], [897.03, 898.73]], 'again', 'You just go down here and select the latest model, for example Medium.', 'Du gehst einfach hier unten hin und wählst das neueste Modell, zum Beispiel mit Medium.', '여기 아래에서 최신 모델을 고르세요. 예를 들어 Medium으로요.', 0.6],
    [[764.01, 765.93], 'shot', 'So this is your first screenshot.', 'Das ist also dein erster Screenshot.', '이것이 첫 번째 스크린샷입니다.'],
    [[[766.12, 770.15], [770.72, 772.81]], 'shot', 'You always have to provide a screenshot of what the model answers to the command.', 'Du musst immer einen Screenshot davon abgeben, was das Modell auf den Befehl antwortet.', '명령어에 모델이 한 답을 찍은 스크린샷을 항상 제출해야 합니다.'],
    [[[788.9, 789.51], [789.88, 792.32]], 'prompt', 'Then you can move on and send your initial prompt,', 'Dann kannst du weitermachen und deinen ersten Prompt schicken,', '그다음 첫 프롬프트를 보내면'],
    [[795.88, 798.45], 'answer', 'and it will give you an answer.', 'und du bekommst eine Antwort.', '답이 옵니다.'],
    [[[807.13, 808.61], [809.02, 811.29]], 'shot2', 'It gives you the answer right here, and then you take a screenshot this way,', 'Hier steht die Antwort. Dann machst du so einen Screenshot,', '여기에 답이 나오면 이렇게 스크린샷을 찍으세요.'],
    [[[811.51, 811.9], [812.25, 813.39], [813.77, 815.61], [815.87, 817.3]], 'shot2', 'with the initial prompt visible, with the files of course, and a little bit of the answer.', 'auf dem der erste Prompt, natürlich die Dateien und ein Stück der Antwort zu sehen sind.', '첫 프롬프트와 파일, 그리고 답변의 일부가 보여야 합니다.']
  ] },
  { id: 'w-regular', poster: 1, go: ['gpt/regular', 'not-available/q-shopping'], parts: [
    [[[817.28, 818.29], [819.4, 820.74]], 'text', 'If you don’t have Shopping Research:', 'Wenn du kein Shopping Research hast:', 'Shopping Research가 없다면,'],
    [[[823.25, 827.67], [827.85, 829.84]], 'text', 'you sent the command, and it says it’s not active, or anything other than the green chip,', 'Du hast den Befehl geschickt, und es ist nicht aktiv, oder da steht etwas anderes als der grüne Chip.', '명령어를 보냈는데 활성화되지 않았거나 초록색 칩이 아닌 다른 답이 왔다면,'],
    [[[830.85, 831.14], [832.26, 834.05]], 'fresh', 'you go to a new chat.', 'Dann geh in einen neuen Chat.', '새 대화로 가세요.', 0.4],
    [[[834.83, 835.46], [835.8, 838.68]], 'pick', 'You select the latest version: for me, that’s 6.3 Astra.', 'Du wählst die neueste Version: Bei mir ist das 6.3 Astra.', '최신 버전을 고르세요. 저는 6.3 Astra입니다.', 1.6],
    [[[843.62, 844.26], [845.6, 846.48], [846.76, 848.45], [849.96, 850.87]], 'fresh-prompt', 'And you go ahead with your initial prompt and the files.', 'Und mach mit deinem ersten Prompt und den Dateien weiter.', '그리고 첫 프롬프트와 파일로 바로 시작하세요.', 0.4],
    [[[861.89, 862.37], [872.85, 873.61], [874.26, 875.29]], 'text-same', 'Or you stay in the same chat and continue there.', 'Oder du bleibst im selben Chat und machst dort weiter.', '아니면 같은 대화에서 계속해도 됩니다.'],
    [[[875.29, 876.6], [876.85, 878.32]], 'text-instant', 'But here you should check. Always check the model.', 'Aber hier solltest du nachsehen. Prüf immer das Modell.', '그런데 여기서 확인해야 합니다. 항상 모델을 확인하세요.'],
    [[[893.21, 896.4], [897.03, 897.4]], 'text-again', 'You just go down here and select the latest model.', 'Du gehst einfach hier unten hin und wählst das neueste Modell.', '여기 아래에서 최신 모델을 고르세요.', 1.2],
    [[898.88, 900.14], 'text-prompt', 'And then you send your prompt.', 'Dann schickst du deinen Prompt.', '그리고 프롬프트를 보내세요.', 1.4]
  ] },
  { id: 'w-upload', poster: 5, go: ['task/evidence', 'gpt/mode', 'record'], parts: [
    [[[942.5, 944.26], [944.87, 946.0]], 'page:s8', 'After you submit the screenshots, you move forward.', 'Wenn die Screenshots abgegeben sind, geht es weiter.', '스크린샷을 제출한 다음 계속 진행합니다.'],
    [[[947.9, 950.68], [951.31, 952.34]], 'page:s9', 'When you’ve finished the runs on both models,', 'Wenn du die Durchläufe mit beiden Modellen beendet hast,', '두 모델의 실행을 모두 마치면'],
    [[952.39, 954.17], 'page:s9-url', 'you add the share links.', 'gibst du die Freigabelinks an.', '공유 링크를 넣습니다.'],
    [[[1037.77, 1039.05], [1042.72, 1043.78]], 'page:s10', 'Then you go here, and it asks you:', 'Dann gehst du hierhin, und du wirst gefragt:', '그다음 여기로 가면 이렇게 묻습니다.'],
    [[[1043.98, 1045.34], [1045.34, 1048.93]], 'page:s10-open', 'What did you use? What’s your workflow? Shopping Research, or regular GPT?', 'Was hast du benutzt? Shopping Research oder normales GPT?', '무엇을 썼나요? Shopping Research인가요, 일반 GPT인가요?'],
    [[[1049.55, 1051.0], [1050.99, 1052.21], [1054.33, 1055.72], [1056.22, 1056.8]], 'page:s10-open', 'Just select it here. That’s good for us, so we know which tasks were done with that feature.', 'Wähl es einfach hier aus. So wissen wir, welche Aufgaben damit gemacht wurden.', '여기서 고르면 됩니다. 그래야 어떤 작업이 이 기능으로 진행되었는지 알 수 있습니다.']
  ] },
  { id: 'w-rating', poster: 3, go: ['compare', 'outcome', 'drivers'], parts: [
    [[1062.03, 1066.43], 'page:s11', 'Now to the last section of the task: the preferences.', 'Jetzt zum letzten Abschnitt der Aufgabe: den Bewertungen.', '이제 작업의 마지막 부분인 평가입니다.'],
    [[1066.43, 1069.07], 'page:s11', 'This task is two-way,', 'Diese Aufgabe hat zwei Modelle,', '이 작업은 두 모델을 비교하고,'],
    [[1069.07, 1070.74], 'page:s11', 'and other tasks are three-way.', 'andere haben drei.', '다른 작업은 세 모델을 비교합니다.'],
    [[[1071.25, 1071.98], [1076.38, 1076.87], [1077.05, 1077.73]], 'page:s11-better', 'You select which model is better.', 'Du wählst, welches Modell besser war.', '어느 모델이 더 나은지 고르세요.'],
    [[[1078.58, 1080.4], [1081.38, 1082.32], [1082.91, 1083.61]], 'page:s11-better', 'By Task, we mean Gemini Task with Neon,', 'Mit Task ist Gemini Task mit Neon gemeint,', 'Task는 Neon을 쓰는 Gemini Task를 뜻하고,'],
    [[[1084.33, 1086.12], [1086.81, 1087.66]], 'page:s11-better', 'and by Shopping Research, GPT.', 'und mit Shopping Research GPT.', 'Shopping Research는 GPT를 뜻합니다.'],
    [[[1095.11, 1096.15], [1096.48, 1097.68]], 'page:s11-outcome', 'And you say the outcome:', 'Und du gibst das Ergebnis an:', '그다음 결과를 고르세요.'],
    [[[1098.61, 1099.67], [1101.13, 1102.97], [1104.29, 1105.23]], 'page:s11-outcome', 'was the goal met well, or partially met, or did it fail?', 'Wurde das Ziel gut erreicht, teilweise erreicht, oder ist es gescheitert?', '목표를 잘 이루었는지, 일부만 이루었는지, 실패했는지입니다.'],
    [[1105.2, 1106.78], 'page:s11-driver', 'Then choose the primary driver.', 'Dann wähl den Primary Driver.', '그다음 Primary Driver를 고르세요.'],
    [[[1123.29, 1125.02], [1126.44, 1129.14]], 'page:s11', 'You have to rate those honestly, as if you were the one who needs it.', 'Bewerte das ehrlich, so als wärst du die Person, die es braucht.', '여러분이 실제로 그것이 필요한 사람인 것처럼 솔직하게 평가하세요.']
  ] },
  { id: 'w-comment', poster: 1, go: ['comment', 'rating-check', 'checklist'], parts: [
    [[[1135.18, 1136.39], [1136.88, 1140.25]], 'page:s11-comment', 'And here we write the comparative comment, the justification.', 'Und hier schreiben wir den vergleichenden Kommentar, die Begründung.', '여기에는 비교 코멘트, 즉 평가 이유를 적습니다.'],
    [[[1141.17, 1143.15], [1146.82, 1149.11]], 'page:s11-comment', 'This is a very important section. You have to be very clear here:', 'Dieser Abschnitt ist sehr wichtig. Du musst hier sehr klar sein:', '아주 중요한 부분이라서 분명하게 써야 합니다.'],
    [[1155.27, 1159.96], 'page:s11-comment', 'two models, and why, for example, Gemini was better or worse,', 'zwei Modelle, und warum zum Beispiel Gemini besser oder schlechter war,', '두 모델에 대해, 예를 들어 왜 Gemini가 더 좋았거나 나빴는지,'],
    [[1159.95, 1164.09], 'page:s11-comment', 'and what made GPT better, and in which part.', 'und was GPT besser gemacht hat, und an welcher Stelle.', '무엇이 어느 부분에서 GPT를 더 낫게 했는지 적으세요.'],
    [[[1169.77, 1170.45], [1171.35, 1172.03], [1172.66, 1173.93], [1176.55, 1178.71]], 'hub:comment', 'And if you have issues with how to write the justification, there’s everything in the hub.', 'Und wenn dir die Begründung schwerfällt: Im Hub steht alles dazu.', '이유를 쓰기 어렵다면 허브에 모든 설명이 있습니다.'],
    [[[1184.9, 1186.11], [1186.41, 1187.88], [1188.27, 1188.96]], 'page:s11-end', 'After you finish that, there’s a small check:', 'Wenn du damit fertig bist, kommt eine kleine Prüfung:', '그것을 마치면 간단한 확인이 있습니다.'],
    [[[1191.35, 1192.23], [1192.48, 1194.46]], 'page:s11-end', 'the task will see if you provided everything correctly', 'Die Aufgabe sieht nach, ob alles richtig ist,', '작업이 모두 올바르게 작성되었는지 확인하고,'],
    [[[1194.46, 1195.65], [1196.54, 1197.57], [1197.88, 1201.68]], 'page:s11-end', 'and give you feedback on what section is wrong, where to go back and what to edit.', 'und sagt dir, was falsch ist, wohin du zurückgehen und was du ändern musst.', '어떤 부분이 잘못되었고 어디로 돌아가 무엇을 고칠지 알려 줍니다.'],
    [[1202.03, 1205.24], 'done', 'And if everything works, then you can submit the task.', 'Und wenn alles passt, kannst du die Aufgabe abschicken.', '모두 괜찮으면 작업을 제출하면 됩니다.', 0.8]
  ] }
];
