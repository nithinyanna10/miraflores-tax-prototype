'use client'
import { CheckCircle2, Circle } from 'lucide-react'
import { STAGE_DETAIL } from '@/lib/mockData'

export function StatusChecklist({ stageKey, compact = false }) {
  const detail = STAGE_DETAIL[stageKey] || STAGE_DETAIL.intake
  return (
    <div className={compact ? '' : 'rounded-sm2 border border-paperdim bg-white p-4 shadow-panel'}>
      <ol className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${compact ? '' : 'mb-3'}`}>
        {detail.steps.map((label, i) => {
          const done = i < detail.doneCount
          const current = i === detail.doneCount
          return (
            <li key={label} className="flex items-center gap-1.5 text-sm">
              {done ? (
                <CheckCircle2 size={15} className="text-verified" />
              ) : current ? (
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-ledger">
                  <span className="h-1.5 w-1.5 rounded-full bg-paper" />
                </span>
              ) : (
                <Circle size={15} className="text-locked" />
              )}
              <span className={done ? 'text-inkdim' : current ? 'font-medium text-ink' : 'text-locked'}>{label}</span>
            </li>
          )
        })}
      </ol>
      {!compact && (
        <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-paperdim pt-3 text-sm">
          <p>
            <span className="text-inkdim">Current owner: </span>
            <span className="font-medium text-ink">{detail.owner}</span>
          </p>
          <p>
            <span className="text-inkdim">Next action: </span>
            <span className="font-medium text-ink">{detail.nextAction}</span>
          </p>
          <p>
            <span className="text-inkdim">Blocking issue: </span>
            <span className={`font-medium ${detail.blocking ? 'text-review' : 'text-verified'}`}>
              {detail.blocking || 'None'}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
