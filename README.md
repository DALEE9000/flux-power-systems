# Flux · Power Systems

On GitHub, select [Flux - Power Systems.html](./Flux%20-%20Power%20Systems.html) and click **Download raw file**. Double-click the downloaded file on macOS or Windows to open the course in your browser. No installation is needed.

The HTML file contains the complete offline course. You can share that one file with your study group. Optional readings open online.

## A first session

1. In **The simplest circuit**, predict what happens to the voltage when the switch opens. Click the switch on the bench. Switch to **Schematic** and look at the gap.
2. Use **The math** to check the known quantities, derived quantities and assumptions. The numbers follow your controls.
3. Finish the lab task and answer the question in **Checkpoint**. You can move freely between chapters at any time.
4. Open **Grid explorer**. Deliver 30 MW at 60 kV, then 120 kV. Compare the generator output, current and lost power. Select each component to inspect its role.
5. Under **Resources**, use **Study together** for one discussion exercise per chapter. Have one person predict, one operate the lab and one challenge the assumptions.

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

With Node.js, npm and Google Chrome available, use `npm ci` and `npm test` to rebuild the single-file edition and run model and browser checks. Use `npm run build` after editing. The browser tests use an isolated headless profile.

The chapters are in `course.js` and `systems.js`. Models live in `models.js` and `grid.js`. The bench, motion views and grid explorer share the same display units as the models.

