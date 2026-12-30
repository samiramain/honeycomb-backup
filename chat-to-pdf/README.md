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

The command opens the link like a visitor without an account, so no name, no side menu and no other chat can get in. Unlike the button, it keeps the background colours of the small apps inside ChatGPT’s answers, and it compares their words, too.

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
| `tests/` | `npm test`; `npm run test:breaks` puts deliberate mistakes in to see whether the tests notice them; `npm run test:wild` makes random chats with wild layouts for 40 seconds |

If ChatGPT or Gemini changes its pages, the place to look is `SITES` at the top of `src/engine.js`.
