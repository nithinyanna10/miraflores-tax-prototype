'use client'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { StateTag } from '@/components/StateTag'
import { DocumentPreview } from '@/components/DocumentPreview'
import { TraceChain } from '@/components/TraceChain'
import { StatusChecklist } from '@/components/StatusChecklist'
import { useApp } from '@/lib/store'
import { usePersistedState } from '@/lib/usePersistedState'
import { getWorkspace, getReturn, firstName } from '@/lib/mockData'
import {
  Sparkles, MapPin, MessagesSquare, ShieldCheck, Send, Lock as LockIcon,
  GitBranch, UserCheck, XCircle, CheckCircle2,
} from 'lucide-react'

const TABS = [
  { key: 'trace', label: 'Source & trace', icon: MapPin },
  { key: 'ai', label: 'AI insight', icon: Sparkles },
  { key: 'discussion', label: 'Discussion', icon: MessagesSquare },
]

const INSIGHT_STATUS_META = {
  suggested: { label: 'AI suggested', text: 'text-ai', bg: 'bg-ai-dim' },
  under_review: { label: 'Under review', text: 'text-review', bg: 'bg-review-dim' },
  approved: { label: 'Approved', text: 'text-verified', bg: 'bg-verified-dim' },
  rejected: { label: 'Dismissed', text: 'text-locked', bg: 'bg-locked-dim' },
  verified: { label: 'Verified', text: 'text-verified', bg: 'bg-verified-dim' },
}

export default function ReturnWorkspace() {
  const { role, positionByReturn, setPosition, showToast } = useApp()
  const isClient = role === 'client'
  const params = useParams()
  const searchParams = useSearchParams()
  const returnId = params.id
  const ws = getWorkspace(returnId)
  const ret = getReturn(returnId)

  // Persisted per-return so verified fields, AI insight decisions, and
  // discussion threads survive a refresh instead of resetting to the
  // mock defaults every load.
  const [fields, setFields] = usePersistedState(`mf_fields_${returnId}`, ws.fields)
  const [insights, setInsights] = usePersistedState(`mf_insights_${returnId}`, ws.insights)
  const [threads, setThreads] = usePersistedState(`mf_threads_${returnId}`, ws.threads)
  const remembered = positionByReturn[returnId]
  const initialField = searchParams.get('field') || remembered?.fieldId || ws.fields[1]?.id
  const initialTab = searchParams.get('tab') || remembered?.tab || 'trace'
  const [selectedId, setSelectedId] = useState(initialField)
  const [tab, setTab] = useState(initialTab)
  const [showTraceChain, setShowTraceChain] = useState(false)
  const [draft, setDraft] = useState('')
  const [draftVisibility, setDraftVisibility] = useState('client')

  useEffect(() => {
    // fields/insights/threads are handled by usePersistedState above (keyed
    // on returnId, so they already swap to the right return's data on their
    // own) — this effect only needs to reposition the selection.
    setSelectedId(searchParams.get('field') || positionByReturn[returnId]?.fieldId || ws.fields[1]?.id)
    setTab(searchParams.get('tab') || positionByReturn[returnId]?.tab || 'trace')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returnId])

  useEffect(() => {
    setPosition(returnId, selectedId, tab)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, tab, returnId])

  const selected = fields.find((f) => f.id === selectedId) || fields[0]
  const doc = ws.documents.find((d) => d.id === selected?.sourceDocId)
  const insight = insights.find((a) => a.fieldId === selected?.id)
  const threadsForField = threads
    .filter((t) => t.linkedFieldId === selected?.id)
    .filter((t) => !isClient || t.visibility === 'client')

  function markVerified(fieldId) {
    setFields((prev) => prev.map((f) => (f.id === fieldId ? { ...f, state: 'verified' } : f)))
    setInsights((prev) => prev.map((a) => (a.fieldId === fieldId ? { ...a, status: 'verified' } : a)))
    showToast('Verified')
  }

  function dismissInsight(insightId) {
    setInsights((prev) => prev.map((a) => (a.id === insightId ? { ...a, status: 'rejected' } : a)))
    showToast('Dismissed')
  }

  function resolveThread(threadId) {
    setThreads((prev) => prev.map((t) => (t.id === threadId ? { ...t, resolved: true } : t)))
    showToast('Discussion resolved')
  }

  function askClient() {
    setTab('discussion')
    if (!isClient) setDraftVisibility('client')
    setDraft((d) => d || `Can you confirm ${selected.label.toLowerCase()}?`)
  }

  function sendMessage() {
    if (!draft.trim()) return
    const author = isClient ? ret.clientName : ws.client.preparer
    const authorRole = isClient ? 'client' : 'preparer'
    const time = 'Just now'
    const existing = threads.find((t) => t.linkedFieldId === selected.id && (isClient ? t.visibility === 'client' : true))
    if (existing) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === existing.id
            ? { ...t, resolved: false, messages: [...t.messages, { author, role: authorRole, body: draft.trim(), time }] }
            : t
        )
      )
    } else {
      const newThread = {
        id: `t-${selected.id}-${Date.now()}`,
        linkedFieldId: selected.id,
        visibility: isClient ? 'client' : draftVisibility,
        owner: isClient ? 'preparer' : draftVisibility === 'client' ? 'client' : 'preparer',
        resolved: false,
        messages: [{ author, role: authorRole, body: draft.trim(), time }],
      }
      setThreads((prev) => [...prev, newThread])
    }
    setDraft('')
    showToast('Sent')
  }

  const trail = isClient
    ? [
        { label: 'Home', href: '/client' },
        { label: `${ret.year} Return`, href: `/return/${returnId}` },
        { label: selected?.label || '' },
      ]
    : [
        { label: 'Dashboard', href: '/dashboard' },
        { label: ret.clientName, href: `/return/${returnId}` },
        { label: `${ret.year} Return`, href: `/return/${returnId}` },
        { label: selected?.label || '' },
      ]

  return (
    <AppShell trail={trail}>
      <div className="flex h-[calc(100vh-53px)]">
        {/* LEFT: return line items */}
        <div className="w-[420px] shrink-0 overflow-y-auto border-r border-paperdim bg-white scrollbar-thin">
          <div className="border-b border-paperdim px-5 py-4">
            <h1 className="font-display text-xl italic text-ink">{ret.clientName}\u2019s {ret.year} return</h1>
            <p className="text-xs text-inkdim">Form {ws.client.form} · Preparer: {ws.client.preparer}</p>
            <div className="mt-3">
              <StatusChecklist stageKey={ret.stageKey} compact />
            </div>
          </div>
          <ul className="divide-y divide-paperdim">
            {fields.map((f) => {
              const active = f.id === selectedId
              return (
                <li key={f.id}>
                  <button
                    onClick={() => {
                      setSelectedId(f.id)
                      setTab(f.state === 'ai' || f.state === 'review' ? 'ai' : 'trace')
                      setShowTraceChain(false)
                    }}
                    className={`flex w-full flex-col items-start gap-1.5 px-5 py-3.5 text-left transition-colors ${
                      active ? 'bg-ledger-dim' : 'hover:bg-paperdim/40'
                    }`}
                  >
                    <span className="text-xs text-inkdim">{f.label}</span>
                    <span className="flex w-full items-center justify-between">
                      <span className="font-mono text-lg text-ink">
                        {typeof f.value === 'number' ? `$${f.value.toLocaleString()}` : f.value}
                      </span>
                      <StateTag state={f.state} compact />
                    </span>
                    {isClient && f.plain && <span className="text-xs text-inkdim">{f.plain}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* RIGHT: persistent context panel, tabs preserve place instead of navigating away */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-paperdim bg-white px-6 py-3">
            <div>
              <p className="text-xs text-inkdim">{selected?.label}</p>
              <p className="font-mono text-2xl text-ink">
                {typeof selected?.value === 'number' ? `$${selected.value.toLocaleString()}` : selected?.value}
              </p>
              {selected?.plain && <p className="mt-0.5 max-w-sm text-sm text-inkdim">{selected.plain}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowTraceChain((s) => !s)}
                className="flex items-center gap-1.5 rounded-sm2 border border-paperdim px-2.5 py-1.5 text-xs text-inkdim hover:border-ledger/40 hover:text-ledger"
              >
                <GitBranch size={13} />
                {showTraceChain ? 'Hide chain' : 'Show full chain'}
              </button>
              <StateTag state={selected?.state} personalize={isClient ? null : firstName(ret.clientName)} />
            </div>
          </div>

          {showTraceChain && selected && (
            <div className="border-b border-paperdim bg-paperdim/20 px-6 py-4">
              <TraceChain formName={`Form ${ws.client.form}`} field={selected} doc={doc} preparer={ws.client.preparer} />
            </div>
          )}

          <div className="flex border-b border-paperdim bg-white px-6">
            {TABS.map((t) => {
              const Icon = t.icon
              const disabled = t.key === 'ai' && !insight
              return (
                <button
                  key={t.key}
                  disabled={disabled}
                  onClick={() => setTab(t.key)}
                  className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm transition-colors ${
                    tab === t.key
                      ? 'border-ledger font-medium text-ledger'
                      : disabled
                      ? 'cursor-not-allowed border-transparent text-locked/50'
                      : 'border-transparent text-inkdim hover:text-ink'
                  }`}
                >
                  <Icon size={14} />
                  {t.label}
                  {t.key === 'discussion' && threadsForField.filter((t2) => !t2.resolved).length > 0 && (
                    <span className="ml-1 rounded-full bg-review-dim px-1.5 text-xs text-review">
                      {threadsForField.filter((t2) => !t2.resolved).length}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
            {selected && tab === 'trace' && (
              <div className="max-w-md">
                {doc ? (
                  <>
                    <DocumentPreview
                      docName={doc.name}
                      region={selected.sourceRegion}
                      pages={doc.pages}
                      page={selected.sourcePage}
                      processing={doc.state === 'processing'}
                      fileUrl={doc.file}
                      hint={selected.box}
                    />
                    {doc.state === 'processing' ? (
                      <div className="mt-4 rounded-sm2 border border-locked/30 bg-locked-dim p-4 text-sm text-locked">
                        This source document is still being read. The value shown is provisional until processing finishes.
                      </div>
                    ) : (
                      <div className="mt-4 rounded-sm2 border border-paperdim bg-paperdim/30 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-inkdim">How we got this number</p>
                        <p className="mt-1.5 text-sm text-ink">{selected.transform}</p>
                        {typeof selected.confidence === 'number' && (
                          <p className="mt-2 text-xs text-ai">Extraction confidence: {Math.round(selected.confidence * 100)}%</p>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center gap-2 rounded-sm2 border border-locked/30 bg-locked-dim p-4 text-locked">
                    <LockIcon size={16} />
                    <p className="text-sm">{selected.transform}</p>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {!isClient && selected.state !== 'verified' && selected.state !== 'locked' && (
                    <button
                      onClick={() => markVerified(selected.id)}
                      className="flex items-center gap-1.5 rounded-sm2 bg-ledger px-3 py-2 text-sm font-medium text-paper hover:bg-ledger-light"
                    >
                      <ShieldCheck size={15} /> Mark as verified
                    </button>
                  )}
                  {selected.state === 'verified' && (
                    <span className="flex items-center gap-1.5 rounded-sm2 border border-verified/30 bg-verified-dim px-3 py-2 text-sm font-medium text-verified">
                      <UserCheck size={15} /> Verified by {ws.client.preparer}
                    </span>
                  )}
                </div>
              </div>
            )}

            {selected && tab === 'ai' && insight && (
              <div className="max-w-md">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-ink">{insight.title}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${INSIGHT_STATUS_META[insight.status].bg} ${INSIGHT_STATUS_META[insight.status].text}`}
                  >
                    {INSIGHT_STATUS_META[insight.status].label}
                  </span>
                </div>

                <div className="mt-2 rounded-sm2 border border-ai/30 bg-ai-dim p-4">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-ai" />
                    <p className="text-xs font-semibold uppercase tracking-wide text-ai">What AI found</p>
                  </div>
                  <p className="mt-2 text-sm text-ink">{insight.message}</p>

                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ai">Why it matters</p>
                  <p className="mt-1 text-sm text-ink">{insight.whyItMatters}</p>

                  <div className="mt-3">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
                      <div className="h-full rounded-full bg-ai" style={{ width: `${insight.confidence * 100}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-ai">{Math.round(insight.confidence * 100)}% confidence</p>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-inkdim">Evidence</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {insight.evidence.map((e, i) => (
                      <li key={i} className="rounded-sm2 border border-paperdim bg-white px-3 py-2 text-sm text-inkdim">
                        {e}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 rounded-sm2 border border-danger/30 bg-danger-dim p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-danger">Potential impact</p>
                  <p className="mt-1 text-sm text-ink">{insight.impact}</p>
                </div>

                <div className="mt-4 rounded-sm2 border border-review/30 bg-review-dim p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-review">Suggested action</p>
                  <p className="mt-1 text-sm text-ink">{insight.suggestedAction}</p>
                </div>

                {!isClient && insight.status !== 'verified' && insight.status !== 'rejected' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => setTab('trace')}
                      className="flex items-center gap-1.5 rounded-sm2 border border-paperdim bg-white px-3 py-2 text-sm font-medium text-inkdim hover:border-ledger/40 hover:text-ledger"
                    >
                      <MapPin size={15} /> Review documents
                    </button>
                    <button
                      onClick={() => dismissInsight(insight.id)}
                      className="flex items-center gap-1.5 rounded-sm2 border border-paperdim bg-white px-3 py-2 text-sm font-medium text-inkdim hover:border-locked/40"
                    >
                      <XCircle size={15} /> Dismiss
                    </button>
                    <button
                      onClick={() => markVerified(selected.id)}
                      className="flex items-center gap-1.5 rounded-sm2 border border-ledger bg-white px-3 py-2 text-sm font-medium text-ledger hover:bg-ledger-dim"
                    >
                      <ShieldCheck size={15} /> Mark as verified
                    </button>
                    <button
                      onClick={askClient}
                      className="flex items-center gap-1.5 rounded-sm2 border border-paperdim bg-white px-3 py-2 text-sm font-medium text-inkdim hover:border-ledger/40 hover:text-ledger"
                    >
                      <MessagesSquare size={15} /> Ask client
                    </button>
                  </div>
                )}
                {insight.status === 'rejected' && (
                  <p className="mt-3 text-xs text-locked">Dismissed by {ws.client.preparer}. Considered not applicable to this return.</p>
                )}
              </div>
            )}

            {selected && tab === 'discussion' && (
              <div className="max-w-md">
                {threadsForField.length === 0 && (
                  <p className="text-sm text-inkdim">No discussion on this item yet.</p>
                )}
                <div className="space-y-4">
                  {threadsForField.map((t) => (
                    <div key={t.id} className="rounded-sm2 border border-paperdim bg-white p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            t.visibility === 'internal' ? 'bg-locked-dim text-locked' : 'bg-ledger-dim text-ledger'
                          }`}
                        >
                          {t.visibility === 'internal' ? 'Internal note' : 'Visible to client'}
                        </span>
                        {t.resolved ? (
                          <span className="flex items-center gap-1 text-xs text-verified">
                            <CheckCircle2 size={12} /> Resolved
                          </span>
                        ) : (
                          <span className="text-xs text-review">
                            {t.owner === 'client'
                              ? `Waiting on ${firstName(ret.clientName)}${t.daysWaiting ? ` · ${t.daysWaiting}d` : ''}`
                              : 'Waiting on preparer'}
                          </span>
                        )}
                      </div>
                      <div className="space-y-2">
                        {t.messages.map((m, i) => (
                          <div key={i}>
                            <p className="text-xs font-medium text-ink">
                              {m.author} <span className="font-normal text-inkdim">· {m.time}</span>
                            </p>
                            <p className="text-sm text-ink">{m.body}</p>
                          </div>
                        ))}
                      </div>
                      {!isClient && !t.resolved && (
                        <button
                          onClick={() => resolveThread(t.id)}
                          className="mt-2 text-xs font-medium text-ledger hover:underline"
                        >
                          Resolve discussion
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-sm2 border border-paperdim bg-white p-3">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={isClient ? 'Reply to your preparer...' : 'Add a note...'}
                    rows={3}
                    className="w-full resize-none rounded-sm2 border border-paperdim p-2 text-sm outline-none focus:border-ledger"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    {!isClient ? (
                      <div className="flex gap-1 text-xs">
                        <button
                          onClick={() => setDraftVisibility('internal')}
                          className={`rounded-full px-2 py-1 ${
                            draftVisibility === 'internal' ? 'bg-locked text-paper' : 'bg-locked-dim text-locked'
                          }`}
                        >
                          Internal only
                        </button>
                        <button
                          onClick={() => setDraftVisibility('client')}
                          className={`rounded-full px-2 py-1 ${
                            draftVisibility === 'client' ? 'bg-ledger text-paper' : 'bg-ledger-dim text-ledger'
                          }`}
                        >
                          Visible to client
                        </button>
                      </div>
                    ) : (
                      <span />
                    )}
                    <button
                      onClick={sendMessage}
                      className="flex items-center gap-1.5 rounded-sm2 bg-ledger px-3 py-1.5 text-sm font-medium text-paper hover:bg-ledger-light"
                    >
                      <Send size={13} /> Send
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
