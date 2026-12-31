# Honeycomb Hub

Everything a Honeycomb contributor needs, step by step, in English, German and Korean: onboarding, the task page by page, a self-help that answers as you type, a check for finished ratings, a tool that cuts big screen recordings into small parts, and one that saves chats as PDFs. It is one static page. It has no server and no accounts, and it keeps ticks and choices only in the visitor's own browser.

It is based on the Beekeeper Hub, with the same sections in the same order.

## See it

| Version | File | For |
|---|---|---|
| Website | `dist/index.html` with `dist/media/` | GitHub Pages or any web server |
| One file | `dist/honeycomb-hub.html` (about 21 MB) | Sending around. Pictures and videos are inside, except for the clips of the first walkthrough. |
| Claude preview | `dist/claude/` | A private preview as a Claude artifact |

```bash
npm ci
```

```bash
npm run build
```

```bash
npm test
```

```bash
npm run test:ui
```

`npm test` checks the content (every translation, link, picture and clip), the rating rules, the search and the Video splitter. `npm run test:ui` opens every page in a real browser, in three languages, on a computer and a phone, and presses everything. It needs Playwright, stops all requests to other sites, and checks that the hub doesn’t even try one: it never sends anything.

On GitHub, `.github/workflows/test.yml` runs `npm test` and the build on every push. It publishes nothing.

## Change something

English holds the whole structure. German and Korean hold the same shape with only the words, and the build says exactly what is missing.

| What | Where |
|---|---|
| Text of a page | `content/en/pages.mjs`, then the same place in `content/de` and `content/ko` |
| The task, step by step | `content/<lang>/task.mjs`. What a step adds for one kind of task only stands in it under `two` or `three`. |
| Self-help answers | `content/<lang>/faq.mjs`. An answer's id is its link, so never rename it. |
| Full guidelines | `content/<lang>/guidelines.md` |
| Links and the order of pages | `content/site.json` |
| The approved GPT model | The rule is on the page `gpt` (`content/<lang>/pages.mjs`), and it stands wherever GPT is set up. When the team approves a newer model than Astra 6.3, search for `6.3` in `content/`, in `src/mocks.js` and `src/core.js` (the drawings) and in `scripts/film.mjs`, then film the guide clips again. The tests name the model, too. |
| The QM team's working hours | `qms` in `content/site.json`, once for all languages, in the time zone the team posts them in. The page shows them on each visitor's own clock (`src/hours.js`, `src/qm.js`). |
| The messages that pop up when the hub is opened | `notice` in `content/site.json`, words in `content/<lang>/notice.mjs`. Each message has its own switch. **Set its `on` to `false`** and the message goes, with its reminders on the pages. All off: nothing pops up. **Problem fixed?** With `fixed: true` it turns into good news, in green, and with `until` it goes by itself after that day. `page` is where the big button leads. They show in the order they stand there. A message with a `list` shows the numbered points of that page, each with a link to it. `strict` is for a rule nobody may break: it's shown in red, and with `very: true` the words “Very important” stand above it. `icon` puts a sign before the title, `mock` a drawing beside the text. **Tasks with two models switched off again?** Set `two-models` to `true`: the hub then says so and shows the other kind first. |
| Why tasks get sent back: the three rules and the eight points | the first list on the page `checklist` in `content/<lang>/pages.mjs`. The pop-up and the page Common mistakes take the titles from there. `rule: true` puts a point above the numbers, in red, and `sub` holds short points under a text. The full guidelines repeat them under `{#reviews}`; the tests compare the titles. |
| The new address of a page or part that moved | `moved` in `content/site.json`: old address, new address. Links that people already shared keep working. |
| The red holiday note | `season` in `content/site.json`: first and last day. It goes by itself. |
| The War Room's address | `links.warRoom` in `content/site.json`. The button that is always in reach is `HC.toWarRoom` in `src/pages.js`: it opens the call in a new tab. Without an address, it's gone. |
| The tour | its stops in `src/tour.js`, its words in `content/<lang>/ui.mjs` → `tour`, in the same order |
| Words of buttons and menus | `content/<lang>/ui.mjs` |
| Rating check | words in `content/<lang>/tools.mjs`, rules in `src/check.js` |
| Video splitter | words in `content/<lang>/tools.mjs`. **How big a part may be: `splitter.sizes` in `content/site.json`**, in MB, for people to choose from; `usual` is the one chosen at first. The recording is only cut, so its quality stays the same. With more than `splitter.fewer` parts, the page also offers to make it smaller (`0`: never). The page is `src/splitter.js`, the work on the files `src/mp4.js`. The glowing button that leads there is `HC.toSplitter` in `src/pages.js`. |
| Screen recorder | the program in `recorder/` (it has its own README and tests), the page `recorder` in `content/<lang>/pages.mjs`, the words around the button in `content/<lang>/tools.mjs` → `rec`. `src/recorder.js` draws the button and the small browser with the made-up agent, and `HC.toRecorder` in `src/pages.js` is the glowing button that leads there. The words inside the recorder’s own windows are in `recorder/src/panel.js`, in all three languages. The build puts the program into the page. **After a change, people have to drag the button into their bookmarks bar again.** |
| Chat to PDF | the program in `chat-to-pdf/` (it has its own README and tests), the page `chat-pdf` in `content/<lang>/pages.mjs`, the words around the button in `content/<lang>/tools.mjs` → `pdf`. `src/pdf.js` draws the button, the example and the form, and `HC.toPdf` in `src/pages.js` is the glowing button that leads there. The build puts the program into the page. **After a change, people have to drag the button into their bookmarks bar again.** |
| "Made by" at the end of every page | `credit` in `content/site.json`: the name. Without it, the line is gone. |
| What's new | `updates.items` in `content/<lang>/pages.mjs`, and `updated` in `content/site.json` |
| Colours and layout | `src/styles.css`, first lines |
| Drawings | `src/art.js` (honeycomb, bee), `src/mocks.js` (drawn screens of Gemini, GPT and the task). A drawing with `play: true` gets a button that plays its clicks one after the other: the numbers are the clicks, and `data-s` says from which click on a part is there. |

In texts, `**bold**` is bold, `` `Label` `` is a label exactly as the task shows it (it stays English in every language), and `[text](page/part)` is a link inside the hub.

**Links still to add** in `content/site.json`: `guidelines` (the official guidelines) and `channel` (the Honeycomb channel). Until then the hub shows "link coming soon". Only add an address you have opened yourself. The `Subscription Reimbursement Form` needs no link here: the hub sends people to the one in their task.

**Someone didn't find an answer?** Add their words to `tests/questions.mjs`, then to that answer's other ways to ask in `content/<lang>/faq.mjs`, and run `npm test`.

## Pictures and clips

Everything in the clips and screenshots is safe to show: the pages with real logins, the real scenario, the real chats, names and the pages that show a pay rate are not in them. Drawn scenes with made-up data stand in, under the original voice. The recordings themselves are not in this repository. All of it needs ffmpeg and Playwright.

**The second walkthrough** (fifteen clips, `w-…`) goes through a task with two models, page by page. `content/walk.mjs` is its cut list, with the subtitles in three languages, what is covered on each picture, and `go`: the pages of the hub that belong to a clip. Under the clip, buttons lead there, and those pages lead back to the clip. After `npm run build`:

```bash
WALKTHROUGH2="/path/to/recording.mov" node scripts/walk.mjs
```

Only some clips: add their names. Only the still pictures of the task's pages: add `stills`.

**The first walkthrough** (ten clips) also shows a task with three models. `content/clips.mjs` is its cut list:

```bash
WALKTHROUGH="/path/to/recording.mp4" node scripts/clips.mjs
```

```bash
WALKTHROUGH="/path/to/recording.mp4" node scripts/stills.mjs
```

The screenshots that were uploaded while recording are covered too: small drawn ones stand in for them, also while the page scrolls (`thumbs`). Neon wasn't available then, so another model is shown. The note under each of these clips (`note` in `content/<lang>/clips.mjs`) says that this is only for the demo.

**The four guide clips** (Astra 6.3 and never Instant, the green chip, regular GPT, the pay rate) need no recording. They are the hub's own drawings in motion, without sound. Their subtitles and lengths are in `content/clips.mjs` → `GUIDES`, their scenes in `scripts/film.mjs`. To film them again:

```bash
node scripts/guides.mjs
```

The same clips with the subtitles in the picture, to post or send around (`en`, `de` or `ko`):

```bash
node scripts/guides.mjs --words en --out /path/to/folder
```

Never add a picture or clip that shows a login, a pay rate, a real scenario or a real conversation.

## Publish

Every merge into `main` publishes the site by itself. `.github/workflows/deploy.yml` checks the content, builds the hub and puts it on GitHub Pages, which takes a few minutes. If a check fails, nothing is published and the site stays as it is. A copy of this repository (a fork) never publishes by itself.

So merge only what may be public: anyone with the link can open a GitHub Pages site. The page asks search engines not to list it, but that doesn't protect it.

- **Publish again without a change:** Actions → Publish to GitHub Pages → Run workflow, and type `publish`. With anything else, it stops without publishing.
- **In a new repository, turn on Pages first:** Settings → Pages → Source: GitHub Actions. While Pages is off, nothing is published.

On the website, the self-help offers a link to copy for each answer. The one-file version offers it too once the hub's address stands in `content/site.json` → `url`.
