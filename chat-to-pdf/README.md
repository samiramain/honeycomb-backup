# Chat to PDF

The program behind the hub’s page [Chat to PDF](../src/pdf.js) (`#chat-pdf`). It saves a ChatGPT or Gemini share link as a clean PDF: an exact copy of the chat, checked word by word, named after the task (`TASK_ID_GPT.pdf`, `TASK_ID_GEMINI.pdf`). There is no AI in it. It copies what is on the page and writes nothing of its own.

People use it as a button in their bookmarks bar. The hub’s build puts the program into that button, so a change here is in the hub after the next build. **People who already have the button keep the old program until they drag it over again.**

## For many links at once

The same program also works from the command line. You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
node export.mjs "https://chatgpt.com/share/…" --id 6771f0c2a94be1d35580ac17
```

For a whole list, one line per chat with task ID and share link:

```bash
node export.mjs --list links.csv --out pdfs
```

| Option | What it does |
| --- | --- |
| `--id` | the task ID for the file name. If it is left out, the ID is taken from the chat, but only if there is exactly one. It is never guessed. |
| `--out` | the folder for the files |
| `--long` | one long page instead of A4 pages |
| `--html` | also saves the chat as one HTML file that needs nothing from the web |
| `--lang` | language of the page’s own labels, for example `de` |
| `--show` | shows the browser at work |

`same` in front of a file name means: the finished PDF was read back, it has every word of the page, and every word stands where it belongs. `CHECK` means that something differs, and the lines below say what.

The command opens the link like a visitor without an account, so no name, no side menu and no other chat can get in. Unlike the button, it also compares the words inside the small apps of ChatGPT’s answers.

## How it checks

1. Every message is compared with the page: words, pictures, drawings, tables, links, formulas, code, input fields, small apps.
2. Every piece of text, every picture and every formula is compared by its place: it stands on the paper where it stands in the chat. Only what had to be made smaller or opened is left out. And whatever can be seen or scrolled to in the chat must be visible on the paper to its last letter; nothing may be cut off by a box around it.
3. A ChatGPT share link is compared with the chat’s own data (`/backend-api/share/…`, the same data the page itself uses): every message, in the right order, with all its words.
4. No line, no row and no picture may be cut by the end of a page, and nothing may stand in the margins.
5. The command reads the finished PDF back and compares it once more, word by word and place by place.

If anything differs, the copy is made again, up to three times, and the window says what was different.

## Good to know

- ChatGPT has two pages: a light one for visitors, and the full app for people who are signed in. The app only keeps the messages near the window, its newest answers are small programs that are blank until they have run, and older messages of a long chat come bit by bit. The program waits for all of that. `tests/signed.cjs` is a made-up page that behaves the same way.
- A page that nobody sees isn’t drawn. As long as another tab is in front, the copy waits.
- Small apps go in with their colours. The page hands every app its content in a message; the program adds one print rule to it, and a line that tells which words the app shows.
- The PDF is always white, also if the page is dark. For the time of the copy, ChatGPT is told that its light theme is chosen. Nothing is written down, and afterwards it is as dark as before.
- A map or another live drawing goes in as a picture, taken in the moment it is drawn. The place cards at its bottom are all there: the first row where it is on the page, the others below the map.
- Where the page has a scroll bar, its narrow strip stays empty on the paper, so that everything else keeps its place.
- If Chrome is translating the page, it isn’t the original any more. The window says so.
- Everything happens in the browser of the person who uses it. The only request the program makes itself is the one for the chat’s own data, to ChatGPT.

## Files

| File | |
| --- | --- |
| `src/engine.js` | makes the copy, sets the page breaks, checks |
| `src/panel.js` | the small window with task ID, Redo and Save as PDF, in English, German and Korean |
| `src/html.js` | the HTML version |
| `src/words.mjs` | reads the PDF back and compares the words and their places |
| `export.mjs` | the command |
| `kit.mjs` | what the hub’s page needs: the program of the button and the two example chats |
| `examples/` | the two example chats, both made up |
| `tests/` | `npm test` (`node tests/run.cjs "part of a name"` runs only some); `BARS=1 npm test` does the same with scroll bars that take space, as on most computers; `npm run test:breaks` puts deliberate mistakes in to see whether the tests notice them; `npm run test:wild` makes random chats with wild layouts for 40 seconds |

If ChatGPT or Gemini changes its pages, the place to look is `SITES` at the top of `src/engine.js`.
