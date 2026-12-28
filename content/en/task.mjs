// "The task, step by step": the pages of a task in the order they come, for two models and for three.
//   name     the page's title in the task, word for word
//   picture  a drawing (mock) or a screenshot from the walkthrough (shot), with its numbered markers
//   clip     the part of the walkthrough that shows this page (clips: guide clips that belong to it)
//   more     the full rule, folded away
//   two      what the step adds for tasks with two models only: more to do, more rules, one more picture
export default {
  steps: {
    setup: {
      name: 'Gemini Neon + TASK / GPT Shopping Research', short: 'Set up', title: 'Set up both models',
      do: ['**Gemini**: sign in with the Google account from your task, select **Neon** (1), then switch **Task** on (2).', '**GPT**: sign in ([with which account?](accounts/which)), open a new, empty chat and send `/shoppingresearch`. A **green chip** in the answer, beside “Shopping research” (1)? Then use it.', '**No green chip?** Go on in regular GPT: choose **Astra 6.3**, or the highest Astra version in your account (2). [How it works](gpt)', 'Take the **selection screenshot** of each one now, before you send the first prompt.'],
      note: { tone: 'warn', text: 'Neon with Chat on doesn’t count. Neither does Gemini Agent or another Gemini model. Regular GPT only counts if you tried `/shoppingresearch` first.' },
      picture: [{ mock: 'gemini', mode: 'task', alt: 'Gemini on the Web: Neon is selected in the message box, and Task is on under it', caption: 'Gemini, ready for `Task`. A drawing: your screen may look a little different.' }, { mock: 'gpt', alt: 'GPT answers the command with a card: Shopping research, the green chip Ready, and a form', caption: 'With the green chip: Shopping Research is on. You don’t need to choose a model.' }, { mock: 'gpt', who: 'regular', alt: 'GPT answers the command only with a text: there is no green chip, and Astra 6.3 is selected in the message box', caption: 'Without a green chip: regular GPT, here with Astra 6.3.' }],
      clip: 'setup', clips: ['gpt-chip', 'gpt-regular'],
      more: ['What counts is the green chip in GPT’s answer. It says **Ready**, and **Active** after your first prompt. Product cards alone prove nothing.', 'The command is only setup: it doesn’t count as one of your messages. Never put it into the same message as the first prompt, and leave GPT’s form empty: it would change the prompt.', 'Keep the right model and mode for the whole chat, and keep the controls readable and uncropped on your screenshots.', 'Neon or Task isn’t there? [Look here first](not-available/q-neon). No other Gemini model replaces them.', 'You used the wrong one? Repeat that model in a new chat, from the unchanged first prompt, and replace its proof.'],
      links: [{ label: 'Set up GPT', route: 'gpt' }, { label: 'A model or mode is missing', route: 'not-available' }]
    },
    rules: {
      name: 'Rater Instructions', short: 'Read', title: 'Read the instructions',
      do: ['Check the **market** and exactly **which models** you compare.', 'You chat in the model apps, in your browser. Then you come back here to upload the proof and rate.', 'Remember three rules: a new, empty chat for each model, the same first prompt, five messages at most.', 'Do it all yourself: AI tools that control your browser are [strictly forbidden](run/agents).', 'Read [why tasks get sent back](checklist). Most of it has to be right from the start.'],
      note: { tone: 'tip', text: 'Your last task may have been different. Always go by the model names and rating fields of this one.' },
      picture: { shot: 'rules', alt: 'The page Rater Instructions with the seven rules of a run' },
      clip: 'overview',
      more: ['One user turn is one message you send to a model. Clicking through the task doesn’t count.', 'Every model gets the same files and works toward the same goal. Don’t change the task to make one model’s job easier.', 'Don’t add lists of the other models’ problems, and don’t change anything under Traceability.']
    },
    login: {
      name: 'Demo Account Login', short: 'Sign in', title: 'Sign in',
      do: ['**Gemini**: use the **main** Google account shown on this page (1). The **backup** only if the main one can’t sign in (2).', '**GPT, Dots and Muse**: do what this page says in your task. The course says your own account (3), the PDF guidelines say the account from your task. Not clear? Ask the project team first.', 'Sign in before you open new chats and take screenshots.', 'Three models? The safest is a separate Google account for each one. Do two of them share one? Then [clean it up in between](accounts/clean).'],
      note: { tone: 'warn', text: 'Never share these logins, change their password or settings, or let them show on a screenshot.' },
      picture: { mock: 'accounts', alt: 'The page Demo Account Login: the main account, the backup account, and your own account for models that are not from Google' },
      clip: 'accounts',
      more: ['Logins missing, or neither account works? Stop and contact the project team. Don’t guess passwords.', 'The main account works but a feature is missing: that’s no reason to switch to the backup.', 'These logins are only for the model apps, not for shops, booking sites, payment, messaging or tax sites.', 'A model needs a paid subscription? The onboarding course says: you pay first, then ask for the money back with the form linked on this page. Allow about 7 days. Not sure? Ask the project team before you pay.'],
      links: [{ label: 'Accounts and subscriptions', route: 'accounts' }]
    },
    agent: {
      name: 'Select Gemini Agent', short: 'Gemini Agent', title: 'Open Gemini Agent',
      do: ['Open **gemini.google.com** in your browser and sign in with the main Google account from your task.', 'Click **Agent**, the first entry in the sidebar (1). That’s Gemini Agent.', 'Before its run, **reset each of the three agents**: they keep their old chat. [How to do it](reset)', 'Take the **selection screenshot**: it shows Agent, selected. Then start a new, empty conversation with it.', 'Set up **Dots** and **Muse** separately, the way your task describes: each in a new, empty chat, with its own selection screenshot. Dots is the **Dots assistant** in ChatGPT, not an ordinary chat. It doesn’t work? [Confirm your age first](not-available/q-dots).'],
      note: { tone: 'warn', text: 'Neon with Task, Flash, Flash-Lite, Carbon, Hydrogen or Auto is not Gemini Agent. If the NEW badge is missing, that’s fine.' },
      picture: [{ mock: 'gemini', mode: 'agent', alt: 'Gemini on the Web: Agent is selected at the top of the sidebar', caption: 'A drawing: your screen may look a little different.' }, { shot: 'sidebar', alt: 'The real sidebar of Gemini on the Web, with Agent at the top', caption: 'Where to find it: Agent is the first entry in the sidebar.' }],
      clip: 'setup',
      more: ['A Gemini star or “Working on it” alone doesn’t prove that it was the Agent. Show the selected entry.', 'The phone pictures in the guidelines are only examples. Your task stays on the Web: show the real controls you see.', 'GPT’s Shopping Research rule is not for Dots.', 'Agent isn’t there, or you’re not sure it’s the right one? Contact the project team.'],
      links: [{ label: 'How to open Gemini Agent', route: 'gemini-agent' }, { label: 'A model or mode is missing', route: 'not-available' }]
    },
    plan: {
      name: 'Conversation Links and Screen Recordings', short: 'Plan proof', title: 'Plan your proof before you start',
      do: ['**Record every run**, live: from selecting the model and mode to the last reply, with every message readable.', 'The app has a **Share** button? Record anyway. Its link only counts if it [opens without logging in](proof/share).', 'Before you record, close tabs, inboxes and chats that have nothing to do with the task. Hide your account name where you can.', 'Switch off AI tools that control your browser. They’re [strictly forbidden](run/agents).'],
      note: { tone: 'warn', text: 'The address at the top of your browser is never the share link.' },
      picture: { mock: 'share', alt: 'On the left, the address bar: wrong. On the right, the Share button and the link it makes: right.' },
      clip: 'evidence',
      more: ['The recording shows the selected model and mode, the exact first prompt, every follow-up, reply and tool action, and the end, or where it got stuck.', 'If a link doesn’t open without logging in, the team judges from your recording. No full recording? Then the task gets sent back.', 'You need both screenshots for every model, even with a recording.', 'Hide passwords, private details, payment and tax data. Keep the conversation and the model controls visible.'],
      links: [{ label: 'Save proof', route: 'proof' }, { label: 'How to record', route: 'record' }]
    },
    scenario: {
      name: 'Assigned Scenario', short: 'Scenario', title: 'Read the scenario, then chat',
      do: ['Read the **goal**, and check whether you need **files**.', 'Copy `Initial prompt — native` and send it to every model in a new, empty chat, **exactly as it is** and with **every file attached**. Check that they’re the right files before you send.', 'Ask for **every step of the scenario**, such as the email, the calendar entry or the sheet. Skip even one, and the task gets sent back. **Five messages at most** per model.', 'Emails and messages **stop at the draft**. A sent email is a Fail.', 'Before the next model, save your proof, then delete everything the last one made: Gmail’s drafts and the day of the event in the calendar must be empty. Or use another Google account. [Why?](accounts/clean)'],
      note: { tone: 'tip', text: 'Keep the `Reference rubric` for later. It helps you judge, and it’s never a message.' },
      picture: { mock: 'scenario', pick: true, alt: 'The page Assigned Scenario with a made-up example' },
      clip: 'scenario',
      more: ['Links under Attachment links: download the files and attach them all to your first message. A file doesn’t attach? Fix that before you send. Don’t send files or links as an extra message on their own. No link, but files under Required artifacts: make realistic files with invented data, the same for every model.', 'Check every file before you upload it: no real private, payment or tax data.', 'Read each reply before you write again. A reminder counts as a message.', 'No progress for more than 5 minutes: send **one** short reminder, only if you have a message left. None left, or still stuck: stop, and note the waiting time.', 'Leave out even one step while you still have messages, and the task gets sent back. Skip only what the model already did.', 'On shopping, booking, messaging or tax sites, stop before you sign in, pay, file or send.', 'Afterwards, judge in this order: solved with correct local facts, everything worked, natural language.', 'A model says “I see you already have a draft for this”? Stop. It’s building on another run: clean up, then start that model again in a new, empty chat.'],
      links: [{ label: 'Run the conversation', route: 'run' }],
      two: { more: ['Sending `/shoppingresearch` in GPT doesn’t count as a message. The first prompt comes after it, in a message of its own. Leave GPT’s form empty.'] }
    },
    files: {
      name: 'File Safety Acknowledgment', short: 'File check', title: 'Confirm that the files are safe',
      do: ['Open every file: no real private, payment or tax data in it.', 'Choose the first option if you used files. Choose `This scenario requires no input files.` only if the scenario really needs none.', 'Confirm the privacy question once you’ve checked your screenshots and recordings.'],
      note: { tone: 'warn', text: '`Attachment links` is blank, but `Required artifacts` lists a file? Then the task still needs that file.' },
      picture: { shot: 'files', alt: 'The page File Safety Acknowledgment with its two options open', marks: ['You checked the files, or made safe ones yourself.', 'Only if the scenario needs no files at all.', 'The privacy question: Yes, once you’ve checked your proof.'] },
      clip: 'files',
      more: ['Made-up files should fit the country and the task.', 'Confirm only what you’ve really checked.']
    },
    identity: {
      name: 'Model Identity Verification', short: 'Screenshots', title: 'Upload the screenshots',
      do: ['**Two for every model**: the selection screenshot and the conversation screenshot.', 'Each one shows the selected model and mode, readable and uncropped.', 'One picture per field, in PNG, JPEG or WebP. Check that each one belongs to its model.'],
      note: { tone: 'warn', text: 'A logo, a typed model name, an exported document or a photo of a screen is not proof.' },
      picture: { shot: 'identity', alt: 'The page Model Identity Verification with one field for each screenshot', marks: ['Taken **before** the first prompt: model and mode, selected.', 'Taken **after** the chat: your prompt, a reply, and the same model and mode.', 'The same two for the next model.'] },
      clip: 'selection', clip2: 'conversation',
      more: ['Show the address bar too, if you can. But never use that address as the share link.', 'The conversation screenshot must match the share link or the recording of the same chat.', 'You may hide private details, but not the controls that show which model it is.', 'Open every picture once more: right field, right model, right mode, nothing private.', 'Not sure what your screen shows? Contact the team. Don’t guess.'],
      two: { do: ['**GPT**: both screenshots show what you really used, the green chip or regular GPT with its Astra version.'] }
    },
    evidence: {
      name: 'Conversation Evidence', short: 'Recording', title: 'Add the recording',
      do: ['The safest choice for every model: `No shareable link — upload screen recording`, even if the app has a Share button. Upload its full recording: MP4, WebM or QuickTime.', 'Choose `Shareable conversation link` only if the link from the **Share** button [opens without logging in](proof/share).', 'Check every field once more: the right model, the whole run?'],
      note: { tone: 'no', text: 'Not the address from the top of the browser, no file in Drive or Docs, no web page the model made, no link to a video site.' },
      picture: { shot: 'evidence', alt: 'The page Conversation Evidence: the second option is chosen, with a field to upload the recording under it', marks: ['Choose this for every model.', 'Upload the recording of that same model here.'], caption: 'The first model of a task. The same comes again for each of the others.' },
      clip: 'link',
      more: ['If a link doesn’t open without logging in, the team judges from your recording. No full recording? Then the task gets sent back.', 'The field is called Shareable Conversation URL. It still means the link from Share.', 'The recording shows the selected model and mode, and the entire conversation from the first prompt to the end. Not recorded live? Scrolling through the whole finished chat is OK if every message is readable.', 'The proof must match the chat you rate, even if the model failed.'],
      links: [{ label: 'How to record', route: 'record' }, { label: 'Video too big?', route: 'splitter' }],
      two: { do: ['Then `GPT Run Mode`: choose what you **really** used for GPT, Shopping Research or regular GPT. [Which one?](gpt/mode)'], more: ['Both answers in `GPT Run Mode` are fine, but they must be true: both screenshots and the recording or link show the same.'], picture: { mock: 'runmode', alt: 'The field GPT Run Mode. The green chip was there: choose the first option. No green chip: choose the second one.', caption: '`GPT Run Mode` comes after the upload, only in tasks with two models. A drawing: your screen may look a little different.' } }
    },
    rating: {
      name: 'Comparative Ratings', short: 'Rate', title: 'Rate',
      do: ['**Compare**: which model was better, or in which order?', '**Outcome**: did `Task` or Gemini Agent reach the goal?', '**Drivers**: what was its main problem?', '**Comment**: why, in 2 to 4 sentences. Only what the chats show, and no shops, dealers or websites.'],
      note: { tone: 'tip', text: 'Enter it all in the [Rating check](rating-check) first. It tells you whether everything fits together.' },
      picture: { shot: 'rating', alt: 'The page Comparative Ratings with all its fields', caption: 'The selections in this picture are only placeholders.' },
      clip: 'ratings',
      more: ['Judge what really happened. Winning and reaching the goal are two different questions.', 'The comment takes 50 to 1,500 characters.', 'You don’t give separate scores for the rubric.', 'A “Critical” message although your ratings are right? You can dismiss it: click `Invalid`, the thumbs down beside it.'],
      links: [{ label: 'A “Critical” message?', route: 'troubleshooting/critical-error' }, { label: 'Better or tie', route: 'compare' }, { label: 'Outcome', route: 'outcome' }, { label: 'Drivers', route: 'drivers' }, { label: 'Comment', route: 'comment' }]
    },
    submit: {
      name: 'All steps complete', short: 'Submit', title: 'Submit',
      do: ['Go through [Before you submit](checklist): the new rule, the eight reasons why tasks get sent back, and eight quick checks.', 'Click `Submit task`.'],
      note: { tone: 'ok', text: 'Done! Take a short break before the next one.' },
      picture: { shot: 'done', alt: 'The last page of the task: All steps complete, with the button Submit task' }
    }
  },
  two: ['setup', 'rules', 'login', 'plan', 'scenario', 'files', 'identity', 'evidence', 'rating', 'submit'],
  three: ['rules', 'login', 'agent', 'plan', 'scenario', 'files', 'identity', 'evidence', 'rating', 'submit']
};
