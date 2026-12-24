# Today View Redesign Plan (`PLAN.md`)

**Goal:** When a learner opens Cadence on **Today**, they see **one recommended 10–15 minute daily loop** (warm-up, speak Live, fix one correction, recall check). Everything else stays reachable behind **"More ways to practise"**.

**Scope & constraints:**
- Design plan only; no app code, CSS, data files, or tests have been modified.
- Zero storage-format changes, zero broken backups/migrations, zero changes to `app.cadence.coach.live`, encryption, consent previews, `murphy.js`, or `topics23.js`.
- All scores remain practice estimates, never official CEFR results; pronunciation is never inferred from text.
- Baseline verified from `PROJECT_STATUS.md`: `python tests/run_all.py` passes (`14 passed, 0 failed, 1 skipped`).

---

## 1. What Today shows now

`home()` in `app/src/main/assets/app.js:74-102` renders a two-pane wrapper (`.panes` — single scrollable column under `840px`, two columns at `>=840px`) inside `<main>` (`max-width: 610px` on phone).

### 1.1 Plan-building pipeline

Today's lesson steps are computed fresh on every render from saved local state:

1. `Course.schedule(learningState(), Date.now(), p.due[0]?.phrase)` (`course.js:132-147`) builds 4 base slots summing to 15 min:
   - `slot 0`: `shadow` (120 s / 2 min) — `Sound warm-up`
   - `slot 1`: `review` if due error else `upgrade` (180 s / 3 min)
   - `slot 2`: `vocab` if due phrase else suggested task/drill (240 s / 4 min)
   - `slot 3`: `conversation` (360 s / 6 min) — `state.goal + ' practice'`
2. `dailyPlan(p)` (`training.js:21-52`) overlays:
   - `reportSteps(report)` (`training.js:5-20`) from the latest usable AI report (preserving already-done slots and mastered-error exclusions).
   - `soundHistory(p.log)` (`training.js:84-97`) onto `slot 0` when undone.
   - `personalPlan(plan, p)` (`path.js:275-333`) — personalises slots 1–3; if `state.prefs.minutes >= 30`, expands to 6 slots (`[240, 300, 240, 600, 240, 180]` s) with listening (`slot 4`) and fresh challenge (`slot 5`).
   - `adaptPlan()` (`curriculum.js:199-225`) — inserts due curriculum focus and attaches `reason` strings.
   - `extendedPlan()` (`tutor7.js:53-77`) — if `minutes >= 45`, adds `slot 6` (`vocab`) and rescales to 45 or 60 min total.
   - `routine8()` (`release8.js:150-157`) — appends 30-day plan task to `slot 3` if `state.journal.program` is active.
   - `daily10()` (`brain10.js:115-128`) — overlays delayed recall practice onto `slot 1` and `slot 3`.
   - `journalPlan20()` (`journal20.js:387-400`) — may replace an unused slot (`5` if extended else `1`) with a speaking-journal drill.
   - Partial/review annotation (`training.js:46-51`) — checks today's `state.log` entries at `state.level` via `C.participation(prior)` (`course.js:109-131`) to set `partial` and `reviewId`.
3. `lessonOrder(plan)` (`training.js:62-64`) returns `[0, 1, 2, 6, 3, 4, 5]` when `plan.length === 7`, otherwise `[0, 1, 2, 3]` (15 min) or `[0, 1, 2, 3, 4, 5]` (30 min).

### 1.2 Every card, section, button, and fold on Today

| Region / element | When shown | Visible content | Handler (`data-a` / `data-v`) | Source |
| --- | --- | --- | --- | --- |
| Header (`.brand`) | Always | `Cadence` wordmark | — | `app.js:95` |
| Header: Find circle | Always | Search icon (`aria-label="Find"`) | `openFind` | `app.js:95`, `material.js:149` |
| Header: Level chip | Always | `Set level` (first-run) or `state.level` (e.g. `B1`) | `chooseLevel` | `app.js:95`, `app.js:1187` |
| Recovery card (`#recoverToday`) | `recoveredDraft != null` | `Interrupted conversation`, prompt (or locked notice), `Review recovery options` | `recovery8` (opens sheet with `restore8`, `drop8`, `dismiss`) | `app.js:88`, `release8.js:38-50` |
| Hero card (`.hero.welcome`) | Always | Eyebrow date (`en-GB`), counter (`A1 – C2` or `X of N done`), `<h1>` title, `<p>` detail, segmented `.progress8` bar (non-first-run) | — | `app.js:96-97` |
| Hero primary CTA (`.btn.lime`) | First-run (`!state.setup`) | `Start assessment` | `mode` / `placement` | `app.js:82` |
| Hero primary CTA (`.btn.lime`) | Active step with `reviewId` | `Finish review` | `slot` / `{slot}` | `app.js:82-83` |
| Hero primary CTA (`.btn.lime`) | Active step with `partial` | `Retry activity` | `slot` / `{slot}` | `app.js:82-83` |
| Hero primary CTA (`.btn.lime`) | Active step (`done === 0`) | `Start lesson` | `slot` / `{slot}` | `app.js:82-83` |
| Hero primary CTA (`.btn.lime`) | Active step (`done > 0`) | `Continue lesson` | `slot` / `{slot}` | `app.js:82-83` |
| Hero primary CTA (`.btn.lime`) | Complete (`slot === -1`) | `Explore practice` | `go` / `practice` | `app.js:83` |
| Lesson card (`#daily`) | Always | Eyebrow `Your {minutes}-minute lesson`, first 3 step rows from `order.slice(0,3)` | `slot` / `{i}` per row | `app.js:84-85, 99` |
| `#moreSteps` (`<details>`) | `order.length > 3` | Summary `More steps · {count}`, remaining step rows | `slot` / `{i}` per row | `app.js:86` |
| Getting started fold (`#intro8`) | First-run (`!state.setup`) | Collapsed fold `Getting started · 3-step setup checklist`: | — | `app.js:100`, `release8.js:159-170` |
| — Checklist step 1 | `!state.setup` | `1. Paste Google API key` | `googleKey` | `release8.js:163` |
| — Checklist step 2 | `!state.setup` | `2. Test connection` | `testGoogle` (if `googleReady`) else `googleKey` | `release8.js:164` |
| — Checklist step 3 | `!state.setup` | `3. Start the 3-minute level check` | `mode` / `placement` | `release8.js:165` |
| — Choose level link | `!state.setup` | `Choose my level` | `chooseLevel` | `release8.js:169` |
| — Recommended settings btn | `!state.setup` | `Recommended settings` | `recommended22` | `release8.js:170` |
| — Advanced model settings link | `!state.setup` | `Advanced model settings` | `go` / `settings` | `release8.js:170` |
| — Privacy link | `!state.setup` | `How my data is used` | `data8` | `release8.js:170` |
| Secondary fold (`#moreToday`) | Always (collapsed) | `More from today · Shortcuts, 30-day plan and memory` | `<details>` toggle | `app.js:89-94, 101` |
| — `shortcuts()` grid | Inside `#moreToday` | `Live speaking` (aria-label adapts to `googleReady`) | `live` | `app.js:103-107` |
| — `shortcuts()` grid | Inside `#moreToday` | `Surprise me` | `surprise` | `app.js:103-107` |
| — `lessonLength()` | Inside `#moreToday` | `15 min`, `30 min`, `45 min`, `60 min` choices | `minutes` / `15\|30\|45\|60` | `path.js:396-398` |
| — `extraReview()` | Inside `#moreToday`, non-first-run, when `route.next` not in plan | `Optional · 3 minutes beyond today's lesson`, `Review {label}` | `coursePractice` / `{key}` | `curriculum.js:178-182` |
| — `Why these activities?` | Inside `#moreToday`, non-first-run | `<details>` listing each step's `reason` | `<details>` toggle | `app.js:90` |
| — `30-day plan` row | Inside `#moreToday` | `Day N · {title}` or `Build a daily routine` | `openPlan8` | `app.js:91` |
| — Last session row | Inside `#moreToday`, `state.log.length > 0` | `historyRow(state.log[0])` | `history` / `{id}` | `app.js:92, 559-564` |
| — `All sessions` row | Inside `#moreToday`, `state.log.length > 0` | `View full session history` | `allSessions` | `app.js:92, 1180` |
| — `Tutor memory` row | Inside `#moreToday` | Due count or `Goals, phrases and pronunciation` | `tutor` | `app.js:93` |
| — `Murphy grammar` row | Inside `#moreToday` | `X of 145 units complete` | `book` | `app.js:93`, `grammar.js:330` |
| — `resumeButton()` | Inside `#moreToday`, when latest log is eligible live call | `Continue this conversation` | `resume7` / `{id}` | `app.js:94`, `tutor7.js:174-177` |

### 1.3 Why Today feels fragmented today

1. The 4-step lesson card shows **only 3 steps** (`order.slice(0,3)`), hiding the main speaking step (`slot 3`, Conversation) inside `<details id="moreSteps">`.
2. The sequence puts **fix correction** and **recall check** *before* **speaking**, rather than the natural **warm-up → speak Live → fix one correction → recall check** loop.
3. On first-run, three stacked surfaces compete (`hero`, `#daily` showing steps behind a level gate, and `#intro8` fold), plus `#moreToday`.
4. Secondary discovery uses the generic label **`More from today`**, while `openChallenges()` (`path.js:186-188`) already uses the title **`More ways to practise`**.
5. Minor handler quirk: `app.js:1197` reads `if(!state.setup&&+v!==3){hold={daily:+v};levelPicker()}else startStep(+v);` — clicking `slot 3` before setup skips the level picker, whereas slots `0–2` open it.

---

## 2. Proposed single-path layout spec (320–480 px)

### 2.1 Core design principles

- **One visible loop on Today:** show all **4 core steps** directly inside `#daily` (no 4th step hidden behind `More steps · 1`).
- **Loop order (reusing existing slot indices `0–3`):**
  1. **Warm-up** (`slot 0`, `shadow`, ~2 min)
  2. **Speak Live** (`slot 3`, `conversation` — Gemini Live or solo offline, ~5–6 min)
  3. **Fix one correction** (`slot 1`, `review` or `upgrade`, ~2–3 min)
  4. **Recall check** (`slot 2`, `vocab` or `drill`, ~2–4 min)
- **Extended plans (30 / 45 / 60 min):** keep extra steps (`slot 4` listening, `slot 5` fresh challenge, `slot 6` vocab transfer) inside `#moreSteps` directly under the 4-step loop so the top screen stays focused on the core loop.
- **Keep `id="moreToday"`** for minimal churn across existing tests, and retitle its visible summary to **`More ways to practise`** (subtitle: `Shortcuts, lesson length, 30-day plan & memory`).
- **Single-column phone layout (`320–480 px`):** one scrollable `.pane` inside `<main>` (preserving the existing two-pane `.panes` grid at `>=840px` and navigation rail at `>=600px`).

### 2.2 Wireframes (320–480 px)

```text
┌──────────────────────────────────┐
│ [◉] Cadence            [🔍] [B1›]│  header.brand (48px min)
├──────────────────────────────────┤
│ (only if recoveredDraft)         │
│ ┌──────────────────────────────┐ │  #recoverToday (optional)
│ │ Interrupted conversation     │ │
│ │ [Review recovery options]    │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │  article.hero.welcome
│ │ SATURDAY, 19 DEC   0 of 4 done│ │  .heroTop
│ │ Today's 15-min loop          │ │  h1 (--t24..--t32, balance)
│ │ Warm up, speak, fix, recall. │ │  p (--on-dark-muted)
│ │ [▬▬] [  ] [  ] [  ]          │ │  .progress8 (4 segments)
│ │ ( ▶ Start warm-up )          │ │  .btn.lime (48px+ min)
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │  div.card#daily
│ │ YOUR 15-MINUTE LOOP          │ │  .eyebrow
│ │ (1) Warm-up            2 min ›│ │  button.line (slot 0)
│ │     Sound warm-up            │ │
│ │ ──────────────────────────── │ │
│ │ (2) Speak Live         6 min ›│ │  button.line (slot 3)
│ │     Everyday practice        │ │
│ │ ──────────────────────────── │ │
│ │ (3) Fix one correction 3 min ›│ │  button.line (slot 1)
│ │     Past tense / Upgrade     │ │
│ │ ──────────────────────────── │ │
│ │ (4) Recall check       4 min ›│ │  button.line (slot 2)
│ │     Phrase or speaking drill │ │
│ │                              │ │
│ │ [ + More steps · N ]         │ │  #moreSteps (only 30/45/60m)
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │  .group > details.fold#moreToday
│ │ ⊞ More ways to practise    › │ │  collapsed by default
│ │   Shortcuts, length & memory │ │
│ └──────────────────────────────┘ │
└──────────────────────────────────┘
│ [Today] [Practice] [Progress] [⚙]│  bottom nav (#nav)
└──────────────────────────────────┘
```

### 2.3 Inside "More ways to practise" (`#moreToday`, collapsed by default)

Ordered from most-used quick detour to deep reference:
1. `shortcuts()` — 2-column grid: `Live speaking` (`live`) + `Surprise me` (`surprise`).
2. `lessonLength()` — `15 min` / `30 min` / `45 min` / `60 min` (`minutes`).
3. `More challenges` row — `Negotiation, explaining & listening` (`challenges` → opens `openChallenges()`).
4. `extraReview(memory.route, plan)` (when non-first-run and `route.next` exists outside the plan).
5. `<details class="block8"><summary>Why these activities?</summary>` (step `reason` list, non-first-run).
6. List of destinations: `30-day plan` (`openPlan8`), last session (`historyRow` + `All sessions` / `allSessions` if `state.log.length`), `Tutor memory` (`tutor`), `Murphy grammar` (`book`).
7. `resumeButton(state.log[0])` (when eligible).

### 2.4 Required UI states

| State | Trigger | Hero | `#daily` loop card | Below `#daily` |
| --- | --- | --- | --- | --- |
| **First-day (no level)** | `!state.setup` | Eyebrow date + `A1 – C2`; Title `Find your level`; Detail `Start with a 3-min check, or pick a level to unlock today's loop.`; CTA `Start assessment` (`mode`/`placement`); subtle secondary link or chip `Set level` in header | Show the **4-step preview** (`Warm-up`, `Speak Live`, `Fix one correction`, `Recall check`) clickable with level-picker gate (consistent for all 4 slots including `slot 3`) | `#intro8` `Getting started` fold (collapsed; keeps Google key, test, level check, `Recommended settings`, privacy) + `#moreToday` `More ways to practise` |
| **Empty state (level set, 0 sessions)** | `state.setup && state.log.length === 0` | Eyebrow date + `0 of 4 done`; Title `Today's 15-min loop`; Detail `Your first short loop builds tomorrow's plan.`; 4 empty `.progress8` bars; CTA `Start lesson` (`slot`/`0`) | All 4 default fallback steps rendered with honest beginner copy: `Sound warm-up`, `{goal} practice`, `Build a sentence` (`upgrade`), `Speaking drill` (`drill`) | `#moreToday` collapsed (`All sessions` and `resumeButton` omitted because `state.log.length === 0`) |
| **In-progress / partial** | `done > 0 && slot !== -1` | Eyebrow date + `X of 4 done` (or `N`); Title = active step mode/label; Detail = `{step.title} · {partial or duration}`; `.progress8` with `.full8` (done) and `.some8` (partial); CTA `Continue lesson` / `Retry activity` / `Finish review` (`slot`/`{slot}`) | Done steps show `tick` icon + `Done` pill; active step highlighted subtly via `--pale` row/ring (no heavy chrome); remaining steps stay tappable | `#moreToday` collapsed |
| **Interrupted draft (recovery)** | `recoveredDraft != null` | Same as current state | Same as current state | `#recoverToday` card stays **above** hero so user cannot accidentally lose an interrupted call |
| **"Already done today"** | `slot === -1` (`done === plan.length`) | Eyebrow date + `{N} of {N} done`; Title `Today's loop complete`; Detail `Great work. Tomorrow's loop adapts to today's practice.`; all `.progress8` bars `.full8`; CTA `Explore practice` (`go`/`practice`) | Card stays visible with all 4 rows showing `tick` + `Done` pill so learner can tap any row to reopen its session (`startStep` calls `openSession(step.id)`) | `#moreToday` collapsed (learner can still pick a 30/45/60 min plan, `Surprise me`, or `More challenges`) |

### 2.5 Exact Cadence CSS tokens (light & dark mode)

Reuse existing tokens in `app/src/main/assets/style.css:1-25` — no new hard-coded hex values:

| Surface / element | Token(s) | Light value | Dark value |
| --- | --- | --- | --- |
| Page background | `--paper` | `#f6f8f6` | `#101716` |
| Card / list / group surface | `--white`, border `--muted` | `#fff`, `#dce6df` | `#192321`, `#2b3a36` |
| Primary text / secondary text | `--ink` / `--gray` | `#142e29` / `#465f58` | `#f0f6f3` / `#aec1ba` |
| Accent / icon / link | `--teal`, `--primary`, `--on-primary` | `#006753`, `#006753`, `#fff` | `#89e5c6`, `#8ae4c4`, `#08352b` |
| Active step tint / Done pill | `--pale` | `#e4f3ec` | `#203b33` |
| Hero card background & sheen | `--dark`, `--hero-sheen` | `#073d35`, `#ffffff17` | `#073d35`, `#ffffff17` |
| Hero text & muted text | `--on-dark`, `--on-dark-muted` | `#f4fbf7`, `#e0efe6` | `#f4fbf7`, `#e0efe6` |
| Hero CTA & complete progress bar | `--lime` (bg), `--dark` (text) | `#bbf3ce`, `#073d35` | `#bbf3ce`, `#073d35` |
| Partial / empty progress bar | `--hero-partial`, `--hero-track` | `#f7d489`, `#ffffff38` | `#f7d489`, `#ffffff38` |
| Focus outline (3px) | `--focus` | `#b55013` | `#ffbf82` |
| Secondary shortcut button | `--secondary`, `--on-secondary` | `#ffdfc7`, `#613414` | `#543321`, `#ffddc3` |
| Recovery/warning surface | `--warn` / `--danger` | `#ffedcb` / `#a2362b` | `#4d381b` / `#ffa69d` |
| Spacing & radii | `--s4`, `--s8`, `--s12`, `--s16`, `--s24`, `--control-radius`, `--radius`, `--hero-radius`, `--pill-radius` | `4–24px`, `12/16/28/999px` | same |
| Type scale | `--t12`, `--t14`, `--t16`, `--t20`, `--t24`, `--t32` | `0.75–2rem` | same |
| Motion | `--press`, `--enter` (disabled under `prefers-reduced-motion: reduce`) | `120ms / 220ms` | same |

**320–480 px polish checklist:**
- Preserve `@media(max-width:360px)` compact rules (`style.css:368-385`): `.bubble` `33px`, `.card`/`.hero` padding `var(--s12)`, `.line`/`.fold>summary` gap `var(--s8)`.
- All interactive rows/buttons keep `min-height: 48px` (existing `.pane .line` is `72px`; `.btn.lime` is `48px`).
- Prevent overflow on long step titles at `320px` (`min-width: 0` on `.grow`, `overflow-wrap: anywhere` already on `body`).
- Respect `env(safe-area-inset-top/right/bottom/left)` already applied on `main` (`style.css:35`).
- Hero title at `320px` should stay compact (short copy + `text-wrap: balance`) so hero + first 2–3 loop rows sit above the fold on `392×800` and `412×866` phones.
- Add only a lightweight `.stepCurrent` modifier using `--pale` (and a `var(--teal)` left accent or pill) for the active loop row in `#daily`; no extra shadows in dark mode (`--shadow-card: none`).

---

## 3. Existing handlers and saved-data fields reused

### 3.1 Reused `data-a` handlers (zero new native bridge calls)

| Handler (`data-a`) | Value (`data-v`) | Action | Defined in |
| --- | --- | --- | --- |
| `slot` | `0..6` | Opens done/review session or starts step (`startStep(+v)`); gates on `levelPicker()` when `!state.setup` | `app.js:1197`, `training.js:53-61` |
| `mode` | `'placement'` | Starts 3-minute speaking placement check | `app.js:1200` |
| `go` | `'practice'`, `'settings'` | Tab navigation | `app.js:1164`, `app.js:708-717` |
| `chooseLevel` | `''` | Opens level picker sheet | `app.js:1187` |
| `openFind` | `''` | Opens global Find sheet | `app.js:1165`, `material.js:149` |
| `live` | `''` | Opens Live speaking setup (or key setup if `!googleReady`) | `app.js:1147` |
| `surprise` | `''` | Starts `topic` mode (`Surprise me`) | `app.js:1199` |
| `minutes` | `15\|30\|45\|60` | Saves `state.prefs.minutes` and re-renders | `app.js:1064` |
| `challenges` | `''` | Opens `openChallenges()` sheet | `app.js:1056`, `path.js:186` |
| `coursePractice` | `{key}` | Starts optional due curriculum task | `app.js:1195` |
| `openPlan8` | `''` | Opens 30-day plan sheet | `app.js:1178`, `release8.js:123` |
| `history` | `{id}` | Opens saved session report | `app.js:559-564` |
| `allSessions` | `''` | Jumps to Progress → History (`filter=0`) | `app.js:1180-1183` |
| `tutor` | `''` | Opens Tutor memory screen | `app.js:1079` |
| `book` | `''` | Opens Murphy grammar index | `grammar.js:330` |
| `resume7` | `{id}` | Opens resume-conversation consent sheet | `tutor7.js:174-177` |
| `recovery8` / `restore8` / `drop8` | `''` | Recovery draft preview, restore, discard | `release8.js:51-65` |
| `googleKey` / `testGoogle` / `recommended22` / `data8` | `''` | First-run setup checklist actions | `app.js:1061, 1157-1158`, `release8.js:159-170` |

### 3.2 Reused saved-data fields (zero schema changes)

| State / runtime field | How Today uses it | Mutation? |
| --- | --- | --- |
| `state.version` (`1`) | Backup & boot schema check (`memory.js:72`) | Unchanged |
| `state.setup` (`boolean`) | Distinguishes first-run vs returning learner | Unchanged |
| `state.level` (`'A1'..'C2'`) | Filters completed steps, 30-day ticks, and prompt difficulty | Unchanged |
| `state.goal` (`'Everyday'\|'Interviews'\|'Work'\|'Study'`) | Selects default conversation prompt in `slot 3` | Unchanged |
| `state.prefs.minutes` (`15\|30\|45\|60`) | Controls 4-, 6-, or 7-step plan | Unchanged |
| `state.prefs.testedGoogle`, `testedLive`, `googleReady` | Checklist status in `#intro8` and Live shortcut aria-label | Unchanged |
| `state.log[]` (`slot`, `mode`, `level`, `time`, `planned`, `voice`, `seconds`, `grade`, `repair`, `soundKey`, `focusKey`, `listening`, `listened`, `participation`, `flow`, `adaptive`, `edited`, `check`, `ai`, `flagged`, `heading`, `prompt`, `id`) | Completion/partial checks, report-driven steps, history row, resume eligibility | Unchanged |
| `state.journal.program`, `state.journal.since`, `state.journal.reviews`, `state.journal.brain.results` | 30-day plan, spaced phrase due dates, delayed recall | Unchanged |
| `state.grammar.done` | Progress count in `bookRow()` | Unchanged |
| `state.sharing.google` | Live call consent default | Unchanged |
| `recoveredDraft` (from `D.loadCheckpoint()`) | Interrupted call recovery banner | Unchanged |

**Slot-index stability invariant:** Underlying slot IDs **must stay** `0` (warm-up), `1` (fix correction), `2` (recall check), `3` (speak Live/conversation), `4` (listening), `5` (fresh challenge), `6` (vocab transfer). Only the **display/next-step order** returned by `lessonOrder(plan)` changes:
- 4 steps (15 min): `[0, 3, 1, 2]`
- 6 steps (30 min): `[0, 3, 1, 2, 4, 5]`
- 7 steps (45/60 min): `[0, 3, 1, 2, 6, 4, 5]`

All historical `r.slot` values and backup exports/imports remain 100% compatible.

---

## 4. Small, independently testable tasks

| # | Task | Files | Acceptance criteria | Affected existing tests |
| --- | --- | --- | --- | --- |
| **1** | **Reorder loop via `lessonOrder()`** — change display/next order to warm-up → speak Live → fix correction → recall check (`[0, 3, 1, 2]`, keeping extended slots after them). Keep `dailyPlan()` length and `slot` indices untouched. | `app/src/main/assets/training.js` | `lessonOrder` returns `[0,3,1,2]` for 4 steps, `[0,3,1,2,4,5]` for 6, `[0,3,1,2,6,4,5]` for 7. `dailyPlan()[i]` slot IDs and durations are unchanged. `nextStep(r)` points to the next undone step in the new loop order. | `tests/live_test.js:376-378, 598-610, 723` must stay green (all check lengths, sums, and `slot:6`). Add a unit assertion for `lessonOrder`. |
| **2** | **Show all 4 core steps & retitle `#moreToday` to "More ways to practise"** — in `home()`, render `order.slice(0,4)` in `#daily` and `order.slice(4)` in `#moreSteps`; keep `id="moreToday"` and update summary text to `More ways to practise`; add `challenges` row inside `#moreToday`. Make the `slot` level-picker gate consistent for all 4 slots (or explicitly keep `slot 3` open per owner decision). | `app/src/main/assets/app.js` | All 4 core steps visible without expanding `#moreSteps`. At 30 min, `#moreSteps` shows `More steps · 2`; at 45/60 min, `More steps · 3`. `#moreToday` starts collapsed. Every existing `data-a` handler works identically. | **Intentionally update** `tests/ui_test.js:35` (`returning:'More ways to practise'`) and `tests/ui_test.js:67` (`indexOf('Start assessment')<indexOf('More ways to practise')`). Keep `tests/ui_test.js:62` (`id="moreToday"`) and `tests/layout_test.py:51-52, 201, 282` passing unchanged. |
| **3** | **Clear copy & states for empty, first-day, active, and done** — add concise loop step titles (`Warm-up`, `Speak Live`, `Fix one correction`, `Recall check`) while keeping specific subtitle detail (`step.title · duration`). Highlight the active row with `.stepCurrent` using `--pale` + `--teal`. Add distinct empty/first-day/complete hero copy. | `app/src/main/assets/app.js`, `app/src/main/assets/style.css` | First-day (`!state.setup`), empty (`state.setup && !state.log.length`), active, partial (`partial8`), recovery (`recover8`), and complete (`slot === -1`) states render cleanly with zero `undefined`/`NaN`/duplicate IDs. Light & dark mode contrast passes, 320px has zero horizontal overflow, reduced motion respected. | Keep `tests/layout_test.py:178-180` (`hour7`/`plan7`: 7 slots, `slot 6` is `vocab`), `197` (`partial8`: first incomplete slot says `Retry`), `198` (`recover8`), `200-203` (`longPlan`: 6 → 4 slots via `#moreToday`). |
| **4** | **Verify/polish Live step without Google API key (if owner selects fallback)** — only after confirming Open Question #2 below, either keep current Live setup (`Recommended settings` + key) or add an explicit inline `Solo offline` link in the Live step setup. | `app/src/main/assets/app.js` (and `tests/ui_test.js` if copy changes) | Tapping **Speak Live** with `googleReady === false` never dead-ends or sends any network call before consent. | `tests/ui_test.js` `noKey` and `home` fixtures; `tests/live_test.js` consent checks. |
| **5** | **Add Today state fixtures & run full suite** — add a `doneToday` fixture (and optionally `emptyToday`) in `tests/screens.js` + `tests/ui_test.js` + `tests/layout_test.py`. Run `python tests/run_all.py` to check Chromium layouts at 320, 392, 412, 600, 740, 900, 1280 px in light & dark modes. | `tests/screens.js`, `tests/ui_test.js`, `tests/layout_test.py` | `python tests/run_all.py` exits `0` with all JS/Python/Java checks passing (device test may stay `SKIP` without phone). | All suites in `tests/run_all.py`. |

**Do not touch during these tasks:** `app/src/main/assets/murphy.js`, `app/src/main/assets/topics23.js`, `app/src/main/assets/memory.js` backup schema, Java encryption/storage classes, or `app/build.gradle`.

---

## 5. Open product questions for the owner

1. **Goal choice on Today:** Currently `state.goal` (`Everyday` / `Interviews` / `Work` / `Study`) is editable only under Settings → Level and goal and Live call options (`#liveGoal`). Should Today stay uncluttered (goal stays in Settings/Live), or include a compact goal chip/row inside **More ways to practise**?
2. **Missing Google API key on the "Speak Live" step:** Currently tapping `slot 3` (`conversation`) opens Live setup, which shows `Recommended settings` and Google key buttons when `googleReady === false` (while `Record solo offline` appears only *above* those buttons in the middle of the page, `app.js:353`). When no key is saved, should the Live step:
   - (a) stay Live-first (prompt for Google key), or
   - (b) offer **Record solo offline** (`soloPractice()`) / **Type instead** (`type28`) prominently as the offline path?
3. **First-day (`!state.setup`) experience:** Should the hero keep **Start assessment** (`placement`) as the primary CTA until a level is chosen, with the 4-step loop shown below as a preview — or should **Start warm-up** take over as soon as a user picks a level manually (skipping assessment)?
4. **Loop duration retuning (15 min exact vs 10–15 min):** Today's 4 slots currently sum to **15 min** (`2 + 3 + 4 + 6 = 15 min`, or `2 + 6 + 3 + 4 = 15 min` after reorder). Should we keep `15 min` untouched (safest — zero shift in `participation()` thresholds) or shorten to e.g. `12 min` (`2 + 5 + 2 + 3`)?
5. **Naming collision with `openChallenges()`:** `path.js:186-188` already titles its bottom sheet **`More ways to practise`**. Should the collapsed fold on Today take the name **`More ways to practise`** and rename the challenges sheet to **`Extra challenges`**, or keep distinct labels (e.g. fold = **`More ways to practise`**, row inside = **`Role-plays & challenges`**)?
6. **`Getting started` (`#intro8`) visibility:** Currently `#intro8` vanishes as soon as `state.setup === true` even if the learner has not added a Google API key or tested a connection. Is that still desired, or should `#intro8` remain visible inside `#moreToday` until all 3 setup steps are checked?
7. **"Already done today" primary CTA:** When all 4 steps are complete (`slot === -1`), should the hero button remain **Explore practice** (`go: 'practice'`), or offer a targeted follow-up such as **Review today's sessions** (`allSessions`) / **3-minute extra review** (`coursePractice`)?
8. **Level-picker gate on `slot 3`:** `app.js:1197` currently skips `levelPicker()` when `!state.setup && +v === 3`. Should all 4 loop rows gate consistently on picking a level first?
