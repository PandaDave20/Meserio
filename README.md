<p align="center"><img src="web/icon.png" width="96" alt=""></p>
<h1 align="center">Meserio</h1>
<p align="center">Projects and lists that look like your job, with AI help.<br>Windows, Mac, Linux, Android and iPhone. Free, in 8 languages, no account needed.</p>

<p align="center">
<a href="https://pandadave20.github.io/Meserio/"><b>Download page</b></a> &nbsp;·&nbsp;
<a href="https://pandadave20.github.io/Meserio/app/"><b>Try it in the browser</b></a> &nbsp;·&nbsp;
<a href="CHANGELOG.md">What is new</a> &nbsp;·&nbsp;
<a href="../../issues/new">Report a problem</a>
</p>

![Meserio on a computer and on a phone](docs/img/hero.png)

## Download

| Your device | Download | How to install |
|---|---|---|
| **Windows** 10, 11 | [Meserio-Windows-Setup.exe](../../releases/latest/download/Meserio-Windows-Setup.exe) | Open it. If Windows warns you: **More info**, then **Run anyway** |
| **Android** 8 or newer | [Meserio-Android.apk](../../releases/latest/download/Meserio-Android.apk) | Open it and allow installing when the phone asks |
| **iPhone, iPad** | [Open Meserio](https://pandadave20.github.io/Meserio/app/) in Safari | Press **Share**, then **Add to Home Screen** |
| **Mac**, Apple chip | [Meserio-Mac-Apple.zip](../../releases/latest/download/Meserio-Mac-Apple.zip) | Open it and move Meserio to Applications. If macOS blocks it: System Settings, Privacy & Security, **Open Anyway** |
| **Mac**, Intel chip | [Meserio-Mac-Intel.zip](../../releases/latest/download/Meserio-Mac-Intel.zip) | Same as above |
| **Linux** Mint, Ubuntu, Debian | [Meserio-Linux.deb](../../releases/latest/download/Meserio-Linux.deb) | Open it and press **Install** |
| Other Linux | [Meserio-Linux.tar.gz](../../releases/latest/download/Meserio-Linux.tar.gz) | Unpack it and run `meserio` |

The apps are not signed with a paid certificate, so Windows and macOS show a warning the first time. New versions are announced inside the app. Until version 1.4.1 the app was called TaskBoard: install Meserio over it and your lists, sync code and browser button stay.

## Looks like your job
Choose one of 36 jobs. The page, colours, shapes, opening animation, first tasks and app icon change to match. Work in two places? Make a board for each.

![Meserio for nine jobs](docs/img/jobs.png)

## On the phone
Everything is one tap away, and you can swipe between pages and views.

![Four phone screens](docs/img/phone.png)

## A button in your browser
See something interesting? Press the Meserio button. The AI turns the page, or only the text you selected, into a short task with a short explanation and picks the project. You press **Add**.

![The browser button adding a task from a web page](docs/img/browser.png)

Works in Brave, Chrome, Edge, Opera and Vivaldi. In the desktop app: **Settings**, **Browser button**, and follow the three steps. On Android, use **Share** and choose Meserio.

## Make it yours
Pick colours, a background, a texture, a font and the app icon.

![Choosing a job and customising the look](docs/img/look.png)

## List, columns or calendar

![Columns and calendar](docs/img/views.png)

## What else it does
- Sections, notes, links, photos, files, due dates, reminders and repeating tasks
- **AI help**: sign in with ChatGPT Plus or Pro, or with OpenRouter, or use a key from Gemini, Claude, OpenAI, Mistral, DeepSeek, Groq, xAI, Together, or any OpenAI-compatible address. Ollama and LM Studio run free on your computer
- **Import** from Google Keep, Google Tasks, Todoist, Trello, Evernote, Notion, TickTick, Asana, Simplenote, Markdown, Word, Excel, calendar files or pasted text
- **Link your devices** with one code, or share one project with other people
- Speak instead of typing, weekly summary, quick add from any program (Ctrl+Shift+Space)
- Daily backups, 30-day trash, PIN lock and a short tutorial
- English, Romanian, Dutch, French, German, Spanish, Italian and Portuguese

## Privacy
- Your lists stay on your device. If you link devices, the data is encrypted on the device before it is sent, and only your code can open it. Anyone who has the code can read and change your lists, so keep it secret.
- AI keys and sign-ins stay on the device. When you ask the AI, the text it needs goes to the AI service you chose.
- The browser button reads a page only when you press it, and talks only to Meserio on the same computer.
- The PIN hides the app from people nearby. It does not encrypt the files on the computer.

## Good to know
- On iPhone, reminders arrive only while the app is open, and signing in with ChatGPT is not available.
- Syncing uses a free service with a daily limit. If it is reached, syncing continues the next day and nothing is lost.

## Problems and ideas
Use **Menu**, **Report a problem** in the app. It prepares a report without your lists. You can also [open an issue](../../issues/new).

<details><summary><b>Build it yourself</b></summary>

Node 22 or newer on Linux: `npm install`. Settings are in `config.json` (`firebase`, `repo`, `site`). To use your own sync, create a Firebase project and publish `firebase/firestore.rules`.

- **Windows**: the Electron zip as `e-win32-x64.zip`, plus `nsis`, `imagemagick`, `librsvg2-bin`. Then `node build.mjs && node win.mjs`
- **Mac and Linux**: `e-darwin-arm64.zip`, `e-darwin-x64.zip`, `e-linux-x64.zip`, plus `rcodesign`. Then `node pack.mjs`
- **Android**: SDK build-tools 35 and platform 35, with the folder in the `SDK` variable. Then `node and.mjs`. Keep your signing key: updates need the same one
- **Web and iPhone**: `node build.mjs --web`, then copy `dist/app` to `docs/app`
- **Download page and screenshots**: `python3 site/make.py` and `python3 site/shots.py`

</details>

---
Made by David Pomparau.
