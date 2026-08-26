'use client'
import { X } from 'lucide-react'
import { DocumentPreview } from '@/components/DocumentPreview'
import { StateTag } from '@/components/StateTag'
import { getWorkspace } from '@/lib/mockData'

export function DocumentDetailPanel({ doc, onClose }) {
  if (!doc) return null
  const ws = getWorkspace(doc.returnId)
  const usedIn = ws.fields.filter((f) => f.sourceDocId === doc.id)

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button aria-label="Close" onClick={onClose} className="flex-1 bg-ink/20" />
      <div className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-paperdim bg-paper p-5 shadow-pop scrollbar-thin">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-display text-lg italic text-ink">{doc.name}</p>
            <p className="text-xs text-inkdim">
              {doc.pages} page{doc.pages === 1 ? '' : 's'} · Uploaded {doc.uploadedAt}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1 text-inkdim hover:bg-paperdim hover:text-ink">
            <X size={18} />
          </button>
        </div>

        <div className="mt-3">
          <StateTag state={doc.state} document />
        </div>

        <div className="mt-4">
          <DocumentPreview
            docName={doc.name}
            region={usedIn[0]?.sourceRegion}
            pages={doc.pages}
            page={usedIn[0]?.sourcePage || 1}
            processing={doc.state === 'processing'}
            fileUrl={doc.file}
            hint={usedIn[0]?.box}
          />
        </div>

        {doc.state === 'processing' && (
          <div className="mt-4 rounded-sm2 border border-locked/30 bg-locked-dim p-3 text-sm text-locked">
            This document is still being read. It usually finishes within a few minutes, no action needed yet.
          </div>
        )}

        {doc.issue && (
          <div className="mt-4 rounded-sm2 border border-review/30 bg-review-dim p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-review">Needs attention</p>
            <p className="mt-1 text-sm text-ink">{doc.issue}</p>
          </div>
        )}

        {usedIn.length > 0 ? (
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-inkdim">Used in your return</p>
            <p className="mt-1 text-sm text-inkdim">This document supports:</p>
            <ul className="mt-2 space-y-2">
              {usedIn.map((f) => (
                <li key={f.id} className="rounded-sm2 border border-paperdim bg-white p-3">
                  <p className="text-sm font-medium text-ink">{f.label}</p>
                  <p className="font-mono text-sm text-ink">
                    {typeof f.value === 'number' ? `$${f.value.toLocaleString()}` : f.value}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-5 rounded-sm2 border border-dashed border-paperdim p-3 text-sm text-inkdim">
            Not yet linked to a specific line on your return.
          </div>
        )}

        {doc.state === 'locked' && (
          <p className="mt-4 text-xs text-locked">Finalized. No further changes expected to this document.</p>
        )}
      </div>
    </div>
  )
}
