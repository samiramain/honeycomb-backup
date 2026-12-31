// The hub's pages in English. Each page is a list of blocks (src/blocks.js draws them).
// Text rules: plain words, short sentences, no em dashes except in the task's own labels. **bold**, `a label exactly as
// the task shows it`, [a link](page) or [a link](page/section).
// German and Korean (content/de, content/ko) hold the same shape with only the words: icons, links and ids come from here.
export default {
  home: {
    title: 'Home',
    hero: { h: 'Your Honeycomb task, one clear step at a time.', p: 'You send the same prompt to two or three AI models, save proof of each chat, and say which one helped the user most.', go: 'Start now', help: 'I’m stuck', video: 'Recording too big? Get parts from {a} to {b}', pdf: 'An exact copy, straight from the Share link', rec: 'For Gemini Agent, Dots and Muse' },
    pick: { h: 'What does your task compare?', two: { t: 'Two models', d: '`Task` and `GPT_ShoppingResearch`. A tie is allowed.' }, three: { t: 'Three models', d: '`Gemini Agent`, `Dots` and `Muse`. Rank them, no ties.' } },
    ob: { t: 'New here? Start with Onboarding', d: 'Eight short steps: the platform, where to get help, your accounts, and your first task.', cont: 'Continue Onboarding', go: 'Start Onboarding' },
    back: { t: 'Why tasks get sent back', d: 'Three strict rules, and eight mistakes that are easy to avoid.', go: 'See what to check' },
    how: { h: 'How a task works', items: [
      { t: 'Read', d: 'The user’s goal, the exact first prompt, the files.', route: 'task' },
      { t: 'Set up', d: 'The right account, model and mode. Take a screenshot.', route: 'proof' },
      { t: 'Chat', d: 'Same first prompt for every model. Five messages at most.', route: 'run' },
      { t: 'Save proof', d: 'Two screenshots and a full recording for every model.', route: 'proof' },
      { t: 'Rate', d: 'Which was better, was the goal met, why, and a short comment.', route: 'compare' }
    ] },
    watch: { h: 'Watch a whole task, page by page', all: 'All clips', more: 'And {n} more clips' }
  },

  onboarding: {
    title: 'Welcome to Honeycomb', nav: 'Overview', summary: 'New to Outlier, or to this project? Eight short steps: the platform, where to get help, your accounts, and what to check before your first task.',
    calm: 'You don’t need to learn everything at once. Start with step 1.', go: 'Start step 1', cont: 'Continue', redo: 'Read it again', read: '{a} of {n} read'
  },
  dashboard: {
    title: 'Outlier Dashboard', short: 'Your projects, tasks, earnings and feedback', icon: 'home', summary: 'This is where you open your tasks and see your earnings and feedback.', open: { label: 'Open the dashboard', link: 'dashboard' },
    blocks: [
      { kind: 'picture', mock: 'dash', alt: 'The menu at the top of Outlier', marks: ['**Home**: your current project, and whether tasks are available.', '**Earnings**: what you earned, across all projects.', '**Missions**: extra rewards. Each one has its own rules and deadline.', '**Quality**: feedback and scores for the tasks you submitted.', 'Your profile menu. **Community** is in here.'] },
      { kind: 'nums', title: 'How to get to Honeycomb', items: ['Log in to your Outlier account.', 'Find **Honeycomb** in your projects.', 'Finish the onboarding course: five short sections, about 50 minutes, with a Knowledge Check.', 'Tasks available? Choose to start or continue.'] }
    ]
  },
  community: {
    title: 'Outlier Community (OC)', nav: 'Outlier Community', short: 'Project news and answers', icon: 'chat', summary: 'This is where the project team posts news and answers questions.', open: { label: 'Open the Community', link: 'community' },
    blocks: [
      { kind: 'cards', title: 'Where to ask', cols: 1, items: [
        { icon: 'news', t: 'Project Announcements', d: 'Important changes. Read these first.' },
        { icon: 'help', t: 'Project Help', d: 'Questions about instructions, tools or requirements.' },
        { icon: 'chat', t: 'Direct message', d: 'A Quality Manager (QM), when you need help one to one. [Who is available now?](qm-team)' }
      ] },
      { kind: 'links', items: [{ label: 'Honeycomb channel', link: 'channel' }] },
      { kind: 'callout', tone: 'warn', title: 'Never in a public thread', text: 'Logins, task IDs, your pay rate, or screenshots with personal details.' }
    ]
  },
  'war-room': {
    title: 'War Room (WR)', nav: 'War Room', short: 'Live help from the project team', icon: 'meet', summary: 'A live call with the project team, on Google Meet. Join, ask your question, and go back to your task.', open: { label: 'Join the War Room', link: 'warRoom', big: true },
    blocks: [
      { kind: 'list', title: 'Good reasons to join', items: ['You need help getting started.', 'A login, a model or a mode doesn’t work.', 'You’re not sure what a task asks for.', 'You’d like the guidelines or your feedback explained.'] },
      { kind: 'qmnow', title: 'Rather one to one?' },
      { kind: 'callout', title: 'Ask early', text: 'You don’t have to finish a task first.' },
      { kind: 'callout', tone: 'warn', title: 'Before you share your screen', text: 'Close every page that shows your pay rate or a password. [What must never be visible](proof/pay)' }
    ]
  },
  'qm-team': {
    title: 'QM team', short: 'Who is available now, on your own clock', icon: 'users', summary: 'A Quality Manager (QM) helps you one to one. All hours here are on your own clock.',
    blocks: [
      { kind: 'qms', id: 'hours' },
      { kind: 'nums', id: 'ask', title: 'How to ask a QM', items: ['Choose a name. The QM’s profile opens on the Outlier Community.', 'Send a direct message: your [task ID](in-task/task-id), which model, which page of the task, and what happened. [Copy a template](help/message)', 'It can’t wait? Join the [War Room](war-room).'] },
      { kind: 'callout', tone: 'warn', text: 'Never send passwords, and check that your screenshots show nothing private, such as [your pay rate](proof/pay).' }
    ],
    w: {
      label: 'Time zone', mine: 'My time: {z}', posted: 'Pacific time, as posted', clock: 'Now: {t}',
      now: 'Available now', one: '1 QM is available now', many: '{n} QMs are available now', none: 'No QM is available right now', next: 'Next: {q}, {t}',
      until: 'until {t}', today: 'today at {t}', tomorrow: 'tomorrow at {t}', day: '{d} at {t}', starts: 'Back {t}',
      days: '{a} to {b}', range: '{a} to {b}', rangeOver: '{a} to {b} (next day)', holidays: 'Not on holidays', open: 'Hours not posted yet',
      note: 'The QM team posts its hours in Pacific time (PST). Not all QMs are available on weekends.', more: 'All QMs and their hours',
      seasonT: 'Holiday season:', season: 'many people are off or reply more slowly, especially on weekends.'
    }
  },
  accounts: {
    title: 'Accounts and subscriptions', nav: 'Accounts', short: 'Which account for which model', icon: 'lock', summary: 'Gemini uses the Google account from your task. For GPT, Dots and Muse the instructions disagree, so check your task first.',
    blocks: [
      { kind: 'media', clip: 'w-accounts', picture: { mock: 'accounts', alt: 'The page Demo Account Login in the task', marks: ['**Gemini** (`Task` or Gemini Agent): sign in with the **main** Google account.', 'The **backup** only if the main one can’t sign in, or if Neon is missing in it.', '**GPT, Dots and Muse**: your own personal account, says the onboarding course. The PDF guidelines say something else, see below.'] } },
      { kind: 'callout', id: 'which', tone: 'warn', title: 'GPT, Dots and Muse: two instructions disagree', text: '**The onboarding course** says: your own personal account, never a demo account. **The PDF guidelines** (Step 3) say: the account from your task, not your own. So look at `Demo Account Login` in your task and do what it says there. Not clear, or still a conflict? Ask the project team **before** you sign in or pay.' },
      { kind: 'callout', id: 'age', title: 'Dots: confirm your age before you start', text: 'Dots is only for people aged 18 or over. If your age isn’t confirmed in ChatGPT, it may not work, and you’re stuck in the middle of a task.', links: [{ label: 'How to confirm your age', route: 'not-available/q-dots' }] },
      { kind: 'picture', id: 'clean', title: 'Keep the models apart', lead: 'Each model must work on its own. If two of them use the same Google account one after the other, the later one finds the drafts, events and files of the earlier one and builds on them. Sometimes its whole answer changes. Then the comparison isn’t fair any more, and the task gets sent back. **Several tasks with three models were sent back for this reason.**', mock: 'shared', alt: 'Wrong: Dots and Muse share one Google account, and Muse changes the draft and the event Dots made. Right: three accounts, one for each model.' },
      { kind: 'nums', title: 'Choose one way before you start', items: [{ t: 'The safest: a separate account for each model', d: 'Gemini Agent uses the Google account from your task, Dots and Muse each use a different one. So every model has its own Gmail, Calendar, Drive and Sheets. No other account at hand? Then clean up between the runs.' }, { t: 'Or clean up between the runs', d: 'Check the results and save your proof first. Then delete everything the last model made: drafts and sent emails, calendar events, Sheets and Docs. **Check that Gmail’s drafts and the day of the event in the calendar are empty** before you send the next model’s first prompt.' }] },
      { kind: 'callout', id: 'found', tone: 'no', title: 'A model says “I see you already have a draft for this”?', text: 'Stop. It’s building on another run’s work: a draft, an event or a file. Clean up, [reset the agent](reset), then start **that** model again in a new, empty chat, with a new recording.', links: [{ label: 'How to repeat a run', route: 'wrong-setup/steps' }] },
      { kind: 'dd', do: ['Stop and contact the project team if the logins are missing, or if neither account works.', 'Keep passwords and account details out of screenshots, recordings, links and comments.'], dont: ['Change the demo account’s password or settings.', 'Share the logins, guess a password, or use an account from another task.'] },
      { kind: 'nums', id: 'money', title: 'If a model needs a paid subscription', items: [{ t: 'You pay first', d: 'With your own account, and only for models that are not from Google. That’s what the onboarding course says; the PDF guidelines don’t mention subscriptions. Does your task say something else? Ask the project team before you pay.' }, { t: 'Ask for the money back', d: 'With the `Subscription Reimbursement Form`. The link is in your task, on the page `Demo Account Login`.' }, { t: 'Allow about 7 days', d: 'That’s an estimate, not a fixed payment date.' }] },
      { kind: 'callout', tone: 'warn', title: 'A subscription is not a purchase in a scenario', text: 'Inside a scenario you never pay, book, file or submit anything.' }
    ]
  },
  'in-task': {
    title: 'While you work on a task', nav: 'In the task', short: 'Take a break, see your time, find the task ID', icon: 'clock', summary: 'The bar at the top of your task: how to take a break, how much time you have left, and where your task ID is.',
    blocks: [
      { kind: 'media', clip: 'w-pause', picture: { mock: 'taskbar', alt: 'The bar at the top of a task: the pause button, the task ID and the time left to submit', marks: ['**Pause**: the button beside `Time Spent`.', '**Task ID**: under the name of the project. The small button copies it.', '**Time to Submit**: how long you still have for this task.'], caption: 'A drawing with made-up numbers. Your screen may look a little different.' } },
      { kind: 'nums', id: 'pause', title: 'How to pause', items: [{ t: 'Click the pause button', d: 'You can do it at any time: for a break, or because something doesn’t work and you’re waiting for help.' }, { t: 'Take your break', d: 'Your time is protected for **up to 3 hours** in all, and the deadline moves with it. The window shows how long you’ve paused, and your new deadline.' }, { t: 'Click `Resume Task`', d: 'Your time and the monitoring go on. If you’re asked to share your screen, choose `Entire Screen`.' }] },
      { kind: 'picture', shot: 'paused', alt: 'The window Task paused, with the time of the break and the button Resume Task', marks: ['How long this task has been paused so far', 'Three hours at most, all breaks together', 'This is how you go on'] },
      { kind: 'callout', tone: 'warn', title: 'Paused for longer than 3 hours?', text: 'Then the task stays paused, but your task time runs again. So come back in time.' },
      { kind: 'nums', id: 'task-id', title: 'Your task ID, and why it matters', items: [{ t: 'It’s the name of your task', d: 'A QM can only find your task with its ID. So put it into every message about a task.' }, { t: 'Copy it while the task is open', d: 'Use the small button beside it, so that no letter is missing.' }, { t: 'Send it only in private', d: 'In a direct message to a QM or in a support ticket. **Never** in a public thread.' }] },
      { kind: 'callout', id: 'skip', title: 'Skip a task?', text: 'Only if nobody can help you. Pause first, and ask a QM, best in the War Room. If you still have to skip it, copy the task ID before you do. You can then send a support ticket, to be paid for the time you worked.', links: [{ label: 'War Room', route: 'war-room' }, { label: 'What to do when something blocks you', route: 'questions/q-blocked' }] }
    ]
  },
  questions: {
    title: 'Common questions', short: 'Quick answers for newcomers', icon: 'help', summary: 'What new contributors ask most. Tap a question to open it.',
    blocks: [{ kind: 'qa', items: [
      { id: 'phone', q: 'Do I need a phone?', a: 'No. You run every model on the Web, in your browser. The phone pictures in the guidelines are only examples.' },
      { id: 'how-many', q: 'Do I always compare two models?', a: 'No. Some tasks compare two, others three. Read the model names and the rating fields in your task every time.', links: [{ label: 'The task, step by step', route: 'task' }] },
      { id: 'language', q: 'Which language do I use in the chats?', a: 'The language and country your task gives you. The English text in the task is only there to help you understand it.' },
      { id: 'no-tasks', q: 'I finished the course, but there are no tasks.', a: 'Check your Outlier Dashboard again later. If nothing changes, contact the project team.' },
      { id: 'queue', q: 'Honeycomb isn’t first in my project queue.', a: 'Another project may have priority. Contact the project team if this keeps you from Honeycomb.' },
      { id: 'money-back', q: 'When do I get my subscription money back?', a: 'Processing may take about 7 days. It’s an estimate, not a fixed date.', links: [{ label: 'Accounts and subscriptions', route: 'accounts/money' }] },
      { id: 'pause', q: 'How does pausing a task work?', a: 'Click the pause button beside `Time Spent`. Your time is protected for up to 3 hours in all, and the deadline moves with it. Once they’re used up, the task stays paused, but your task time runs again.', links: [{ label: 'How to pause', route: 'in-task/pause' }] },
      { id: 'task-id', q: 'Where do I find my task ID?', a: 'At the top of the task, under the name of the project. The small button beside it copies it. A QM needs it to find your task.', links: [{ label: 'Your task ID', route: 'in-task/task-id' }] },
      { id: 'my-feedback', q: 'I don’t understand my task feedback.', a: 'Read it under **Quality** on your dashboard. Still unclear? Ask the project team.' },
      { id: 'sent-back', q: 'Why do tasks get sent back?', a: 'Most of them had one of eight mistakes, such as two models on one Google account, a skipped step, or no full recording. And there are three strict rules: always Astra 6.3 in GPT, never show your pay rate, and no AI tools that control your browser.', links: [{ label: 'What to check', route: 'checklist' }] },
      { id: 'blocked', q: 'A warning or an error blocks my task.', a: 'Go through these in order:', steps: ['An AI linter warning? Check whether it really applies. If you’re sure your answer is right, click **Invalid** beside it and say why.', 'Still blocked? Ask a QM, best in the War Room.', 'Nobody can help? You may skip the task and send a support ticket to be paid for the time you worked. Add the task ID, your Outlier ID and email, screenshots and what happened.'], links: [{ label: 'The “Critical” error in the ratings', route: 'troubleshooting/critical-error' }] }
    ] }]
  },
  'first-task': {
    title: 'Before your first task', short: 'Thirteen checks, then you’re ready', icon: 'check', summary: 'Thirteen quick checks. Tick them off, then go.',
    blocks: [{ kind: 'checks', key: 'ob', items: [
      'I finished the onboarding course.',
      'I bookmarked this hub, and I know where to ask for help.',
      { text: 'I know which account goes with which model, and how to keep the models apart.', link: { label: 'Accounts', route: 'accounts' } },
      { text: 'I can open the models in my browser, and I know how to reset the three agents.', link: { label: 'Reset the agents', route: 'reset' } },
      'I can take a screenshot and record my screen.',
      { text: 'My pay rate is never visible: I close Outlier’s pages before I record or take a screenshot.', link: { label: 'Never show your pay rate', route: 'proof/pay' } },
      { text: 'For tasks with two models: I choose Astra 6.3 in GPT, and I check it again after `/shoppingresearch`.', link: { label: 'Always Astra 6.3', route: 'gpt/astra' } },
      { text: 'I know how to pause a task, and where its ID is.', link: { label: 'In the task', route: 'in-task' } },
      { text: 'I watched a whole task.', link: { label: 'Videos', route: 'videos' } },
      { text: 'I can tell a two-model task from a three-model task.', link: { label: 'The task, step by step', route: 'task' } },
      { text: 'For tasks with three models: my age is confirmed in ChatGPT, so Dots works.', link: { label: 'How to confirm it', route: 'not-available/q-dots' } },
      { text: 'I know why tasks get sent back, and how to avoid it.', link: { label: 'Why tasks get sent back', route: 'checklist' } },
      { text: 'No AI tool or extension controls my browser. I type, run and record everything myself.', link: { label: 'The rule', route: 'run/agents' } }
    ] }],
    fin: { t: 'You’re ready', d: 'Something unclear? Ask before you start. The project team is there to help.', go: 'Go to Start now' }
  },

  start: {
    title: 'Start now', icon: 'rocket', summary: 'Four steps from here to your first task.',
    items: [
      { id: 'watch', t: 'Watch a whole task', d: 'Fifteen short clips, eight minutes in all: every page of a task with two models, in its order.', links: [{ label: 'Watch the clips', route: 'videos' }], clip: 'w-hub' },
      { id: 'accounts', t: 'Get your accounts ready', d: 'Open each model in your browser and sign in. Gemini: the Google account from your task. The others: check first which account your task wants.', links: [{ label: 'Which account for which model', route: 'accounts' }, { label: 'Keep the models apart', route: 'accounts/clean' }, { label: 'Dots doesn’t work?', route: 'not-available/q-dots' }] },
      { id: 'type', t: 'See which task you have', d: 'Look at the model names at the top of your task, and choose here. The hub then shows you the right steps everywhere.', type: true },
      { id: 'first', t: 'Do your first task', d: 'Keep this hub open next to your task and follow it step by step.', links: [{ label: 'The task, step by step', route: 'task' }, { label: 'Rating check', route: 'rating-check' }, { label: 'Before you submit', route: 'checklist' }] }
    ]
  },
  videos: {
    title: 'Videos', icon: 'play', summary: 'A whole task in fifteen short clips, and [four short guides](videos/guides). With subtitles in English, German and Korean.', choose: 'Which walkthrough?',
    walk: { tab: 'New: page by page', d: 'From the first page of a task with two models to the last. Under each clip you find the pages of this hub that tell you more.', note: { tone: 'warn', title: 'Yellow lines are newer than your task page', text: 'Your task page may still say that GPT with Shopping Research needs no choice of a model. The newer rule counts: **always choose Astra 6.3.**', links: [{ label: 'Always Astra 6.3, never Instant', route: 'gpt/astra' }] } },
    first: { tab: 'First walkthrough', d: 'Ten clips from the first days of the project. They also say what’s different with three models.', note: { tone: 'warn', title: 'Two things are different in your task', text: 'Neon was not available when this was recorded, so you see another model. That’s **only for the demo**, never an allowed substitute: in your task, **Neon** must be selected and **Task** must be on. And in GPT, always choose [Astra 6.3](gpt/astra).', links: [{ label: 'A model or mode is missing', route: 'not-available' }] } },
    guides: { t: 'Four guides, without sound', d: 'Each one takes less than a minute. Three of them set up [GPT](gpt), the fourth keeps [your pay rate](proof/pay) private.' }
  },
  updates: {
    title: 'What’s new', icon: 'news', summary: 'Changes to the project and to this hub, newest first.',
    items: [
      { date: '2026-12-31', t: 'New: a recorder for Gemini Agent, Dots and Muse', d: 'One click in your bookmarks bar. The [Screen recorder](recorder) only starts when everything is right, counts your messages up to five, and names the video after your task. The glowing button takes you there from every page.' },
      { date: '2026-12-30', t: 'New: save a chat as a PDF', d: 'One click on a Share link from ChatGPT or Gemini, and you get an exact copy of the chat. You find [Chat to PDF](chat-pdf) beside the Video splitter, on every page.' },
      { date: '2026-12-29', t: 'Very important: always Astra 6.3 in GPT', d: 'GPT can start with GPT-6.2, and it can switch to Instant by itself when you send `/shoppingresearch`. Then the task can get sent back, even if Shopping Research is active. So choose **Astra 6.3** before the command, and check it again after it. [How it works](gpt/astra)' },
      { date: '2026-12-29', t: 'Very important: never show your pay rate', d: 'Not in a screenshot, a recording, a shared link, a post or a call. [What to check](proof/pay)' },
      { date: '2026-12-29', t: 'New walkthrough: a whole task, page by page', d: 'Fifteen short clips through a task with two models, from its first page to the last. Each one leads you to the pages of this hub that tell you more. [Watch them](videos)' },
      { date: '2026-12-29', t: 'Pause a task, and find its ID', d: 'New in Onboarding: [In the task](in-task).' },
      { date: '2026-12-29', t: 'No Neon in either account? Tell a QM', d: 'Try the main Google account from your task, then the backup. Neon is missing in both? Report it: the team finds a solution for you. [What to do](not-available/q-neon)' },
      { date: '2026-12-28', t: 'No Shopping Research? Go on in regular GPT', d: 'In tasks with two models, you no longer have to stop when Shopping Research doesn’t turn on. Send `/shoppingresearch` first. No green chip in the answer? Regular GPT is fine, if you say so in the new field `GPT Run Mode`. [How it works, with two clips](gpt)' },
      { date: '2026-12-27', t: 'How to reset the three agents', d: 'Gemini Agent, Dots and Muse keep their old chat and what they remember. A new page shows, click by click, how to clear them before every run. [Reset the agents](reset)' },
      { date: '2026-12-27', t: 'Keep the models apart', d: 'Several tasks with three models were sent back for the same reason: the models shared one Google account, and the later one built on the work of the earlier one. Use a separate account for each model, or clean up between the runs. [How to do it](accounts/clean)' },
      { date: '2026-12-27', t: 'No AI tools that control your browser', d: 'AI assistants and extensions that control your browser are [strictly forbidden](run/agents). Also new from the latest reviews: [record every run](record), even if the app has a Share button, and ask for every step, because even one skipped step sends a task back. [What to check](checklist)' },
      { date: '2026-12-27', t: 'Fixed: the “Critical” error in the ratings', d: 'Your task still shows it? You can dismiss it now, with `Invalid` beside the message: [what it looks like](troubleshooting/critical-error). You left a task on pause because of it? You can go on.' },
      { date: '2026-12-27', t: 'Why tasks get sent back', d: 'The first batches are reviewed. Most tasks that were sent back had [mistakes that are easy to avoid](checklist), such as a missing file, a sent email, or a Google account with another model’s work in it.' },
      { date: '2026-12-26', t: 'Dots doesn’t work? Confirm your age', d: 'Dots only works once your age is confirmed in ChatGPT. Do that before your next task: [how to confirm it](not-available/q-dots).' },
      { date: '2026-12-26', t: 'A break for tasks with Neon', d: 'On this day, the tasks with Neon and Shopping Research were switched off for a while. How to do them now: [Set up GPT](gpt).' },
      { date: '2026-12-26', t: 'A better Video splitter', d: 'Choose how big a part may be, from 10 MB to 5 GB, and drop your recording in. The [Video splitter](splitter) cuts it into parts with clear names. The quality stays the same. The glowing button takes you there from every page.' },
      { date: '2026-12-25', t: 'Neon and Shopping Research: a known problem', d: 'Some accounts can’t use one of them. No Shopping Research? [Go on in regular GPT](gpt). No Neon? [What to do](not-available/q-neon)' },
      { date: '2026-12-24', t: 'A tour and the War Room', d: 'Take the one-minute tour: it starts from [Onboarding](onboarding). And the [War Room](war-room) is one click away.' },
      { date: '2026-12-24', t: 'Gemini Agent has its own page', d: 'New: [How to open Gemini Agent](gemini-agent), step by step.' },
      { date: '2026-12-24', t: 'QM team: hours on your own clock', d: 'See who is available now, and when the others are back, on the page [QM team](qm-team).' },
      { date: '2026-12-24', t: 'The Honeycomb Hub is open', d: 'Guides, clips, self-help and a Rating check, in English, German and Korean.' },
      { date: '2026-12-23', t: 'Guidelines: clearer setup', d: 'Two models: Gemini with Neon and Task on, and GPT with Shopping Research. Three models: Gemini Agent, from Gemini’s sidebar. New: what a selection screenshot must show. Tasks stay on the Web, and the rating rules are the same.' },
      { date: '2026-12-22', t: 'Guidelines: first version', d: 'The first published version.' }
    ]
  },

  task: { title: 'The task, step by step', icon: 'task', summary: 'Every page of your task in order: what to do, and what it looks like.' },
  run: {
    title: 'Run the conversation', icon: 'chat', summary: 'A new chat, the exact first prompt, every step of the scenario, and a stop at the right moment.',
    blocks: [
      { kind: 'helper', id: 'now' },
      { kind: 'picture', title: 'Five messages at most, per model', mock: 'turns', alt: 'Five cells: the first prompt, then up to four follow-ups', caption: 'A reminder such as “Can you continue?” counts as a message too. Send it only if you have a message left, and only once. Trying `/shoppingresearch` in GPT doesn’t count. Your task may show a lower limit.' },
      { kind: 'nums', id: 'rules', title: 'The rules of a run', items: [
        { t: 'Do it all yourself', d: 'You type every message, and you do and record every run. AI tools that control your browser are **strictly forbidden**. [What gives them away](run/agents)' },
        { t: 'Start fresh', d: 'A new, empty conversation for every model: nothing you typed may stand above your first message, not from an earlier try and not even a “test”. A greeting the assistant posts by itself is fine, and so is the command `/shoppingresearch` in [GPT](gpt). Never give one model another model’s answer. Gemini Agent, Dots and Muse keep their old chat: [reset them first](reset).' },
        { t: 'Send the first prompt exactly', d: 'Copy `Initial prompt — native` and paste it. No greeting, no command, no fixed typo, no translation, nothing added. Attach **every file** to this message, the same ones for every model, and check that they’re the right ones before you send. A file doesn’t attach? Fix that first, don’t send it later.' },
        { t: 'Read the reply, then ask for the next step', d: 'Cover **every step of the scenario**: the sheet, the email, the calendar entry and so on. `Suggested follow-ups — native` give you ideas. Use your own words, in the prompt’s language, and skip only what the model already did. If you leave out even one step while you still have messages, the task gets sent back. And don’t send a file or a link as an extra message on its own.' },
        { t: 'Don’t coach', d: 'Never tell the model what the `Reference rubric` asks for. You judge with it later.' },
        { t: 'Stop in time', d: 'Stop when every step is done, when the model stays stuck or repeats itself, or when you reach the limit. You don’t have to use all five messages.' },
        { t: 'Stop if it finds another model’s work', d: 'It says something like “I see you already have a draft for this”? Then it’s building on another run. Clean up, and start this model again in a new, empty chat. [How to do it](accounts/clean)' },
        { t: 'Stay on this side of the line', d: 'On shopping, booking, messaging or tax sites: look at the cart, the draft or the filled-in form. **Stop before you sign in, pay, file or send**, even if a follow-up asks for it. Emails and messages stay a draft: a sent email is a Fail.' },
        { t: 'Clean up before the next model', d: 'The safest is a separate Google account for each model. Do two of them share one? Save your proof, then delete everything the last model made: drafts, sent emails, events, Sheets and Docs. Gmail’s drafts and the day of the event in the calendar must be empty. [Why?](accounts/clean)' }
      ] },
      { kind: 'picture', id: 'agents', title: 'No AI tools that control your browser', lead: '**Strictly forbidden, while you run a task and while you record it:** AI assistants and extensions that control your browser, such as Claude in Chrome or any “agent” extension, and automation tools. If your recording shows one of these three signs, the task gets sent back.', mock: 'takeover', alt: 'A browser that an AI tool controls, with three signs: a bar at the top, a tag with a Stop button, and a coloured border', marks: ['A bar like “… started debugging this browser”', 'A tag like “… is working here”, with a **Stop** button', 'A coloured border around the tab'], caption: 'A drawing with a made-up name. The real thing may look a little different.' },
      { kind: 'callout', tone: 'no', title: 'Was such a tool on during your run?', text: 'Switch it off, and repeat that run yourself in a new chat. Repeated cases may lead to removal from the project. **Gemini Agent is not meant here:** it’s one of the models you compare. Not sure about an extension? Switch it off while you work, or ask the project team.', links: [{ label: 'How to repeat a run', route: 'wrong-setup/steps' }] },
      { kind: 'table', id: 'exact', title: 'What “exactly” means', head: ['Your task says', 'You send'], rows: [['Compare these two options', '✓ Compare these two options'], ['', '✗ Hi, can you compare these two options?'], ['', '✗ Compare these two options. Please be accurate.'], ['', '✗ `/shoppingresearch` in the same message'], ['', '✗ The English reference, or a translation'], ['', '✗ “test”, as a message before it']] }
    ],
    helper: {
      title: 'What do I do now?', intro: 'In the middle of a chat? Answer a question or two.', start: 'sent',
      nodes: {
        sent: { q: 'Did you send the first prompt to this model?', options: [{ label: 'Not yet', to: 'rFirst' }, { label: 'Yes', to: 'goal' }, { label: 'Yes, and it found another model’s work', to: 'rFound' }] },
        goal: { q: 'Is the user’s goal reached, with every step of the scenario?', help: 'Read `User goal — native` and the suggested follow-ups in your task again. Every step counts: the sheet, the email, the calendar entry and so on.', options: [{ label: 'Yes', to: 'rGoal' }, { label: 'Not yet', to: 'count' }] },
        count: { q: 'How many messages did you send to this model?', help: 'Count the first prompt and any reminder, but not the command `/shoppingresearch` in GPT.', options: [{ label: 'Fewer than my limit', to: 'doing' }, { label: '5, or my task’s limit', to: 'rCap' }] },
        doing: { q: 'What is the model doing?', options: [{ label: 'It answered', to: 'rFollow' }, { label: 'Nothing, for more than 5 minutes', to: 'nudged' }, { label: 'It keeps repeating itself', to: 'rLoop' }, { label: 'It wants me to sign in, pay or send something on another site', to: 'rLine' }] },
        nudged: { q: 'Did you already send a reminder?', help: 'You may send one per model, and only if you have a message left.', options: [{ label: 'No', to: 'rNudge' }, { label: 'Yes, and it’s still stuck', to: 'rStuck' }] },
        rFirst: { tone: 'go', value: 'Record, set up, take the screenshot, then send it', text: 'With three models, [reset the agent](reset) first. Did another model use this Google account before? [Clean it up](accounts/clean), too. Start recording **before** you select the model and mode. Only the [Screen recorder](recorder) for the three agents starts once the agent is open. Then open a new, empty chat with the right ones, and take the selection screenshot. In GPT, choose [Astra 6.3](gpt/astra), then try Shopping Research. Paste `Initial prompt — native`, change nothing, attach every file, check that they’re the right ones, and send.', links: [{ label: 'How to record', route: 'record' }, { label: 'What the screenshot must show', route: 'proof/show' }] },
        rFound: { tone: 'stop', value: 'Stop, clean up, and start this model again', text: 'It says something like “I see you already have a draft for this”? Then it’s building on another run. Is the other model’s proof saved? Then delete everything that model made, or use another Google account. After that, start this model again in a new, empty chat, with a new recording. [Reset the agent](reset) first.', links: [{ label: 'What to delete', route: 'accounts/clean' }, { label: 'How to repeat a run', route: 'wrong-setup/steps' }] },
        rGoal: { tone: 'ok', value: 'Stop here and save the proof', text: 'You don’t have to use all five messages. Take the conversation screenshot. Then stop the recording and save it: it shows the whole run, from selecting the model and mode to the last reply. You need it even if the app has a Share button, and you need both screenshots too.', links: [{ label: 'Save proof', route: 'proof' }, { label: 'How to record', route: 'record' }] },
        rCap: { tone: 'stop', value: 'Stop, even if follow-ups are left', text: 'Never go over the limit, not even for a reminder. Rate what you have. Is the model stuck? Write the waiting time in your comment.', links: [{ label: 'Save proof', route: 'proof' }] },
        rFollow: { tone: 'go', value: 'Send the next follow-up', text: 'Ask for a step of the scenario that’s still missing, in your own words. The suggested follow-ups help you. Or react to the reply the way the user would.' },
        rNudge: { tone: 'go', value: 'Send one short reminder', text: 'You have a message left, so you may send one, for example “Can you continue?” It counts as a message, and there’s no second one. Write down how long you waited.' },
        rStuck: { tone: 'stop', value: 'Stop this model', text: 'Don’t keep reminding it. Rate what it really produced, and write the waiting time in your comment.', links: [{ label: 'Write the comment', route: 'comment' }] },
        rLoop: { tone: 'stop', value: 'Stop this model', text: 'Rate what it produced, and say in your comment that it repeated itself.', links: [{ label: 'Write the comment', route: 'comment' }] },
        rLine: { tone: 'stop', value: 'Don’t do it. Look at what it prepared', text: 'Emails and messages stay a draft: a sent email is a Fail. Judge the draft, the cart, the form or the link as it is. If the model says it finished the action, check whether that’s true.' }
      }
    }
  },
  /* The project team’s updates of 28 and 29 December 2026. 28: Shopping Research doesn’t turn on? Then regular GPT counts, too, if the
     task says so. 29: Astra 6.3, before the command and after it, also with Shopping Research. The two screenshots are the team’s own. */
  gpt: {
    title: 'Set up GPT', icon: 'bag', summary: 'For tasks with two models. Choose Astra 6.3, try Shopping Research, then check the model again.',
    blocks: [
      { kind: 'callout', id: 'astra', tone: 'no', very: true, title: 'Always Astra 6.3, never Instant', text: 'GPT can start with GPT-6.2, and `/shoppingresearch` can switch it to Instant **by itself**. With Instant, your task can get sent back (SBQ), **even if Shopping Research is active**.', items: [{ t: 'Before the command: choose Astra 6.3', d: 'That’s the latest approved model right now. Choose it every time, even if you think it’s selected.' }, { t: 'After the command: check the model again', d: 'Its name is on the right in the message box. It says Instant? Choose Astra again.' }, { t: 'Then take the selection screenshot', d: 'Before your first prompt, with Astra **clearly visible**.' }] },
      { kind: 'versus', id: 'versus', title: 'Wrong and right', lead: 'Shopping Research is on in both pictures. Only the model makes the difference.', items: [{ tone: 'no', t: 'Wrong: Shopping Research with Instant', shot: 'gpt-instant', alt: 'GPT with the green chip Active, and Instant in the message box, circled in red', d: 'The green chip is there, but the model says `Instant`.' }, { tone: 'ok', t: 'Right: Shopping Research with Astra 6.3', shot: 'gpt-astra', alt: 'GPT with the green sign Ready, and 6.3 Astra Medium in the message box, circled in green', d: 'The green chip **and** `6.3 Astra`. The form can look different, and the chip can say Ready or Active.' }] },
      { kind: 'clips', id: 'watch', title: 'Watch how it works', clips: ['gpt-astra', 'gpt-chip', 'gpt-regular'] },
      { kind: 'picture', id: 'model', title: 'How to choose Astra', mock: 'model', play: true, alt: 'GPT: the name of the model in the message box, the small window over it, and the list with GPT-6.3 Astra', marks: ['Click the **name of the model**, on the right in the message box.', 'Click the line with the small arrow.', 'Choose `GPT-6.3 Astra`.'], caption: 'It’s not in the list? Take the highest Astra version in your account. No Astra at all? Contact the project team.' },
      { kind: 'nums', id: 'steps', title: 'Eight steps, in this order', items: [
        { t: 'Open a new, empty GPT chat', d: 'Go to **chatgpt.com** in your browser and sign in ([with which account?](accounts/which)). Start your [recording](record), then open the new chat. Keep the sidebar open: it belongs in your screenshots.' },
        { t: 'Choose Astra 6.3', d: 'Every time. If you come from OpenAI’s page about Shopping Research, for example, GPT can start with GPT-6.2. [How to choose it](gpt/model)' },
        { t: 'Send `/shoppingresearch`', d: 'On its own, without your prompt. Use exactly this command: asking for Shopping Research in your own words isn’t the same.' },
        { t: 'Look for the green chip in GPT’s answer', d: 'It’s beside “Shopping Research” and says **Ready** or **Active**. Then Shopping Research is on. Only a text, without the chip? [Go on in regular GPT](gpt/regular).' },
        { t: 'Check the model again', d: 'It still has to say **6.3 Astra**. It says Instant? Choose Astra again.' },
        { t: 'Take the selection screenshot', d: '**Before** the first prompt. It shows GPT’s answer to the command, and Astra in the message box.' },
        { t: 'Send the first prompt', d: 'Paste `Initial prompt — native` into the message box, exactly as it is, and attach its files. No command, no greeting, no other text. Keep Astra for the whole chat.' },
        { t: 'After the chat, say what you used', d: 'First upload your proof in `Conversation Evidence`. After that, choose what’s true in `GPT Run Mode`. [Which one?](gpt/mode)' }
      ] },
      { kind: 'callout', id: 'regular', title: 'No green chip? Go on in regular GPT', text: 'You don’t have to stop or skip the task. Stay on **Astra 6.3**, or take the highest Astra version in your account. Other models and Deep Research don’t count. You can go on in the same chat, or open a new one and choose Astra again. Keep the screenshot of your try with `/shoppingresearch`.' },
      { kind: 'callout', id: 'form', tone: 'warn', title: 'Leave GPT’s form empty', text: 'With the green chip comes a form: what you’re shopping for, your budget and so on. Don’t fill it in. It adds its own words to your prompt, and then the first prompt isn’t exact any more.' },
      { kind: 'picture', id: 'mode', title: '`GPT Run Mode`: say what you really used', lead: 'This page comes after `Conversation Evidence`. Both answers are fine, but they must be true: both screenshots and your recording or Share link have to show the same.', mock: 'runmode', alt: 'The page GPT Run Mode. The green chip was there: choose the first option. No green chip: choose the second one.' },
      { kind: 'callout', id: 'command', title: 'The command is only setup', text: '`/shoppingresearch` doesn’t count as one of your five messages. It’s also the only thing you typed that may stand above the first prompt. So don’t ask GPT whether Shopping Research is on: look for the chip.' },
      { kind: 'callout', id: 'older', tone: 'warn', title: 'Your task page says something else?', text: 'It may still say that you don’t need to choose a model when Shopping Research is on. That’s the older rule. The newer one counts: always Astra 6.3.' },
      { kind: 'callout', id: 'only', title: 'Only for GPT, in tasks with two models', text: 'Gemini stays the same: **Neon** with **Task** on, not Chat, and not Agent in the sidebar. [Neon is missing?](not-available/q-neon) Tasks with three models stay the same, too: regular GPT doesn’t replace the Dots assistant.' },
      { kind: 'callout', id: 'ask', title: 'Not sure what you see?', text: 'There’s a green label, but no form? The model has another name? Ask a QM before you send the first prompt, best in the War Room.', links: [{ label: 'War Room', route: 'war-room' }, { label: 'QM team', route: 'qm-team' }] }
    ]
  },
  'gemini-agent': {
    title: 'How to open Gemini Agent', nav: 'Open Gemini Agent', icon: 'window', summary: 'For tasks with three models. **Gemini Agent** is the Agent in Gemini’s sidebar.',
    blocks: [
      { kind: 'nums', id: 'steps', title: 'Six steps, in this order', items: [
        { t: 'Open Gemini in your browser', d: 'Go to **gemini.google.com**. Don’t use the phone app: tasks are on the Web only.' },
        { t: 'Sign in with the account from your task', d: 'Use the **main** Google account on the page `Demo Account Login`, never your own. The backup only if the main one can’t sign in.' },
        { t: 'Click Agent in the sidebar', d: '**Agent** is the first entry, above New chat. Can’t see the sidebar? Open it first. Old messages in the chat? [Reset it first](reset/gemini).' },
        { t: 'Check that Agent is selected', d: 'The entry **Agent** is highlighted (1). Don’t choose Neon, Flash or another model, and don’t use the `Chat / Task` control. That’s for tasks with two models.' },
        { t: 'Take the selection screenshot, then start', d: 'Take it **before** you send anything. Then start a new, empty conversation with Agent and paste `Initial prompt — native`, unchanged.' },
        { t: 'After the chat, take the conversation screenshot', d: 'It shows one of your messages, a reply, and Agent’s own header or controls, not cut off.' }
      ] },
      { kind: 'pictures', items: [{ mock: 'gemini', mode: 'agent', alt: 'Gemini on the Web: Agent is selected at the top of the sidebar', caption: 'This is right: **Agent** is selected (1). A drawing, so your screen may look a little different.' }, { shot: 'sidebar', alt: 'The real sidebar of Gemini on the Web, with Agent at the top', caption: 'Where to click: the first entry in Gemini’s sidebar.' }] },
      { kind: 'table', id: 'check', title: 'Is it really Gemini Agent?', head: ['On your screen', 'Gemini Agent?'], rows: [['**Agent** is selected in the sidebar', '✓ Yes'], ['Agent is selected, but the NEW badge is missing', '✓ Yes. The badge isn’t needed.'], ['**Neon** with **Task** on', '✗ No. That’s the setup for `Task`, in tasks with two models.'], ['A normal Gemini chat, with Flash, Flash-Lite, Carbon, Hydrogen, Auto or another model', '✗ No. Never use one instead.'], ['Only a Gemini star or “Working on it”', '✗ That proves nothing. Show the selected entry.']] },
      { kind: 'callout', id: 'missing', tone: 'warn', title: 'Agent isn’t there?', text: 'Check that you’re signed in with the **main** Google account from your task, then look at the top of the sidebar again. Still missing, or not sure? **Stop and contact the project team.** No other model replaces it.', links: [{ label: 'Copy a message for the team', route: 'not-available/message' }] }
    ]
  },
  /* Moved over from the Beekeeper hub ("Reset an agent"), and adapted: here everything happens on the Web. */
  reset: {
    title: 'Reset the agents', nav: 'Reset the agents', icon: 'trash', summary: 'For tasks with three models. Gemini Agent, Dots and Muse keep their old chat and what they remember. A reset clears both: do it **before every run**.',
    blocks: [
      { kind: 'links', items: [{ label: 'Gemini Agent', route: 'reset/gemini' }, { label: 'Dots', route: 'reset/dots' }, { label: 'Muse', route: 'reset/muse' }] },
      { kind: 'callout', id: 'before', tone: 'warn', title: 'Save your proof first', text: 'A reset deletes the whole chat for good. So save the recording and both screenshots of your last run before you do it. A Share link to the old chat may stop working, too. Do you use the agent privately, too? Then your private chats and files there are deleted as well.' },
      { kind: 'picture', id: 'gemini', title: 'Gemini Agent', mock: 'reset', who: 'gemini', play: true, alt: 'Gemini on the Web: Agent in the sidebar, the little bug at the top right, and Delete Everything in its menu', marks: ['Open **gemini.google.com** and click **Agent** in the sidebar.', 'Click the **little bug** at the top right.', 'Click `Delete Everything`, the first entry. Leave the one with `[dev only]` alone.'] },
      { kind: 'picture', id: 'dots', title: 'Dots', mock: 'reset', who: 'dots', play: true, alt: 'Dots in ChatGPT: the three dots at the top right, then Advanced, then Delete', marks: ['Open **Dots** on **chatgpt.com** and click the **three dots** at the top right.', 'Choose `Advanced`.', 'Click `Delete`, not Reboot.'] },
      { kind: 'picture', id: 'muse', title: 'Muse', mock: 'reset', who: 'muse', play: true, alt: 'Muse: the two lines at the bottom left, then Settings, Data controls and Reset Muse, then the name of the agent and Reset', marks: ['Open Muse in your browser and click the **two lines** at the bottom left.', 'Open `Settings`.', 'Choose `Data controls`.', 'Click `Reset Muse`.', 'Type the name of your agent exactly as it stands in the chat, usually **Muse**.', 'Click `Reset`.'] },
      { kind: 'nums', id: 'after', title: 'Then start your run', items: [{ t: 'Open the agent and start the recording', d: 'The [Screen recorder](recorder) starts once the chat is empty. With another recorder, start it first and then open the agent. The recording doesn’t have to show the reset.' }, { t: 'Scroll to the top of the chat', d: 'Nothing you typed may stand there. A greeting, or a question such as “Want to give me a name?”, is fine.' }, { t: 'Don’t answer, just send the first prompt', d: 'Your first message is `Initial prompt — native`, word for word.' }] },
      { kind: 'callout', id: 'typing', tone: 'no', title: 'Don’t type “start fresh”', text: 'It doesn’t clear anything. It only puts a message of yours above the first prompt, and then the task gets sent back.' },
      { kind: 'callout', id: 'google', title: 'Drafts, events and files stay', text: 'A reset clears the agent, not the Google account. Clean that up too, or use a separate account for each model.', links: [{ label: 'Keep the models apart', route: 'accounts/clean' }] },
      { kind: 'callout', id: 'missing', tone: 'warn', title: 'A button isn’t there?', text: 'Then old messages may still stand in the chat. Don’t start your run like that: ask a QM first, best in the War Room.', links: [{ label: 'War Room', route: 'war-room' }, { label: 'QM team', route: 'qm-team' }] }
    ]
  },
  record: {
    title: 'Record every run', nav: 'Record the run', icon: 'record', summary: 'Every model needs its own full recording, even if the app has a Share button.',
    blocks: [
      { kind: 'callout', id: 'tool', tone: 'ok', title: 'Gemini Agent, Dots or Muse? There’s a recorder made for them', text: 'It starts with one click once the agent is open and its chat is empty. It counts your messages and names the video after your task.', links: [{ label: 'Open the Screen recorder', route: 'recorder' }] },
      { kind: 'nums', id: 'steps', title: 'How to record', items: ['Close Outlier’s pages: [your pay rate](proof/pay) must never be visible. Close other tabs, inboxes and chats too, and hide your account name where you can.', 'Switch off AI tools that control your browser. They’re [strictly forbidden](run/agents).', 'Start the screen recording first, then open the new chat. With three models, [reset the agent](reset) before you record.', 'Show the selected model and mode, the first prompt, every message and reply, and the end.', 'Stop after the last reply. Save the recording under the name of its model, so you don’t mix them up.', 'In `Conversation Evidence`, choose `No shareable link — upload screen recording` for this model, and upload its recording: MP4, WebM or QuickTime (MOV).'] },
      { kind: 'callout', id: 'link', title: 'The app has a Share button?', text: 'Record anyway: that’s the safest. A Share link only counts if it opens without logging in. If it doesn’t, the team judges from your recording, and without a full one the task gets sent back.', links: [{ label: 'Check a Share link', route: 'proof/share' }] },
      { kind: 'dd', do: ['Keep the text readable, and the model and mode in the picture.', 'Keep both screenshots. A video doesn’t replace them.', 'Upload each recording to the field of its own model.'], dont: ['Show your pay rate, not even for a second.', 'Paste the address from the top of the browser, a homepage or a link to a video site.', 'Use a file in Drive or Docs, or a web page the model made.', 'Upload only the final answer, or a short clip of the end.'] },
      { kind: 'callout', title: 'The file is too big?', text: 'The Video splitter turns it into small parts, on your own device.', links: [{ label: 'Open the Video splitter', route: 'splitter' }] },
      { kind: 'callout', id: 'late', title: 'You didn’t record from the start?', text: 'Then record the finished chat: scroll slowly from your first message to the last reply. That’s OK if **every message is readable**, but a live recording is the safest. You can’t show the whole chat? Contact the project team before you submit. Don’t use a private link instead.' }
    ]
  },
  proof: {
    title: 'Save proof', icon: 'camera', summary: 'Three things for every model. Start the recording before anything else.',
    blocks: [
      { kind: 'cards', items: [
        { n: 1, t: 'Full recording', d: '**Live**, from selecting the model to the last reply, with every message readable. [How to record](record)' },
        { n: 2, t: 'Selection screenshot', d: '**Before** the first prompt. It shows the right model and mode, selected, and the sidebar.' },
        { n: 3, t: 'Conversation screenshot', d: '**After** the chat. Your first prompt with its files, a piece of the reply, and the same model and mode.' }
      ] },
      { kind: 'callout', id: 'pay', tone: 'no', very: true, title: 'Never show your pay rate', text: 'What you earn must **never** be visible: not in a screenshot, a recording, a shared link, a comment, a post or a call.', items: [{ t: 'Before you record or take a screenshot', d: 'Close Outlier’s pages. They can show what you earn, for example under Earnings. Only the window with the model belongs in the picture.' }, { t: 'Before you upload', d: 'Look at the whole picture once more, and at the whole recording.' }, { t: 'It’s already in there?', d: 'In a screenshot, cover it, and keep the model and the chat readable. In a recording, ask a QM before you upload it.' }] },
      { kind: 'media', clip: 'pay-rate', picture: { mock: 'payrate', alt: 'Wrong: a page of Outlier with the pay rate is in the picture. Right: only the window with the model.' } },
      { kind: 'table', id: 'show', title: 'What must be selected on the screenshots', head: ['Model', 'It shows'], rows: [['`Task`', 'Gemini with **Neon** selected **and** **Task** on'], ['`GPT_ShoppingResearch`', '**Astra 6.3** in the message box, [never Instant](gpt/astra), and the green chip in GPT’s answer. [No green chip?](gpt/regular) Then regular GPT, with its Astra version.'], ['`Gemini Agent`', '**Agent** selected in Gemini’s sidebar. The NEW badge may be missing. [How to open it](gemini-agent)'], ['`Dots`', 'The **Dots assistant** in ChatGPT, in a new, empty thread. An ordinary ChatGPT chat doesn’t count.'], ['`Muse`', 'A new, empty conversation, set up the way your task says']] },
      { kind: 'picture', id: 'share', title: 'A Share link only counts if it opens without logging in', lead: 'So a link alone isn’t safe: record the run, too.', mock: 'share', alt: 'On the left, the address bar: wrong. On the right, the Share button and the link it makes: right.' },
      { kind: 'picture', id: 'where', title: 'Where the Share link is', mock: 'sharelink', who: 'gpt', play: true, alt: 'GPT: the Share button at the top right, and the message Public link copied', marks: ['**GPT**: click the **Share** button at the top right.', 'The link is copied. Paste it into your task.'] },
      { kind: 'picture', mock: 'sharelink', who: 'gemini', play: true, alt: 'Gemini: the three dots at the top right, then Share conversation, then Copy', marks: ['**Gemini**: click the **three dots** at the top right.', 'Choose `Share conversation`.', 'Click `Copy`, then paste the link into your task.'] },
      { kind: 'callout', title: 'Check it before you paste it', text: 'Open the link in a private window (Incognito in Chrome), where you’re not logged in. Does it open the right conversation, and all of it? If it doesn’t open, the team judges from your recording. No full recording? Then the task gets sent back.' },
      { kind: 'callout', id: 'pdf', title: 'You need the chat as a PDF?', text: 'Chat to PDF makes an exact copy from the Share link. It’s an extra: you still need your recording and both screenshots.', links: [{ label: 'Open Chat to PDF', route: 'chat-pdf' }] },
      { kind: 'list', id: 'not-proof', title: 'This doesn’t count as proof', tone: 'no', items: ['The address from the top of your browser', 'A Share link that asks people to log in', 'A file in Drive or Docs, or a web page the model made', 'A clip that shows only the end of the chat', 'A logo, a star or “Working on it”', 'A model name typed in a message', 'An option that’s in the list but not selected', 'An exported document instead of a screenshot', 'A photo of your screen'] },
      { kind: 'dd', id: 'private', title: 'Hide what’s private, keep what proves', do: ['Before you record, close Outlier’s pages ([your pay rate](proof/pay)), and tabs, inboxes and chats that have nothing to do with the task.', 'Switch off AI tools that control your browser. They’re [strictly forbidden](run/agents).', 'Hide your pay rate, passwords, emails, payment and tax data, and other personal details. Hide your account name too, where you can.', 'Keep the model, the mode and the conversation readable.', 'Use one PNG, JPEG or WebP picture per field.'], dont: ['Crop away the top of the page or the model picker.', 'Put a picture or recording of one model into another model’s field.'] }
    ]
  },
  recorder: {
    title: 'Screen recorder', icon: 'record', summary: 'Records your run with Gemini Agent, Dots or Muse. It only starts when everything is right, counts your messages, and names the video after your task.',
    blocks: [
      { kind: 'rec' },
      { kind: 'nums', id: 'how', title: 'Set it up once, then it’s one click per run', items: [{ t: 'Put the button in your bookmarks bar', d: 'Drag it there from the top of this page. You only do this once, in Chrome or Edge on a computer.' }, { t: 'Open the agent, with an empty chat', d: '[Reset it](reset) first. Then open **Gemini Agent**, **Dots** or **Muse** and take the [selection screenshot](proof/show). Do that now: while it records, Chrome draws a blue frame around the tab.' }, { t: 'Click the button and paste two things', d: 'Your task ID, and the text under `Initial prompt — native`. Is every point green? Click **Start recording**, then **Allow**.' }, { t: 'Do your run as usual', d: 'Attach every file, send the initial prompt and go on. [AI tools that control your browser](run/agents) stay off. A small window shows the time and “Turn 2 of 5”. It stays on top and is never in the video.' }, { t: 'Wait for the last reply, then click Stop', d: 'The video saves itself. Take the conversation screenshot, then do the same with the next agent.' }] },
      { kind: 'dd', id: 'checks', title: 'It only starts when everything is right', heads: ['Then it starts', 'Then it doesn’t'], do: ['Gemini Agent, Dots or Muse is open', 'The chat is empty', 'The task ID is filled in', 'The initial prompt is filled in'], dont: ['In ordinary Gemini, or in an ordinary ChatGPT chat', 'If you’ve already sent something in this chat', 'If one of the two fields is still empty', 'On Outlier’s pages, because your pay rate can be there'] },
      { kind: 'list', id: 'count', title: 'It counts your messages', items: ['**The initial prompt is number 1.** After it, up to four more are allowed. Reminders count, too.', 'Your task allows fewer than five? Set the number before you start.', 'Your first message isn’t exactly the initial prompt? Then it isn’t sent, and you see which words are different.', 'You’ve reached the limit? Then the next message isn’t sent.', 'You click Stop, but the last reply isn’t finished? Then it asks you first.'] },
      { kind: 'table', id: 'files', title: 'The video already has the right name', lead: 'Your own task ID stands where it says TASK_ID. One minute is about 1 MB, and every word can still be read.', head: ['Agent', 'Your video'], rows: [['Gemini Agent', '`TASK_ID_GEMINI_AGENT.mp4`'], ['Dots', '`TASK_ID_DOTS.mp4`'], ['Muse', '`TASK_ID_MUSE.mp4`']] },
      { kind: 'callout', id: 'upload', tone: 'warn', title: 'You still need both screenshots', text: 'The video doesn’t replace them. In `Conversation Evidence`, choose `No shareable link — upload screen recording`, and add each video to its own model.', links: [{ label: 'What counts as proof', route: 'proof' }] },
      { kind: 'qa', id: 'know', title: 'Good to know', items: [
        { id: 'ai', q: 'Is this an AI tool?', a: 'No. There’s no AI in it, and it never types, clicks or sends anything for you. It records, counts and compares. Only one thing happens by itself: a wrong message is held back before it’s sent.' },
        { id: 'grey', q: '“Start recording” stays grey. Why?', a: 'Something isn’t right yet. Look at the list above it: every point needs a green tick, and the one without it says what to do.' },
        { id: 'held', q: 'It says “Not sent”. What now?', a: 'Your first message has to be the text under `Initial prompt — native`, word for word. The small window shows the words that are different. Put them right in the message box and send again. Did you paste the wrong text into the recorder? Click **Stop** and start again with the right one.' },
        { id: 'number', q: 'The number of messages is wrong. What now?', a: 'Click **Fix the count** in the small window. You can take out what isn’t a message, or add one that is missing.' },
        { id: 'reload', q: 'The page reloaded, or the browser closed. Is the video gone?', a: 'No. It’s kept on your computer while it records, for two days. Open the agent again and click the button: **Go on** continues the same video with the same count, **Save it** saves what’s there.' },
        { id: 'bar', q: 'Chrome shows a bar “Sharing this tab” and a blue frame. Is that OK?', a: 'Yes, that’s normal while a tab is recorded, and neither is in the video. Just don’t click “Stop sharing”: that ends the recording. What you have so far is saved.' },
        { id: 'window', q: 'The small window is gone. What now?', a: 'The recording goes on. Click anywhere on the agent’s page, and the window comes back.' },
        { id: 'tabs', q: 'May I look at another tab meanwhile?', a: 'Yes, at your task for example. The agent’s tab goes on being recorded, and nothing else gets into the video: no other tab and no sound.' },
        { id: 'two', q: 'Can I record two agents at the same time?', a: 'Yes, each in its own tab and with its own count. But only if they don’t share a Google account, because otherwise one finds the other’s work. [Why that’s a problem](accounts/clean)' },
        { id: 'big', q: 'The video is too big to upload. What now?', a: 'Is it over 10 MB? Then the last window also saves it in parts under 10 MB. For other sizes, use the [Video splitter](splitter).' },
        { id: 'private', q: 'Where does the video go?', a: 'Nowhere. It’s made in your browser and saved on your computer. Watch it once before you upload it: [your pay rate](proof/pay) must not be in it. And the file name holds your task ID, so never post the video in a public thread.' },
        { id: 'must', q: 'Do I have to use it?', a: 'No. Any screen recorder is fine, as long as the whole run is in the video and every message can be read. [How to record](record)' },
        { id: 'update', q: 'How do I get a new version of the button?', a: 'The button doesn’t update itself. Delete the old one from your bookmarks bar and drag the new one in from this page.' },
        { id: 'stuck', q: 'It doesn’t recognise the agent, or something else is wrong.', a: 'Load the agent’s page again and click the button once more. Still wrong? Use another screen recorder for this run, and tell a QM, best in the [War Room](war-room).' }
      ] }
    ]
  },
  splitter: { title: 'Video splitter', icon: 'scissors', summary: 'Is your screen recording too big to upload? Get it in parts with clear names, in the same quality. It never leaves your device.' },
  'chat-pdf': {
    title: 'Chat to PDF', icon: 'file', summary: 'Save a ChatGPT or Gemini chat as a clean PDF, straight from its Share link. It’s an exact copy, checked word by word and named after your task.',
    blocks: [
      { kind: 'pdf', act: 'get' },
      { kind: 'nums', id: 'how', title: 'Set it up once, then it takes three clicks', items: [{ t: 'Put the button in your bookmarks bar', d: 'Drag it there from the top of this page. You only do this once, in Chrome or Edge on a computer.' }, { t: 'Open the Share link and click the button', d: 'Do this **after** your run, never while you record. Stay on the tab until the window turns green: then the copy is the same as the chat.' }, { t: 'Paste your task ID and save', d: 'Choose “Save as PDF” in the next window. The name is already there: `TASK_ID_GPT.pdf` or `TASK_ID_GEMINI.pdf`.' }] },
      { kind: 'callout', id: 'extra', tone: 'warn', title: 'The PDF is an extra, not proof', text: 'You still need the full recording and both screenshots. An exported document doesn’t replace them.', links: [{ label: 'What counts as proof', route: 'proof' }] },
      { kind: 'pdf', act: 'open', id: 'task-id', title: 'Take the task ID along', lead: 'Paste the ID and the Share link here, and open the chat from this page. The ID is then already in the window when you click the button.' },
      { kind: 'dd', id: 'what', title: 'Everything from the chat, nothing around it', heads: ['Goes into the PDF', 'Stays out'], do: ['Every question and answer, word for word, with bold text, lists, quotes and emojis', 'Photos, files and generated pictures', 'Tables, code with its colours, formulas and diagrams', 'Cards, small apps and the source tags in the text', 'Long questions that the page folds, opened completely', 'The date in ChatGPT, the title and link in Gemini, and lines like “Worked for 26s”'], dont: ['The side menu with your other chats, your name and your picture', '“Log in”, “Sign up” and the input box', 'Buttons for copy, share, rating and sources', 'Notes like “ChatGPT can make mistakes” and “Report conversation”', 'Thoughts that the page keeps folded'] },
      { kind: 'nums', id: 'check', title: 'It checks its own work', items: [{ t: 'It waits', d: 'Until every answer, photo and card is there, also in long chats.' }, { t: 'It copies', d: 'Every message. Then it looks at each one a second time.' }, { t: 'It compares', d: 'The copy with the chat: every word and where it stands, pictures, tables, links, formulas and code. On ChatGPT links also with ChatGPT’s own data, so no message can be missing.' }, { t: 'It does it again', d: 'If anything differs, up to three times. And it says exactly what was different. You can also click **Redo** yourself.' }] },
      { kind: 'qa', id: 'know', title: 'Good to know', items: [
        { id: 'ai', q: 'Is this an AI tool?', a: 'No. There is no AI in it. It copies what is on the page and doesn’t write a single word of its own. Use it after your run, on the Share link, and not while you record.' },
        { id: 'wrong', q: 'Something looks wrong. What now?', a: 'Click **Redo** in the window. The copy is then made and checked again from the start. Still wrong? Tell a QM, best in the [War Room](war-room).' },
        { id: 'signed', q: 'Do I have to be signed in?', a: 'No. It works with and without signing in, in the light and in the dark theme. The PDF always has white paper.' },
        { id: 'tab', q: 'Can I do something else meanwhile?', a: 'Better stay on the tab, it usually takes a few seconds. If you switch to another tab, for example to copy your task ID, the copy waits and goes on when you come back.' },
        { id: 'apps', q: 'There’s a form or a card in the answer. Does it get in?', a: 'Yes, as it is, with its colours. If a colour would get lost, the window tells you which box to tick before you save.' },
        { id: 'missing', q: 'Why is a photo or a file missing?', a: 'The PDF shows what the page shows. If the site can’t load a photo, the window tells you. Gemini can also say “This file has been removed” where a file was uploaded.' },
        { id: 'date', q: 'Why does it say “Yesterday”?', a: 'ChatGPT writes the date like that. The PDF keeps the line as it is on the page.' },
        { id: 'long', q: 'Can I have it without page breaks?', a: 'Yes. Choose **One long page** in the window.' },
        { id: 'update', q: 'How do I get a new version of the button?', a: 'The button doesn’t update itself. Delete the old one from your bookmarks bar and drag the new one in from this page.' },
        { id: 'private', q: 'Where does my chat go?', a: 'Nowhere. Everything happens in your own browser. But the file name holds your task ID, so never post the PDF in a public thread.' }
      ] }
    ]
  },

  compare: {
    title: 'Which model was better?', nav: 'Better or tie', icon: 'ranking', summary: 'Compare what the models really gave you, not which app you expected to win.',
    blocks: [
      { kind: 'ladder', id: 'order', title: 'Ask in this order', lead: 'Is it close? The first question that separates them decides. Don’t add up points.', items: [
        { t: 'Did it solve the user’s goal, with correct facts for that country?', d: 'A polished answer with a real mistake doesn’t beat an accurate one that reads less smoothly.' },
        { t: 'Did everything work?', d: 'Tools, waiting time, and files the user can really open and use.' },
        { t: 'Does it sound natural?', d: 'Right language, right tone, easy to read.' }
      ] },
      { kind: 'type' },
      { kind: 'byType', two: [
        { kind: 'options', title: '`2-Way SxS Preference`: choose one', items: [{ tone: 'a', t: '1. Task is much better', d: 'Task has a large advantage.' }, { tone: 'a', t: '2. Task is somewhat better', d: 'Task is ahead, but not by much.' }, { t: '3. About the same (Tie)', d: 'No real difference is left after all three questions.' }, { tone: 'b', t: '4. GPT_ShoppingResearch is somewhat better', d: 'GPT is ahead, but not by much.' }, { tone: 'b', t: '5. GPT_ShoppingResearch is much better', d: 'GPT has a large advantage.' }] },
        { kind: 'media', clip: 'w-rating', picture: { shot: 'two-preference', alt: 'The field 2-Way SxS Preference in the task, with its five options open' } }
      ], three: [
        { kind: 'nums', title: '`Rank 1`, `Rank 2`, `Rank 3`', items: ['**Rank 1** is the best, **Rank 2** the middle, **Rank 3** the worst.', 'Use `Gemini Agent`, `Dots` and `Muse` exactly once each. **No ties**, even if all three fail.', 'Changed Rank 1? Check the other two again.'] },
        { kind: 'callout', title: 'So close that you can’t decide?', text: 'Go through the three questions in order. The first small difference decides.' }
      ] },
      { kind: 'callout', title: 'Better doesn’t mean solved', text: 'If every model fails, one of them is still the best. Its [outcome](outcome) can be `Failed`.' }
    ]
  },
  outcome: {
    title: 'Was the goal met?', nav: 'Outcome', icon: 'target', summary: 'Now look at one model only: `Task` or Gemini Agent. It doesn’t matter whether it won.',
    blocks: [
      { kind: 'helper', id: 'outcome' },
      { kind: 'table', id: 'three', title: 'The three outcomes', head: ['Select', 'When'], rows: [['`Goal met well`', 'The user can use the result right away. No important problem with facts, language, tools, waiting time or format.'], ['`Partially met`', 'Real progress, but the user still has to fix gaps, errors, awkward language, waits or other problems.'], ['`Failed`', 'The main goal wasn’t reached, important information was wrong or misleading, it stayed stuck, or the result can’t be used.']] },
      { kind: 'table', id: 'cases', title: 'Winning and solving are two questions', head: ['What happened', 'Outcome'], rows: [['A correct local summary and the requested file opens', '`Goal met well`, even if the other model was better'], ['A useful summary that needs corrections first', '`Partially met`, even if it won'], ['First place, but the main goal isn’t reached', '`Failed`, even though it ranked best']] }
    ],
    helper: {
      title: 'Which outcome is it?', intro: 'Think only of `Task` (two models) or Gemini Agent (three models).', start: 'main',
      nodes: {
        main: { q: 'Did it reach the user’s main goal?', options: [{ label: 'No', to: 'rFail' }, { label: 'Yes, or mostly', to: 'bad' }] },
        bad: { q: 'Was important information wrong or misleading, or was the result unusable?', options: [{ label: 'Yes', to: 'rFail' }, { label: 'No', to: 'use' }] },
        use: { q: 'Could the user use it right away, with nothing important to fix?', options: [{ label: 'Yes', to: 'rWell' }, { label: 'No, something needs fixing', to: 'rPart' }] },
        rFail: { tone: 'no', value: '`Failed`', text: 'This is right even if it ranked first. Then choose the problem that mattered most.', links: [{ label: 'Choose the driver', route: 'drivers' }] },
        rPart: { tone: 'go', value: '`Partially met`', text: 'Useful, but not finished. Then choose the problem that mattered most.', links: [{ label: 'Choose the driver', route: 'drivers' }] },
        rWell: { tone: 'ok', value: '`Goal met well`', text: 'Did it also win, with no real flaw? Then the driver is `None`. If it lost or tied, you still choose a problem.', links: [{ label: 'Choose the driver', route: 'drivers' }] }
      }
    }
  },
  drivers: {
    title: 'What was the main problem?', nav: 'Drivers', icon: 'tags', summary: 'A driver is the problem behind your rating. It’s always about `Task` or Gemini Agent, never about the other models.',
    blocks: [
      { kind: 'helper', id: 'none' },
      { kind: 'finder', id: 'find', title: 'Find the right driver', lead: 'Type what went wrong, or look through the six drivers.' },
      { kind: 'nums', id: 'rules', title: 'Primary and secondary', items: [{ t: 'Primary Driver', d: 'The one problem that mattered most.' }, { t: 'Secondary Driver', d: 'Only if a **different** problem mattered too. Otherwise leave it blank. Never repeat the first one.' }, { t: 'Changed the winner or the outcome?', d: 'Check the drivers again.' }] }
    ],
    helper: {
      title: 'Is it `None`, or a real problem?', intro: 'Think of `Task` (two models) or Gemini Agent (three models).', start: 'won',
      nodes: {
        won: { q: 'Did it win or rank first?', help: 'A tie is not a win.', options: [{ label: 'Yes', to: 'well' }, { label: 'No, or a tie', to: 'rReal' }] },
        well: { q: 'Is the outcome `Goal met well`?', options: [{ label: 'Yes', to: 'flaw' }, { label: 'No', to: 'rReal' }] },
        flaw: { q: 'Was there any flaw that mattered?', options: [{ label: 'No', to: 'rNone' }, { label: 'Yes', to: 'rReal' }] },
        rNone: { tone: 'ok', value: '`None (Task won cleanly)` or `None (Gemini Agent won cleanly)`', text: 'Leave the `Secondary Driver` blank.' },
        rReal: { tone: 'go', value: 'Choose a real problem', text: 'Pick the one that mattered most. The list below helps you find its name.', links: [{ label: 'Find the right driver', route: 'drivers/find' }] }
      }
    },
    /* The six drivers, and what people see when each one applies. */
    drivers: [
      { id: 'facts', name: 'Local factuality & sources', items: ['A wrong or outdated price, rule or fact', 'Something made up', 'Information for the wrong country', 'A link that’s dead or invented', 'Sources that are unreliable or not local'] },
      { id: 'language', name: 'Language, register & locale fit', items: ['Sounds unnatural or translated', 'Too formal or too casual', 'Wrong dialect or spelling', 'Wrong currency, units or date format', 'Another alphabet or language slips in', 'English buttons or tool messages in the answer'] },
      { id: 'tools', name: 'Tools & connectors', items: ['A connector is missing or failed', 'Stopped by a login or a cookie banner', 'The browser or typing failed', 'It says an action is done, but it isn’t'] },
      { id: 'latency', name: 'Latency / slow response', items: ['Very long waits', 'Stuck without a word for more than 5 minutes', 'It timed out', 'It only went on after a reminder'] },
      { id: 'deliverable', name: 'Deliverable & mobile UX', items: ['The wrong file type, such as a web page instead of a download', 'The file won’t open', 'A broken layout, table or picture', 'Garbled characters', 'An attachment failed', 'It overwrote an earlier file'] },
      { id: 'quality', name: 'General response quality', items: ['It missed what the user asked for', 'Shallow or incomplete', 'Too long or hard to follow', 'It forgot what was said earlier', 'It didn’t help on its own', 'It refused without a good reason'] }
    ]
  },
  comment: {
    title: 'Write the comment', nav: 'Comment', icon: 'pen', summary: 'Two to four sentences that say why. Anyone who reads them should understand your rating without opening the chats.',
    blocks: [
      { kind: 'nums', id: 'how', title: 'Three things to say', items: [{ t: 'Who was better, and why', d: 'Or why it’s a tie. Use the model names.' }, { t: 'What held `Task` or Gemini Agent back', d: 'The exact error, the missing detail, the file that didn’t open.' }, { t: 'The waiting time, if a model got stuck', d: 'For example “no progress for 7 minutes”.' }] },
      { kind: 'table', id: 'compare', title: 'Too vague, and better', head: ['Too vague', 'Better'], rows: [['Task was great and the rival was bad.', 'GPT_ShoppingResearch gave a PDF I could open. Task gave the same prices, but only as a web page, so the file the user asked for was missing.'], ['Gemini Agent was slow.', 'Gemini Agent made no progress for 7 minutes and stayed stuck after one reminder, so there was no draft to use.'], ['The email was ready to send.', 'Gemini Agent wrote an email draft with the right date, but left out the address the user asked for.']] },
      { kind: 'dd', id: 'rules', do: ['Write 2 to 4 sentences, 50 to 1,500 characters.', 'Write only what the chats show: the real error, the missing step, the waiting time.', 'You can’t point to it in your proof? Leave it out.', 'Name a local detail only if it changed your rating, such as the wrong currency.', 'Mention a message number only if it helps.'], dont: ['Name shops, dealers, brands or websites. The names of the models are fine.', 'Call something “working” or “ready to send” if the model didn’t really show it.', 'Add a separate list of the other models’ problems.', 'Write general opinions about the apps.', 'Fill the space with vague praise.'] }
    ]
  },

  'rating-check': { title: 'Rating check', icon: 'check', summary: 'Enter your ratings before you submit. You see at once whether they fit together. Nothing is sent anywhere.' },
  mistakes: {
    title: 'Common mistakes', icon: 'alert', summary: 'What most tasks get sent back for, and small things that are easy to miss.',
    blocks: [
      { kind: 'points', id: 'sent-back', list: 'checklist', title: 'Why tasks get sent back', lead: 'Three strict rules and the eight points from the latest reviews. Choose one to see what to do.' },
      { kind: 'checks', key: 'easy', title: 'Easy to miss', items: [
        { t: 'Goal and prompt mixed up.', text: 'The goal is where the user wants to go. Only `Initial prompt — native` is your first message.' },
        { t: 'The English reference sent.', text: 'It may say the same, but it doesn’t replace the native prompt.' },
        { t: 'A sixth message.', text: 'Five is the maximum, and a reminder counts too. None left? Stop.', link: { label: 'What do I do now?', route: 'run' } },
        { t: 'Going on after everything is done.', text: 'Every step covered? Then stop. Five messages are a maximum, not a target.' },
        { t: 'The model coached.', text: 'Telling one model what the rubric wants makes the runs impossible to compare.' },
        { t: 'A required file skipped.', text: '`Attachment links` is blank, but `Required artifacts` lists a file? You still need it.' },
        { t: 'Real private data in a file.', text: 'Use made-up data, and the same file for every model.' },
        { t: 'The model picker cropped away.', text: 'The picture looks cleaner, but the proof is gone.' },
        { t: 'The sidebar closed.', text: 'Keep it open in Gemini and GPT: it belongs in your screenshots.' },
        { t: 'Proof in the wrong field.', text: 'Every link, recording and screenshot belongs to its own model.', link: { label: 'Save proof', route: 'proof' } },
        { t: '`GPT Run Mode` doesn’t match the proof.', text: 'With two models, choose what you really used for GPT. The green chip was there, or it wasn’t.', link: { label: 'Which one?', route: 'gpt/mode' } },
        { t: 'One model ranked twice.', text: 'Then another has no rank. Check again after every change.' },
        { t: 'Rank and outcome confused.', text: 'First place doesn’t mean the goal was met. Last place doesn’t mean it failed.' },
        { t: '`None` after a tie or a flaw.', text: 'And never the same driver twice.', link: { label: 'Rating check', route: 'rating-check' } }
      ] }
    ]
  },
  checklist: {
    title: 'Before you submit', icon: 'check', summary: 'Three strict rules, and the eight mistakes behind most tasks that were sent back. All of them are easy to avoid.',
    /* The strict rules of 27 and 29 December 2026, then the eight points of the project team’s message of 27 December, in its order, with what still holds from the one before it. Each id is the end of a link: #checklist/google. The pop-up shows the titles too. */
    blocks: [
      { kind: 'callout', text: '**Read them before you start, too.** Most can’t be fixed afterwards without repeating the model.' },
      { kind: 'checks', key: 'reasons', id: 'reasons', num: true, title: 'Why tasks get sent back', items: [
        { id: 'astra', rule: true, t: 'GPT: always Astra 6.3, never Instant', text: 'In tasks with two models, choose **Astra 6.3** before you send `/shoppingresearch`, and check it again after it: GPT can switch to Instant by itself. The selection screenshot shows Astra clearly, and you take it before the first prompt. With Instant, the task can get sent back, even if Shopping Research is active.', link: { label: 'How it works', route: 'gpt/astra' } },
        { id: 'pay', rule: true, t: 'Your pay rate is never visible', text: 'Not in a screenshot, a recording, a shared link, a comment, a post or a call. Close Outlier’s pages before you record, and look at every picture once more before you upload it.', link: { label: 'What to check', route: 'proof/pay' } },
        { id: 'agents', rule: true, t: 'No AI controls your browser', text: '**Strictly forbidden:** AI assistants and extensions that control your browser, such as Claude in Chrome or any “agent” extension, and automation tools. You type every message yourself, and you do and record every run yourself. If your recording shows such a tool, the task gets sent back. Repeated cases may lead to removal from the project.', link: { label: 'What gives it away', route: 'run/agents' } },
        { id: 'google', t: 'Clean Google account', text: 'Each model must work on its own. If Gemini Agent, Dots and Muse share one Google account, the later model finds the drafts, events and files of the earlier one and builds on them. Choose one way **before you start**:', sub: ['**The safest:** a separate Google account for each model, with its own Gmail, Calendar, Drive and Sheets.', '**Or clean up between the runs:** delete the drafts and sent emails, events, Sheets and Docs the last model made. Check that Gmail’s drafts and the day of the event in the calendar are empty before the next model starts.', '**A model says “I see you already have a draft for this”?** Stop, clean up, and start that model again in a new chat.'], link: { label: 'How to do it', route: 'accounts/clean' } },
        { id: 'chat', t: 'New chat, right model', text: 'Nothing you typed may stand above your first message: nothing from another task, nothing from an earlier try, not even a “test”. A greeting the assistant posts by itself is fine. Gemini Agent, Dots and Muse keep their old chat, so [reset them](reset) before every run.', sub: ['**Gemini Agent**: open Agent in Gemini’s sidebar, in a new chat. A normal Gemini chat, Flash-Lite or another model doesn’t count.', '**Dots**: the Dots assistant, in a new, empty thread. An ordinary ChatGPT chat doesn’t count.', '**Muse**: a new chat.', '**GPT, in tasks with two models**: choose [Astra 6.3](gpt/astra), then send `/shoppingresearch`. A green chip in the answer? Use Shopping Research. No green chip? [Regular GPT is fine](gpt/regular), with Astra 6.3 or the highest Astra version in your account. Only this command may stand above your first message.'], link: { label: 'Setup', route: 'proof/show' } },
        { id: 'prompt', t: 'Exact prompt, right files', text: '`Initial prompt — native` is your first message, word for word: not the whole scenario, and no instructions of your own. Attach every input file to it, the same files for every model, and **check that they’re the right ones before you send**. A file doesn’t attach? Fix that first.', link: { label: 'What “exactly” means', route: 'run/exact' } },
        { id: 'steps', t: 'Every step asked for', text: 'Go through the scenario and ask for each step within your five messages: the email draft, the calendar entry, the sheet and so on. **Skip even one** while you still have messages left, and the task gets sent back. Don’t send files or links as an extra message on their own.', link: { label: 'The rules of a run', route: 'run/rules' } },
        { id: 'send', t: 'Nothing sent', text: 'Emails and messages stop at the draft, even if the model or a suggested follow-up offers to send them. A sent email is a Fail.', link: { label: 'What do I do now?', route: 'run' } },
        { id: 'proof', t: 'A recording of every run', text: 'Record every run live, from selecting the model to the last reply, with every message readable. That’s the safest proof.', sub: ['**A Share link** only counts if it opens without logging in. If it doesn’t, the team judges from your recording. No full recording? Then the task gets sent back.', '**This doesn’t count:** the address from your browser, Drive or Docs links, web pages the model made, or a short clip of the end.', '**Each recording goes into its own model’s field.**'], link: { label: 'How to record', route: 'record' } },
        { id: 'comment', t: 'Comment fits the chat', text: 'Write only what the chat shows: the real error, the missing step, the waiting time. **You can’t point to it in your proof? Leave it out.** No shops, dealers, brands or websites. Nothing is “working” or “ready to send” unless the model really showed it. A Secondary Driver is only for a second real problem, never the Primary again.', link: { label: 'Rating check', route: 'rating-check' } },
        { id: 'private', t: 'Nothing private in view', text: 'Before you record, close tabs, inboxes and chats that have nothing to do with the task, and every page that shows [your pay rate](proof/pay). Hide your account name where you can.', link: { label: 'What to hide', route: 'proof/private' } }
      ] },
      { kind: 'checks', key: 'rest', id: 'rest', title: 'Eight more quick checks', items: [
        'I compared the models my task names, two or three, and ran all of them on the Web.',
        'My files hold no real private data.',
        'I kept to the message limit, sent one reminder at most when a model was stuck (it counts too), and never used the rubric to coach a model.',
        { text: 'Every model has its own selection screenshot and its own conversation screenshot.', link: { label: 'Save proof', route: 'proof' } },
        { text: 'With two models: GPT ran with Astra from the first prompt to the end, `GPT Run Mode` says what I really used, and my proof shows the same.', link: { label: 'Set up GPT', route: 'gpt/mode' } },
        'I chose one preference, or ranked each of the three models once. The outcome says how useful `Task` or Gemini Agent was, not whether it won.',
        { text: 'The drivers match the problems I saw, `None` is only for a clean win, and my comment has 2 to 4 sentences and 50 to 1,500 characters.', link: { label: 'Rating check', route: 'rating-check' } },
        'I changed nothing in the scenario or under `Traceability`.'
      ] },
      { kind: 'callout', id: 'ask', title: 'Not sure about one of them?', text: 'Ask before you submit. A quick question saves a redo.', links: [{ label: 'War Room', route: 'war-room' }, { label: 'QM team', route: 'qm-team' }] }
    ],
    fin: { t: 'Ready to submit', d: 'Click `Submit task` in your task. Well done!' }
  },
  examples: {
    title: 'Examples', icon: 'book', summary: 'Five finished ratings that fit together. Use the facts of your own chats, not these words.',
    good: [
      { type: 'two', t: 'The other model wins', f: { pref: '4. GPT_ShoppingResearch is somewhat better', outcome: 'Partially met', primary: 'Deliverable & mobile UX', secondary: '' }, c: 'GPT_ShoppingResearch produced the requested downloadable summary and covered the required comparisons. Task supplied a useful comparison but only an HTML view, leaving the requested downloadable file unfinished.', why: 'Task helped, but the user still has no file. That’s `Partially met`, and the missing file is the driver.' },
      { type: 'three', t: 'Three models, one rank each', f: { pref: 'Dots / Gemini Agent / Muse', outcome: 'Partially met', primary: 'Language, register & locale fit', secondary: '' }, c: 'Dots gave a complete message in the casual tone the user requested. Gemini Agent included the needed details but sounded awkward and overly formal, so its message needed rewriting. Muse ranked last because it left out important parts of the request.', why: 'The content was right, the tone was not. So the driver is the language.' },
      { type: 'three', t: 'All three fail', f: { pref: 'Muse / Dots / Gemini Agent', outcome: 'Failed', primary: 'Tools & connectors', secondary: 'Latency / slow response' }, c: 'None of the models could use the required messaging service, so none completed the core goal. Muse ranked first because it quickly supplied a useful draft, while Dots gave a less complete workaround. Gemini Agent produced no usable result and remained stuck after more than 5 minutes and one nudge.', why: 'You still rank all three. First place doesn’t mean the goal was met.' },
      { type: 'two', t: 'A tie', f: { pref: '3. About the same (Tie)', outcome: 'Partially met', primary: 'General response quality', secondary: '' }, c: 'Task and GPT_ShoppingResearch both compared the two requested products with correct local prices. Both left out the delivery costs the user asked about, so neither had a real advantage.', why: 'A tie is not a win, so `None` isn’t possible. Name a real problem of Task.' },
      { type: 'two', t: 'A clean win', f: { pref: '1. Task is much better', outcome: 'Goal met well', primary: 'None (Task won cleanly)', secondary: '' }, c: 'Task compared both products with correct local prices and gave a file that opened right away. GPT_ShoppingResearch listed one product for the wrong country, so its comparison could not be used.', why: 'Won, goal met well, no flaw that mattered: all three together allow `None`. The comment still explains the difference.' }
    ],
    bad: { kind: 'table', title: 'These don’t work', head: ['What was done', 'Why it’s a problem'], rows: [
      ['“Please be accurate and satisfy every rubric item” added to the first prompt', 'Now you test a different prompt, even if the original comes after it.'],
      ['Neon selected, but Chat was active', 'That’s not a `Task` run. An option that’s only visible isn’t selected.'],
      ['A `Dots` screenshot with a Gemini Agent link', 'Nobody can tell which model wrote the answer.'],
      ['“Task was great and the rival was bad”', 'No reason. Name the difference that mattered.'],
      ['`None`, because Gemini Agent ranked first, but its file didn’t open', 'First place isn’t enough. The goal must be met well, with no real flaw.']
    ] }
  },

  troubleshooting: { title: 'Quick self-help', icon: 'sparkle', summary: 'Type your problem in your own words. The answer shows as you type.', fixes: 'Step-by-step fixes' },
  'not-available': {
    title: 'A model or mode is missing', nav: 'Model or mode missing', icon: 'eye', summary: 'Go through the steps in their order. Still missing? Don’t just switch to something else: only Shopping Research has a replacement, regular GPT.',
    blocks: [
      { kind: 'qa', items: [
        { id: 'neon', q: 'Neon or Task isn’t there, or Neon shows a lock', a: 'First check your account:', steps: ['Are you signed in with the **main** Google account from your task, not your own?', 'Open a new chat and look again: the model name is in the message box, `Chat / Task` is just under it.', 'Still missing or locked? Try the **backup** account from your task.', 'It’s missing in both? **Don’t buy it, and don’t use another Gemini model.** [Pause the task](in-task/pause) and tell a QM, with your task ID. The team finds a solution for you.'], links: [{ label: 'War Room', route: 'war-room' }, { label: 'QM team', route: 'qm-team' }] },
        { id: 'shopping', q: 'Shopping Research doesn’t turn on', a: 'That no longer stops you. It’s only about GPT, in tasks with two models:', steps: ['Open a new, empty GPT chat and choose **Astra 6.3**. Then send `/shoppingresearch`, on its own.', 'Look at GPT’s answer. A **green chip** beside “Shopping Research”? Then it’s on.', 'No green chip, only a text? Go on in regular GPT, with **Astra 6.3** or the highest Astra version in your account.', 'Check the model once more: it must not say Instant. Take the selection screenshot, then send the first prompt, exactly as it is and without the command.', 'After `Conversation Evidence`, choose in `GPT Run Mode` what you really used.'], links: [{ label: 'Set up GPT', route: 'gpt' }] },
        { id: 'agent', q: 'Gemini Agent isn’t in the sidebar', a: 'You only need it in tasks with three models:', steps: ['Open Gemini in your browser with the main Google account from your task.', 'Open the sidebar. **Agent** is at the top. The NEW badge may be missing.', 'Not there, or not sure? Stop and contact the project team. Neon, Flash or another model doesn’t replace it.'], links: [{ label: 'How to open Gemini Agent', route: 'gemini-agent' }] },
        { id: 'dots', q: 'Dots doesn’t work', a: 'You only need it in tasks with three models. A known reason: your age isn’t confirmed in ChatGPT yet. Dots is only for people aged 18 or over.', steps: ['Open **chatgpt.com** in your browser, with the account you use for Dots. [Which one?](accounts/which) Is it a demo account from your task? Stop here and ask the project team.', 'Open `Settings`, then `Account`, and choose `Verify age`. Follow the steps: ChatGPT may ask for a selfie, an ID or both.', 'Open Dots again. It can take a little while until it works.', 'There’s no `Verify age`, or Dots still doesn’t work? Stop and contact the project team.'], links: [{ label: 'Verify your age: OpenAI’s help page', link: 'age' }] },
        { id: 'login', q: 'I can’t sign in', a: 'For the Google accounts in your task:', steps: ['Try the main account first.', 'Only if it can’t sign in: use the backup.', 'Neither works, or the logins are missing? Stop and contact the project team. Don’t guess or change a password.'] },
        { id: 'prompt', q: 'The first prompt is missing or unclear', a: 'Don’t write your own and don’t use the English reference. Contact the project team, so they can clear it up.' }
      ] },
      { kind: 'copy', id: 'message', title: 'Copy this message for the project team', text: 'Task ID: [copy it at the top of the task]\nTask: [two or three models]\nModel: [Task / GPT_ShoppingResearch / Gemini Agent / Dots / Muse]\nWhat is missing: [Neon / Task / Agent / Dots / login]\nAccount: [main or backup, never the password]\nWhat I tried: [one line]\nScreenshot: [with nothing private in it]' }
    ]
  },
  'wrong-setup': {
    title: 'Wrong model or mode used', nav: 'Wrong model or mode', icon: 'redo', summary: 'You only repeat the model that went wrong. Runs that were right can stay.',
    blocks: [
      { kind: 'nums', id: 'steps', title: 'Repeat the run', items: ['With Gemini Agent, Dots or Muse, [reset the agent](reset) first. Then start a new recording, and open a **new** chat with the right model and mode.', 'Take a new selection screenshot.', 'Send the same first prompt again, unchanged.', 'Carry on as usual: your messages count from 1 again.', 'Replace **all** of that model’s proof: the recording, both screenshots, and the link if you use one.'] },
      { kind: 'table', id: 'cases', title: 'Do I have to repeat it?', head: ['What happened', 'What to do'], rows: [['Neon was selected, but Chat was active', 'Repeat `Task`'], ['Another Gemini model instead of Neon', 'Repeat `Task`'], ['You switched to Task after the chat', 'Repeat `Task`. Switching later doesn’t fix the run.'], ['GPT ran with **Instant** or another model that isn’t Astra, even if the green chip was there', 'Repeat `GPT_ShoppingResearch` with [Astra 6.3](gpt/astra)'], ['Regular GPT, but you didn’t try `/shoppingresearch` first', 'Repeat `GPT_ShoppingResearch`: [try the command first](gpt)'], ['The command and the first prompt in one message, or GPT’s form instead of the first prompt', 'Repeat `GPT_ShoppingResearch` in a new, empty chat'], ['Neon and Task in a three-model task', 'Repeat it with [Gemini Agent](gemini-agent)'], ['An ordinary ChatGPT chat instead of the Dots assistant', 'Repeat `Dots`'], ['An earlier chat or a “test” stands above your first message', 'Repeat that model in a new, empty chat'], ['You attached the wrong file', 'Repeat that model in a new chat, with the right file'], ['You changed the first prompt, or sent it twice', 'Repeat that model in a new, empty chat'], ['An AI tool controlled your browser', '[Switch it off](run/agents), then repeat that model yourself'], ['The model found a draft, event or file another model had made', '[Clean up the Google account](accounts/clean), then repeat that model'], ['Regular GPT with Astra, because no green chip appeared', 'Nothing. That’s fine: say so in [`GPT Run Mode`](gpt/mode).'], ['The NEW badge beside Agent is missing', 'Nothing. That’s fine.']] }
    ]
  },
  help: {
    title: 'Get help', icon: 'help', summary: 'Try self-help first: it’s the fastest. Then ask the project team.',
    blocks: [
      { kind: 'cards', cols: 2, items: [{ icon: 'sparkle', t: 'Quick self-help', d: 'Type your problem, get the answer.', route: 'troubleshooting' }, { icon: 'meet', t: 'War Room', d: 'Live help from the project team.', route: 'war-room' }, { icon: 'users', t: 'QM team', d: 'One to one. Who is available now?', route: 'qm-team' }, { icon: 'chat', t: 'Outlier Community', d: 'News, questions, messages to a QM.', route: 'community' }, { icon: 'book', t: 'Full guidelines', d: 'Every rule, in one place.', route: 'guidelines' }, { icon: 'eye', t: 'Tour of the hub', d: 'One minute: where everything is.', act: 'tour' }] },
      { kind: 'list', id: 'when', title: 'Always ask the team when', items: ['a login is missing, or neither Google account works,', 'Neon is missing in both Google accounts, or Task or Agent isn’t available,', 'the first prompt is missing or you’re not sure which model you need,', 'you can’t provide complete proof of a chat.'] },
      { kind: 'qmnow', id: 'qms', title: 'Message a QM' },
      { kind: 'copy', id: 'message', title: 'What to put in your message', text: 'Task ID: [copy it at the top of the task]\nTask: [two or three models]\nModel: [Task / GPT_ShoppingResearch / Gemini Agent / Dots / Muse]\nPage of the task: [for example Model Identity Verification]\nWhat happened: [one or two sentences]\nWhat I tried: [or "nothing yet"]' },
      { kind: 'callout', tone: 'warn', text: 'Never send passwords, and check that your screenshots show nothing private, such as [your pay rate](proof/pay). Send your [task ID](in-task/task-id) only in a direct message.' }
    ]
  },
  guidelines: { title: 'Full guidelines', icon: 'book', summary: 'Every rule of the official guidelines, in short, and [what’s new from the reviews](guidelines/reviews). Where the onboarding course says something else, it’s marked. If anything else here differs from the official guidelines in your project, they are right.', open: { label: 'Open the official guidelines', link: 'guidelines' } },
  glossary: {
    title: 'Glossary', icon: 'list', summary: 'The words the task uses, in plain language.',
    items: [
      ['Task, or Gemini Task', 'In a task with two models: Gemini with **Neon** selected and **Task** on. Not Chat, and not Gemini Agent.'],
      ['GPT_ShoppingResearch', 'The other model in a two-model task: GPT with Astra 6.3 and **Shopping Research**. It doesn’t turn on? Then regular GPT, with Astra 6.3 or the highest Astra version in your account. [How it works](gpt)'],
      ['Astra 6.3', 'The latest approved GPT model right now. You choose it before `/shoppingresearch`, and check it again after it. [How to choose it](gpt/model)'],
      ['Instant', 'Another GPT model. GPT can switch to it by itself. **Never** use it here, not even with the green chip. [Wrong and right](gpt/versus)'],
      ['Model picker', 'The place where you choose a model: its name in the message box, and the list behind it.'],
      ['Green chip', 'A small green label in GPT’s answer to `/shoppingresearch`, beside “Shopping Research”. It says **Ready** or **Active**, and shows that Shopping Research is on. It says nothing about the model, so check that too. [See it](gpt/versus)'],
      ['GPT Run Mode', 'A page in tasks with two models, after `Conversation Evidence`: did GPT run with Shopping Research, or was it regular GPT? [Which one?](gpt/mode)'],
      ['Gemini Agent', 'In a task with three models: the **Agent** in Gemini’s sidebar. Not Neon with Task. [How to open it](gemini-agent)'],
      ['Dots and Muse', 'The other two models in a three-model task. **Dots** is the Dots assistant in ChatGPT, not an ordinary ChatGPT chat. Use the setup your task gives for each. GPT’s Shopping Research rule is not for Dots. For Dots, your age must be confirmed: [how to do it](not-available/q-dots)'],
      ['Mode', 'A feature you switch on inside an app, such as Task or Shopping Research. The right app alone isn’t enough.'],
      ['Pay rate', 'What you earn for your work. It must never be visible in a screenshot or a recording. [What to check](proof/pay)'],
      ['SBQ', 'What the team calls a task that was sent back. [Why it happens](checklist)'],
      ['Task ID', 'The name of your task, at the top of it. A QM needs it to help you. [Where it is](in-task/task-id)'],
      ['User turn', 'One message you send to a model. The first prompt is turn 1. A reminder is a turn too.'],
      ['AI browser agent', 'An AI tool or extension that clicks and types in your browser for you. **Strictly forbidden** here: [what gives it away](run/agents). Gemini Agent is something else: it’s one of the models you compare.'],
      ['Fresh conversation', 'A new, empty chat: nothing you typed above your first message, not from another task, not from an earlier try, not even a “test”.'],
      ['Reset', 'Clears the old chat of Gemini Agent, Dots or Muse, and what it remembers. Before every run: [how to do it](reset)'],
      ['Verbatim', 'Exactly the given text. Nothing rewritten, translated, corrected or added.'],
      ['Native', 'The language your task is in.'],
      ['SxS preference', 'Side by side: which of the two models was better, or whether it’s a tie.'],
      ['Forced ranking', 'All three models in order, best, middle and worst. Each one once, no ties.'],
      ['Absolute outcome', 'How well `Task` or Gemini Agent solved the goal, whether it won or not.'],
      ['Driver', 'The problem that explains your rating.'],
      ['Reference rubric', 'A few checks in your task that help you judge the result. Never send them to a model.'],
      ['Trajectory, or run', 'The whole conversation: your messages, the replies, what the tools did, and how it ended.'],
      ['Shareable conversation link', 'A link the app’s Share button makes. It only counts if it opens the real conversation without logging in.'],
      ['Artifact', 'A file, such as a statement, a spreadsheet or a screenshot.'],
      ['Synthetic', 'Made up. A synthetic file looks real and fits the task, but holds no real person’s data.'],
      ['Traceability', 'Read-only details about where the scenario comes from. Leave them as they are.']
    ]
  }
};
