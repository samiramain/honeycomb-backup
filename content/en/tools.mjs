// The words of the three tools: the Rating check (src/check.js), Chat to PDF (src/pdf.js) and the Video splitter (src/splitter.js).
export default {
  check: {
    choose: 'Choose…', blank: '(leave blank)', chars: 'Characters: {n} (50 to 1,500)', sentences: 'Sentences: {n} (2 to 4)', clear: 'Clear all',
    ph: 'Paste or write your comment here.', hint: 'Only what the chats show. No names of shops, dealers, brands or websites.',
    verdict: { empty: ['Fill in your ratings', 'The check runs as you go.'], bad: ['Not yet', '{n} to fix'], open: ['So far, so good', '{n} still open'], review: ['Look at this again', 'To check: {n}'], good: ['No contradictions found', 'That’s no guarantee. Go through the checklist before you submit.'] },
    say: {
      pref: { todo: 'Choose the preference.', ok: 'Preference chosen.' },
      ranks: { todo: 'Rank all three models.', dup: '**{m}** has two ranks. Use each model exactly once.', ok: 'Each model has its own rank.' },
      outcome: { todo: 'Choose the outcome of **{m}**.', ok: 'Outcome chosen.', failedWin: '**{m}** won, but the outcome is `Failed`. That’s allowed: best among bad answers.' },
      primary: {
        todo: 'Choose the `Primary Driver`.', ok: 'The driver names a real problem.', none: 'A clean win: `None` is right.',
        noneTie: 'A tie is not a win. Choose a real problem instead of `None`.', noneLost: '**{m}** didn’t win. Choose a real problem instead of `None`.', noneOutcome: '`None` needs the outcome `Goal met well`. Choose a real problem.',
        clean: '**{m}** won and met the goal well. Did this problem really matter? If not, choose `None`.'
      },
      secondary: { same: 'The `Secondary Driver` repeats the first one. Choose another problem, or leave it blank.', withNone: 'With `None`, leave the `Secondary Driver` blank.', ok: 'Secondary driver: fine.' },
      comment: {
        todo: 'Write the comment.', short: 'Too short: at least 50 characters.', long: 'Too long: at most 1,500 characters.', few: 'Write at least 2 sentences.', many: 'Keep it to 4 sentences at most.', ok: 'The length is right.',
        names: 'Is it clear which model you mean? Not mentioned by name: {m}.', wait: 'Your driver is `Latency / slow response`. If a model got stuck, say how long you waited, for example “7 minutes”.',
        claims: 'You write that something works or is ready to send. Did the model really show it? If not, say what was missing.',
        website: 'Is **{m}** a website? Leave it out, and describe the difference without its name.'
      }
    }
  },
  pdf: {
    drag: 'Drag this button into your bookmarks bar', once: 'Once is enough, in Chrome or Edge on a computer. You don’t see the bar? Press **Ctrl + Shift + B**, on a Mac **⌘ + Shift + B**.', phone: 'You need a computer with Chrome or Edge for this. But you can try here how it works.', dont: 'Don’t click it here. Drag it into the bookmarks bar.',
    other: 'Dragging doesn’t work?', otherText: 'Copy the code of the button. Right-click the bookmarks bar, choose “Add page”, write “{name}” as the name and paste the code as the address.', code: 'Copy the code',
    example: 'Example chat', try: 'Click here to try it.', slip: 'Sneak a mistake into the first copy', again: 'Start again', made: 'Both chats are made up.', saved: 'On the real page, the save window opens now. File name:',
    task: 'Task ID', share: 'Share link from ChatGPT or Gemini', open: 'Open the chat', not: 'This isn’t a Share link from ChatGPT or Gemini.'
  },
  rec: {
    example: 'A made-up agent to try it on', tab: 'Pip, a made-up agent', try: 'Click here to try it.', you: 'You send:', wrong: 'A wrong prompt', prompt: 'The initial prompt', next: 'The next message', made: 'Pip is made up, and nothing is recorded here.', real: 'Practise in a real tab', saved: 'On the real page, the video is saved now. File name:',
    allow: 'Allow {a} to see this tab?', allowText: 'The site will be able to see the contents of this tab', yes: 'Allow', no: 'Cancel',
    task: { title: 'A task to practise', text: 'Everything here is made up. Go the whole way once, with a real recording.', copy: 'Copy', copied: 'Copied', then: 'Now click “{n}” in your bookmarks bar.' }
  },
  splitter: {
    drop: 'Choose your screen recording', dropFor: 'Now the recording of {m}', opening: 'Opening the recording…', sub: 'MP4, MOV, WebM or MKV, any size.', choose: 'Choose the recording', orDrop: 'or drop it here',
    size: 'How big may a part be?', sizeHint: 'Not sure? Keep {n}.', why: ['Same quality', 'Clear names, in order', 'Stays on your device'],
    yours: 'Your recording', change: 'Change', fits: 'It already fits', fitsText: '{a} is under {max}. Upload it as it is.',
    cutting: 'Cutting it', working: 'Making it smaller', ready: 'Getting ready…', soon: 'Less than a minute left.', left: 'About {n} min left.', work: 'Leave this page open and your screen on.', stop: 'Stop', stopped: 'Stopped. No parts were made.', start: 'Start again', retry: 'Try again',
    same: 'Original quality', near: 'Looks the same', sameParts: '**{k} parts**, each under {max}. Same picture, same sound.', exact: 'Your original is too big, but an exact copy fits in **one file**. Save the copy below and upload that one, not the original.', mkv: 'Your task doesn’t take MKV files. So here it is as **{type}**, with the same picture and sound. Upload this one, not the original.', again: 'Where there was no place to cut, the video was saved again. You won’t see a difference.',
    many: 'That’s a lot of files.', manyText: 'Does your task take bigger files? Choose bigger parts above. Or make the recording smaller: the words stay sharp, but photos lose a little detail.', fewer: 'Make fewer parts', less: 'Make it smaller', smaller: 'Show the smaller one ({k})', back: 'Back to the original quality', parts: '**{k} parts**, each under {max}.', one: '**One file**, under {max}.',
    which: 'Which model is it?', whichHint: 'It goes into the file names, so you don’t mix the recordings up.', whichNow: 'Choose one. Then you can save it.',
    save: 'Save it', saveParts: 'Save the parts', all: 'Download all {k} parts', saving: 'Saving: {k} of {n}', allSaved: 'All {k} parts are saved', allHint: 'Does your browser ask about several files? Choose “Allow”.', download: 'Download', saved: 'Saved', play: 'Play', close: 'Close', part: 'Part {k} of {n}', whole: 'One file', range: '{a} to {b}', checked: 'Checked: nothing is missing, {t} in all.',
    upload: 'Upload it', uploadText: 'In your task, open `Conversation Evidence`. For this model, choose `No shareable link — upload screen recording` and add {what}.', theFile: 'the file you saved here', theParts: 'all parts, part 1 first', leaveNone: 'Leave none out. Does the field take only one file? Ask the project team before you submit.',
    next: 'Another recording?', readyTitle: 'Your recording is ready', readyText: 'Open the Video splitter to save it',
    good: { h: 'Good to know', items: [
      ['Does the quality change?', 'No. Your recording is only cut: every part has exactly its picture and its sound. Rarely, a stretch has no place to cut. Then it’s saved again, and this page tells you. The recording only gets smaller if you press “Make fewer parts”: the words stay sharp, but photos lose a little detail.'],
      ['Which size do I choose?', 'Keep {usual}, unless your task takes bigger files. Does an upload say that the file is too big? Choose smaller parts. The hub remembers your choice.'],
      ['How many parts will it be?', 'As many as it takes for the size you choose. If the whole recording fits into one part, you can upload it as it is.'],
      ['Where does my recording go?', 'Nowhere. This page works on your own device. The recording leaves it only when you upload it to your task.']
    ] },
    err: {
      'not-video': ['The hub can’t open this file', 'Choose the screen recording itself: an MP4, MOV, WebM or MKV file.'], 'cut-short': ['This file isn’t complete', 'Its end is missing. Copy the recording again, then choose it here.'], 'no-picture': ['There’s only sound in this file', 'Choose the screen recording itself.'],
      gone: ['The hub can’t open this file any more', 'It may have been moved, or it’s still downloading. Choose it again.'], odd: ['This video can’t be opened here', 'It’s stored in an unusual way. Choose the file exactly as your computer saved it. Still stuck? Ask the project team.']
    },
    cant: { tools: ['This browser can’t cut it into parts this small', 'Some stretches of it are too big for one part. Choose bigger parts, or open the hub in Chrome or Edge on a computer.'], picture: ['This device can’t cut it into parts this small', 'Some stretches of it are too big for one part. Choose bigger parts, or try another computer with Chrome or Edge.'], lean: ['It won’t get any smaller', 'So these are the fewest parts at this size.'], less: ['It can’t be cut exactly as it is', 'Choose bigger parts. Or make it smaller: the words stay sharp, but photos lose a little detail.'], broke: ['It stopped before the end', 'Keep the hub open and on screen while it works, then try again. Or choose bigger parts.'] },
    noPlay: 'This browser can’t play this kind of video, but the file itself is fine.', viewer: 'This preview can’t save files. Open the hub’s website to save it.'
  }
};
