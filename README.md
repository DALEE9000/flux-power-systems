# Flux · Power Systems

On GitHub, select [Flux - Power Systems.html](./Flux%20-%20Power%20Systems.html) and click **Download raw file**. Double-click the downloaded file on macOS or Windows to open the course in your browser. No installation is needed.

The HTML file contains all 40 lessons, 24 two-probe voltmeters, the offline course guide and the diagram renderer. You can share that one file with your study group. Optional readings and connected assistants use the internet.

**Want ChatGPT or Claude to reply inside Flux?** Follow the [connected tutor setup](#optional-connected-mode-on-macos-or-windows). If you already installed the dependencies, run `npm run tutor` in the project folder and open the private link it prints.

## A first session

1. In **The simplest circuit**, open the switch. Select **Voltmeter** and compare **Battery**, **Bulb** and **Switch**. With the 3 V supply you should read 3 V, 0 V and 3 V respectively. In **Schematic**, measure each bulb terminal relative to battery −. Both read +3 V. Their difference is zero.
2. Use **The math** to check the known quantities, derived quantities and assumptions. The numbers follow your controls.
3. Finish the lab task and answer the question in **Checkpoint**. You can move freely between chapters at any time.
4. Open **Grid explorer**. Deliver 30 MW at 60 kV, then 120 kV. Compare the generator output, current and lost power. Select each component to inspect its role.
5. Under **Resources**, use **Study together** for one discussion exercise per chapter. Have one person predict, one operate the lab and one challenge the assumptions.

## Ask tutor

Choose **Ask tutor** in the top bar. The initial **Course guide** uses local lesson search, worked examples, circuit calculations and diagrams. For example, ask “Why is there no voltage across the bulb with the switch open?” or “What if I close the switch and double the voltage?” The offline guide has a limited set of question types. Select the guide name above the conversation to change modes.

- **Gemini Nano** uses the [on-device browser model](https://developer.chrome.com/docs/ai/prompt-api) when available. The browser may need a model download first.
- **Use another chat** prepares a question with the course context for an existing ChatGPT conversation, custom GPT, Claude project, Gemini Gem or another assistant. Review and copy the prompt, send it in your own chat, then use **Paste an answer** to render its math and diagrams in Flux. This exchange is manual. It also works from the standalone file.
- **ChatGPT and Claude Code** can answer directly in the course through the optional local server below. Plan eligibility and usage limits still apply. These connections do not import conversations or train a model on your data.

### Optional connected mode on macOS or Windows

#### 1. Set up the project once

Skip this step if the project and its dependencies are already installed.

1. On [GitHub](https://github.com/DALEE9000/flux-power-systems), select **Code → Download ZIP** and extract the full project.
2. Install [Node.js](https://nodejs.org/en/download) version 22.12 or later.
3. Open Terminal on macOS or PowerShell on Windows. Type `cd` followed by a space, drag the extracted folder containing `package.json` into the window and press Enter.
4. Install the tutor dependencies with this command.

```sh
npm ci --omit=dev --ignore-scripts
```

#### 2. Start the tutor each time you study

From that same project folder, run

```sh
npm run tutor
```

Open the **private one-time link** printed in the terminal. Keep the terminal open while studying. Press Ctrl+C there to stop the server. It runs only on your computer at `127.0.0.1`. Keep the link private.

Use the course tab opened by that link for direct replies. The standalone HTML file and the local server save progress and notes separately.

#### 3. Check spending settings and connect

Flux requires no API key or separate subscription. Connected questions count toward your provider’s usage limits. **Disable extra spending before sending a question.** Flux cannot check that setting and has no paid fallback. If you are unsure, use the offline guide or Gemini Nano.

In the new course tab, click **Ask tutor → Course guide** and choose a provider.

**ChatGPT**

1. Turn off credit spending by apps in [ChatGPT Settings → Usage](https://chatgpt.com/settings/usage). An app limit below 100% also blocks credit use, as explained in [OpenAI’s plan usage guide](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites).
2. Choose **ChatGPT → Continue with ChatGPT**. Sign in and authorize use of your eligible personal plan.
3. Return to Flux, select a model, confirm your spending settings and click **Use ChatGPT**. To disconnect, reopen the ChatGPT option and sign out.

**Claude Code**

1. Install [Claude Code](https://code.claude.com/docs/en/setup) and run `claude auth login` in a separate terminal to sign in with your personal subscription.
2. Turn off [extra usage in Claude settings](https://claude.ai/settings/usage). [Anthropic’s guide](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan) explains how subscription limits apply.
3. Choose **Claude Code → Check local sign-in**. Confirm your spending settings and click **Use Claude Code**. Flux runs Claude in text-only mode with tools disabled.

**Gemini** works without the server. Choose **Use another chat → Gemini → Prepare questions here** to copy the lesson context into your Gemini account and paste the answer back. Choose **Gemini Nano** for an on-device model where available.

### Context and privacy

Each connected question includes a lesson index, selected lesson excerpts, current controls and meter readings, and up to six recent messages in that lesson, including any answers you pasted. Lesson notes, bookmarks and progress are excluded. Clear the chat before switching providers if you do not want to share earlier messages. Chat history lasts for the page session. The provider’s own data handling rules still apply. Treat generated answers and diagrams as suggestions and compare them with the lab.

ChatGPT uses the [official local app sign-in flow](https://developers.openai.com/siwc/token-sharing-open-source). Flux holds tokens in server memory. Registration identifiers and the random host ID are in `~/.flux-tutor/registrations.json`, outside the project. Claude Code manages its own sign-in. No background inference runs when you open a lesson.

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

With Node.js, npm and Google Chrome available, use `npm ci` and `npm test` to rebuild the single-file edition and run model and browser checks. Use `npm run build` after editing. The browser tests use an isolated headless profile. Tutor tests simulate provider responses without consuming subscription usage.

The chapters are in `course.js` and `systems.js`. Models live in `models.js` and `grid.js`. The bench, motion views and grid explorer share the same display units as the models.

