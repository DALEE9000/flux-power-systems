# Flux · Power Systems

On GitHub, select [Flux - Power Systems.html](./Flux%20-%20Power%20Systems.html) and click **Download raw file**. Double-click the downloaded file on macOS or Windows to open the course in your browser. No installation is needed.

The HTML file contains all 40 lessons, 24 two-probe voltmeters, the offline course guide and the diagram renderer. You can share that one file with your study group. Optional readings and connected assistants use the internet.

**For an AI tutor inside the course**, [download the full ZIP](https://github.com/DALEE9000/flux-power-systems/archive/refs/heads/master.zip), extract it and double-click **Start Flux.cmd** (Windows) or **Start Flux.command** (Mac). See [setup and account options](#optional-connected-mode-on-macos-or-windows).

## A first session

1. In **The simplest circuit**, open the switch. Select **Voltmeter** and compare **Battery**, **Bulb** and **Switch**. With the 3 V supply you should read 3 V, 0 V and 3 V respectively. In **Schematic**, measure each bulb terminal relative to battery −. Both read +3 V. Their difference is zero.
2. Use **The math** to check the known quantities, derived quantities and assumptions. The numbers follow your controls.
3. Finish the lab task and answer the question in **Checkpoint**. You can move freely between chapters at any time.
4. Open **Grid explorer**. Deliver 30 MW at 60 kV, then 120 kV. Compare the generator output, current and lost power. Select each component to inspect its role.
5. Under **Resources**, use **Study together** for one discussion exercise per chapter. Have one person predict, one operate the lab and one challenge the assumptions.

## Ask tutor

Start Flux with the launcher below to choose a tutor beside the lesson. Select a provider, finish sign-in if prompted, and ask a question. The reply, equations and diagrams appear in the same panel. Change tutors by clicking the name above the chat. Each tutor and model has a separate conversation per lesson.

Try opening the switch and asking “Why do both ends of the bulb read 3 V?” Then move a probe and ask “Why did the reading change?”

### Optional connected mode on macOS or Windows

1. [Download the full course ZIP](https://github.com/DALEE9000/flux-power-systems/archive/refs/heads/master.zip) and extract it. Install [Node.js 22.12 or newer](https://nodejs.org/en/download) once if needed. The course includes the sign-in library.
2. Double-click **Start Flux.cmd** on Windows or **Start Flux.command** on Mac. Keep the launcher window open. Flux opens your browser with **Choose your tutor** already visible.
3. Choose a tutor below. If you close the panel, click **Ask tutor** to reopen it. To finish, select **Stop local server** in the tutor picker and confirm, or press Ctrl+C in the launcher window.

**Use only your included allowance.** Flux has no subscription, API key field, paid fallback or automatic model retry. Connected questions count toward your provider’s limits. Turn off extra spending before you confirm the checkbox. Flux can’t verify all provider billing preferences.

| Tutor | How to connect |
| --- | --- |
| ChatGPT | Disable app credit spending in [Settings → Usage](https://chatgpt.com/settings/usage). Click **Continue with ChatGPT**, authorize your personal plan in the browser, return to Flux and choose a model. [OpenAI’s guide](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites) explains how app limits work. |
| Claude | Install the current [Claude Code CLI](https://code.claude.com/docs/en/setup). Select **Claude** to check your existing sign-in or sign in to your personal plan. Disable [extra usage](https://claude.ai/settings/usage) and select a model. [Claude plan limits](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan) apply. |
| Gemini | Install [Antigravity CLI](https://antigravity.google/docs/install/?tab=cli) 1.6 or later. Select **Gemini**, sign in with a personal Google plan and turn off [AI credit overages](https://antigravity.google/docs/plans/). Flux requests overages off and stops if the CLI doesn’t report a recognized personal plan. |
| Ollama | Start [Ollama](https://ollama.com/download) with a local model downloaded. Select a model on this computer. Flux only lists local GGUF models and skips cloud entries. |
| Gemini Nano | Available in [supported browsers](https://developer.chrome.com/docs/ai/prompt-api). A model download may be needed. The model runs on your device. |
| Course guide | Works offline with lesson search, calculations and diagrams. This is a limited study aid. |

**If the course says “offline file”**, open the launcher in the extracted folder. The standalone HTML file supports the course guide and compatible on-device browser models. Direct account connections and Ollama use the launcher. The file and connected course save progress and notes separately.

**If the launcher doesn’t open**, open Terminal or PowerShell in the project folder and run `npm run tutor`. If the browser doesn’t open automatically, use the private one-time link printed there. Keep that link private. The server only listens on `127.0.0.1`.

### Context and privacy

Each question includes lesson excerpts, an outline, controls, meter readings and up to six recent messages from that tutor and lesson. Private notes, bookmarks and progress are excluded. Flux starts a new course conversation with your chosen model. It cannot import a custom GPT, Claude project, Gemini Gem or prior web chat. Flux keeps chat history in memory until you reload or close the tab. Your provider and installed apps may retain their own records. Check generated answers against the lab.

ChatGPT uses the [official local app sign-in flow](https://developers.openai.com/siwc/token-sharing-open-source). Flux holds tokens in server memory. Registration identifiers and the random host ID are in `~/.flux-tutor/registrations.json`, outside the project. Claude Code and Antigravity CLI manage their own sign-ins. No background inference runs when you open a lesson.

## The sequence

| Chapter | Central question | Tools |
| --- | --- | --- |
| 1. Circuit fundamentals | What flows and what gets transferred? | Charge, current, potential, resistance and energy |
| 2. Circuit analysis | What can you infer from a few terminal readings? | Node balance, series and parallel paths, loading, Thévenin equivalents |
| 3. Energy storage | What state survives a change in the circuit? | Electric and magnetic fields, step responses and resonance |
| 4. Alternating current | Why does timing matter for power delivery? | RMS, phasors, impedance, reactive power and three phases |
| 5. Machines and transformers | How do mechanical motion and changing flux become useful? | Induction, generators, transformers, slip and switching |
| 6. Power networks | What belongs in the power flow problem? | Losses, per unit, PQ and PV buses, two-bus AC and three-bus linear models |
| 7. Grid operation | Will a workable dispatch survive a disturbance? | Frequency, fault current, inverse-time response, dispatch and outages |
| 8. Data and AI | What is observed, estimated, predicted or decided? | Rank, weighted estimation, out-of-sample forecasting, alarms and a microgrid capstone |

## What to keep in mind

- The experiments are idealized teaching models. See each lesson’s assumptions. All data for estimation, forecasting and anomaly detection are synthetic. The forecasting example fits a real linear regression in your browser on a chronological training window.
- These models omit real equipment limits and safeguards. They are unsuitable for designing hardware, setting relays or operating a grid.
- Progress, notes, bookmarks and slider settings use local browser storage. Keep the file in the same place and open it in the same browser profile to resume. Private browsing, clearing storage, renaming the file or changing profiles can lose that state. Download your notes and progress from **Notes** or **Resources**. Each group member can use their own copy.
- **Resources** links to the readings. [Hardware art and prompts](assets/IMAGES.md) document the built-in image generation tool. The visuals illustrate equipment types. The equations and schematics define the circuit.
- Inter, KaTeX and Lucide license texts are included in `vendor` and embedded in the standalone file.

## Development

[The editable version](index.html) loads the local source files and bundled vendor assets. No server or package installation is needed to run either version.

With Node.js, npm and Google Chrome available, use `npm ci` and `npm test` to rebuild the single-file edition and run model and browser checks. Use `npm run build` after editing. The build also bundles the JWT verification library from `jose` into `vendor/jose.mjs` and includes its license. The browser tests use an isolated headless profile. Tutor tests simulate provider responses without consuming subscription usage.

The chapters are in `course.js` and `systems.js`. Models live in `models.js` and `grid.js`. The bench, motion views and grid explorer share the same display units as the models.

