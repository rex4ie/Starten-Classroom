# Starten wir! Classroom

A shareable classroom project for learning German with **Starten wir!**.

> **No books are included.** This project does not contain textbooks, workbooks, coursebook PDFs, or related copyrighted material. Use only files you own and are allowed to use, keep them in `private/`, and do not redistribute them.

## Requirements

- Python **3.11 or newer**
- Audio input is optional. Typing and tapping work without a microphone
- Optional: German Vosk model for local speech recognition
- Optional: Telegram bot and FFmpeg

## 1. Set up Python

Install Python 3.11+ and make sure it is available in your terminal.

- **Windows:** Install from [python.org](https://www.python.org/downloads/) and enable **Add python.exe to PATH**.
- **macOS:** Install from [python.org](https://www.python.org/downloads/).
- **Linux:** Install Python 3.11+ with your distribution's package manager or from python.org.

Check the version:

```text
python --version
```

If `python` is not found, use `py -3.11` on Windows or `python3` on macOS/Linux in place of `python` below.

## 2. Open the project folder

Download or extract the project, then open a terminal in its root folder (the folder containing this README).

- **Windows (PowerShell):** `cd "$HOME\path\to\starten-wir"`
- **macOS/Linux:** `cd ~/path/to/starten-wir`

## 3. Create a virtual environment and install

**Windows (PowerShell):**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

If activation is blocked, use `./.venv/Scripts/python.exe` in place of `python` for the remaining commands.

**macOS/Linux:**

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

## 4. Start the classroom

With the virtual environment active:

```bash
python classroom.py
```

Keep the terminal open. The app opens a local browser tab. If needed, open the exact 127.0.0.1 address printed in the terminal. Stop with Ctrl+C. Try the original demo first. The A1, A2 and B1 shelves populate after your agent prepares lessons. No AI service runs inside the player.

## 5. Add your books

Use the copyable agent prompt below in the extracted project. Supply your source folder, level and lesson number. Loose files, nested folders and archives are fine. The agent organizes the files and writes a private build recipe. After it runs `python prepare.py A1 1` (substitute your level and lesson), refresh the library. Repeat for subsequent lessons. You can review the schema in AGENTS.md.

## 6. Study

- Choose a lesson. Persian explanations float over the page. Open «چه کار کنم؟» for directions. Use «کتاب کار», «گرامر» and «آزمون» for workbook, grammar and assessment when prepared.
- Open «تنظیمات» → «تمرکز». «دقیق» zooms into individual exercises. «تمام عرض صفحه» keeps the full width and highlights a horizontal band. «بدون برجسته‌سازی» keeps the camera zoom and removes the dimming and border. «کل صفحه» shows the entire page.
- To skip, open settings and choose «رد کردن صفحه» or «رد کردن درس». Type the exact phrase shown, for example `SKIP PAGE 9` or `SKIP LESSON 1`, then confirm. Cancel leaves your place unchanged. Lesson skips and last-page skips return to the library. Skips are recorded separately from passes. You can revisit any lesson or page.
- Progress lives in `private/LEVEL/N/PROGRESS.md`. Back up private/ separately. Microphone is the default voice input. It activates only on request. Use the speaking setup below or continue with typing.

## Optional: local German speech recognition

Install the recognizer with `python -m pip install vosk` in the active environment. Download the small German Vosk model: [vosk-model-small-de-0.15.zip](https://alphacephei.com/vosk/models/vosk-model-small-de-0.15.zip).

Extract it so the model files are directly inside:

```text
models/vosk-model-small-de-0.15/
```

The folder should contain Vosk model files such as `conf/`, `graph/`, and `ivector/` at that level.

## Optional: Telegram bot

Complete the Vosk setup first.

1. Install FFmpeg and make sure `ffmpeg` is on your `PATH`:
   - **Windows:** `winget install Gyan.FFmpeg`, then reopen the terminal.
   - **macOS:** `brew install ffmpeg`
   - **Linux (Debian/Ubuntu):** `sudo apt install ffmpeg`
2. In the activated project terminal, configure the bot:

```bash
python configure_bot.py
```

3. Create a dedicated bot with /newbot in @BotFather. Enter its token only in the terminal prompt. The token is stored as plaintext in private/bot.token. Protect that directory. Never paste a token into the agent prompt.
4. Reload and select Telegram under «تنظیمات» → «ورودی صدا». Start a speaking task, follow the pairing link and press Start in Telegram. Send a short German voice message when prompted. Telegram receives these recordings. Local microphone mode bypasses Telegram. To remove access, revoke the token and delete the local token and paired.json.

## Use an agent to organize your own materials

Use this prompt in a coding agent opened in the project folder. Replace the path in the first line with the folder containing your messy, user-owned lesson files.

```text
Level: [A1, A2 or B1]. Lesson: [NUMBER]. Source folder: [PATH_TO_YOUR_MESSY_FILES].
Help me prepare my private Starten wir! classroom materials in this project. Follow AGENTS.md.

1. Read AGENTS.md and inspect the project before making changes.
2. Inventory the user-owned files in: [PATH_TO_YOUR_MESSY_FILES]. Do not edit, move, rename, or delete anything in that folder.
3. Identify the material that belongs in private/A1, private/A2, or private/B1. If those folders do not exist, create only what is needed.
4. Copy the originals into the matching private/LEVEL/sources/ folder. Never move them. Preserve filenames where practical, detect duplicates, and do not overwrite an existing destination file without asking me.
5. Leave uncertain files uncopied and list them for my review instead of guessing. Do not download books or other copyrighted material.
6. Verify the copied files are present and readable.
7. Once the copies are complete, generate the next unit according to AGENTS.md.

Keep everything under private/ out of version control and out of any shared archive. At the end, report what you copied, what you skipped, any uncertain files, and what you generated.
```

## Share safely

Before sharing the project, confirm that `private/`, generated personal data, bot tokens, and any model or media files you should not redistribute are excluded. Share only the project code and this documentation; users supply their own licensed materials.

## Development

Run `python -m pip install playwright` and `python -m playwright install chromium`, then `python check.py`. Windows tests use Edge. Tests use isolated temporary progress. Vazirmatn is bundled under OFL.txt.
