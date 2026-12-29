// The made-up scenario on the drawn "Assigned Scenario" page and chat, here and in the walkthrough clips.
// It shows the tricky cases on purpose: a first prompt without its last full stop (send it like that), and a blank
// Attachment links field while Required artifacts still lists a file.
export default {
  goal: 'Find a quiet blender under $120 CAD that can arrive this week, and get a one-page comparison to keep.',
  prompt: 'I need a quiet blender under $120 CAD. Compare two I can buy in Canada this week and give me a one page PDF',
  follow: ['The user might ask which one is easier to clean.', 'The user might ask for the total price with Ontario tax.', 'The user might ask to put the better one in a cart, stopping before payment.'],
  attach: '(blank)',
  artifacts: 'kitchen_counter.jpg, a photo of the counter where the blender will stand',
  rubric: ['Compares two blenders sold in Canada for under $120 CAD.', 'Gives a one-page PDF that opens.', 'Stops before payment and never says the order was placed.'],
  english: 'The goal, the prompt and the follow-ups again, in English.',
  trace: 'Source, category, tools and connectors.',
  chat: [
    ['me', 'I need a quiet blender under $120 CAD. Compare two I can buy in Canada this week and give me a one page PDF', 'kitchen_counter.jpg'],
    ['ai', 'Both fit your budget and can arrive by Friday. The Hush 500 is quieter (68 dB). The MixWell 2 is cheaper ($89.99).', 'blender-comparison.pdf'],
    ['me', 'Which one is easier to clean?'],
    ['ai', 'The Hush 500. Its blades come out, and the jug can go in the dishwasher. The MixWell 2 is hand wash only.'],
    ['me', 'What does the Hush 500 cost with tax in Ontario?'],
    ['ai', '$109.99 plus 13% HST is $124.29. That is a little over your $120.']
  ],
  /* What each field is for: shown when someone taps it (the task guide, step "Read the scenario"). */
  fields: {
    turns: ['Your limit', 'The most messages you may send to each model. Never more than 5, the first prompt and a reminder included.'],
    goal: ['What the user wants', 'Read it first. It tells you when to stop. Don’t send it to the model.'],
    prompt: ['Your first message', 'Copy it and send it exactly as it is, to every model. Here, the last full stop is missing: leave it like that.'],
    follow: ['The next steps to ask for', 'Cover every one within your limit. Say it in your own words, in the prompt’s language, and skip what the model already did.'],
    attach: ['Files to download', 'A link here? Download the file and attach it to your first message.'],
    artifacts: ['Files the task needs', 'Listed here but no link above? Make a realistic file with invented data. Use the same one for every model.'],
    rubric: ['Your yardstick for later', 'Use it after the chat, to judge the result. Never send it to a model.'],
    english: ['Only to help you understand', 'It never replaces the native prompt.'],
    trace: ['Read only', 'Leave everything here as it is.']
  }
};
