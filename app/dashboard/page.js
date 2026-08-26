'use client'
import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { StatusChecklist } from '@/components/StatusChecklist'
import { RETURNS, STAGES, ACTION_BUCKETS, ROW_NOTE, WORKSPACES, getReturn } from '@/lib/mockData'
import { Search, Flag, ArrowUpRight, AlertTriangle, ChevronDown, ChevronRight, Zap, Clock3, CheckCircle2, ArrowRight } from 'lucide-react'

function stageMeta(key) {
  return STAGES.find((s) => s.key === key) || STAGES[0]
}

function StageBadge({ stageKey }) {
  const meta = stageMeta(stageKey)
  const styles = {
    intake: 'bg-locked-dim text-locked',
    in_progress: 'bg-ledger-dim text-ledger',
    open_items: 'bg-review-dim text-review',
    internal_review: 'bg-ai-dim text-ai',
    client_review: 'bg-review-dim text-review',
    filed: 'bg-verified-dim text-verified',
    accepted: 'bg-verified-dim text-verified',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${styles[stageKey]}`}>
      {meta.label}
    </span>
  )
}

const BUCKET_STYLE = {
  danger: { icon: Zap, border: 'border-danger/30', bg: 'bg-danger-dim', text: 'text-danger', dot: 'bg-danger' },
  ledger: { icon: ArrowRight, border: 'border-ledger/30', bg: 'bg-ledger-dim', text: 'text-ledger', dot: 'bg-ledger' },
  review: { icon: Clock3, border: 'border-review/30', bg: 'bg-review-dim', text: 'text-review', dot: 'bg-review' },
  verified: { icon: CheckCircle2, border: 'border-verified/30', bg: 'bg-verified-dim', text: 'text-verified', dot: 'bg-verified' },
}

export default function DashboardPage() {
  const [query, setQuery] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)
  const tableRef = useRef(null)

  const filtered = useMemo(() => {
    return RETURNS.filter((r) => {
      const matchQuery = r.clientName.toLowerCase().includes(query.toLowerCase())
      const matchStage = stageFilter === 'all' || r.stageKey === stageFilter
      return matchQuery && matchStage
    })
  }, [query, stageFilter])

  const totals = useMemo(() => {
    const open = RETURNS.filter((r) => !['filed', 'accepted'].includes(r.stageKey)).length
    const needingReview = RETURNS.filter((r) => ['internal_review', 'client_review'].includes(r.stageKey)).length
    const blocked = RETURNS.filter((r) => r.flagged && r.stageKey === 'open_items').length
    const clientResponses = RETURNS.filter((r) => r.stageKey === 'open_items').length
    const urgent = RETURNS.filter((r) => r.priority === 'urgent').length
    return { open, needingReview, blocked, clientResponses, urgent }
  }, [])

  function handleActionClick(item) {
    if (item.target.tab === 'documents' || item.target.tab === 'discussion') {
      setExpandedId(item.target.returnId)
      tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <AppShell trail={[{ label: 'Dashboard' }]}>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-3xl italic text-ink">Good morning, Sofia.</h1>
            <p className="mt-1 text-inkdim">If you only have 30 minutes, here\u2019s what to work on first.</p>
          </div>
        </div>

        {/* Summary strip — the state of the whole book of work at a glance */}
        <div className="mt-6 grid grid-cols-5 gap-3">
          {[
            { label: 'Open returns', value: totals.open, tone: 'text-ink' },
            { label: 'Needing review', value: totals.needingReview, tone: 'text-ai' },
            { label: 'Blocked', value: totals.blocked, tone: 'text-danger' },
            { label: 'Client responses', value: totals.clientResponses, tone: 'text-review' },
            { label: 'Urgent', value: totals.urgent, tone: 'text-danger' },
          ].map((s) => (
            <div key={s.label} className="rounded-sm2 border border-paperdim bg-white p-3 shadow-panel">
              <p className={`font-mono text-2xl font-semibold ${s.tone}`}>{s.value}</p>
              <p className="mt-0.5 text-xs text-inkdim">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Prioritized queue, grouped into human-language buckets so nobody has to scan rows to know what matters */}
        <section className="mt-8 space-y-5">
          {ACTION_BUCKETS.filter((b) => b.items.length > 0).map((bucket) => {
            const style = BUCKET_STYLE[bucket.tone]
            const Icon = style.icon
            return (
              <div key={bucket.key}>
                <div className="flex items-center gap-2">
                  <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${style.bg} ${style.text}`}>
                    <Icon size={12} /> {bucket.label}
                  </span>
                  <span className="text-xs text-inkdim">{bucket.hint}</span>
                </div>
                <div className="mt-2 space-y-2">
                  {bucket.items.map((item) => {
                    const itemStageKey = getReturn(item.target.returnId).stageKey
                    const body = (
                      <>
                        <div className="flex items-start gap-3">
                          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
                          <div>
                            <p className="font-medium text-ink">
                              {item.clientName} <span className="font-normal text-inkdim">— {item.action}</span>
                            </p>
                            <p className="mt-0.5 text-sm text-inkdim">{item.why}</p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                              <span className="text-inkdim">Due {item.due}</span>
                              <StageBadge stageKey={itemStageKey} />
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight size={16} className="shrink-0 text-inkdim" />
                      </>
                    )
                    const className = `flex w-full items-center justify-between gap-4 rounded-sm2 border ${style.border} bg-white px-4 py-3.5 text-left shadow-panel transition-colors hover:bg-paperdim/20`
                    return item.target.tab === 'ai' ? (
                      <Link key={item.id} href={`/return/${item.target.returnId}?tab=${item.target.tab}&field=${item.target.fieldId}`} className={className}>
                        {body}
                      </Link>
                    ) : (
                      <button key={item.id} onClick={() => handleActionClick(item)} className={className}>
                        {body}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </section>

        {/* Full table at scale — challenge 09, with expandable rows so a quick check doesn't require leaving the page */}
        <section ref={tableRef} className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-inkdim">All returns ({RETURNS.length})</h2>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5">
                <Search size={14} className="text-inkdim" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search client..."
                  className="w-40 bg-transparent text-sm outline-none placeholder:text-locked"
                />
              </div>
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5 text-sm text-inkdim outline-none"
              >
                <option value="all">All stages</option>
                {STAGES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 overflow-hidden rounded-sm2 border border-paperdim bg-white shadow-panel">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-paperdim bg-paperdim/40 text-left text-xs uppercase tracking-wide text-inkdim">
                  <th className="w-8 px-2 py-2" />
                  <th className="px-4 py-2 font-medium">Client</th>
                  <th className="px-4 py-2 font-medium">Form</th>
                  <th className="px-4 py-2 font-medium">Stage</th>
                  <th className="px-4 py-2 font-medium">Preparer</th>
                  <th className="px-4 py-2 font-medium">Due</th>
                  <th className="px-4 py-2 font-medium">Priority</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const isOpen = expandedId === r.id
                  // Derived from real data instead of a hardcoded id list —
                  // otherwise every new workspace (e.g. Sofia's r9) silently
                  // renders as an unclickable name here until someone
                  // remembers to update this line by hand.
                  const hasDeepWorkspace = r.id in WORKSPACES
                  const note = ROW_NOTE[r.id]
                  return (
                    <>
                      <tr
                        key={r.id}
                        className="cursor-pointer border-b border-paperdim last:border-0 hover:bg-paperdim/30"
                        onClick={() => setExpandedId(isOpen ? null : r.id)}
                      >
                        <td className="px-2 py-2.5 text-locked">
                          {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="flex items-center gap-1.5 font-medium text-ink">
                            {r.flagged && <Flag size={12} className="text-danger" />}
                            {hasDeepWorkspace ? (
                              <Link href={`/return/${r.id}`} onClick={(e) => e.stopPropagation()} className="hover:text-ledger">
                                {r.clientName}
                              </Link>
                            ) : (
                              r.clientName
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-inkdim">{r.formType}</td>
                        <td className="px-4 py-2.5">
                          <StageBadge stageKey={r.stageKey} />
                        </td>
                        <td className="px-4 py-2.5 text-inkdim">{r.preparer}</td>
                        <td className="px-4 py-2.5 font-mono text-inkdim">{r.dueDate}</td>
                        <td className="px-4 py-2.5">
                          {r.priority === 'urgent' ? (
                            <span className="flex items-center gap-1 text-danger">
                              <AlertTriangle size={13} /> Urgent
                            </span>
                          ) : (
                            <span className="capitalize text-inkdim">{r.priority}</span>
                          )}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="border-b border-paperdim bg-paperdim/20">
                          <td colSpan={7} className="px-6 py-4">
                            <StatusChecklist stageKey={r.stageKey} />
                            {note?.type === 'missing' && (
                              <div className="mt-3 rounded-sm2 border border-review/30 bg-review-dim p-3 text-sm">
                                <p className="font-medium text-review">Still waiting on:</p>
                                <ul className="mt-1 list-inside list-disc text-ink">
                                  {note.items.map((m) => (
                                    <li key={m}>{m}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {note?.type === 'waiting' && (
                              <div className="mt-3 rounded-sm2 border border-review/30 bg-review-dim p-3 text-sm">
                                <p className="font-medium text-review">
                                  Waiting on client, {note.daysWaiting} days and counting:
                                </p>
                                <ul className="mt-1 list-inside list-disc text-ink">
                                  {note.items.map((m) => (
                                    <li key={m}>{m}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {note?.type === 'ready' && (
                              <div className="mt-3 rounded-sm2 border border-verified/30 bg-verified-dim p-3 text-sm text-verified">
                                {note.note}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-inkdim">
                      No returns match that search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  )
}
