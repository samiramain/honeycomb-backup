# Screen recorder

The program behind the hub’s page [Screen recorder](../src/recorder.js) (`#recorder`). It records one run of **Gemini Agent**, **Dots** or **Muse**: only that tab, without sound, in a small MP4 file named after the task (`TASK_ID_GEMINI_AGENT.mp4`, `TASK_ID_DOTS.mp4`, `TASK_ID_MUSE.mp4`). It starts only when everything is right, and it counts the messages, five at most, the initial prompt included.

People use it as a button in their bookmarks bar, in Chrome or Edge on a computer. The hub’s build puts the program into that button, so a change here is in the hub after the next build. **People who already have the button keep the old program until they drag it over again.**

There is no AI in it. It never types, clicks or sends anything. The only thing it does by itself: it holds a wrong message back before it’s sent. Nothing leaves the computer.

## Before the start

The start button stays grey until every point is right:

1. The agent is open. Ordinary Gemini and ordinary ChatGPT chats are refused, and so are Outlier’s pages, because the pay rate can be there.
2. The chat is empty. Whatever stands there from before is found, also messages that load late.
3. There is a task ID (24 letters and numbers; “Use it anyway” takes any other).
4. There is an initial prompt, without the heading above it.

The number of messages allowed is 5 and can be set lower.

## While it records

A small window that stays on top shows the time, the size, the turn and what comes next. It is never in the video, and neither are Chrome’s bar and blue frame. Nothing of the recorder stands on the page.

- **The first message** has to be the initial prompt, sign by sign. Only spaces, line breaks and list signs may differ, because message boxes change those. Anything else isn’t sent, and the window names the words that are different. “Let it through” sends it anyway.
- **At the limit**, the next message isn’t sent.
- **Stop** asks first if the last reply isn’t finished, if a folded message was never opened, or if a part of the chat was never in the picture.
- **After a reload or a crash**, the button offers to go on: one video, one count. What was recorded is saved every two seconds in the browser’s own storage and kept for two days at most.

## How it counts

A turn counts when the message stands in the chat. Two things have to fit together: the words that left the message box right after Enter or a click on Send, and the bubble that came into the chat. So nothing is counted twice when a page draws its messages anew, shows them twice for a moment or gives them another number, and nothing is missed when it doesn’t mark them.

Gemini and Dots mark a person’s own messages, and the recorder knows these marks (`SITES` in `src/chat.js`). For Muse none are known. There, and wherever a page has changed its marks, the recorder learns from the first message what one’s own messages look like. If the number is ever wrong, “Fix the count” in the small window puts it right.

## The video

H.264 in an MP4 file, 10 pictures a second, at most 1920 × 1152, about 1 MB a minute, and every word can be read. A picture is only written when something changes. At the end the program reads its own file and checks it. If the video is bigger than 10 MB, it can also be saved in parts under 10 MB.

| File | What it does |
| --- | --- |
| `src/film.js` | asks for the tab, records, saves as it goes, writes the MP4 file and its parts |
| `src/chat.js` | the three agents, the check for an empty chat, the counter, holding back |
| `src/panel.js` | the card, the small window and the result, in English, German and Korean |
| `practice.html` | a made-up agent for the hub’s page, also in a tab of its own (`?practice`) |
| `kit.mjs` | what the hub’s build needs |

## Tests

They need Playwright. `tests/agent.html` is a made-up agent in three kinds that does what real chat pages do: it draws messages anew, late or twice, gives them other numbers, folds or cuts long ones, has file bubbles, suggested replies, a queue, times and quotes.

```bash
bash tests/all.sh
```

```bash
node tests/wild.cjs 60 1
```

The first runs the fixed cases. The second lets 60 people do random things on random pages, starting with number 1; the same number always does the same. `LOG=1` shows what happened when something is wrong, and `WITH=filebubble,manyfiles` puts these properties into every run.

## Good to know

- If a site forbids recording by itself, the recorder asks from a small window of its own. People then choose the tab in Chrome’s normal list, and a wrong tab is noticed.
- Chrome opens the window that stays on top only for ordinary addresses. Without it, an ordinary small window takes its place, and if that is blocked too, the controls stand on the page.
- The question about the tab and the small window need the same click. The window comes 0.9 seconds later, or a busy Chrome may refuse the recording by itself.
- Two agents can be recorded at the same time, each in its own tab.
