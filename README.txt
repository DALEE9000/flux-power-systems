Flux - Power Systems

How to run the course on Mac or Windows

1. Save "Flux - Power Systems.html" to a folder on your computer.
2. Double-click the file in Finder (Mac) or File Explorer (Windows).
   If it opens as text, right-click it and choose Open With, then
   select a browser such as Chrome or Safari.
3. Start with "The simplest circuit" and click the brass switch.
4. Turn on Voltmeter. Compare the battery, bulb and switch readings.
5. Click Ask tutor. The Course guide works offline. Click its name
   to choose a different assistant or copy a question into your chat.

No installation is needed for the offline course and voltmeters.
To resume, open the same file in the same browser profile. Progress
and notes are stored in that browser. To share the course, send just
the HTML file.

Optional ChatGPT or Claude replies inside Flux

First time only (skip if you already installed the dependencies)
1. Download and extract the full project from
   https://github.com/DALEE9000/flux-power-systems (Code > Download ZIP).
2. Install Node.js 22.12 or later from https://nodejs.org/en/download
3. In Terminal (Mac) or PowerShell (Windows), open the project folder
   containing package.json and run

   npm ci --omit=dev --ignore-scripts

Each time you study, run this command in the project folder

   npm run tutor

Open the private one-time link printed in the terminal. Keep the
terminal open while studying. Press Ctrl+C to stop. The local server
and standalone HTML file save progress and notes separately.

In the new tab, choose Ask tutor > Course guide. Flux requires no API
key or separate subscription. Your plan limits apply. Flux cannot
check spending settings, so disable extra spending before connecting.

- ChatGPT. Turn off app credit use at https://chatgpt.com/settings/usage
  Choose ChatGPT > Continue with ChatGPT, authorize your personal plan,
  then return to Flux, choose a model and confirm your settings.
- Claude Code. Install Claude Code and run "claude auth login" in a
  separate terminal. Turn off extra usage at https://claude.ai/settings/usage
  Choose Claude Code > Check local sign-in and confirm your settings.
- Gemini. Choose Use another chat > Gemini to copy your question and
  paste the answer back, or try Gemini Nano on supported devices.
  Both options work without the local server.

See README.md for setup links and details about what the tutor shares.
