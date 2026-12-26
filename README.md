# TaskBoard

Projects, lists and AI help that look like your job. By David Pomparau.

![TaskBoard for nine jobs](docs/jobs.png)

## Download

| Your device | Download | How to install |
|---|---|---|
| **Windows** 10, 11 | [TaskBoard-Windows-Setup.exe](../../releases/latest/download/TaskBoard-Windows-Setup.exe) | Open it. If Windows warns you: **More info**, then **Run anyway** |
| **Android** 8 or newer | [TaskBoard-Android.apk](../../releases/latest/download/TaskBoard-Android.apk) | Open it and allow installing when the phone asks |
| **iPhone, iPad** | [Open TaskBoard](https://pandadave20.github.io/TaskBoard/app/) in Safari | Press **Share**, then **Add to Home Screen** |
| **Mac**, Apple chip | [TaskBoard-Mac-Apple.zip](../../releases/latest/download/TaskBoard-Mac-Apple.zip) | Open it and move TaskBoard to Applications. If macOS blocks it: System Settings, Privacy & Security, **Open Anyway** |
| **Mac**, Intel chip | [TaskBoard-Mac-Intel.zip](../../releases/latest/download/TaskBoard-Mac-Intel.zip) | Same as above |
| **Linux** Mint, Ubuntu, Debian | [TaskBoard-Linux.deb](../../releases/latest/download/TaskBoard-Linux.deb) | Open it and press **Install** |
| Other Linux | [TaskBoard-Linux.tar.gz](../../releases/latest/download/TaskBoard-Linux.tar.gz) | Unpack it and run `taskboard` |

Not sure? The [download page](https://pandadave20.github.io/TaskBoard/) recognises your device. The apps are not signed with a paid certificate, so the systems show a warning.

## What it does
- 36 jobs, from IT and nurse to construction and music. The page, colours, shapes, opening animation, first tasks and app icon match the job
- Several TaskBoards, one for each job or for home
- Projects with sections, notes, links, photos, files, due dates, reminders and repeating tasks
- List, columns and calendar. On a phone you can swipe between them
- Import from Google Keep, Google Tasks, Todoist, Trello, Evernote, Notion, TickTick, Asana, Simplenote, Markdown, Word, Excel, calendar files or pasted text
- AI help: sign in with ChatGPT Plus or Pro, or with OpenRouter, or use a key from Gemini, Claude, OpenAI, Mistral, DeepSeek, Groq, xAI, Together, or any OpenAI-compatible address. Ollama and LM Studio run free on your computer
- Browser button for Brave, Chrome, Edge, Opera and Vivaldi: the AI shortens what you see and adds it (Settings, **Browser button**). On Android use **Share**, then TaskBoard
- Speak instead of typing, weekly summary, quick add from any program (Ctrl+Shift+Space)
- Link your devices with one code. Data is encrypted on the device before it is sent
- Daily backups, 30-day trash, PIN lock, 8 languages and a short tutorial

## Good to know
- The PIN hides the app from people nearby. It does not encrypt the files on the computer.
- Anyone who has your sync code can read and change your lists.
- On iPhone, reminders arrive only while the app is open, and signing in with ChatGPT is not available.
- AI keys and sign-ins stay on the device.

## Build
Node 22+ on Linux: `npm install`. Settings are in `config.json` (`firebase`, `repo`, `site`).
- Windows: Electron zip as `e-win32-x64.zip`, plus `nsis`, `imagemagick`, `librsvg2-bin`. `npm run win`
- Mac and Linux: `e-darwin-arm64.zip`, `e-darwin-x64.zip`, `e-linux-x64.zip`, plus `rcodesign`. `node pack.mjs`
- Android: SDK build-tools 35 and platform 35, folder in the `SDK` variable. `node and.mjs`. Keep your signing key: updates need the same one.
- Web and iPhone: `node build.mjs --web`, then copy `dist/app` to `docs/app`. Download page: `python3 site/make.py`
