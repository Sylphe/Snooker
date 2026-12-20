# Snooker Practice Log v9.0.0

This release combines the 8.9 logging changes and 9.0 interface refresh. Deploy the files at the current site URL, keeping existing browser storage. No backup restore is required.

- Tap a session title to navigate the timeline. Save or skip a draft before switching drills.
- For highest break, enter the best score and leave unknown attempts or secondary statistics empty. More details reveals average, lowest and corrected duration. Tap the clock to correct minutes.
- For ten attempts, tap the number of makes. Enter a different denominator for other sets.
- Choose Essential, Standard or Coaching, a theme and timer preferences. The optional keypad accepts decimals for minutes and averages.
- Saved plans show exercise lists and estimated time. Pin frequently used plans and drills or repeat the last session.
- After finishing, optionally enter a rating and note, then tap Done. Keyboard dictation depends on device settings.

## Previous release v8.8.0

Practice now uses Setup, Log and Review. Tap the clock to correct elapsed time. Use Session options to pause, skip or end practice. Open the settings icon to choose the display density and input method. Library supports multiple skill filters and recent items.

Deploy at the existing site URL. Keep browser storage intact. No backup import is required. Existing exercise metadata and saved log names are preserved on startup.

## Previous release v8.7.0

## 8.7 · Quick logging

Use Find exercise or Find plan to start. Search plans by exercise or title. Start exercise & timer starts timing immediately. Enter one result at the end of a block. Enter makes and attempts, or a highest break with optional average and lowest. Tap the clock to correct minutes. Use Split by side for optional left and right results.

Use End / pause to leave a draft, end while keeping saved results, or discard an empty session. A confirmed zero counts as a result. Choose Skip drill for an unplayed or abandoned block. Finish now bypasses reflection.

Deploy the app to its existing URL. Keep the same origin and browser profile for local data. No data restore is required. The 8.5 and 8.6 coaching content is separate.

## 8.3 and 8.4

Progress shows personal challenge separately from setup difficulty. The rate is the mean of within-visit hit rates over up to ten comparable visits. A neutral half-hit visit moderates small samples. Levels 1 to 5 use the adjusted cutoffs 85%, 65%, 40% and 20%. At least three visits at the current target are required. The estimate does not change any score or target.

Live practice supports speech entry for numeric scores and breaks where the browser supports speech recognition. Check the transcribed number before applying it to the draft. The phone may use a network speech service. After a long gap the logger asks you to check the duration. Blue cannon logs include each side's best run as well as the overall best.

In Library → Tables choose Edit. Attach camera or gallery photos and record an audio note. The practice backup carries written details and geometry. Original attachments remain in local browser storage on that device. Use Export ZIP for each table to keep a separate copy. Review audio, photo metadata and notes before sharing. The AI notes field accepts a JSON object with brand and notes strings. Review the draft, then save. No AI service receives the files automatically.

For a pocket estimate, take an overhead close-up with a ruler on the cloth, parallel to the mouth. Use Measure, enter the known distance between two ruler marks and tap them. Mark both opposing cushion noses, then optionally the inner edges at equal depth. The app records estimated widths and narrowing. Tilt, lens distortion and height differences affect results.

Deploy all files at the current URL. Keep the existing installation, close all app windows and reopen online. The Android launcher controls icon refresh. The existing manifest URL and legacy image paths are retained for installed clients.


## Scoring and session review

Use the live counters on Pink clockwise and the two Blue cannon routines. Save the longest uninterrupted run. Switching sides ends a cannon run. For High black from cushion, start with 15 balls per side and work from yellow to black. A miss costs a ball and leaves you at the same marker. Sum the positions cleared out of 12. Compare spare balls only for sides that have been cleared. Standard entry remains available for manual logging. These scorers recognise the exercise names. Keep the names when editing the drills.

Choose No score for an abandoned exercise, an untouched exercise or practice without scoring. Ending early records the state of unfinished drills. Sessions and History health allow review of old zeros. The saved zero stays in the record until you decide. Moving a result to unscored practice retains its original value. Undo the latest correction in History health.

Keep an independent full backup before updating. Import replaces your current data. Use the same host and path. The earlier manifest URL remains intentional for existing Android installations. Allow the installed app to close after updating. Android manages launcher icon refresh.

## 8.0 and 8.1 • Visual drill updates

**Library → Exercises → Update existing drills** accepts a snooker-update/1 JSON file. Use Prepare for another source to download a matching list and an example for an external AI assistant. Share that list with the relevant video, image or document for analysis. The app itself does not scan or upload media. Review the proposed text and diagrams, uncheck anything you want to keep, then apply. Selecting Stages replaces the drill's existing diagrams. Missing matches are skipped. A name without an ID must match one active exercise. An archived record requires both its exact ID and matching name and stays archived.

Open an illustrated drill to switch, edit or add stages. Stage settings controls the label and number of individual attempts before the next layout. The shot buttons advance automatically and undo recomputes the stage. For aggregate scores use the stage buttons. A white ball can represent an example start. Confirm uncertain positions against the original. Source opens a local video or image picker. Choose the referenced file once per browser session. Backups store positions, timestamps and references, never the media bytes.

**Moving to Android later** — Before updating, finish any open session and download a fresh full backup from the phone. Keep a second copy off the phone. Update the app at its existing address, using the same browser profile. Open online once and verify the version and existing history. Use Update existing drills for the small update file, then export another full backup. Restoring a full backup replaces the database and can overwrite newer phone sessions. Preserve the latest phone history when applying future updates. No skill, rating, target or scoring changes are part of this import.

## 7.8 and 7.9 • Adaptive practice and coaching

Tap the drill title while scoring, then Adjust session & time. Enter minutes available after the current drill and choose Fit to time. Coaching drills get priority, with up to five minutes allocated per drill before longer blocks are restored. Review the proposal, then apply it or save a separate plan. Earlier results and the current drill stay locked.

Practice → Quick practice records a short unplanned activity separately from scored logs. Create an exercise immediately or later. Notes become the Library description when converted and can appear in reports that include the Library.

Coach → AI practice report lets you select the question, dates and optional context. For a combined reply, select Request a combined coaching response. Download the file and give it to your AI assistant with the included prompt. Inspect the file before sharing. All-date history options can include opponent names, notes, prior reviews and video references. Nothing is sent automatically.

Coach → Import AI response previews snooker-coach/2 JSON. Check only the sections you want. Keeping the review stores assessment, priorities, match objectives and follow-up questions. Targets are individually selected, versioned and blocked during active practice. Programmes, experiments and target changes must reference existing active Library IDs. New exercises can be added in the same file and used in later plans. Older snooker-coach/1 files still import under Goals & programmes.

## 7.6 and 7.7 • Practice and scoring

Practice, Library, Progress and Coach are the main destinations. Use the calendar in the header for Today and the sliders for Settings. Expand My practice for plans and benchmarks. Coach brings programmes, reports, experiments, journal, matches and profile together.

In the scorer open the sliders and select Minimal for large shot buttons. Density, logging mode and preferences are remembered on this device. Choose vibration, optional miss tags and protection against rapid duplicate shot taps. Apply to all copies those three switches across drills. Table & saving controls hand, size, sounds, wake lock and save behaviour. Device features depend on browser support.

For a clearance exercise select Clearance · track sets. With a single shared score you can type the number remaining or use Clear one. Saving keeps both counts. For split drills log each side individually. Full backups remain separate from device display preferences.

## 7.4 and 7.5 • Player development

Open Matches or Technical journal on Practice. Save a quick frame score, expand Standard details or Detailed analysis, and add a reflection. Drill suggestions use words from your review and active Library.

Use Journal to link dated observations, filenames or video URLs and camera positions to a logged result. Experiments compare eligible scored sessions for one exercise. Averages describe the observations and cannot establish the cause of a change. Record a conclusion to finish. Profile holds your playing background and goals.

Full backups include these records. AI practice reports have independent opt-ins for profile and all development history, including opponents and video references. Check the file before sharing. Footage stays external.

## 7.3 Visual library

In Library, open an exercise and choose Add diagram or Use template. Tap a colour and the bed, or drag balls in Move mode. Arrow and Rail take two taps. Use Target for a landing circle and Step for numbered shots. Save to display the layout in cards and pre-shot setup. Saved diagrams are reusable templates in the full backup.

Visual exercises lets you preview a JSON drill before adding a new record. Download the example for an AI assistant. Coordinates use millimetres from the upper left with baulk at the bottom, x from 0 to 1778 and y from 0 to 3569. Include up to 100 items. Lines use kind shot or cushion and endpoints x,y and x2,y2. Steps use n from 1 to 99. Zones use r from 20 to 900. Scoring accepts raw, success_rate, highest_break or progressive_completion. Attempts means total units for progressive completion. Use a percentage target for success_rate and progressive_completion. Optional progression text describes when to advance. No AI service receives your data from this feature.

## 7.1 and 7.2 combined release

Save a current full backup before updating on the same site, browser and device. Open online once to install the new offline files. No historical corrections run automatically.

### Interrupted sessions

Practice → My practice → Sessions & times shows saved sessions and the remaining itinerary. If a reconstructed session lacks its own itinerary, the app checks the linked plan. The plan may have changed, so review inferred lists. Repeat starts the full sequence. Continue launches only the missing exercises in a new linked session. Mark complete hides the reminder and leaves saved scores alone. A partial set counts as a recorded drill. Old results without exercise positions cannot reliably distinguish repeated occurrences.

Use End / pause from Setup, set scoring, review or the logging plan drawer. Pause and resume later saves your draft on this device. Finish early opens reflection for saved scores. Carry forward closes the session and leaves the remaining sequence available. With no saved scores, it pins a plan for later. Discard drops only unfinished input. The original position sequence is kept on new sessions. Suspicious gaps of ten minutes between interactions trigger a time check. Gaps do not prove inactivity. Timed entry uses measured elapsed time where available. Session details separates wall time, pauses and logged drill minutes. Review times there after finishing, including legacy values.

### Scoring rules

In Setup, choose Scoring rules. Select a metric, primary calculation and optional left/right observations. One observation can be a streak, break, distance, time, count or measured set. Enter each visit separately for averages. For percentages enter a successful or cleared count and total. Side difference is the absolute gap between the two side means. Streaks also allow successful shots and actual attempts. Each changed ruleset is stored as a new version. Custom results have their own Stats → Custom scores view and AI report fields. Standard scoring remains available, and older standard records keep their saved scoring codes. Legacy recommendations and charts do not all support custom metrics.

### History and recovery

Settings → Backup → Review history → Review scoring changes suggests remaining-ball conversions when a starting count is available. Verify the starting count, score and unit. Only checked rows appear in the confirmation. Converted rows retain their notes, use the new scoring method and are unrated until reviewed. Side-split history is kept separate when a conversion would require guessing. Acknowledging a warning hides it from the review queue without altering evidence. Use Correction history to reverse the latest change.

Backup history keeps up to six local snapshots, including copies before imports and history edits and after session saves. Compare a file or a snapshot to see changes by record ID. A changed record may differ only in metadata. Restoring replaces the whole dataset after confirmation. Snapshots share the browser storage quota and can be lost when site data is cleared. They do not replace downloaded backups. An unfinished draft belongs to this device and is separate from completed history.

## 6.9 and 7.0 combined release

Finish any open session and save a current full backup on your usual device before updating. Keep the same URL and browser profile. Check Club readiness online after installing the update. Open Practice → Regular → My practice after finishing any active session.

### Personal practice

Benchmarks suggests familiar routines and fills gaps from visit frequency. Choose & reorder sets the sequence. Start all repeats that sequence. My plans lets you pin favourites. Repeat uses the last recorded plan's stored sequence or, for missing session records, the distinct drills actually logged. Check the sequence if you skipped drills. Library → Frequent uses at least three visits rather than counting individual shots.

Table profiles store usual conditions per registered table. Future Focus results store a snapshot when that table is selected. Skill recovery uses each drill's current primary skill, matching scoring methods and regular results. It averages equally across qualifying drills, comparing up to ten earlier and five new visits. Each drill needs two visits per period and a positive baseline. Unclassified zero scores are excluded from the new benchmark, recovery and follow-up views. Changed setups can still affect comparisons.

### Coaching files

Open Coach to record an objective and technical observations. Under Export report, choose the date range and opt into the coaching brief to share your active exercise list, table profiles, goals and follow-ups for sessions in range. Review the file before sharing. The app does not contact an AI service. A full backup is still required for restoration.

Ask your coach to return just a JSON object following coaching.template and coaching.request in the report. An example file is also available under Plan template. The format is snooker-coach/1. All sessions need a name, experiment, followUp and drills. Every drill needs an exact active routineId, matching scoring code, whole minutes, instruction and text target. Import checks the file and previews the entire programme before adding new plans. It does not update saved targets or scores.

Launch the session from Coach or My plans. The timer starts with logging and planned minutes are guides. Use the session summary or Coaching history for a follow-up. Earlier results are context, not proof that the coaching suggestion caused a change. Personal feedback stays in full backups and is optional in coaching reports.

## 6.7 and 6.8 combined release

Export a full backup on your usual device before updating. Keep the same URL and browser profile. Open Settings → Backup → Review history. Store another safety backup before repairs. Finish active sessions and close other tabs first.

History health scans for conflicting shot settings, impossible counts, unclassified zeros, rating conflicts, missing session records, scoring changes and similar names. Similar names include archived exercises and never merge automatically. A flag is a request for review. The two percentages describe checks passed, not overall certainty. Unclassified zeros remain scored unless explicitly moved to unscored practice. The main Stats score summaries and Library filter impossible success counts and positive ratings attached to zero against a positive target. Some legacy tools and saved reviews still reflect original history. Library exercise summaries use the current scoring method.

Confirm actual shots only when known. A rebuilt session uses the first and last saved result timestamps and has no inferred reflection. Re-rating uses the historical target. Unscored entries retain the original in full backups. Correction history permits undo in reverse order while the affected records still match. Backups include the audit trail and original values. AI reports include quality flags, set details and unscored entries linked to selected scored sessions. Standalone unscored practice is available in History health and full backups.

Open an eligible exercise in regular practice and choose Track sets on Setup. Set size and planned sets are editable. Potting and safety allow individual shots or totals. Select a side for shared left/right shots. Safety counts Safe as successful. Breaks retains each visit, including zeros. Clearance counts units removed, visits, errors and best break. Save & next set continues the drill. Save & review opens the usual session controls. Open Previous results from the Library for individual sets. Legacy logging remains available for other scoring methods and per-side denominators. Practice without scoring records a status and moves on without inventing a score.

## 6.5 and 6.6 combined release

Keep the same site address and browser profile. Export a full backup before updating. Check Club readiness online after installing the update.

### At the table

Open Setup & check-in before logging. All fields are optional. The first exercise allows a session check-in until the first result is saved. Variation, distance, side and difficulty belong to the exercise position. Revisit setup when the shot changes. A miss can be tagged with a common error. These tags reflect player observations.

Choose Settings → Interface → At the table → Quick controls → Thumb mode. This adds a pause shortcut, enlarges shot buttons and offers direct score selection for numeric success-rate drills of up to ten attempts without a side split. Select the total, then save. Use the existing Scoring hand and After saving settings to customize the controls.

Use Dictate note in reflection on browsers with speech recognition. The browser may process voice remotely. Only the transcript is stored by this app. If unsupported, use keyboard dictation or type.

### AI practice report

Open Settings → Backup → AI practice report or use the session summary. Choose a period and a question. The report uses local calendar dates. Last session uses the most recent result's session ID, falling back to that result alone for ungrouped history. Since return appears after practice resumes following a gap of at least 60 days.

This JSON is for analysis only. It cannot replace a full backup. Check the warnings and review exercise names, setup labels, descriptions, target profiles and optional notes before sharing. Only checked reports include reflection notes and session tags. Session ratings and structured context are included by default. Target profile histories can extend outside the selected period. No report is sent to AI automatically.

New Focus results include measured elapsed milliseconds and the basis used for logged minutes. Planned minutes remain available for untimed guided sets. Wall-clock intervals can include interruptions unless paused. Legacy entries may lack timing or context. Compare matching scoring rules and exercise setups. A single successful shot is not a session success rate.

### Navigation

Library keeps Exercises, Plans, Console, Tables and Skills in the same order. Stats → Advanced groups Overview, Insights, Predictions and Coaching above More analysis. Use Date & exercise for filters.

## Returning to the table in 6.4

Before updating, export your JSON backup on the device you play with. Keep the same site address and browser profile. Open Practice → Regular → Club readiness while online to check the local history, storage and offline cache. Optional routine packs are outside the core cache.

After 60 days away, Practice offers a comeback session for the first five practice days. You can also choose Return assessment manually. Preview 30, 60, 90 or 120 minutes. Check the suggested matches by name. Starting adds missing exercises to your Library. Only use a historical comparison when the shot setup is comparable.

Start logging to start the drill clock. Tap the exercise title to pause, skip, add or bring a later drill forward. Tag a miss if useful. Finish via reflection to see the comparison and export another backup.

Practice aims initially use 85% of your prior average from up to ten comparable visits. New visits gradually replace that estimate. These aims leave saved targets unchanged. Recovery compares up to five recent visits with that earlier average, excluding pressure results. A return value of 100% means you matched your earlier average.

## Experience

Library opens on exercise cards. Tap the exercise name to view its history, instructions, comparison and management actions. Use Select to move exercises, set their primary skill, archive or restore them, or practise a selection in the order selected. Archived exercises keep their history. Favourites include device-local stars from v6.2 and saved favourites.

Stats opens on the last 30 local calendar days. Switch to 7, 90 or 365 days to compare with the preceding period. The calendar always covers the last 12 weeks. Tap a cell for the day's results. Skills uses current primary skill mappings and needs three rated results per skill for the radar. Advanced opens the original analysis tools with their own filters. The exercise detail chart shows the latest 120 entries in the selected range. A second exercise must use the same scoring method. The chart aligns the two series by relative visit order. Raw scores and normalised results can have different units. Table comparisons use raw scores, population standard deviation and saved target classifications. They require two sets of ten results. A change in hit rate is in percentage points.

Choose Essential, Balanced or Detailed under Settings → Interface → Interface detail. Scoring gestures are off by default. Enable them individually in the scorer settings and start gestures on the number display. Swipe right to use the main scoring action, left for undo, up for instructions, down for the plan. Double tap to repeat or hold to edit the latest saved result. Outcome buttons already save each shot, so the main action there opens review. The optional red/colour hint is a reminder, not a rules engine. Tap Stop, Miss or Foul to record the visit. Left/right adjustments edit each side separately. Only sets with known per-side attempt counts show differences in percentage points.

## Flow

Open Settings → Interface → At the table. Guided opens a review after each saved score. Continuous clears the entry for another attempt. Session opens the next drill in a plan and shows a review at the end. Single-shot buttons always record immediately. For sets scored as a single number, select Numeric. Automatic uses numeric input for Smart plans and split exercises by default. Change the mode in scoring settings for an individual exercise.

Tap the drill title to see the itinerary. Tap a recent result to correct it without losing the number currently on the pad. A star marks a best score. Recent results are limited to the last 12 entries for this exercise in the session. Resume on the same device and browser to recover an unfinished numeric entry. Recovery depends on available local storage. Preferences and favourites are device-local.

Continuous mode and shot buttons measure elapsed time per entry, using the running timer when available. Start the timer for timed drills. The countdown uses the planned duration. Time attack keeps accepting shots after zero. For guided sets without a running timer the existing planned time estimate still applies. Display averages use recorded scores for the exercise. Existing results are unchanged.

Screen wake lock requires browser and device support. Optional sound defaults to off. Haptics use the existing vibration setting. Table colours can follow the app or use Club, Blackout or Daylight.

Use the sliders in the scorer to choose the input mode and level of detail. Numeric mode shows progress toward the exercise target. Break mode adds ball values and offers manual entry with 123. Success/Miss and Time attack record each shot immediately. Review shots shows the total without adding a result. Undo asks before removing the latest saved entry. Use the moon in the app header for dark mode.

Practice opens with today’s activity, single exercises and saved plans. Use Smart training for recommendations and Pressure for timed challenges. Today opens the daily log. Library lists exercises first and offers direct practice, plans, tables and skills. Stats includes a weekly activity chart.

Use the keypad to save an attempt, then repeat or finish and reflect. Resume an unfinished session from Practice. The previous scorer remains under More practice options.

Back up your practice history before updating. Keep the existing deployment URL. Close all app windows for the new offline version to activate. No database schema change.

## Using the builder

Open Practice → Smart training. Pick the focus, duration and existing template controls. Build a session and check the numbered preview. Swap a drill with an eligible alternative using the dropdown. The preview is what Save & Start uses. The expandable diagnostics describe the original ranking before swaps and programme changes. Loading into the manual Plan Builder copies the exercise list for editing.

- Auto checks for a gap of at least 60 days when both goal and template are automatic. The second practice day after returning completes this check. Use Standard if you practised elsewhere.
- Return assessment prioritizes previously logged drills and familiar anchors. Use the same setup for comparison.
- Plateau practice looks for less than three percentage points of change between two groups of three recent regular success-rate visits. It favours a related skill next if available.
- Competition rehearsal puts tests last where available. A competition today or tomorrow triggers a lighter plan of at most 45 minutes.
- The four-session cycle progresses through Baseline, Build, Rehearse and Recheck. Select this focus and generate a fresh plan each time. Log every planned drill and save your reflection to advance. Recheck tries to repeat eligible baseline drills and compares matching accuracy results. Replaying a saved plan outside the builder does not advance the cycle.

## At the table

Planned time uses estimated drill durations. The app can leave spare minutes when another eligible unique drill will not fit. It does not stop a running drill. Focus V2 offers a change of order if there are at least two remaining drills with different loads and an appropriate alternative. A rating of 1–2 favours a lighter drill. After at least five attempts a difference of 15 percentage points from the forecast can suggest an easier or harder drill. The player chooses whether to move it. This changes only the active copy.

Finish with Post-session reflection → Save reflection. The review compares forecast and actual regular success rates, marks skipped drills and keeps other scoring formats separate. Forecasts are estimates. The thresholds are coaching defaults, not proven measures of improvement.

## Verification

Run node _tests/check.mjs with Node 24 and node _tests/release.cjs with Playwright and Chromium installed. Use TEST_CHANNEL=msedge for installed Edge. Tests cover planning constraints, swaps, route changes, cycle advancement, saved session reviews and the previous regression suite.

## Previous versions

# Snooker Practice Log v5.11.0 — Forecast Validation

Open **Stats → Predictions** and select an exercise to review its history. Export a backup before updating, keep the same deployment URL and close all app windows for the new offline version to activate. No database or backup schema change.

## Reading the numbers

- Next-session accuracy uses all valid success-rate results up to the end of the selected period, even when the period itself is empty. The progression section still uses the selected period's latest 500 records. Drill forecasts are split by exercise ID and regular versus pressure practice. Changes of setup within a drill ID can affect comparisons.
- Makes divided by attempts gives the historical and last-60-day rates. Variation is the population standard deviation of up to five recent session rates, in percentage points. Splitting a log within a session does not increase its session count. Where IDs are missing the app groups by local calendar day.
- To produce a next-session forecast, take the most recent 12 completed visits, weight attempts and makes with a 30-day half-life, discount closely spaced visits and add two makes and two misses. Require two visits and ten effective attempts within 60 days. Keep older results for reference. Regular target suggestions use the same minimum recent evidence across available regular sessions. These thresholds are design defaults, not validated snooker standards.
- Replay estimates each session using earlier completed sessions only. The comparison pools makes and attempts from up to three prior sessions. Average absolute error gives each tested visit equal weight. The calibration table compares mean estimates with mean actual results in 20-point bands. Neither historical replay nor the milestone readiness score establishes that a training programme will improve performance.
- The separate Bayesian coaching model can use a prior from related drills once recent evidence is sufficient. It can differ from the drill-only forecast. Break-building, benchmark and domain readiness scores are heuristic and are outside the drill replay.

## Verification

Run `node _tests/check.mjs` on Node 24, then `node _tests/release.cjs` with Playwright and Chromium installed. Use TEST_CHANNEL=msedge for installed Edge. The release suite uses a disposable browser profile. Model tests include 15,000 visits, split and overlapping sessions, gaps, held-out scores, per-side attempts, invalid dates and separation of pressure practice.

## Earlier versions

# Snooker Practice Log v5.10.0 — Mobile Performance

Keep your existing GitHub Pages URL and export a JSON backup before updating. Close all windows of the app to let the offline update activate. This version keeps the existing storage keys and database schema.

## What's changed

- Regular training skips hidden recommendation work. Library and Plans load their lists on opening. New full renders supersede older queued work.
- Smart Builder reuses daily context, skill estimates, maintenance and target calculations within one synchronous operation. Saves and hydration invalidate cached plans. Ranking keys include the local day.
- History grouping, calendar totals and startup merge logic now live in modules/history.js. Backup validation and rendering utilities live in modules/backup.js and modules/performance.js.
- Restored two missing functions used by the Smart suggestion card and by score saving. Accept or Skip removes the card from that day's suggestions. The latest same-day acceptance for the exercise can be completed by logging it. Outcome comparisons use the previous normalized score with matching scoring and pressure status. With no comparable result, improvement stays unknown.

## Reproducing the performance check

With the browser test dependencies below, run `node _tests/release.cjs --benchmark`. To test the previous release, set BASELINE_DIR to its extracted root and add `--baseline`. The test uses an isolated localhost profile, four starter exercises, synthetic hourly logs, and a 390 × 844 Edge viewport. It checks that the advanced plan renders. Timings are individual observations in milliseconds, not phone performance guarantees.

| 15,000 logs | 5.9.16 | 5.10.0 |
| --- | ---: | ---: |
| Reload until history available | 2056 | 1494 |
| Regular score save refresh | 2558 | 1 |
| Library activation | 0 | 13 |
| Practice activation | 107 | 62 |
| Open Smart after a regular refresh | 0 | 822 |
| Build plan after opening Smart | 799 | 493 |
| Save refresh with Smart visible | 2556 | 763 |

Refresh measures synchronous saveData with IndexedDB writes excluded. Opening a panel now includes work previously done while hidden. The older recommendation card also stopped early on a missing helper after ranking. Baseline timing is therefore not an equivalent successful card render. No physical Android benchmark was run.

## Verify before publishing

From the repository root with Node 24, run `node _tests/check.mjs`. Run `node _tests/release.cjs` with Playwright and its Chromium browser installed. Set TEST_CHANNEL to msedge to use installed Edge. The GitHub Pages workflow runs both checks before building.

The mobile browser test uses a disposable profile and a localhost server with test-only access to the app state. Keep the app open during a restore. IndexedDB and localStorage are separate, so force-closing between their writes could interrupt recovery.

## Earlier releases

# Snooker Practice PWA

Version: 5.9.15-smart-builder-fallback-integrity

## v5.9.15 — Smart Builder Fallback Integrity

- Restores `blockTypeForState()` used by the advanced Smart Builder candidate enrichment path.
- Separates fallback rendering from the advanced Smart Builder renderer so fallback plans no longer show zeroed audit layers, empty traces, or misleading compliance diagnostics.
- Marks fallback plans explicitly with `isFallback` and `fallbackReason`.
- Keeps canonical deduplication, same-day guard, baseline exploration, runtime helper restoration, and render helper restoration.
- Bumps module cache query strings to `5.9.15`.
- JS syntax checks pass.

# Snooker Practice PWA

Version: 5.9.15-smart-builder-outcome-helper-hotfix

## v5.9.15 — Smart Builder Outcome Helper Hotfix

- Restores `recommendationOutcomeSignal`, which was still causing the advanced Smart Builder to fall back with zero-scored picks.
- Keeps v5.9.15 render helper fixes.
- Bumps module cache query strings to `5.9.15`.

# Snooker Practice PWA

Version: 5.9.15-smart-builder-render-helper-hotfix

## v5.9.15 — Smart Builder Render Helper Hotfix

- Restores `renderFeedbackButtons()` used by Smart Builder drill cards and recommendation cards.
- Restores `trackRecommendationFeedback()` used by the delegated recommendation-feedback click action.
- Scans Smart Builder render helper calls and confirms no missing render helper declarations remain in the Smart Builder render path.
- Bumps module cache query strings to `5.9.15`.

# Snooker Practice PWA

Version: 5.9.15-smart-builder-click-runtime-hotfix

## v5.9.15 — Smart Builder Click Runtime Hotfix

- Restores Smart Builder helper functions accidentally dropped during the v5.9.12-v5.9.14 patch chain.
- Restores `smartGoalLabel`, `smartBlockPurpose`, routine transfer/volatility helpers, duration/ETU budget renderers and debug-console renderer.
- Updates internal module cache query strings from stale `5.9.8` to `5.9.15`.
- Preserves v5.9.14 runtime-integrity fixes.

# Snooker Practice PWA

Version: 5.9.15-smart-builder-click-runtime-hotfix

## v5.9.14 — Smart Builder Runtime Integrity Fix

- Restores missing Smart Builder orchestration primitives used by the advanced builder: budget usage, duration discipline, ETU audit policy, sanity layer and contradiction engine.
- Adds context-aware override semantics: override goals bypass composition caps, but duration, canonical deduplication and explicit same-day block mode remain active.
- Discounts benchmark weighting outside benchmark-prep / benchmark contexts so progression modes are not dominated by benchmark metadata.
- Adds context-aware sanity and contradiction rendering that suppresses misleading override-mode warnings.
- Adds debounced Smart Builder parameter-change rendering to reduce UI freezes during rapid setting changes.
- Keeps v5.9.12 canonical routine guard, same-day block mode, and guaranteed baseline exploration slot.

# Snooker Practice PWA

Version: 5.9.11-prediction-display-cleanup



## v5.9.11 — Prediction Display Cleanup

- Aligned Predictions with the rotation-first ETU model.
- Reframed ETU as development exposure / rotation context, not a daily or weekly cap.
- Renamed recovery/load modules to readiness/session-style and Training Rotation & Exposure.
- Split domain displays into direct evidence vs inferred level context.
- Prevented domains with zero direct logs from showing as high direct-evidence domains.
- Reconciled benchmark forecast wording to use one roadmap ETU estimator.
- Added explanation that positive current form does not automatically equal benchmark readiness.

## v5.9.9 — Routine Duplicate Usage / Lineage Audit

Adds proximity-adjusted Bayesian evidence so close same-day sessions are treated as partially dependent observations in current-form, target-range and success-rate Bayesian calculations.


- Adds Smart Builder same-day exposure guard with Allow / Avoid / Do not allow modes.
- Uses all logs from the current training day, not only the active session.
- Avoid mode down-weights exact same routine repeats.
- Block mode excludes exact same routine repeats while preserving alternatives.
- Training Day Context remains visible and feeds the guard.

## v5.9.0 — Training Day Context Layer

- Added Smart Session goal override: Maximize ETU.
- Added Smart Session goal override: Fastest level progression.
- Override goals bypass Smart Builder composition caps except selected time limit.
- Added Focus Mode v2 average-break entry for break target / consistency / break-building drills.
- Focus V2 average break is persisted on logs as averageBreak and averageBreakPerAttempt and mapped to break-target consistency statistics.

## v5.8.2 — Smart Builder ETU / Template Hardening

- Raises Benchmark-prep ETU policy from a very low 4.0 cap to a 60-min-scaled 5.5 ETU cap.
- Raises Benchmark-prep benchmark-density limit from 45% to 60%.
- Rewords ETU bypass mode as audit-only mode: ETU load modifiers are bypassed, but template safety caps remain visible and enforced.
- Adds post-optimization template hard-cap enforcement for pressure count, benchmark density, and final ETU.
- Recomputes ETU budget after composition optimization so the audit reflects the final generated session, not the pre-optimization draft.
- Preserves v5.8.1 metadata repair import/export branch.

# Snooker Practice PWA

Version: 5.7.77U.5-smart-engine-explanation-integrity

## v5.7.77U.5 — Smart Engine Explanation Integrity Patch

- Fixes dark-mode visibility of compact snooker-ball break controls.
- Reorders break controls into a prioritized block: ball increments, Miss/Foul/Clear/Save, then numpad.
- Makes break reset and new-attempt reset reliable so Current Break returns to 0 instead of falling back to the previous saved break.
- Preserves Focus Mode v2 layout correction and original Focus Mode.

## v5.7.77U.2 — Focus Mode v2 Logging Layout Correction

- Restored the compact routine name/folder context card above attempts/time in Focus Mode v2 logging.
- Kept redundant lower logging context removed.
- Recolored compact snooker-ball increment chips with dark-mode-safe true ball colors.
- Compressed Undo / Repeat last / Review into a single utility row.
- Re-aligned Pre-shot and Logging panels to the same width and positioning contract.

## v5.7.77U.1 — Focus Mode v2 HUD Density Refinement

- Compresses semantic colored ball controls into small snooker-ball chips positioned directly above the v2 numpad.
- Makes Current Break selectable/editable through the in-app numpad.
- Removes the ready flashing box from the logging screen.
- Removes redundant logging exercise name/folder context from the logging state.
- Keeps the original Focus Mode untouched and preserves v5.7.77U timer stabilization.

# Snooker Practice PWA

Version: 5.7.77U-focus-mode-v2-stabilization-pass
Build: 2026-05-29 09:23 CEST

## v5.7.77U — Focus Mode v2 Stabilization Pass

- Restores a Focus Mode v2 timer layer connected to the app timer settings: manual or auto-start with delay.
- Adds timer start/pause/reset controls inside Focus Mode v2 and keeps elapsed time refreshed during logging.
- Normalizes pre-shot and logging panel sizing so the cockpit does not jump between screens.
- Fixes semantic colored ball buttons for break-building mode.
- Keeps Focus Mode v2 parallel to the original Focus Mode.

# Snooker Practice PWA

Version: 5.7.77T-focus-mode-v2-pre-shot-compression-review-reduction

## v5.7.77T/R — Focus Mode v2 Pre-Shot Compression + Review Reduction

- Compresses the Focus Mode v2 pre-shot screen into a single-screen setup flow.
- Condenses last / best / target / reach into one compact strip.
- Reduces Review from a normal flow state to an exception state for PB, target or benchmark events, plus manual review.
- Normal saves stay in continuous Logging flow with micro-feedback instead of interrupting practice rhythm.

## v5.7.77O.1 — Focus Mode v2 Density Gear + Numpad Entry Fix

This release refines Focus Mode v2 after the telemetry compression and smart HUD pass. Focus density is no longer shown on the pre-shot screen; it now lives behind a small gear icon inside Focus Mode v2. Analytical and Coaching density modes avoid duplicated Last / Best / Target / Reach blocks, and Attempt / Time use the in-app numpad rather than native phone keyboard inputs.

### Included

- Focus density moved from pre-shot into a gear settings panel.
- Pre-shot screen simplified to routine context, Last / Best / Target / Reach, table and Start Logging.
- Analytical / Coaching duplicate telemetry blocks reduced.
- Attempt and Time are selectable numpad fields, not native phone inputs.
- Score, side-split fields, Attempt and Time share the same Focus Mode v2 numpad entry system.
- Dark-mode-safe styling for gear, settings, entry boxes and telemetry.
- Existing Focus Mode remains untouched.

# Snooker Practice PWA

Version: 5.7.77O-focus-mode-v2-telemetry-compression-smart-hud

## v5.7.77O — Focus Mode v2 Telemetry Compression + Smart HUD Simplification

This release keeps the original Focus Mode untouched and updates only the parallel Focus Mode v2 test path. It adds a continuous execution loop so practice can flow from log to next attempt without modal interruptions or dead-end review states.

### Included

- Continuous Focus Mode v2 flow strip showing last score, next attempt, saved count and elapsed time.
- Save + next now keeps the user in Logging state by default.
- Micro-feedback remains visible while the next attempt is already ready.
- Review remains available as an optional state, not a forced interruption.
- Repeat attempt, repeat last, undo, gestures, adaptive HUDs, persistent session memory and focus intensity modes preserved.
- Original Focus Mode remains untouched.

### Validation

- ES module syntax checked.
- Zip integrity tested.


## v5.7.77O — Focus Mode v2 Telemetry Compression + Smart HUD Simplification

Focus Mode v2 now prioritizes a single dominant score surface in the logging state. Duplicate break/HUD cards are suppressed, live telemetry is compressed, and the logging hierarchy is simplified around current score → input controls → save/next. Existing Focus Mode remains untouched.


## v5.9.0 — Training Day Context Layer
- Adds separate Smart Builder checkbox: Enforce ETU caps / constraints.
- Default is off: ETU remains visible for audit, but no ETU trimming, rejection, or ETU cap warnings are applied.
- Time/duration limit remains enforced.


## v5.9.3 — Save & Start Smart Session

- Adds routine-family metadata in Routine Console.
- Adds variant role, alternative-for, linked alternatives and progression siblings.
- Same-day exposure guard now blocks exact repeats but boosts linked alternatives when available.
- Preserves v5.9.1 same-day guard behavior for unlinked routines.


## v5.9.3 — Save & Start Smart Session

- Added Smart Builder Save & Start Focus V2 flow.
- Smart sessions are auto-named and saved as plans before launch.
- Saved plan records include smartSessionMeta for source/template/goal context.
- Existing Load into Plan Builder remains available.


## v5.9.9 notes
- Converts ETU from fatigue/cap logic into a training rotation layer.
- Disables ETU caps/trimming/warnings globally; duration remains the hard cap.
- Penalizes exact routine repeats over a 2-3 day freshness window.
- Lightly penalizes same-family/domain repetition and boosts linked alternatives.

