'use client'
import { useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { StateTag } from '@/components/StateTag'
import { DocumentDetailPanel } from '@/components/DocumentDetailPanel'
import { useApp } from '@/lib/store'
import { BULK_DOCUMENTS, DOCUMENTS_FOCUS, RETURNS, getReturn, REQUESTED_DOCUMENTS, FOCUS_RETURN_ID, SOFIA_RETURN_ID } from '@/lib/mockData'
import { Search, LayoutList, FolderTree } from 'lucide-react'

const CATEGORIES = ['All', 'Income', 'Deductions', 'Business Expense', 'Prior Year', 'Correspondence', 'Identity']
const STATUSES = ['All', 'ai', 'verified', 'review', 'locked', 'processing']
const STATUS_LABEL = { ai: 'Reviewing', verified: 'Verified', review: 'Needs attention', locked: 'Locked / finalized', processing: 'Processing' }

export default function DocumentLibrary() {
  const { role, docFilters, setDocFilters } = useApp()
  const isClient = role === 'client'
  const params = useParams()
  // dual viewing her own return's documents (from /client) is a personal
  // view same as a client's — dual viewing any other return's documents
  // (from the firm-wide dashboard, in preparer capacity) is not.
  const scopedToViewer = isClient || (role === 'dual' && params.id === SOFIA_RETURN_ID)
  const viewerReturnId = isClient ? FOCUS_RETURN_ID : SOFIA_RETURN_ID
  const searchParams = useSearchParams()
  const presetClient = searchParams.get('client')
  const [openDoc, setOpenDoc] = useState(null)

  const [grouped, setGrouped] = useState(true)
  const [visibleCount, setVisibleCount] = useState(60)
  const [sort, setSort] = useState('recent')

  useEffect(() => {
    if (presetClient) {
      setDocFilters((f) => ({ ...f, clientId: presetClient }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetClient])

  const allDocs = useMemo(() => [...DOCUMENTS_FOCUS, ...BULK_DOCUMENTS], [])
  // A client (or dual viewing her own return) can't be handed a "show all
  // clients" dropdown, so their filter is locked to their own return
  // regardless of whatever docFilters.clientId happens to hold.
  const effectiveClientId = scopedToViewer ? viewerReturnId : docFilters.clientId

  const filtered = useMemo(() => {
    let list = allDocs.filter((d) => {
      const matchQuery = d.name.toLowerCase().includes(docFilters.query.toLowerCase())
      const matchCat = docFilters.category === 'All' || d.category === docFilters.category
      const matchStatus = docFilters.status === 'All' || d.state === docFilters.status
      const matchClient = effectiveClientId === 'All' || d.returnId === effectiveClientId
      return matchQuery && matchCat && matchStatus && matchClient
    })
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [allDocs, docFilters, effectiveClientId, sort])

  const grouping = useMemo(() => {
    const map = {}
    filtered.slice(0, visibleCount).forEach((d) => {
      map[d.category] = map[d.category] || []
      map[d.category].push(d)
    })
    return map
  }, [filtered, visibleCount])

  const ret = getReturn(params.id)
  const filterClient = effectiveClientId !== 'All' ? getReturn(effectiveClientId) : null
  const missing = filterClient ? REQUESTED_DOCUMENTS[filterClient.id] : null

  const trail = scopedToViewer
    ? [{ label: 'Home', href: '/client' }, { label: 'My documents' }]
    : [
        { label: 'Dashboard', href: '/dashboard' },
        { label: filterClient ? filterClient.clientName : ret.clientName, href: `/return/${ret.id}` },
        { label: 'Documents' },
      ]

  return (
    <AppShell trail={trail}>
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-2xl italic text-ink">{scopedToViewer ? 'Your documents' : 'Document library'}</h1>
            <p className="mt-1 text-sm text-inkdim">
              {filtered.length.toLocaleString()} document{filtered.length === 1 ? '' : 's'}
              {filterClient ? ` for ${filterClient.clientName}` : ' across every return this firm holds'}.
              {scopedToViewer && ' Showing only what relates to your return.'}
            </p>
          </div>
          <button
            onClick={() => setGrouped((g) => !g)}
            className="flex items-center gap-1.5 rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5 text-sm text-inkdim hover:border-ledger/40"
          >
            {grouped ? <LayoutList size={14} /> : <FolderTree size={14} />}
            {grouped ? 'Flat view' : 'Group by category'}
          </button>
        </div>

        {missing && (
          <div className="mt-4 rounded-sm2 border border-review/30 bg-review-dim p-3 text-sm">
            <p className="font-medium text-review">Still waiting on:</p>
            <ul className="mt-1 list-inside list-disc text-ink">
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5">
            <Search size={14} className="text-inkdim" />
            <input
              value={docFilters.query}
              onChange={(e) => {
                setDocFilters((f) => ({ ...f, query: e.target.value }))
                setVisibleCount(60)
              }}
              placeholder="Search documents..."
              className="w-52 bg-transparent text-sm outline-none placeholder:text-locked"
            />
          </div>

          {!scopedToViewer && (
            <select
              value={docFilters.clientId}
              onChange={(e) => setDocFilters((f) => ({ ...f, clientId: e.target.value }))}
              className="rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5 text-xs text-inkdim outline-none"
            >
              <option value="All">All clients</option>
              {RETURNS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.clientName}
                </option>
              ))}
            </select>
          )}

          <select
            value={docFilters.status}
            onChange={(e) => setDocFilters((f) => ({ ...f, status: e.target.value }))}
            className="rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5 text-xs text-inkdim outline-none"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'All' ? 'Any status' : STATUS_LABEL[s]}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5 text-xs text-inkdim outline-none"
          >
            <option value="recent">Sort: most recent</option>
            <option value="name">Sort: name (A–Z)</option>
          </select>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setDocFilters((f) => ({ ...f, category: c }))
                  setVisibleCount(60)
                }}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  docFilters.category === c
                    ? 'bg-ledger text-paper'
                    : 'border border-paperdim bg-white text-inkdim hover:border-ledger/40'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-6">
          {filtered.length === 0 && (
            <div className="rounded-sm2 border border-dashed border-paperdim bg-white p-8 text-center text-inkdim">
              No documents match these filters. Try clearing the search or picking a different category.
            </div>
          )}
          {grouped
            ? Object.entries(grouping).map(([cat, docs]) => (
                <div key={cat}>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-inkdim">
                    {cat} <span className="text-locked">({docs.length})</span>
                  </p>
                  <DocTable docs={docs} onOpen={setOpenDoc} />
                </div>
              ))
            : filtered.length > 0 && <DocTable docs={filtered.slice(0, visibleCount)} onOpen={setOpenDoc} />}
        </div>

        {visibleCount < filtered.length && (
          <button
            onClick={() => setVisibleCount((v) => v + 60)}
            className="mt-5 w-full rounded-sm2 border border-dashed border-paperdim py-2.5 text-sm text-inkdim hover:border-ledger/40 hover:text-ledger"
          >
            Load {Math.min(60, filtered.length - visibleCount)} more of {filtered.length - visibleCount} remaining
          </button>
        )}
      </div>

      {openDoc && <DocumentDetailPanel doc={openDoc} onClose={() => setOpenDoc(null)} />}
    </AppShell>
  )
}

function DocTable({ docs, onOpen }) {
  return (
    <div className="overflow-hidden rounded-sm2 border border-paperdim bg-white shadow-panel">
      <table className="w-full text-sm">
        <tbody>
          {docs.map((d) => (
            <tr
              key={d.id}
              onClick={() => onOpen(d)}
              className="cursor-pointer border-b border-paperdim last:border-0 hover:bg-paperdim/30"
            >
              <td className="px-4 py-2.5">
                <p className="font-medium text-ink">{d.name}</p>
                {d.issue && <p className="mt-0.5 text-xs text-review">{d.issue}</p>}
              </td>
              <td className="px-4 py-2.5 text-inkdim">{d.clientName || ''}</td>
              <td className="px-4 py-2.5 text-inkdim">{d.pages} pg</td>
              <td className="px-4 py-2.5 text-inkdim">{d.uploadedAt}</td>
              <td className="px-4 py-2.5 text-right">
                <StateTag state={d.state} document />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
