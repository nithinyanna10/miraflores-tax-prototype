'use client'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { DocumentPreview } from '@/components/DocumentPreview'

export function TraceChain({ formName, field, doc, preparer }) {
  const [active, setActive] = useState('value')

  const steps = [
    { key: 'form', label: formName, detail: 'The tax form this figure ultimately appears on.' },
    { key: 'line', label: field.label, detail: field.plain || 'The specific line this value fills in.' },
    {
      key: 'value',
      label: typeof field.value === 'number' ? `$${field.value.toLocaleString()}` : field.value,
      mono: true,
      detail: field.transform,
    },
    doc && { key: 'doc', label: doc.name, detail: `Uploaded ${doc.uploadedAt}. This is the original source document.` },
    doc && {
      key: 'page',
      label: `Page ${field.sourcePage}${field.box ? ` · ${field.box}` : ''}`,
      detail: 'The exact page and box the value was read from.',
    },
    typeof field.confidence === 'number' && {
      key: 'confidence',
      label: `AI extracted · ${Math.round(field.confidence * 100)}% confidence`,
      tone: 'text-ai',
      detail:
        field.confidence >= 0.9
          ? 'High confidence: the value matched the source exactly.'
          : 'Lower confidence: worth a second look before relying on this figure.',
    },
    {
      key: 'verified',
      label:
        field.state === 'verified' ? `Verified by ${preparer || 'your preparer'}` : field.state === 'locked' ? 'Locked after sign-off' : 'Not yet verified',
      tone: field.state === 'verified' ? 'text-verified' : field.state === 'locked' ? 'text-locked' : 'text-review',
      detail:
        field.state === 'verified'
          ? 'A preparer has confirmed this figure against its source.'
          : field.state === 'locked'
          ? 'This value can no longer change without reopening the section.'
          : 'AI proposed this figure. A preparer still needs to confirm it.',
    },
  ].filter(Boolean)

  const activeStep = steps.find((s) => s.key === active) || steps[0]

  return (
    <div>
      <div className="text-sm">
        {steps.map((s, i) => (
          <div key={s.key} className="flex flex-col items-start">
            <button
              onClick={() => setActive(s.key)}
              className={`rounded-sm2 border px-3 py-1.5 text-left shadow-panel transition-colors ${
                active === s.key ? 'border-ledger bg-ledger-dim' : 'border-paperdim bg-white hover:border-ledger/40'
              } ${s.mono ? 'font-mono font-medium' : ''} ${s.tone || 'text-ink'}`}
            >
              {s.label}
            </button>
            {i < steps.length - 1 && <ChevronDown size={14} className="my-1 ml-3 text-locked" />}
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-sm2 border border-paperdim bg-paperdim/30 p-3">
        <p className="text-sm text-ink">{activeStep.detail}</p>
        {active === 'doc' && doc && (
          <div className="mt-3 max-w-xs">
            <DocumentPreview docName={doc.name} region={field.sourceRegion} pages={doc.pages} page={field.sourcePage} fileUrl={doc.file} hint={field.box} />
          </div>
        )}
      </div>
    </div>
  )
}
