// Seeded pseudo-random so the "hundreds of documents" dataset is stable across reloads.
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(42)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min

export const STAGES = [
  { key: 'intake', label: 'Gathering documents', client: 'We\u2019re collecting your documents' },
  { key: 'in_progress', label: 'Preparer working', client: 'Your preparer is working on your return' },
  { key: 'open_items', label: 'Waiting on you', client: 'Answer 1 question to keep your return moving' },
  { key: 'internal_review', label: 'Internal review', client: 'A second preparer is checking your return' },
  { key: 'client_review', label: 'Ready for your review', client: 'Ready for you to review' },
  { key: 'filed', label: 'Filed', client: 'Filed with the IRS' },
  { key: 'accepted', label: 'Accepted', client: 'Accepted, you\u2019re done' },
]

// Human-readable status checklist per stage (challenge 06). Every return's status
// resolves to one of these so a viewer never has to interpret a raw label.
export const STAGE_DETAIL = {
  intake: {
    steps: ['Documents collected', 'Return prepared', 'CPA review', 'Client confirmation', 'Ready to file'],
    doneCount: 0,
    owner: 'Client',
    nextAction: 'Upload remaining source documents',
    blocking: 'Waiting on client documents',
  },
  in_progress: {
    steps: ['Documents collected', 'Return prepared', 'CPA review', 'Client confirmation', 'Ready to file'],
    doneCount: 1,
    owner: 'Preparer',
    nextAction: 'Continue preparing the return',
    blocking: null,
  },
  open_items: {
    steps: ['Documents collected', 'Return prepared', 'CPA review', 'Client confirmation', 'Ready to file'],
    doneCount: 1,
    owner: 'Client',
    nextAction: 'Answer preparer\u2019s open question',
    blocking: 'Waiting on client response',
  },
  internal_review: {
    steps: ['Documents collected', 'Return prepared', 'CPA review', 'Client confirmation', 'Ready to file'],
    doneCount: 2,
    owner: 'Preparer',
    nextAction: 'Second preparer sign-off',
    blocking: null,
  },
  client_review: {
    steps: ['Documents collected', 'Return prepared', 'CPA review', 'Client confirmation', 'Ready to file'],
    doneCount: 3,
    owner: 'Client',
    nextAction: 'Client reviews and confirms',
    blocking: 'Waiting on client confirmation',
  },
  filed: {
    steps: ['Documents collected', 'Return prepared', 'CPA review', 'Client confirmation', 'Ready to file'],
    doneCount: 5,
    owner: 'Preparer',
    nextAction: 'Awaiting IRS acceptance',
    blocking: null,
  },
  accepted: {
    steps: ['Documents collected', 'Return prepared', 'CPA review', 'Client confirmation', 'Ready to file'],
    doneCount: 5,
    owner: 'None',
    nextAction: 'No action needed',
    blocking: null,
  },
}

export const CLIENTS = [
  { id: 'c1', name: 'Dana Whitfield', type: 'Individual', year: 2025 },
  { id: 'c2', name: 'Marcus Oyelaran', type: 'Individual', year: 2025 },
  { id: 'c3', name: 'Ferro & Kline LLC', type: 'Business', year: 2025 },
  { id: 'c4', name: 'Priya Nathan', type: 'Individual', year: 2025 },
  { id: 'c5', name: 'Bellcrest Holdings', type: 'Business', year: 2025 },
  { id: 'c6', name: 'Teodoro Salgado', type: 'Individual', year: 2025 },
  { id: 'c7', name: 'June Okafor-Reyes', type: 'Individual', year: 2025 },
  { id: 'c8', name: 'Vantage Millwork Co.', type: 'Business', year: 2025 },
  // Sofia's own return, filed as a client of the firm (dual role) — must
  // stay a separate return from any client's, or "her work" and "her
  // personal return" show literally the same data under different names.
  { id: 'c9', name: 'Sofia Lindqvist', type: 'Individual', year: 2025 },
]

const PREPARERS = ['R. Achebe', 'S. Lindqvist', 'M. Torres']

function genReturns() {
  return CLIENTS.map((c, i) => {
    const stageIdx = int(0, STAGES.length - 1)
    return {
      id: `r${i + 1}`,
      clientId: c.id,
      clientName: c.name,
      clientType: c.type,
      year: c.year,
      formType: c.type === 'Business' ? '1120-S' : '1040',
      stageKey: STAGES[stageIdx].key,
      preparer: pick(PREPARERS),
      dueDate: `2026-0${int(3, 4)}-${int(10, 28)}`,
      priority: pick(['low', 'normal', 'high', 'urgent']),
      openItems: stageIdx <= 2 ? int(0, 4) : 0,
      flagged: rand() > 0.75,
      lastActivity: `${int(1, 6)}d ago`,
    }
  })
}
export const RETURNS = genReturns()
// The five returns referenced elsewhere with real narrative detail (workspace
// data, dashboard cards, row notes) get a fixed stageKey that matches that
// content, rather than the random seed — the seed is fine for flavor on the
// other, undetailed returns, but here it has to agree with what the UI
// actually shows on each of them.
const STAGE_OVERRIDES = {
  r1: 'open_items', // Dana — specific question mid-prep, most fields already extracted
  r2: 'open_items', // Marcus — specific dividend discrepancy mid-prep
  r3: 'intake', // Ferro & Kline — still gathering a K-1 and engagement letter
  r4: 'intake', // Priya — brand-new client, first login, nothing prepared yet
  r5: 'intake', // Bellcrest — waiting on client documents
  r8: 'client_review', // Vantage — ready for review and sign-off
  r9: 'client_review', // Sofia — her own simple return, just needs her sign-off
}
RETURNS.forEach((r) => {
  if (STAGE_OVERRIDES[r.id]) r.stageKey = STAGE_OVERRIDES[r.id]
})
export function getReturn(id) {
  return RETURNS.find((r) => r.id === id) || RETURNS[0]
}
export function firstName(fullName) {
  return fullName.split(' ')[0]
}

export const FOCUS_RETURN_ID = 'r1'
// Sofia's own return (dual role's "My personal return") — deliberately a
// different id/dataset from any client's, see the c9 comment above.
export const SOFIA_RETURN_ID = 'r9'
export const PERCENT_COMPLETE = { r1: 80, r2: 55, r9: 90 }

// --- Per-return workspace data ---------------------------------------------
const r1 = {
  client: { name: 'Dana Whitfield', form: '1040', preparer: 'S. Lindqvist' },
  documents: [
    { id: 'd1', name: 'W-2 — Northstar Systems LLC', category: 'Income', pages: 1, uploadedAt: 'Jan 14', state: 'verified', file: '/documents/dana-w2.pdf' },
    { id: 'd2', name: '1099-INT — First National Bank', category: 'Income', pages: 1, uploadedAt: 'Jan 18', state: 'verified', file: '/documents/dana-1099-int.pdf' },
    { id: 'd3', name: '1099-DIV — Alcove Brokerage', category: 'Income', pages: 2, uploadedAt: 'Jan 18', state: 'verified' },
    { id: 'd4', name: 'Mortgage Interest Statement — Evergreen Home Lending', category: 'Deductions', pages: 1, uploadedAt: 'Jan 22', state: 'review', issue: 'Some information could not be verified against last year\u2019s filing.', file: '/documents/dana-1098.pdf' },
    { id: 'd5', name: 'Charitable Contribution Receipts (bundle)', category: 'Deductions', pages: 1, uploadedAt: 'Jan 25', state: 'review', issue: 'Two receipts in this bundle haven\u2019t been matched to a return field yet.', file: '/documents/dana-charitable-receipts.pdf' },
    { id: 'd6', name: 'Prior Year Return — 2024 1040', category: 'Reference', pages: 6, uploadedAt: 'Jan 10', state: 'locked' },
    { id: 'd7', name: 'Brokerage Year-End Summary — Alcove', category: 'Income', pages: 3, uploadedAt: 'Jan 26', state: 'processing' },
  ],
  fields: [
    {
      id: 'f1', label: 'Wages, salaries, tips (Line 1a)', value: 128450, state: 'verified',
      plain: 'Your salary income, reported by your employer.',
      sourceDocId: 'd1', sourcePage: 1, sourceRegion: { x: 62, y: 30, w: 30, h: 8 }, box: 'Box 1',
      transform: 'Copied directly from Box 1 of W-2.', confidence: 0.99,
    },
    {
      id: 'f2', label: 'Taxable interest (Line 2b)', value: 1120, state: 'ai',
      plain: 'Interest income reported from your bank and brokerage documents.',
      sourceDocId: 'd2', sourcePage: 1, sourceRegion: { x: 55, y: 44, w: 25, h: 7 }, box: 'Box 1',
      transform: 'Extracted from Box 1 of 1099-INT.', confidence: 0.98,
    },
    {
      id: 'f3', label: 'Ordinary dividends (Line 3b)', value: 3260, state: 'ai',
      plain: 'Dividend income from your brokerage account.',
      sourceDocId: 'd3', sourcePage: 1, sourceRegion: { x: 40, y: 38, w: 30, h: 7 }, box: 'Box 1a',
      transform: 'Extracted from Box 1a of 1099-DIV.', confidence: 0.94,
    },
    {
      id: 'f4', label: 'Home mortgage interest (Schedule A)', value: 9840, state: 'review',
      plain: 'Interest paid on your home loan, currently included in your itemized deductions.',
      sourceDocId: 'd4', sourcePage: 1, sourceRegion: { x: 48, y: 52, w: 28, h: 8 }, box: 'Box 1',
      transform: 'Extracted from Box 1 of Form 1098. Flagged: exceeds prior year by 34%, confirm refinance.', confidence: 0.81,
    },
    {
      id: 'f5', label: 'Charitable contributions, cash (Schedule A)', value: 4050, state: 'editable',
      plain: 'Cash donations currently included in your itemized deductions.',
      sourceDocId: 'd5', sourcePage: 1, sourceRegion: { x: 15, y: 38, w: 70, h: 22 },
      transform: 'Sum of 3 receipts in the bundle (Mar 14, Jun 22, Dec 19). Two later receipts (Sep 8, Dec 28) are not yet included.', confidence: null,
    },
    {
      id: 'f6', label: 'Standard vs. itemized decision', value: 'Itemized', state: 'locked',
      plain: 'Whichever deduction method lowers your tax bill more, already decided and locked in.',
      sourceDocId: null, sourcePage: null, sourceRegion: null,
      transform: 'Locked after internal review sign-off on Jan 26. Contact your preparer to reopen.', confidence: null,
    },
  ],
  insights: [
    {
      id: 'ai1', fieldId: 'f4', type: 'warning', status: 'under_review',
      title: 'Mortgage interest is higher than last year',
      message: 'Interest is 34% higher than your 2024 return. This usually means a refinance or a new loan.',
      whyItMatters: 'If this is a refinance, part of the interest may need to be treated differently on Schedule A.',
      confidence: 0.81,
      evidence: ['Form 1098 Box 1 changed from $7,340 to $9,840', 'No new 1098 lender name on file'],
      impact: 'Deduction total may be overstated until this is confirmed.',
      suggestedAction: 'Confirm with the client whether they refinanced in 2025.',
    },
    {
      id: 'ai2', fieldId: 'f3', type: 'extraction', status: 'verified',
      title: 'Dividend amount extracted with high confidence',
      message: 'This figure matches the source document exactly.',
      whyItMatters: 'No action needed, this is a routine high-confidence extraction.',
      confidence: 0.94,
      evidence: ['Box 1a matched exactly to Alcove Brokerage 1099-DIV', 'Payer TIN cross-checked against prior year', 'Consistent with prior year filing'],
      impact: 'None, figure is well-supported.',
      suggestedAction: 'No action needed. Verify if desired.',
    },
    {
      id: 'ai3', fieldId: 'f5', type: 'recommendation', status: 'suggested',
      title: 'Possible missing charitable contributions',
      message: 'The uploaded receipt bundle lists 5 donations totaling $5,000, but only 3 are currently included in the $4,050 total.',
      whyItMatters: 'If both donations happened in 2025, the deduction is currently understated by $950.',
      confidence: 0.68,
      evidence: ['Sep 8 — $600 to Neighborhood Relief, not yet included', 'Dec 28 — $350 to City Shelter Fund, not yet included'],
      impact: '$950 may be missing from the current total.',
      suggestedAction: 'Review the two receipts before updating the return.',
    },
  ],
  threads: [
    {
      id: 't1', linkedFieldId: 'f4', visibility: 'client', owner: 'client', resolved: false, daysWaiting: 2,
      messages: [
        { author: 'S. Lindqvist', role: 'preparer', body: 'Did you refinance your mortgage in 2025? The interest jumped quite a bit from last year.', time: 'Tue 9:10 AM' },
      ],
    },
    {
      id: 't2', linkedFieldId: 'f5', visibility: 'internal', owner: 'preparer', resolved: false,
      messages: [
        { author: 'S. Lindqvist', role: 'preparer', body: 'Two receipts in this bundle (Sep 8 and Dec 28) aren\u2019t summed into the total yet, flagging for second review before we finalize it.', time: 'Mon 4:45 PM' },
        { author: 'R. Achebe', role: 'preparer', body: 'Agreed, hold until we confirm both are cash donations, not pledges.', time: 'Mon 5:02 PM' },
      ],
    },
    {
      id: 't3', linkedFieldId: 'f3', visibility: 'client', owner: 'preparer', resolved: true,
      messages: [
        { author: 'S. Lindqvist', role: 'preparer', body: 'Can you confirm this dividend amount?', time: 'Jan 19, 9:02 AM' },
        { author: 'Dana Whitfield', role: 'client', body: 'Yes, this matches my brokerage statement.', time: 'Jan 19, 1:40 PM' },
      ],
    },
  ],
  tasks: [
    { id: 'tk1', title: 'Confirm whether the mortgage interest was related to your refinance', owner: 'client', due: 'Today', status: 'open', fieldId: 'f4' },
    { id: 'tk2', title: 'Resolve uncategorized charitable receipts', owner: 'preparer', due: 'Tomorrow', status: 'open' },
    { id: 'tk3', title: 'Second review sign-off', owner: 'preparer', due: 'Jan 28', status: 'blocked' },
  ],
}

const r2 = {
  client: { name: 'Marcus Oyelaran', form: '1040', preparer: 'M. Torres' },
  documents: [
    { id: 'md1', name: '1099-DIV — Harborline Investments', category: 'Income', pages: 1, uploadedAt: 'Jan 16', state: 'verified', file: '/documents/marcus-harborline-1099-div.pdf' },
    { id: 'md2', name: '1099-DIV — Crestpoint Brokerage', category: 'Income', pages: 1, uploadedAt: 'Jan 20', state: 'review', issue: 'Disagrees with the client\u2019s December brokerage summary.', file: '/documents/marcus-crestpoint-1099-div.pdf' },
    { id: 'md3', name: 'Prior Year Return — 2024 1040', category: 'Reference', pages: 5, uploadedAt: 'Jan 9', state: 'locked' },
  ],
  fields: [
    {
      id: 'mf1', label: 'Ordinary dividends (Line 3b)', value: 7480, state: 'review',
      plain: 'Dividend income across both of your brokerage accounts.',
      sourceDocId: 'md2', sourcePage: 1, sourceRegion: { x: 42, y: 40, w: 28, h: 7 }, box: 'Box 1a',
      transform: 'Sum of Box 1a across two 1099-DIVs ($4,210 Harborline + $3,270 Crestpoint). Crestpoint\u2019s own year-end summary disagrees with its 1099.',
      confidence: 0.58,
    },
    {
      id: 'mf2', label: 'Qualified dividends (Line 3a)', value: 6120, state: 'ai',
      plain: 'The portion of your dividends taxed at the lower long-term capital gains rate.',
      sourceDocId: 'md1', sourcePage: 1, sourceRegion: { x: 42, y: 34, w: 28, h: 7 }, box: 'Box 1b',
      transform: 'Sum of Box 1b across two 1099-DIVs ($3,450 Harborline + $2,670 Crestpoint).', confidence: 0.9,
    },
    {
      id: 'mf3', label: 'Wages, salaries, tips (Line 1a)', value: 96200, state: 'verified',
      plain: 'Your salary income, reported by your employer.',
      sourceDocId: null, sourcePage: null, sourceRegion: null,
      transform: 'Verified by preparer against W-2 on Jan 15.', confidence: null,
    },
  ],
  insights: [
    {
      id: 'mai1', fieldId: 'mf1', type: 'warning', status: 'under_review',
      title: 'Two brokerage forms disagree on the same payer',
      message: 'Harborline and Crestpoint 1099-DIVs report different dividend totals for Crestpoint, a $1,340 gap.',
      whyItMatters: 'Filing with the wrong figure could trigger an IRS mismatch notice against Crestpoint\u2019s reported 1099.',
      confidence: 0.58,
      evidence: ['Harborline 1099-DIV Box 1a: $4,210 (matches prior statement)', 'Crestpoint 1099-DIV Box 1a: $3,270, differs from year-end summary of $4,610', 'Client\u2019s December brokerage summary shows $4,610 for Crestpoint'],
      impact: 'Dividend income could be understated by up to $1,340.',
      suggestedAction: 'Confirm which Crestpoint figure is correct before filing.',
    },
    {
      id: 'mai2', fieldId: 'mf2', type: 'extraction', status: 'verified',
      title: 'Qualified dividend amount extracted with high confidence',
      message: 'This figure matches the source document exactly.',
      whyItMatters: 'No action needed, this is a routine high-confidence extraction.',
      confidence: 0.9,
      evidence: ['Box 1b matched exactly to Crestpoint 1099-DIV', 'Consistent with typical qualified-dividend ratio for this account type'],
      impact: 'None, figure is well-supported.',
      suggestedAction: 'No action needed. Verify if desired.',
    },
  ],
  threads: [
    {
      id: 'mt1', linkedFieldId: 'mf1', visibility: 'internal', owner: 'preparer', resolved: false,
      messages: [
        { author: 'M. Torres', role: 'preparer', body: 'Flagging the Crestpoint dividend mismatch, going to ask Marcus which figure matches his December statement.', time: 'Wed 8:20 AM' },
      ],
    },
    {
      id: 'mt2', linkedFieldId: 'mf1', visibility: 'client', owner: 'client', resolved: false, daysWaiting: 3,
      messages: [
        { author: 'M. Torres', role: 'preparer', body: 'Your two brokerage forms show different dividend totals for Crestpoint, can you confirm which one is right?', time: 'Wed 8:24 AM' },
      ],
    },
  ],
  tasks: [
    { id: 'mtk1', title: 'Review dividend discrepancy with Marcus', owner: 'client', due: 'Today', status: 'open', fieldId: 'mf1' },
  ],
}

// Sofia's own return — simple by design (no mismatches, no open questions),
// a deliberate contrast to Dana's, so "her work" and "her personal return"
// are visibly two different returns, not the same data wearing her name.
const r9 = {
  client: { name: 'Sofia Lindqvist', form: '1040', preparer: 'R. Achebe' },
  documents: [
    { id: 'sd1', name: 'W-2 — MiraFlores Tax & Advisory', category: 'Income', pages: 1, uploadedAt: 'Jan 12', state: 'verified' },
    { id: 'sd2', name: '1099-INT — Cascade Credit Union', category: 'Income', pages: 1, uploadedAt: 'Jan 15', state: 'verified' },
  ],
  fields: [
    {
      id: 'sf1', label: 'Wages, salaries, tips (Line 1a)', value: 118200, state: 'verified',
      plain: 'Your salary income, reported by your employer.',
      sourceDocId: 'sd1', sourcePage: 1, sourceRegion: { x: 62, y: 30, w: 30, h: 8 }, box: 'Box 1',
      transform: 'Copied directly from Box 1 of W-2.', confidence: 0.99,
    },
    {
      id: 'sf2', label: 'Taxable interest (Line 2b)', value: 340, state: 'verified',
      plain: 'Interest income from your savings account.',
      sourceDocId: 'sd2', sourcePage: 1, sourceRegion: { x: 55, y: 44, w: 25, h: 7 }, box: 'Box 1',
      transform: 'Extracted from Box 1 of 1099-INT.', confidence: 0.99,
    },
    {
      id: 'sf3', label: 'Standard vs. itemized decision', value: 'Standard', state: 'locked',
      plain: 'Whichever deduction method lowers your tax bill more, already decided and locked in.',
      sourceDocId: null, sourcePage: null, sourceRegion: null,
      transform: 'Standard deduction exceeds itemized total this year. Locked after review.', confidence: null,
    },
  ],
  insights: [
    {
      id: 'sai1', fieldId: 'sf1', type: 'extraction', status: 'verified',
      title: 'Wage amount extracted with high confidence',
      message: 'This figure matches the source document exactly.',
      whyItMatters: 'No action needed, this is a routine high-confidence extraction.',
      confidence: 0.99,
      evidence: ['Box 1 matched exactly to MiraFlores W-2', 'Consistent with prior year filing'],
      impact: 'None, figure is well-supported.',
      suggestedAction: 'No action needed. Verify if desired.',
    },
  ],
  threads: [],
  tasks: [],
}

export const WORKSPACES = { r1, r2, r9 }
export function getWorkspace(returnId) {
  return WORKSPACES[returnId] || WORKSPACES.r1
}

// Every real (non-bulk) document across every workspace, tagged with its
// returnId and clientName — the document library needs all of them, not
// just r1's, or filtering to any other return (Marcus, Sofia) comes up empty.
export const DOCUMENTS_FOCUS = Object.entries(WORKSPACES).flatMap(([returnId, ws]) =>
  ws.documents.map((d) => ({ ...d, returnId, clientName: ws.client.name }))
)
export const RETURN_FIELDS = r1.fields
export const AI_INSIGHTS = r1.insights
export const THREADS = r1.threads
export const TASKS_FOCUS = r1.tasks

// Notes shown inline on dashboard rows that don't have a full deep workspace,
// so a shallow example still says something true and specific rather than
// linking into the wrong client's data.
export const ROW_NOTE = {
  r3: { type: 'missing', items: ['2024 K-1 for departing partner', 'Signed engagement letter'] },
  r5: { type: 'waiting', items: ['Q4 bank reconciliation', 'Signed engagement letter'], daysWaiting: 9 },
  r8: { type: 'ready', note: 'All fields verified. Awaiting final sign-off before filing.' },
}
// Kept for the document-library "still waiting on" banner (Ferro & Kline deep link)
export const REQUESTED_DOCUMENTS = { r3: ROW_NOTE.r3.items, r5: ROW_NOTE.r5.items }

// Dashboard "next actions" grouped into human-language priority buckets —
// the preparer should never have to scan every row to know what matters.
export const ACTION_BUCKETS = [
  {
    key: 'urgent',
    label: 'Urgent',
    hint: 'Needs your attention now',
    tone: 'danger',
    items: [
      {
        id: 'na2', clientName: 'Marcus Oyelaran', action: 'Return due soon + open issue',
        why: 'Two 1099-DIVs disagree on the same payer by $1,340, and the return is due today.',
        due: 'Today',
        target: { returnId: 'r2', tab: 'ai', fieldId: 'mf1' },
      },
    ],
  },
  {
    key: 'next',
    label: 'Next',
    hint: 'Ready for you to work on',
    tone: 'ledger',
    items: [
      {
        id: 'na1', clientName: 'Dana Whitfield', action: 'Verify AI extraction',
        why: 'Dividend amount was auto-extracted at 94% confidence and hasn\u2019t been signed off yet.',
        due: 'Today',
        target: { returnId: 'r1', tab: 'ai', fieldId: 'f3' },
      },
      {
        id: 'na3', clientName: 'Ferro & Kline LLC', action: '2 open items',
        why: 'A K-1 and an engagement letter are still missing before this can move to review.',
        due: 'Tomorrow',
        target: { returnId: 'r3', tab: 'documents' },
      },
    ],
  },
  {
    key: 'waiting',
    label: 'Waiting on client',
    hint: 'Nothing to do until they respond',
    tone: 'review',
    items: [
      {
        id: 'na5', clientName: 'Bellcrest Holdings', action: 'Waiting for client documents',
        why: '2 documents requested 9 days ago, no response yet.',
        due: '—',
        target: { returnId: 'r5', tab: 'documents' },
      },
    ],
  },
  {
    key: 'ready',
    label: 'Ready for review',
    hint: 'Complete and awaiting sign-off',
    tone: 'verified',
    items: [
      {
        id: 'na4', clientName: 'Vantage Millwork Co.', action: 'Ready for review',
        why: 'All fields verified. Awaiting final sign-off before filing.',
        due: 'This week',
        target: { returnId: 'r8', tab: 'documents' },
      },
    ],
  },
]
// Flattened, for anything that just wants the raw list
export const NEXT_ACTIONS = ACTION_BUCKETS.flatMap((b) => b.items.map((i) => ({ ...i, bucket: b.key })))

// A brand-new client's first login (challenge 03) — deliberately a different
// person from Dana, whose return is already 80% through. Priya has just
// created her account: no return prepared yet, no AI insights, no CPA
// assigned to a specific issue. Tasks are hardcoded in "various states" per
// the brief, not all blank, since a first login often follows a short signup
// flow that already captured something.
export const ONBOARDING_CLIENT = {
  name: 'Priya Nathan',
  tasks: [
    { id: 'ob1', title: 'Upload your W-2', status: 'done', fileName: 'priya_w2_2025.pdf', sampleFileName: 'priya_w2_2025.pdf' },
    { id: 'ob2', title: 'Upload any 1099s (interest, dividends, etc.)', status: 'pending', fileName: null, sampleFileName: 'priya_1099int_2025.pdf' },
  ],
  questionnaire: [
    { id: 'q1', text: 'Did you get married, divorced, or have a child in 2025?', answer: null },
    { id: 'q2', text: 'Did you buy or sell a home in 2025?', answer: null },
    { id: 'q3', text: 'Did you start or close a business in 2025?', answer: null },
    { id: 'q4', text: 'Did you receive any cryptocurrency income?', answer: null },
  ],
}

// Bulk document library for challenge 09 (complexity at scale)
const CATEGORIES = ['Income', 'Deductions', 'Business Expense', 'Prior Year', 'Correspondence', 'Identity']
const DOC_NOUNS = ['Statement', 'Receipt', 'Form', '1099', 'Invoice', 'Letter', 'Worksheet', 'Confirmation']
const ISSUERS = ['Anchor Bay Media', 'Meridian Credit Union', 'Alcove Brokerage', 'Vantage Millwork', 'IRS', 'State Franchise Board', 'Ferro & Kline LLC', 'Bellcrest Holdings', 'Cascade Payroll', 'Northgate Realty']

export function generateBulkDocuments(count = 260) {
  const docs = []
  for (let i = 0; i < count; i++) {
    const cat = pick(CATEGORIES)
    const returnId = pick(RETURNS).id
    docs.push({
      id: `bulk-${i}`,
      name: `${pick(ISSUERS)} — ${pick(DOC_NOUNS)}`,
      category: cat,
      returnId,
      clientName: (RETURNS.find((r) => r.id === returnId) || {}).clientName || 'Unknown',
      pages: int(1, 12),
      uploadedAt: `${int(1, 28)} ${pick(['Jan', 'Feb', 'Mar'])}`,
      state: pick(['ai', 'verified', 'review', 'locked']),
    })
  }
  return docs
}

export const BULK_DOCUMENTS = generateBulkDocuments(260)
