// The words of the interface. {n} and other words in braces are filled in by the page.
export default {
  name: 'Honeycomb Hub', skip: 'Skip to the content', newTab: '(opens in a new tab)', soon: 'link coming soon',
  sections: { home: 'Home', onboarding: 'Onboarding', start: 'Start', task: 'Task', rate: 'Rate', quality: 'Quality', troubleshooting: 'Troubleshooting', help: 'Help' },
  isNew: 'New here?', pages: 'Pages in this section', hubSections: 'Sections', menu: 'Menu', close: 'Close', language: 'Language',
  themeDark: 'Switch to the dark theme', themeLight: 'Switch to the light theme',
  selfHelp: 'Self-help', selfHelpTip: 'Type your problem, get the answer (Ctrl+F on any page)',
  feedback: 'Feedback', feedbackTip: 'Something unclear, wrong or missing? Tell us',
  tour: {
    start: 'Take the tour', time: '1 min', end: 'End the tour', stop: '{a} of {n}',
    hello: { t: 'Welcome to the Honeycomb Hub', d: 'Take a one-minute tour. It shows you where everything is.', go: 'Start the tour', no: 'Not now' },
    stops: [
      { t: 'Everything has its place', d: 'Here you find all pages, sorted into sections.' },
      { t: 'New here? Start with Onboarding', d: 'Seven short steps: the platform, where to get help, your accounts, and your first task.' },
      { t: 'Two models or three?', d: 'Choose what your task compares. The hub then shows you the right steps everywhere.' },
      { t: 'Stuck?', d: 'Type your problem and you get the answer. This works on every page.' },
      { t: 'Your task, step by step', d: 'Keep this page open next to your task, and go through it step by step.' },
      { t: 'Check your ratings', d: 'Enter them before you submit. You see at once whether they fit together.' },
      { t: 'Talk to a person', d: 'See which QM is available now, on your own clock. The War Room is a live call with the team.' },
      { t: 'Tell us what’s missing', d: 'Something is unclear or wrong? You can send feedback from every page.' }
    ],
    bye: { t: 'That’s it!', d: 'You’re new here? Go on with Onboarding. You already have a task? Go through it step by step.', go: 'Start Onboarding', task: 'To my task' }
  },
  search: 'Search the hub', searchPh: 'Search, or type your problem', searchShort: 'Search', answer: 'Answer', nothing: 'Nothing found for “{q}”. Try fewer or other words.',
  copy: 'Copy', copied: 'Copied', copyFail: 'Select and copy', enlarge: 'Enlarge',
  do: 'Do', dont: 'Don’t', next: 'Next', back: 'Back', nextUp: 'Next', steps: 'Steps', stepOf: 'Step {a} of {n}',
  ticked: '{a} of {n} done', untick: 'Untick all', again: 'Start over', done: 'Done', fullRule: 'Full rule', where: 'In your task',
  watch: 'Play', showMe: 'Show me', stopShow: 'Stop', watchStep: 'Watch this step', showPicture: 'Show the picture', clipFail: 'This clip can’t be played here.', clipOf: 'Clip {a} of {n}', nextClip: 'Next clip', autoNext: 'The next clip starts by itself.', clipCount: '{n} clips', contents: 'On this page',
  type: { label: 'How many models does your task compare?', two: 'Two models', three: 'Three models' },
  share: { no: 'Never this: the address at the top opens only for you.', yes: 'This: the link the Share button makes.' },
  shared: { one: 'One Google account', own: 'Account {n}', draft: 'Draft', event: 'Event', no: 'Muse finds what Dots made, and changes it instead of making its own.', yes: 'Every model has its own account, and makes its own draft and event.' },
  reset: { empty: 'The chat is empty' }, gpt: { none: 'No green chip' },
  turns: { first: 'The first prompt', mid: 'Follow-up', last: 'Last one', stop: 'No sixth message' },
  foot: 'Updated {d}', footRule: 'The official guidelines are the source of truth.', footOpen: 'Open them', footFb: 'Something unclear? Tell us', footBy: 'Made by {n}',
  helpful: { q: 'Was this page helpful?', where: 'Sent to the Honeycomb team through Google Forms.', yes: 'Yes', no: 'Not really', more: 'What was missing? (no names or IDs)', send: 'Send', thanks: 'Thank you!', fail: 'That didn’t go through. Please try again.' },
  faq: {
    ph: 'e.g. share link, Neon is missing, model stuck', label: 'Describe your problem', topics: 'Browse by topic', clear: 'Clear', tryOne: 'Try one:',
    most: 'Most asked', all: '{n} answers in all', count: '{n} answers', one: '1 answer', closest: 'closest matches', fixed: 'Showing results for “{q}”', more: 'Show all {n}', less: 'Show fewer',
    none: 'No answer for that yet', noneText: 'Try fewer or other words, or [ask the project team](help).', pages: 'Pages in the hub', copyLink: 'Copy a link to this answer', still: 'Still stuck? Get help',
    title: 'Quick self-help', keys: ['choose', 'open', 'close', 'again: your browser’s own search']
  },
  scenarioTip: 'Tap a field to see what it’s for.',
  finder: { label: 'What went wrong?', ph: 'What went wrong? e.g. wrong price, slow, file won’t open', none: 'Nothing matches. Try another word, or clear the box and look through all six.' },
  home: { artAlt: 'One prompt goes to two models, then to three. Each one fills its honeycomb cell with a different amount of honey, and the best one is marked.' }
};
