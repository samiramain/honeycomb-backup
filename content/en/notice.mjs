// The messages that pop up together every time the hub is opened. Each one is switched on and off in content/site.json →
// notice, under the same id; the link, the date and the drawing are there too. now, nowD and what are the reminder on the
// pages and in the answers.
// Sources: the QM team's posts on the Outlier Community, 25 and 26 December 2026 (Project Help, Announcements), the project
// team's two messages about the reviews, 27 December 2026, and its message about GPT, 28 December 2026. The rule and the eight
// points of the second message about the reviews are the list on the page checklist (content/en/pages.mjs); the pop-up takes the
// titles of the points from there.
export default {
  tag: 'From the QM team, {d}', t: 'Important right now', see: 'See what to check', go: 'Read the thread', ok: 'Got it', last: '**Please check all sections of this hub** before and while you work.', foot: 'This message comes up every time you open the hub.',
  items: {
    'gpt-mode': {
      t: 'New: no Shopping Research? Use regular GPT', d: 'In tasks with two models, that **no longer stops you**. Look at GPT’s answer:',
      do: [{ icon: 'bag', t: '**First send** `/shoppingresearch` in a new GPT chat. A **green chip** in the answer? Then use Shopping Research.' }, { icon: 'chat', t: '**No green chip?** Go on in regular GPT, with **Astra 6.3** or your highest Astra version.' }, { icon: 'ok', t: '**Say what you used**, in the new field `GPT Run Mode`. [How it works, with two clips](gpt)' }]
    },
    'ai-tools': {
      t: 'New rule: no AI tools that control your browser', d: '**Strictly forbidden** while you run or record a task: AI assistants and extensions that control your browser, such as Claude in Chrome or any “agent” extension, and automation tools.',
      do: [{ icon: 'pen', t: '**Type every message yourself**, and do and record every run yourself.' }, { icon: 'alert', tone: 'no', t: 'If your recording shows such a tool, **the task gets sent back**. Repeated cases may lead to removal from the project. [What gives it away](run/agents)' }]
    },
    'critical-error': {
      t: 'Fixed: the “Critical” error in step 9', d: 'Your task still shows it? **You can dismiss it now:** click `Invalid`, the thumbs down beside the message. You left a task on pause because of it? You can go on.',
      now: 'Fixed: the “Critical” error in step 9', nowD: 'Your task still shows it? Click `Invalid`, the thumbs down beside the message.', what: 'What it looks like'
    },
    'shared-account': {
      t: 'Don’t let one model find another model’s work', d: 'Several tasks with three models were sent back for the same reason: the models ran on **the same Google account**. The next model found the draft or the event of the one before, and changed it instead of making its own.',
      do: [{ icon: 'ok', t: '**The safest:** a separate Google account for each model.' }, { icon: 'trash', t: '**Or clean up between the runs:** delete everything the last model made.' }, { icon: 'alert', tone: 'no', t: 'A model says “I see you already have a draft for this”? **Stop, clean up, and start that model again.** [How to do it](accounts/clean)' }]
    },
    'sent-back': {
      t: 'Why tasks get sent back', d: 'Most tasks that were sent back in the latest reviews had one of these eight mistakes. **Check them before you start and before you submit.**', all: 'All eight in detail'
    },
    'two-models': {
      t: 'Tasks with two models are off for now', d: 'These are the tasks with Neon and GPT. They’re switched off for a while and no longer in the queue.',
      now: 'Right now: no tasks with two models', nowD: 'They’re switched off for a while. You still have one open, and Neon doesn’t work?', what: 'What to do'
    }
  }
};
