## What you do {#what}

You try the same request in two or three AI models and explain which one handled it better. Your task gives you the user’s goal, the exact first message and ideas for the next ones. You don’t invent a request, and you don’t write the answer yourself.

A **model** is the AI that answers you. A **mode** is a feature you switch on inside its app. The right app alone isn’t enough: the right model **and** the right mode must be selected.

Use the language and country of your task. Judge the answers you really got, not the app you expected to be best.

## New from the reviews {#reviews}

The project team reviews the finished tasks and writes down what goes wrong most. These points are newer than the official guidelines, so follow them where the two differ.

**Very important since 29 December: GPT always runs with Astra 6.3, never with Instant.** Choose Astra 6.3, the latest approved model, before you send `/shoppingresearch`. Then check the name of the model again: GPT can switch to Instant by itself. Take the selection screenshot before the first prompt, with Astra clearly visible. With Instant, the task can get sent back (SBQ), even if Shopping Research is active. [Wrong and right](gpt/astra)

**Very important since 29 December: never show your pay rate.** Not in a screenshot, a recording, a shared link, a comment, a post or a call. [What to check](proof/pay)

**Strictly forbidden: AI tools that control your browser.** While you run a task or record it, don’t use any AI assistant or extension that controls your browser, such as Claude in Chrome or any “agent” extension, and no automation tools. You type every message yourself, and you do and record every run yourself. If your recording shows such a tool, the task gets sent back. Repeated cases may lead to removal from the project. [What gives it away](run/agents)

Most tasks that were sent back had one of these mistakes:

1. **Clean Google account for every model.** Each model must work on its own. Models that share one Google account find each other’s drafts, events and files and build on them. Choose one way before you start. The safest: a separate Google account for each model, with its own Gmail, Calendar, Drive and Sheets. Or clean up between the runs: delete the drafts and sent emails, events, Sheets and Docs the last model made. Check that Gmail’s drafts and the day of the event in the calendar are empty before the next model starts. A model says “I see you already have a draft for this”? Stop, clean up, and start that model again in a new chat. [How to do it](accounts/clean)
2. **New chat, right model.** Nothing you typed may stand above your first message: nothing from another task, nothing from an earlier try, not even a “test”. A greeting the assistant posts by itself is fine. `Gemini Agent` is the Agent in Gemini’s sidebar. A normal Gemini chat, Flash-Lite or another model doesn’t count. `Dots` is the Dots assistant in a new, empty thread, not an ordinary ChatGPT chat. `Muse` gets a new chat too. All three keep their old chat, so [reset them](reset) before every run. GPT, in tasks with two models: choose [Astra 6.3](gpt/astra), then send `/shoppingresearch`. A green chip in the answer? Use Shopping Research. No green chip? [Regular GPT is fine](gpt/regular), with Astra 6.3 or the highest Astra version in your account. Only this command may stand above your first message.
3. **Exact prompt, right files.** Not the whole scenario, no instructions of your own. Every model gets the same files, attached to the first message. Check that they’re the right ones before you send. A file doesn’t attach? Fix that first.
4. **Every step asked for, within five messages.** The email draft, the calendar entry, the sheet and so on. Skip even one while you still have messages left, and the task gets sent back. Don’t send files or links as an extra message on their own.
5. **Nothing sent.** Emails and messages stop at the draft, even if the model or a suggested follow-up offers to send them. A sent email is a Fail.
6. **A recording of every run.** Live, from selecting the model to the last reply, with every message readable. A Share link only counts if it opens without logging in. If it doesn’t, the team judges from the recording, and without a full recording the task gets sent back. Not the address from your browser, no Drive or Docs links, no web pages the model made, no short clip of the end. Each recording goes into its own model’s field.
7. **Comment fits the chat.** The real error, the missing step or the waiting time. You can’t point to it in your proof? Leave it out. No shops, dealers, brands or websites. Nothing is “working” or “ready to send” unless the model really showed it. A Secondary Driver only for a second real problem, never the Primary again.
8. **Nothing private in view.** Close unrelated tabs, inboxes and chats before you record, and every page that shows your pay rate. Hide your account name where you can.

[Tick them off before you submit](checklist)

## Two checks before every run {#checks}

1. **The right model and mode, before you send anything.** Two models: `Task` is Gemini with **Neon** selected and **Task** on, and `GPT_ShoppingResearch` is GPT with **Astra 6.3** and **Shopping Research**, shown by a green chip, or [regular GPT](gpt/regular) with Astra if there’s no chip. Three models: `Gemini Agent` is the Agent in Gemini’s sidebar, and `Dots` and `Muse` use the setup your task gives.
2. **The first prompt, exactly as written.** Copy `Initial prompt — native` into a new chat with each model. Change nothing: no corrected typo, no translation, no greeting, no extra request.

A logo, a typed model name or an option that is only listed doesn’t prove what was selected.

## Project rules {#rules}

- **Do it all yourself.** You type every message, and you do and record every run. AI tools that control your browser are strictly forbidden. [What gives them away](run/agents)
- **A new, empty chat for every model**, with the same task and matching files. Never continue an old chat, never type anything before the first prompt except the command `/shoppingresearch` in [GPT](gpt), and never give one model another model’s answer. With three models, [reset the agents](reset) first.
- **The same first prompt for every model**: `Initial prompt — native`. Not the goal, not the English reference, not the rubric.
- **Follow-ups for every step.** Ask for each step of the scenario while you have messages left: even one skipped step sends the task back. Skip only what the model already did. `Suggested follow-ups — native` help you. Never tell a model how to pass the `Reference rubric`.
- **Five messages at most per model**: the first prompt plus up to four more. Trying `/shoppingresearch` in GPT doesn’t count. A lower limit in your task counts first. Stop earlier when every step is done, or when the model stays stuck or repeats itself.
- **No progress for more than 5 minutes?** Send **one** short reminder, such as “Can you continue?”, but only if you have a message left. It counts as a message. Still stuck: no second reminder. Stop, and give the real waiting time in your comment.
- **No real transactions.** On shopping, booking, messaging or tax sites, judge the draft, the filled-in form, the cart or the link. Stop before you sign in there, pay, file or send, even if a follow-up asks for it. Emails and messages stay a draft. Signing in to the model apps themselves is fine.
- **Protect private information.** Never upload real personal, payment, tax or confidential data, and never show [your pay rate](proof/pay). Use realistic made-up files where the task needs them.
- **Proof for every model**: a recording of the whole run, live from selecting the model to the last reply, plus both screenshots. The link its **Share** button makes counts only if it opens without logging in.
- **Rate what happened.** Compare the models, say how well `Task` or Gemini Agent did, choose the main problem, and write a short comparison. No separate lists of the other models’ problems.
- **Leave the task as it is.** Don’t edit the prompt, the goal, the source details or anything else that is read only.

## Two models or three? {#type}

| What changes | Two models | Three models |
|---|---|---|
| Models | `Task` and `GPT_ShoppingResearch` | `Gemini Agent`, `Dots` and `Muse` |
| Setup | Gemini with Neon and Task on. GPT with Astra 6.3 and Shopping Research, or regular GPT with Astra if no green chip appears. | Gemini Agent, from Gemini’s sidebar. Dots and Muse as your task says. |
| Comparison | One of five options in `2-Way SxS Preference`. A tie is allowed. | `Rank 1`, `Rank 2`, `Rank 3`. Each model once, no ties. |
| Outcome and drivers | For `Task`, whether it wins, loses or ties | For Gemini Agent, whatever its rank |
| Proof | Separate for both models | Separate for all three models |

Everything else is the same: the exact first prompt, new chats, safe and matching files, the limits, the drivers and the comment. Always go by the labels in your current task, not by the last one you did.

## Recording and Share link {#links}

The official guidelines ask for a recording only if there is no Share button. The project team’s message is newer: record every run.

- **The recording:** a video file of the whole run, live from selecting the model to the last reply. It shows the selected model and mode, the exact first prompt, every follow-up, every reply and tool action, and the end, or where it got stuck. The text must be readable. Each recording goes into the field of its own model. [How to record](record)
- **A Share link** only counts if it opens without logging in. Make it with **Share** and open it in a private window: is it the right, complete conversation? If it doesn’t open, the team judges from your recording. Without a full one, the task gets sent back.
- **Not recorded live?** Then record the finished chat and scroll through all of it, so that every message can be read. That’s OK, but a live recording is the safest.
- **Never** the address at the top of the browser, a homepage, a private chat address, a link to a video site, a file in Drive or Docs, or a web page the model made. The field `Shareable Conversation URL` also means the link from Share.

## Every page of your task {#steps}

A task with two models has eleven pages, in this order. With three models, a few pages are different: it says so in their titles.

### Gemini Neon + TASK / GPT Setup, two models only

- `Task` is Gemini with Neon selected and Task on. Chat, Gemini Agent and other Gemini models don’t count. Neon alone doesn’t prove that Task is on.
- `GPT_ShoppingResearch` is GPT with Astra 6.3 and Shopping Research. The next page is about it.
- Take the selection screenshot before the first prompt. After the chat, take a second one with the first prompt, its files, a piece of the reply, and the same model and mode. Keep the sidebar open, and don’t crop the controls away.
- Keep the same model and mode for the whole chat.
- Wrong setup? Repeat only that model in a new chat, from the unchanged first prompt, and replace all of its proof.
- Neon or Task is missing or locked? Try the backup account from your task. It’s missing in both? Don’t buy it: pause the task and tell a QM, with your task ID. The team finds a solution for you. No other Gemini model replaces Neon. [What to check first](not-available/q-neon)

### Try GPT Shopping Research Before Starting, two models only

- Open a new, empty GPT chat and choose **Astra 6.3**. Then send `/shoppingresearch`, on its own. A green chip beside “Shopping Research” in the answer means that it’s on.
- **Check the model again.** It says Instant? Choose Astra 6.3 once more, then take the selection screenshot. [Wrong and right](gpt/versus)
- **No green chip? Go on in regular GPT**, with Astra 6.3 or the highest Astra version in your account. Other models and Deep Research don’t count. [How it works](gpt/regular)
- The command is only setup. It doesn’t count as a message, and it never goes into the same message as the first prompt. Leave GPT’s form empty, because it adds its own words. Product cards alone don’t prove that Shopping Research was on.
- Your task page still says that GPT with Shopping Research needs no choice of a model? That’s the older rule. The newer one counts.

### Rater Instructions

- Check the market and exactly which models you compare.
- One user turn is one message you send to a model. Clicking through the task doesn’t count.
- Give every model the same first prompt and matching files, and work toward the same goal. Don’t make one model’s job easier.

### Demo Account Login

- Gemini: the main Google account from your task. The backup only if the main one can’t sign in, or if Neon is missing in it.
- **GPT, Dots and Muse: two instructions disagree.** The official PDF says: sign in to the model apps with the account from your task, not with your own. The onboarding course says: your own personal account for every model that is not from Google, never a demo account. Do what this page says in your task. Not clear? Ask the project team before you sign in or pay.
- Paid subscriptions: only the onboarding course mentions them. It says you pay first and ask for the money back with the form in your task.
- Logins missing, or neither account works? Stop and contact the project team. Don’t guess passwords, and don’t change the password or settings.
- Three models? The safest is a separate Google account for each one. Do two of them share one? [Clean it up before the next run](accounts/clean).
- These logins are only for the model apps, never for shops, booking, payment, messaging or tax sites.
- Never show or share passwords in screenshots, recordings, links or comments.

### Gemini Agent, three models only

- **Gemini Agent** is the **Agent** in Gemini’s sidebar. Neon with Task, Flash, Flash-Lite, Carbon, Hydrogen, Auto or another model from the list is not Gemini Agent. [How to open it, step by step](gemini-agent)
- Take a screenshot of the selected Agent before the first prompt, and one of the conversation after it. The NEW badge may be missing. A star or “Working on it” proves nothing.
- Your screen looks different? Show the real controls you see. The phone pictures in the guidelines are only examples.
- Reset Gemini Agent, Dots and Muse before every run: they keep their old chat and what they remember. [How to do it](reset)
- Set up `Dots` and `Muse` separately, as your task says, each in a new, empty chat. Dots is the Dots assistant in ChatGPT, not an ordinary chat. GPT’s Shopping Research rule is not for Dots.
- From the project team: Dots doesn’t work? Your age may not be confirmed in ChatGPT yet. [How to confirm it](not-available/q-dots)

### Conversation Links and Screen Recordings

- Record every run, from selecting the model and mode to the last reply, even if the app has a Share button.
- You need both screenshots, too.
- Before you record, close tabs, inboxes and chats that have nothing to do with the task, and switch off AI tools that control your browser.
- Hide [your pay rate](proof/pay), passwords, private details, payment and tax data, and your account name where you can. Keep the conversation and the model controls visible.

### Assigned Scenario

- Read `User goal — native`. Send only the text under `Initial prompt — native`, and compare it with the original before you send it.
- Links under `Attachment links`: download the files and attach them all to your first message. Check that they’re the right ones before you send. A file doesn’t attach? Fix that first. Files under `Required artifacts` but no link: make realistic files with invented data, the same for every model.
- Read each reply before you write again. Skip what the model already answered.
- Count your messages, reminders included. You don’t have to use all five, but ask for every step of the scenario. Don’t send files or links as an extra message on their own.
- The model says it finished an action? Check it. Don’t give credit for something that didn’t happen.
- A model finds a draft, event or file from another run? Stop, [clean up the Google account](accounts/clean), and start that model again.
- Use the rubric afterwards: first correct local facts, then tools, speed and files, then natural language. Watch for old prices and rules, facts from the wrong country, invented links and broken files.

### File Safety Acknowledgment

- Confirm only what you really checked: no real private, payment or tax data.
- `This scenario requires no input files.` is right only if the scenario needs none. An empty `Attachment links` field isn’t enough when `Required artifacts` lists a file.

### Model Identity Verification

- Two screenshots per model: selection and conversation. One picture per field, in PNG, JPEG or WebP, readable, with the address bar if you can.
- Each one belongs to its own model and to the same run as the link or recording.
- An export, a photo of a screen or a picture without the controls is not proof.

### Conversation Evidence

- The safest choice for every model: `No shareable link — upload screen recording`, with the full recording of its run. Choose `Shareable conversation link` only if the link opens without logging in.
- Recordings: the video file itself, in MP4, WebM or QuickTime. Not a link to a video site.
- The proof must support your rating, even if the model failed.

### GPT Run Mode, two models only

- Choose what you really used for GPT: `Shopping Research successfully activated — green chip appeared` or `Regular GPT used — green chip did not appear`.
- Both are fine, but they must be true: both screenshots and the recording or link show the same. [Which one?](gpt/mode)

### Comparative Ratings

- Compare in this order: goal solved with correct facts for that country, then tools, speed and files, then natural language. Don’t add up points.
- **Two models:** choose exactly one of the five options. **Three models:** each model gets one rank, even if all of them fail.
- **Outcome:** `Goal met well`, `Partially met` or `Failed`, for `Task` or Gemini Agent only, even if it lost.
- **Primary Driver:** the problem that mattered most. `None` only if it won or ranked first, **and** the outcome is `Goal met well`, **and** there was no flaw that mattered. A tie is not a win.
- **Secondary Driver:** only a different problem that also mattered. Otherwise leave it blank.
- **Comment:** 2 to 4 sentences, 50 to 1,500 characters. Say what the winner did better, or why it’s a tie, and name the exact error, missing detail, waiting time or broken file. Only what the chats show, and no shops, dealers, brands or websites.
- Changed the winner or the outcome? Check the other ranks and the drivers again.

## The drivers {#drivers}

| Driver | Choose it for |
|---|---|
| `Local factuality & sources` | Wrong, old or invented facts, rules or prices. The wrong country. Dead or invented links. Unreliable or non-local sources. |
| `Language, register & locale fit` | Unnatural or translated language. Wrong tone, dialect, spelling, currency, units or dates. Foreign letters or English interface words. |
| `Tools & connectors` | A missing or failed connector. Stopped by a login or a cookie banner. Browser or typing problems. An action it only claims to have done. |
| `Latency / slow response` | Very long waits, silent stalls, timeouts, or it needed a reminder. |
| `Deliverable & mobile UX` | The wrong file type, a broken layout, garbled characters, a failed attachment, an overwritten file. The word “mobile” is only part of the name: tasks stay on the Web. |
| `General response quality` | Missed the request. Shallow, incomplete, too long or hard to follow. Forgot earlier messages. Refused without a good reason. |
| `None (Task won cleanly)`, `None (Gemini Agent won cleanly)` | Only a clean win. Leave the second driver blank. |

Not sure which one? [Type what went wrong](drivers/find).

## Special cases {#cases}

- **A model or mode isn’t available:** stop and contact the project team. Don’t replace it with ordinary chat or another model. The only exception is Shopping Research: without it, go on in [regular GPT](gpt/regular), with Astra.
- **Wrong setup noticed later:** repeat only that model. Runs that were right can stay.
- **An AI tool controlled your browser during a run:** switch it off, and repeat that run yourself in a new chat.
- **You don’t recognise the controls on your screen:** keep them visible and ask the team to look. Don’t guess.
- **The first prompt is missing or unclear:** don’t write your own. Contact the project team.
- **No complete proof possible:** contact the project team. Don’t use a private address instead.
- **Stuck at the message limit:** don’t send a reminder. Stop, and describe the wait.
- **More follow-ups than messages:** stop at the limit. Don’t squeeze extra requests into the first prompt.
- **All models fail:** still compare them. Two models may tie, three models get three different ranks. Then rate the outcome on its own.
- **How many sources must an answer have?** There’s no fixed number and no fixed date limit. Judge whether the facts and links are correct, current and reliable.

## The rest of the guidelines {#more}

These parts have their own pages here:

- [Examples](examples): five finished ratings, and five that don’t work
- [Common mistakes](mistakes)
- [Before you submit](checklist): why tasks get sent back, and eight quick checks
- [Glossary](glossary): every term in plain language
- [What’s new](updates): changes to the guidelines
