// The messages that pop up together every time the hub is opened. Each one is switched on and off in content/site.json →
// notice, under the same id; the link, the date and the pictures are there too. now, nowD and what are the reminder on the
// pages and in the answers.
// Sources: the QM team's posts on the Outlier Community, 25 and 26 December 2026 (Project Help, Announcements),
// and the project team's two messages about the reviews, 27 December 2026. The rule and the eight points of the second one are the
// list on the page checklist (content/en/pages.mjs); the pop-up takes the titles of the points from there.
export default {
  tag: 'From the QM team, {d}', t: 'Important right now', see: 'See what to check', go: 'Read the thread', ok: 'Got it', last: '**Please check all sections of this hub** before and while you work.', foot: 'This message comes up every time you open the hub.',
  items: {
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
      t: 'Tasks with Neon and Shopping Research are off for now', d: 'These are the tasks with two models. They’re switched off for a while and no longer in the queue.',
      now: 'Right now: no tasks with Neon and Shopping Research', nowD: 'They’re switched off for a while. You still have one open, and one of the two doesn’t work? Skip the task.', what: 'What to do',
      more: {
        t: 'You still have one open? Check this first', d: 'If one of the two doesn’t work, **skip the task**.',
        items: [
          { t: 'Gemini: Neon is missing or locked', d: 'If it’s like that in both Google accounts from your task, the main one and the backup:', no: '**Don’t buy it.**', yes: '**Skip the task**, and write the problem in the reason for skipping.' },
          { t: 'GPT: Shopping Research is missing', d: 'Open a new chat and type `/shoppingresearch`. If GPT only answers with text, as in the pictures below:', no: 'You don’t have access yet, so you **can’t do this type of task** for now.', yes: '**Skip the task.**' }
        ],
        bad: 'No access: GPT only answers with text, even if it says “ready”', good: 'Access: after your first prompt, GPT asks with choices to click', alt: 'No access, example {n}: GPT answers the command with a text',
        where: '**Confirmed so far:** Shopping Research works in Germany and Canada. It doesn’t work in the US and Korea.',
        six: '**You have to send the command as a message in every chat?** Then you would have 6 messages instead of 5, and you can’t submit the task.',
        go: 'Read the post about this'
      }
    }
  }
};
