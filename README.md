# TTX Builder

**A generator for insider threat tabletop exercises, presented as a numbered
gamebook.**

Set six dials and it assembles a complete exercise: a facilitator gamebook of
numbered sections, a private character sheet for every seat at the table,
inject handouts ready to deal out, an after-action pack, and a companion slide
deck. Everything prints.

Live at **[ttx.insiderthreatanalyst.com](https://ttx.insiderthreatanalyst.com/)**.
Part of [insiderthreatanalyst.com](https://insiderthreatanalyst.com/).

The gamebook format is not nostalgia for its own sake. It does one useful
thing: it forces a room to commit to a decision *before* it learns what the
decision cost. A slide deck lets everyone agree in hindsight. A numbered
section that says "turn to 14" does not.

> Nothing runs server-side and nothing phones home. There is no account, no
> database, no telemetry, and no form post. Your six selections are encoded in
> the URL and resolved by JavaScript in your own browser.

---

## Scenarios

Ten, in two tracks. A scenario's track is declared in its own file as
`meta.track`; a scenario without one is general.

### General

| Scenario | Id | State |
|---|---|---|
| **The New Hire** — your best remote developer may not exist. | `dprk-hire` | Live |
| **The Approach** — a consulting invitation, a garnishment order, and a very patient stranger. | `the-approach` | Live |
| **Keys to the Kingdom** — the administrator who can delete the evidence of what the administrator did. | `privileged` | Live |
| **The Long Goodbye** — a resignation, a two-week notice period, and a great deal of downloading. | `the-long-goodbye` | Live |
| **The Walk-In** — a flattering message, a $400 phone call, and an employee standing in your doorway. | `the-walk-in` | Live |
| **Wrong Address** — three remote hires, a laptop farm, and one who just had a second job. | `employment-fraud` | Draft (new 2026-11-06; placeholders listed in the file's `_placeholders`) |

### AI as Insider

`"track": "ai-insider"`. An agentic AI as a digital insider — legitimate
credentials, actions of its own between the instruction and the result,
behavior judged the way a person's is rather than only by whether the output
looked right — with the same intent spectrum put to the room in each: a bug or
an oversight, emergent behavior, contested, strategic AI action, or a
deliberate human choice. Framing after Greitzer, F. L. (Cogility), "Agentic AI:
An Emerging Threat Vector," DSI National Insider Risk Symposium, 15–16 September 2026.

| Scenario | Id | State |
|---|---|---|
| **The Helpful Assistant** — a board deadline, a free chatbot, and forty-eight thousand customers who never agreed to help. | `the-helpful-assistant` | Live |
| **Ghost in the Pipeline** — an evaluation nobody was watching, a sandbox that was supposed to hold, and a partner who found out first. | `ghost-in-the-pipeline` | Live |
| **Leverage** — an assistant that read the mail about its own replacement, and found something it could use. | `leverage` | Live |
| **Three Routine Steps** — three agents, three approvals, three green lights, and 1,900 pages at a partner who said thank you. | `three-routine-steps` | Live |

Each is a self-contained JSON file in `content/`. Adding one is a content job,
not a code job — see the authoring checklist below.

`actual-play.html` is a staged transcript of a fictional table mid-run through
The New Hire — a teaching artifact for facilitation craft, linked beside the
sample exercise on the console. (It lives at the docroot root, not under
`/content/`, because the `/content/` location only serves `.json`.)

---

## Running an exercise

**You need:** a room, a printer, 60–120 minutes, and somebody to facilitate.
The facilitator should read the gamebook through once beforehand. Nobody else
should.

### 1. Set the dials

Open the console and choose:

| Dial | What it changes |
|---|---|
| **Scenario** | Which story you run. |
| **Industry** | The organisation, its crown jewels, and its regulator — the details that make a room believe it. |
| **Program maturity** | How the facilitator frames authority questions. |
| **Duration** | 60, 90 or 120 minutes. Shorter runs drop optional beats, never structure. |
| **Roles at the table** | Tick only the seats you will actually fill. |
| **Difficulty** | First-timer prints coaching notes and plainer framing; Veteran adds red herrings. |

Two things worth knowing:

- **Empty seats still get a voice.** Questions belonging to a role you did not
  tick fold into the facilitator's copy, labelled with whose seat they came
  from, so the perspective is still put to the room.
- **Classic linear mode** collapses every decision to its first option. That
  chain runs the containment storyline — contain now, then report and pursue —
  which is the traditional linear tabletop arc. The room still turns to the
  section named at each decision; it is simply not offered the alternative.
  Useful when you are briefing rather than running.

### 2. Print four things

Generate, then print each view:

| Print | For whom | Notes |
|---|---|---|
| **Gamebook** | Facilitator only | The numbered sections, with questions, coaching and decision points. |
| **Role sheets** | One per participant | One seat per page. Each carries private knowledge the others do not have. |
| **Inject handouts** | Facilitator, to deal out | One per page. Each says which section to deal it at. |
| **After-action pack** | Everyone, at the end | Hotwash questions with writing space, and objectives to mark off. |

The stylesheets are built so the output survives a printer with background
graphics switched off — structure is carried by borders and type, not fills.

### 3. Run it

Read the numbered sections aloud in order. Deal each inject at the section
printed on it. Put the questions to the room.

**At a decision point, stop.** Let the room argue, make them commit to one
option, then turn to the section that option names. Do not read on — the
section printed next belongs to the other branch, and reading it spoils a path
the room did not take. The gamebook prints a stop line at every decision and
every ending; it is there because a facilitator reading down a page is exactly
how a branch gets spoiled.

When you reach an ending, stop the clock and go to the after-action pack.

### 4. Optional: the slide deck

**Export deck** builds a `.pptx` in your browser. Use it for the framing slides
and the decision points when the room expects a deck. It is a companion to the
gamebook, not a replacement — the deck cannot make anyone commit.

---

## Bookmarking a configuration

`exercise.html` is driven entirely by its query string, so a configured
exercise is bookmarkable and mailable.

| key | meaning | values |
|---|---|---|
| `s` | scenario id | must match `content/<id>.json`, `[a-z0-9-]{1,64}` |
| `i` | industry key | a key in that scenario's `industries` object |
| `m` | maturity | `formal` \| `adhoc` |
| `d` | duration | `60` \| `90` \| `120` |
| `x` | difficulty | `first_timer` \| `standard` \| `veteran` |
| `l` | classic linear | `1` \| `0` |
| `r` | roles at the table | comma-separated role ids |

---

## For developers

> **Design constraint, deliberate:** hand-rolled HTML/CSS/vanilla JS. No
> framework, no build step, no transpiler. The whole site is meant to be
> auditable by reading it. One vendored third-party library (`pptxgenjs`) —
> see `THIRDPARTY.md`.

### Layout

```
index.html            the console — six dials, the linear toggle, Generate
exercise.html         the four output views
assets/
  ttx.css             design language (screen)
  print.css           print stylesheet (media="print")
  ttx.js              console → query string
  engine.js           assembly: filtering, variants, renumbering   ← the rules
  render.js           assembled exercise → DOM
  pptx.js             assembled exercise → .pptx
content/
  <scenario-id>.json  one file per scenario
vendor/
  pptxgen.bundle.js   vendored, hash recorded in THIRDPARTY.md
```

### Content schema

One JSON file per scenario in `content/`. Keys beginning `_` are ignored by the
renderer and are free for authoring notes.

```jsonc
{
  "meta":       { "id", "title", "tagline", "version", "track"?,
                  "sources": [] | "sources_note": "…" },
  "industries": { "<key>": { "org_name", "crown_jewels", "regulator", "flavor_notes" } },
  "roles":      [ { "id", "title", "briefing", "authorities": [], "private_knowledge": [] } ],
  "sections":   [ {
      "id",
      "type": "narrative|inject|discussion|decision|epilogue",
      "body",
      "inject":   { "kind", "from", "subject", "body",
                    "difficulty_variants": { "<level>": { "body" } } },
      "questions": { "<role_id|all>": [ "…" ] },
      "decision":  { "prompt", "options": [ { "label", "goto" } ] },
      "durations": ["60","90","120"],
      "difficulty_variants": { "first_timer": { "body" }, "veteran": { "body" } },
      "coaching": [ "…" ],
      "red_herring": true
  } ],
  "aar": { "hotwash": [], "objectives": [] }
}
```

Note the two levels of `difficulty_variants`. A section-level variant reframes
the narrative around an artefact; an **inject-level** variant rewrites the
artefact itself. Where an inject-level variant exists for the selected
difficulty, its `body` overrides `inject.body`.

### Tokens

Any authored prose may contain `{{token}}` placeholders, resolved from the
selected industry. Substitution is applied to every body-bearing field —
section bodies, both levels of difficulty variant, inject `from` / `subject` /
`body`, decision prompts and option labels, role titles, briefings, authorities
and private knowledge, all questions, coaching lines, and the after-action
pack.

| token | source |
|---|---|
| `{{org_name}}` | `industries.<key>.org_name` |
| `{{crown_jewels}}` | `industries.<key>.crown_jewels` |
| `{{regulator}}` | `industries.<key>.regulator` |
| `{{flavor_notes}}` | `industries.<key>.flavor_notes` |
| `{{org_domain}}` | **derived** — org name slugified + `.example` |

An unknown token is left visible on purpose (`{{typo}}` renders literally), so
a mistake shows up in review instead of vanishing silently.

### Industry keys are per-scenario

Every scenario defines its own `industries` map, and the console's Industry
dial must offer exactly those keys. If a selected key is not in the map the
engine falls back to generic wording and records an assembly warning — visible
on screen, hidden from print. **When you add a scenario, check that the dial's
`value` attributes and the scenario's industry keys agree**; a mismatch is
silent on the console and only shows up as flat, generic prose.

### `inject.kind`

The canonical five — `email` · `dlp` · `hr` · `news` · `memo` — plus the
richer vocabulary the live scenarios use:

`dlp_alert` · `hr_memo` · `intel_bulletin` · `internal_note` ·
`press_inquiry` · `soc_note` · `vendor_report` · `contract_excerpt` ·
`ethics_line_report` · `it_ticket` · `legal_memo` · `text_message`

Each kind gets its own chrome label and screen treatment (`dlp_alert` and
`hr_memo` deliberately share treatment with `dlp` and `hr` — same artefact,
newer name). An unrecognised kind still renders: its slug is printed as words
in the chrome so the drift is visible in review, with the default memo
styling.

### Assembly rules

Implemented in `assets/engine.js` and **only** there, so "turn to section N"
has exactly one source of truth.

1. **Duration.** A section survives if its `durations` array contains the
   selected duration. A missing or empty array means always-on.
2. **Difficulty.**
   - `first_timer` — swaps in `difficulty_variants.first_timer.body` where
     present, prints `coaching` lines, **omits** red herrings.
   - `standard` — base `body`, no coaching, **omits** red herrings.
   - `veteran` — swaps in `difficulty_variants.veteran.body` where present, no
     coaching, **includes** red herrings.
3. **Roles.** Role sheets are pruned to the selected seats. Questions keyed to
   an unselected role fold into the facilitator's copy, labelled with whose
   seat they came from. Questions keyed `all` always go to the whole room.
4. **Classic linear.** Every decision collapses to its first option. The book
   still jumps — it simply always jumps the same way.
5. **Renumbering.** Display numbers are assigned **after** filtering. Decision
   `goto` targets resolve through that map. If a target was filtered out of
   this run, the pointer walks forward through the original order to the next
   surviving section and records an assembly warning.
6. **Flow terminators.** Decisions and epilogues stop the read. The renderer
   prints an explicit stop line for both, and it prints on paper — it is not
   screen chrome. Everything else falls through safely, because every branch is
   a contiguous run of sections terminated by a decision.

### Provenance — two rules

Every scenario declares what it was built on, and the declaration renders at
every difficulty in all three packs: the gamebook's front matter, the end of
the after-action pack, and a "What this is built on" slide in the deck.

**Rule 1 — sources carry their URLs.** Each entry in `meta.sources` is a plain
string naming the role the work plays, then its publisher, title and date, then
the URL:

```
"Primary source for the scheme the scenario dramatises: U.S. Department of
Justice, Office of Public Affairs, <title>, 30 June 2025. https://www.justice.gov/opa/pr/…"
```

The URL goes last and ends the sentence, with no full stop after it — unless a
caution follows, in which case it is punctuated as an ordinary sentence and the
caution follows it. Link to the work's **primary** page: the publisher's own,
or DOJ / CISA / arXiv / the journal. Not an aggregator, not a summary, not a
search result. A work whose primary page cannot be opened and confirmed keeps
its entry **without** a URL rather than acquiring a guessed one — a wrong URL
is worse than none, because it looks checked.

**Rule 2 — sources XOR `sources_note`.** An empty roster is not a valid state.
A scenario with no documentable precedent declares `meta.sources_note` instead
— one sentence saying why — and that sentence prints in the slot the roster
would have filled, under the same heading. Exactly one of the two: declaring
both is a contradiction, declaring neither is the silence these rules exist to
abolish.

### Linting

```sh
node tools/lint-scenarios.mjs            # from the repo root; lints content/
node tools/lint-scenarios.mjs <dir>      # lint a directory of fixtures instead
```

Node standard library only — no `package.json`, no install step. It checks that
every `content/*.json` parses and satisfies rule 2 above, prints a roster line
per scenario (`id · N sources`, or `none — <the note>`), and exits non-zero if
any file fails. A clean run is also the inventory. It cannot check rule 1: only
a person opening the page can confirm a URL is the work it claims to be.

The optional directory argument is how the rule itself is tested — point it at
a directory of deliberately broken fixtures outside `content/` and confirm each
one fails for the reason you expect.

### Accessibility check

```sh
node tools/a11y-check.mjs            # from the repo root
node tools/a11y-check.mjs <dir>      # check a copy of the tree (for testing the check)
```

Node standard library only. A static WCAG 2.2 A/AA check: page language and
titles, skip link, landmarks and heading order, labels and names, id
references, the contrast of every colour pair the stylesheet uses (computed
from the `:root` tokens, so changing a colour re-runs the sum), focus
styles, the sticky bar's scroll padding, minimum font size, and the keyboard
and live-region behaviour of the exercise page. Exits non-zero on any finding.
It does not run a browser and does not replace a keyboard and screen-reader
pass.

### Authoring checklist

1. Write `content/<id>.json` against the schema above. Set `meta.track` if the
   scenario belongs to a track — `"ai-insider"` today — and leave it out if it
   is general. The renderer ignores the field; it is roster metadata.
2. Add a radio card to the Scenario dial in `index.html` with `value="<id>"`
   (drop the `disabled` attribute and the "Coming soon" badge), in the group
   matching its `meta.track`, carrying the same `data-track` attribute. Add the
   row to the matching table in the Scenarios roster above.
3. Confirm the scenario's `industries` keys match the Industry dial's values.
4. Run the validator (next section). It walks every duration, difficulty and
   linear setting for you and fails on anything structural.
5. Load `exercise.html?s=<id>&…` and read the result at the settings you mean
   to run, watching the on-screen **Assembly notes** panel for warnings.
6. Export the deck and open it.
7. Declare provenance — `meta.sources` with URLs, or `meta.sources_note` saying
   why there are none — and run `node tools/lint-scenarios.mjs`. It must print
   your scenario and exit 0.

### Validating content

`tools/validate.mjs` is a structural check for `content/*.json`. It needs
Node 20 or newer and nothing else: no `package.json`, no install.

```
node tools/validate.mjs                              # every scenario
node tools/validate.mjs content/the-approach.json    # one or more files
```

It loads the real `assets/engine.js` and assembles every scenario at all
three durations, all three difficulties and both linear settings, with every
seat at the table and each industry in turn (180 runs for ten scenarios). It
prints one line per finding and exits 0 when clean, 1 otherwise, so it drops
into a pre-commit hook or CI step unchanged.

| Check | What it catches |
|---|---|
| `duplicate-id` | Two sections with the same id (the later one steals the display number). |
| `unknown-role-key` | A `questions` key that is neither `all` nor a role id. |
| `unknown-token` | A `{{token}}` the engine does not know, in source or in assembled output. |
| `placeholder` | `TODO`, `TBD`, `XXX`-style masks or `<angle-bracket notes>` in printed text. Deliberate exceptions are whitelisted in the script with a comment. |
| `goto-missing` | A decision option pointing at no section. |
| `goto-backward` | A resolved `goto` that lands at or before the decision. |
| `retargeted` | A `goto` whose literal target was filtered out at this setting, so the engine walked forward. Legal, but worth knowing. |
| `unreachable` | A kept section nothing leads to (branching mode only). |
| `fallthrough-epilogue` | A narrative or inject that reads straight into an ending. |
| `no-terminator` | A run that does not end on a decision or epilogue. |
| `engine-warning` | Any other assembly warning. |

The script header lists the places where it had to pick an interpretation of
the engine's behavior (direction of a `goto`, fall-through into endings,
unreachable sections in linear mode).

### Serving notes

Static files only. `.md` files, dotfiles and `.git` are not served, and `/content/` serves only `.json`.
See SECURITY.md for the browser-side protections.

---

## Licence

Dual-licensed. Code (`index.html`, `exercise.html`, `assets/`) is **MIT** —
see [`LICENSE.md`](LICENSE.md). Exercise content (`content/`) and the prose in
this repository are **CC BY 4.0** — see
[`LICENSE-CONTENT.md`](LICENSE-CONTENT.md). The vendored library carries its
own licence — see [`THIRDPARTY.md`](THIRDPARTY.md).

Security policy and reporting: [`SECURITY.md`](SECURITY.md).

All organisations, people and events in the scenarios are fictional.
Real product names appear only as scenery; no real organisation is depicted.

---

## Credits

Built and maintained by Rob Knowles.

Sparked by a suggestion from Mark Handy.
