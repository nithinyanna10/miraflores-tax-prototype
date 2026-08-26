'use client'
import { Sparkles, CheckCircle2, AlertTriangle, Pencil, Lock, Clock, Loader2 } from 'lucide-react'

// Field-level vocabulary (preparer's return workspace)
export const STATE_META = {
  ai: {
    label: 'AI-generated',
    icon: Sparkles,
    text: 'text-ai',
    bg: 'bg-ai-dim',
    border: 'border-ai/40',
    hint: 'Extracted by AI. Click to see the source and confidence.',
  },
  verified: {
    label: 'Verified',
    icon: CheckCircle2,
    text: 'text-verified',
    bg: 'bg-verified-dim',
    border: 'border-verified/40',
    hint: 'Confirmed against source. Click to see where this came from.',
  },
  review: {
    label: 'Needs review',
    icon: AlertTriangle,
    text: 'text-review',
    bg: 'bg-review-dim',
    border: 'border-review/40',
    hint: 'Flagged by AI for a second look before filing.',
  },
  editable: {
    label: 'Editable',
    icon: Pencil,
    text: 'text-steel',
    bg: 'bg-steel-dim',
    border: 'border-steel/40',
    hint: 'You can change this value directly.',
  },
  locked: {
    label: 'Locked',
    icon: Lock,
    text: 'text-locked',
    bg: 'bg-locked-dim',
    border: 'border-locked/40',
    hint: 'Locked after sign-off. Ask your preparer to reopen it.',
  },
  waiting_client: {
    label: 'Waiting on client',
    icon: Clock,
    text: 'text-review',
    bg: 'bg-review-dim',
    border: 'border-review/40',
    hint: 'A question is out to the client. Nothing to do until they reply.',
  },
  waiting_preparer: {
    label: 'Waiting on preparer',
    icon: Clock,
    text: 'text-ledger',
    bg: 'bg-ledger-dim',
    border: 'border-ledger/40',
    hint: 'This needs a preparer\u2019s attention next.',
  },
  processing: {
    label: 'Processing',
    icon: Loader2,
    text: 'text-locked',
    bg: 'bg-locked-dim',
    border: 'border-locked/40',
    hint: 'Still being read. This usually finishes within a few minutes.',
    spin: true,
  },
}

// Document vocabulary (client-facing document library). Same underlying
// color/icon language, plain-language labels a client doesn't have to
// interpret, per the "understandable without requiring the user to interpret
// icons" requirement.
export const DOC_STATE_META = {
  verified: { ...STATE_META.verified, label: 'Verified' },
  ai: { ...STATE_META.ai, label: 'Reviewing', hint: 'Being checked by AI, not yet confirmed by your preparer.' },
  review: { ...STATE_META.review, label: 'Needs attention', hint: 'Some information could not be verified.' },
  locked: { ...STATE_META.locked, label: 'Locked / finalized', hint: 'Finalized. No further changes expected.' },
  processing: { ...STATE_META.processing, label: 'Processing', hint: 'Still being read. Check back shortly.' },
}

export function StateTag({ state, compact = false, document = false, personalize = null }) {
  const source = document ? DOC_STATE_META : STATE_META
  const meta = source[state] || STATE_META.editable
  const Icon = meta.icon
  let label = meta.label
  if (personalize && state === 'waiting_client') label = `Waiting on ${personalize}`
  return (
    <span
      title={meta.hint}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${meta.bg} ${meta.text} ${meta.border}`}
    >
      <Icon size={12} strokeWidth={2.5} className={meta.spin ? 'animate-spin' : ''} />
      {!compact && label}
    </span>
  )
}
