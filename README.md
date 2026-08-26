# MiraFlores — AI Tax Platform Prototype

A working Next.js prototype covering all ten case study challenges as one cohesive
product, not ten disconnected demo screens.

**Live demo:** https://miraflores-tax-prototype-71blt8puw-nithinyanna10s-projects.vercel.app

## How the ten challenges map to the five screens

| Screen | Route | Challenges covered |
|---|---|---|
| Login / role select | `/` | 05 — Role-Aware Experiences (entry point) |
| Client home | `/client` | 03 — Where to Start, 06 — Status (client view) |
| Preparer dashboard | `/dashboard` | 07 — Actionable Dashboard, 06 — Status (staff view), 09 — Scale (partial) |
| Return workspace | `/return/r1` | 01 — Traceability, 02 — Collaboration, 04 — Navigation, 08 — Clickable vs Editable, 10 — Trustworthy AI |
| Document library | `/return/r1/documents` | 09 — Complexity Made Navigable (260 mock documents) |

The return workspace is the centerpiece: click any line item on the return, the
right panel shows the source document with the exact region highlighted, the AI's
confidence and reasoning behind it, and the discussion thread tied to that item,
without leaving the return or losing your place. That's challenges 01, 08, and 10
working as one interaction, plus 04's "preserve context" requirement, since the
panel is a persistent tab set, not a modal or a page navigation.

## UX pass (round 2)

Sofia's dashboard is now a real work queue, not a report: a summary strip
(open / needing review / blocked / client responses needed / urgent), then a
"Your next actions" list where each card states what, why, who's waiting, and
due date, and clicking it goes straight to the relevant place, not just the
client's return.

Two returns now have full workspace depth: Dana Whitfield (r1, a clean AI
extraction to verify) and Marcus Oyelaran (r2, a genuine AI discrepancy
between two conflicting 1099-DIVs) so the dashboard's example cards deep-link
to something real instead of all pointing at the same data. The other two
example cards (Ferro & Kline's missing documents, Vantage's open client
question) expand inline in the returns table or route into the document
library, rather than opening a workspace with the wrong client's name on it.

Also added: a full traceability chain view (Form → Line → Value → Document →
Page/Box → confidence → verified-by), an "Ask client" action next to "Mark
verified," a human-readable status checklist (steps, current owner, next
action, blocking issue) used on both the dashboard and the workspace, two
more interaction states (waiting on client / waiting on preparer), remembered
position per return (leaving and coming back keeps your field and tab), a
verified/sent toast, and client + status filters with sort on the document
library.

## UX pass (round 3 — human-centric)

A third pass focused specifically on reducing cognitive load rather than adding
features, per a detailed human-centric UX brief:

- **AI decision lifecycle.** Every AI insight now carries a real status —
  suggested → under review → approved/verified, or rejected — shown as a chip.
  "Dismiss" is a first-class action (not hidden), and a dismissed insight stays
  visible with a note on who dismissed it and why, so the record isn't erased,
  it's decided. This directly answers the brief's "AI discovers, human decides,
  system records" principle.
- **AI insight card restructured** to explicitly answer what AI found, why it
  matters, what evidence supports it, the potential impact, and the suggested
  action, each in its own labeled section instead of one blended paragraph.
- **Preparer dashboard regrouped into Urgent / Next / Waiting on client / Ready
  for review**, human-language buckets instead of one flat sorted list, so
  priority is stated, not inferred from scanning rows.
- **Plain-English descriptions** under every return field ("Interest income
  reported from your bank and brokerage documents") shown to clients, while
  preparers still see the technical label and tax-line reference.
- **Client home's primary action is now visually dominant**: a bordered,
  colored card stating the exact question, one clear button, and the
  consequence of not answering ("Your return can't move forward until this is
  confirmed"), instead of a plain list item.
- **Document detail panel** (slide-over, not a new page, so context isn't
  lost): preview, status, any issue, and "Used in your return" showing exactly
  which return fields that document supports.
- **Client-facing document vocabulary** (Verified / Reviewing / Needs
  attention / Locked-finalized) is distinct from the preparer's vocabulary
  (AI-generated / Verified / Needs review / Editable / Locked), same
  underlying states, different words for different audiences.
- **New realistic states**: a document still being processed (with its own
  explanation, not a generic spinner), a client who hasn't responded in N
  days (shown inline wherever relevant), and a preparer dismissing an AI
  suggestion. The brief listed about a dozen edge cases; these four got full
  treatment because building all twelve tonight would have meant shallow
  treatment of each, which contradicts the brief's own "less confusion" goal.
  The remaining ones (duplicate document, wrong upload, reviewer change
  request, etc.) follow the same state + explanation + next-action pattern
  established here and would extend it directly.
- **Discussion threads gained a Resolve action** and show who's waiting and
  for how long, not just message text.
- **Interactive traceability chain**: each step (Form → Line → Value →
  Document → Page/Box → Confidence → Verified) is now clickable and explains
  itself, rather than being a static list.
- **Color discipline**: introduced a separate "steel" tone for the editable
  field state so ledger blue is reserved specifically for "current workflow
  state," per the brief's color-semantics requirement.

## Real synthetic source documents

Six of the documents (Dana's W-2, 1099-INT, 1098, and charitable receipt
bundle; Marcus's two 1099-DIVs) are backed by genuine PDFs in
`public/documents/`, embedded directly in the Source & Trace view, not just
linked. Every one is clearly badged "✦ Synthetic PDF" so it's never mistaken
for a real taxpayer document. Every number the app shows for these was
cross-checked against the real PDF and matches exactly. The one exception we
caught and fixed: the charitable-receipts narrative was written before the
real bundle existed and didn't match it, it's been rewritten to the actual 5
receipts ($5,000 total, 3 currently summed at $4,050, 2 outstanding worth
$950).

Documents without a real backing file (Dana's Alcove 1099-DIV, both prior-year
returns, the processing brokerage summary, Marcus's wage figure, and all 260
bulk documents) fall back to the original simulated preview with the
click-to-highlight region. The highlight box itself stays simulated even for
real PDFs, positioning it reliably over an actual rendered PDF across
browsers isn't worth the engineering risk tonight, so real documents instead
get a plain-language hint ("Look for Box 1a on this page") next to the embed.

## First-time client onboarding (challenge 03)

A separate person, Priya Nathan, demonstrates a true first login, distinct
from Dana (whose account is already 80% through an established return) so the
"blank slate" story doesn't get diluted by existing content. Her `/onboarding`
screen shows a single dominant next action, a 3-item getting-started
checklist, and a short questionnaire, all hardcoded in mixed states (one task
done, one in progress, one not started; two questions answered, two not) per
the brief's own instruction. Her sidebar nav is deliberately minimal, just
Home, nothing else exists yet to navigate to. Clicking through her checklist
and questionnaire is genuinely interactive (not just decorative), and once
everything is complete, a real transition appears with a link that switches
into Dana's established account so "what changes once onboarding is done" is
an actual before/after you can click, not just a described concept.

## What's real vs simulated

**Real and working:**
- Full Next.js/React app, actually running, actually clickable, not static mockups
- Role switching (preparer / client / dual) that changes navigation, editing
  permissions, and which discussion threads are visible
- Search, category filtering, and grouping across 260 generated mock documents
- Marking an AI-extracted field as verified updates its state live across the UI
- Internal vs. client-visible message composition and visibility rules

**Simulated (per the brief's own instructions):**
- No real OCR, document parsing, or AI model. All extracted values, confidence
  scores, and AI recommendations are hardcoded in `lib/mockData.js`
- The "document" in the traceability drawer is a stylized placeholder page with a
  highlighted region, not a rendered PDF
- No backend, no real auth (the login screen doesn't check the password).
  Signed-in role persists across a refresh via `sessionStorage` (with a
  "Log out" to clear it) purely so the picked account survives a reload —
  everything else (edits, verified states, positions) resets on refresh
- The 260 bulk documents are procedurally generated with a seeded random function,
  not real uploads

## Design system

- Color: paper `#F7F6F3` / ink `#14181F` base, ledger blue `#1F3A5F` as the primary
  accent. Every data-trust state gets its own color family instead of a shared
  badge style: AI-generated (violet), verified (green), needs review (amber),
  locked (gray), editable (blue). This is the visual language for challenge 08.
- Type: Fraunces (serif, display only) for page titles, IBM Plex Sans for UI text,
  IBM Plex Mono for every number on the return, tabular figures.
- Fonts are self-hosted via `@fontsource` packages rather than Google Fonts, so the
  build has no external font dependency.

## Running it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Start at `/` to pick a role, or jump straight to
`/dashboard` or `/client`.

## Deploying (for the submission link)

Fastest path with the Vercel CLI:

```bash
npm install -g vercel
vercel --prod
```

Follow the prompts (first run asks you to log in). It'll give you a live URL in
under a minute.
