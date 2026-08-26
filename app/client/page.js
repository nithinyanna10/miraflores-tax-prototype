'use client'
import Link from 'next/link'
import { AppShell } from '@/components/AppShell'
import { useApp } from '@/lib/store'
import { STAGES, STAGE_DETAIL, FOCUS_RETURN_ID, SOFIA_RETURN_ID, PERCENT_COMPLETE, firstName, getReturn, getWorkspace } from '@/lib/mockData'
import { ArrowRight, Upload, CheckCircle2, HelpCircle } from 'lucide-react'

export default function ClientHomePage() {
  const { identity, role } = useApp()
  // dual = Sofia viewing her own return, not Dana's — a different return
  // entirely, or "her work" and "her personal return" would be identical.
  const returnId = role === 'dual' ? SOFIA_RETURN_ID : FOCUS_RETURN_ID
  const greetingName = firstName(identity.name)
  const ws = getWorkspace(returnId)
  const currentStage = getReturn(returnId).stageKey
  const stageIdx = STAGES.findIndex((s) => s.key === currentStage)
  const myOpenTask = ws.tasks.find((t) => t.owner === 'client')
  const detail = STAGE_DETAIL[currentStage]
  const verifiedDocCount = ws.documents.filter((d) => d.state === 'verified').length

  return (
    <AppShell trail={[{ label: 'Home' }]}>
      <div className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-xs uppercase tracking-[0.2em] text-inkdim">
          Good morning, {greetingName}
          {role === 'dual' && ' — this is your personal return'}
        </p>
        <h1 className="mt-2 font-display text-3xl italic text-ink">
          Your 2025 tax return is {PERCENT_COMPLETE[returnId]}% complete.
        </h1>

        {/* The primary action is visually dominant, not just another list item */}
        {myOpenTask ? (
          <div className="mt-6 rounded-sm2 border-2 border-review bg-review-dim p-6 shadow-pop">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-review">
              <HelpCircle size={14} /> Your preparer has one question for you
            </p>
            <p className="mt-2 text-lg font-medium text-ink">{myOpenTask.title}</p>
            <Link
              href={`/return/${returnId}?tab=discussion&field=${myOpenTask.fieldId}`}
              className="mt-4 inline-flex items-center gap-2 rounded-sm2 bg-ledger px-4 py-2.5 text-sm font-medium text-paper hover:bg-ledger-light"
            >
              Answer question <ArrowRight size={16} />
            </Link>
            <p className="mt-3 text-sm text-review">Your return can\u2019t move forward until this is confirmed.</p>
          </div>
        ) : (
          <div className="mt-6 rounded-sm2 border border-verified/30 bg-verified-dim p-6">
            <p className="flex items-center gap-2 font-medium text-verified">
              <CheckCircle2 size={18} /> You\u2019re all caught up
            </p>
            <p className="mt-1 text-sm text-ink">Nothing needed from you right now. We\u2019ll reach out if that changes.</p>
          </div>
        )}

        {/* Progress, in plain language, distinguishing who owns each step */}
        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-inkdim">Where your return stands</h2>
          <ol className="mt-4 space-y-3">
            {STAGES.map((s, i) => {
              const done = i < stageIdx
              const current = i === stageIdx
              const stepDetail = STAGE_DETAIL[s.key]
              const ownedByClient = stepDetail?.owner === 'Client'
              return (
                <li key={s.key} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                      done
                        ? 'bg-verified text-paper'
                        : current
                        ? ownedByClient
                          ? 'bg-review text-paper'
                          : 'bg-ledger text-paper'
                        : 'bg-paperdim text-locked'
                    }`}
                  >
                    {done ? <CheckCircle2 size={14} /> : i + 1}
                  </span>
                  <div>
                    <span className={current ? 'font-medium text-ink' : done ? 'text-inkdim' : 'text-locked'}>
                      {s.client}
                    </span>
                    {current && (
                      <p className="mt-0.5 text-sm text-inkdim">{stepDetail?.nextAction}.</p>
                    )}
                  </div>
                  {current && (
                    <span
                      className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                        ownedByClient ? 'bg-review-dim text-review' : 'bg-ledger-dim text-ledger'
                      }`}
                    >
                      {ownedByClient ? 'Waiting on you' : 'Waiting on your preparer'}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        {/* Deferred until relevant — no document upload noise once everything's in */}
        <section className="mt-10 rounded-sm2 border border-paperdim bg-white p-5 shadow-panel">
          <div className="flex items-center gap-2">
            <Upload size={16} className="text-inkdim" />
            <h3 className="font-medium text-ink">Documents</h3>
          </div>
          <p className="mt-1 text-sm text-inkdim">
            {verifiedDocCount} of {ws.documents.length} documents are verified.
            {verifiedDocCount < ws.documents.length && ` ${ws.documents.length - verifiedDocCount} still need a quick look from your preparer.`}
          </p>
          <Link href={`/return/${returnId}/documents`} className="mt-2 inline-block text-sm font-medium text-ledger hover:underline">
            View my documents →
          </Link>
        </section>
      </div>
    </AppShell>
  )
}
