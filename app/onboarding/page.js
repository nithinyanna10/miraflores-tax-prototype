'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/AppShell'
import { useApp } from '@/lib/store'
import { usePersistedState } from '@/lib/usePersistedState'
import { ONBOARDING_CLIENT } from '@/lib/mockData'
import { CheckCircle2, Circle, Clock3, Upload, HelpCircle, ArrowRight, PartyPopper, FileText } from 'lucide-react'

const TASK_META = {
  done: { label: 'Done', icon: CheckCircle2, text: 'text-verified', bg: 'bg-verified-dim' },
  in_progress: { label: 'In progress', icon: Clock3, text: 'text-review', bg: 'bg-review-dim' },
  uploading: { label: 'Uploading…', icon: Clock3, text: 'text-review', bg: 'bg-review-dim' },
  pending: { label: 'Not started', icon: Circle, text: 'text-locked', bg: 'bg-locked-dim' },
}

const UPLOAD_MS = 1300
const UPLOAD_DONE_BEAT_MS = 250

function StatusChip({ status }) {
  const meta = TASK_META[status]
  const Icon = meta.icon
  return (
    <span className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${meta.bg} ${meta.text}`}>
      <Icon size={12} /> {meta.label}
    </span>
  )
}

export default function OnboardingPage() {
  const { setRole, showToast } = useApp()
  const router = useRouter()
  // Persisted so onboarding progress survives a refresh instead of
  // resetting to the mock starting state every load.
  const [tasks, setTasks] = usePersistedState('mf_onboarding_tasks', ONBOARDING_CLIENT.tasks)
  const [questions, setQuestions] = usePersistedState('mf_onboarding_questions', ONBOARDING_CLIENT.questionnaire)

  // Upload flow: only one task's panel open at a time.
  const [openUploadId, setOpenUploadId] = useState(null)
  const [uploadPhase, setUploadPhase] = useState('idle') // idle | picked | uploading
  const [uploadProgress, setUploadProgress] = useState(0)
  const uploadTimer = useRef(null) // setTimeout handle (picked-delay, done-beat)
  const uploadFrame = useRef(null) // requestAnimationFrame handle for the progress tick
  const uploadStart = useRef(null) // Date.now() when the fill animation started

  // Questionnaire flow: one question at a time, with a brief confirmation before advancing.
  const [justAnswered, setJustAnswered] = useState(null) // { id, answer }
  const advanceTimer = useRef(null)

  function cancelUpload() {
    clearTimeout(uploadTimer.current)
    if (uploadFrame.current != null) cancelAnimationFrame(uploadFrame.current)
    uploadFrame.current = null
  }

  useEffect(() => {
    return () => {
      cancelUpload()
      clearTimeout(advanceTimer.current)
    }
  }, [])

  const answeredCount = questions.filter((q) => q.answer).length
  const questionnaireStatus = answeredCount === 0 ? 'pending' : answeredCount === questions.length ? 'done' : 'in_progress'

  const displayTasks = useMemo(
    () => [...tasks, { id: 'ob-questions', type: 'questionnaire', title: 'Answer a few quick questions about your year', status: questionnaireStatus }],
    [tasks, questionnaireStatus]
  )

  const fullySetUp = displayTasks.every((t) => t.status === 'done')
  const primaryTask = useMemo(() => displayTasks.find((t) => t.status !== 'done') || null, [displayTasks])

  // Shared by "open/close this task's panel" and "jump to a different task's
  // panel" — always cancels whatever upload animation is in flight first, so
  // two panels can never drive the same progress state at once.
  function resetUploadPanel(taskId) {
    cancelUpload()
    setOpenUploadId(taskId)
    setUploadPhase('idle')
    setUploadProgress(0)
  }

  function openUploadPanel(taskId) {
    resetUploadPanel(openUploadId === taskId ? null : taskId)
  }

  function chooseSampleFile(task) {
    setUploadPhase('picked')
    setUploadProgress(0)
    uploadTimer.current = setTimeout(() => {
      setUploadPhase('uploading')
      uploadStart.current = Date.now()

      const tick = () => {
        const elapsed = Date.now() - uploadStart.current
        const pct = Math.min(100, (elapsed / UPLOAD_MS) * 100)
        setUploadProgress(pct)

        if (pct < 100) {
          uploadFrame.current = requestAnimationFrame(tick)
          return
        }
        uploadFrame.current = null
        // Hold at 100% for a beat so it's actually visible before collapsing.
        uploadTimer.current = setTimeout(() => {
          setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: 'done', fileName: task.sampleFileName } : t)))
          setOpenUploadId(null)
          setUploadPhase('idle')
          setUploadProgress(0)
          showToast('Uploaded')
        }, UPLOAD_DONE_BEAT_MS)
      }
      uploadFrame.current = requestAnimationFrame(tick)
    }, 400)
  }

  function answerQuestion(id, answer) {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, answer } : q)))
    setJustAnswered({ id, answer })
    clearTimeout(advanceTimer.current)
    advanceTimer.current = setTimeout(() => setJustAnswered(null), 900)
    showToast('Saved')
  }

  function skipConfirmation() {
    clearTimeout(advanceTimer.current)
    setJustAnswered(null)
  }

  function goToPrimary() {
    if (!primaryTask) return
    if (primaryTask.type === 'questionnaire') {
      document.getElementById('questionnaire-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else {
      resetUploadPanel(primaryTask.id)
      document.getElementById(`task-${primaryTask.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  function seeComparison() {
    setRole('client')
    router.push('/client')
  }

  const unanswered = questions.filter((q) => !q.answer)
  const currentQuestion = justAnswered ? questions.find((q) => q.id === justAnswered.id) : unanswered[0]
  const currentQuestionNumber = currentQuestion ? questions.findIndex((q) => q.id === currentQuestion.id) + 1 : questions.length

  return (
    <AppShell trail={[{ label: 'Home' }]}>
      <div className="mx-auto max-w-2xl px-6 py-10">
        <p className="text-xs uppercase tracking-[0.2em] text-inkdim">Welcome to MiraFlores, {ONBOARDING_CLIENT.name.split(' ')[0]}</p>
        <h1 className="mt-2 font-display text-3xl italic text-ink">Let’s get your 2025 return started.</h1>
        <p className="mt-2 text-sm text-inkdim">
          Nothing has been prepared yet, there’s no return to review, no documents to browse. Just three things to
          take care of first.
        </p>

        {!fullySetUp && primaryTask && (
          <div className="mt-6 rounded-sm2 border-2 border-ledger bg-ledger-dim p-6 shadow-pop">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ledger">
              <HelpCircle size={14} /> Do this next
            </p>
            <p className="mt-2 text-lg font-medium text-ink">{primaryTask.title}</p>
            <button
              onClick={goToPrimary}
              className="mt-4 inline-flex items-center gap-2 rounded-sm2 bg-ledger px-4 py-2.5 text-sm font-medium text-paper hover:bg-ledger-light"
            >
              {primaryTask.status === 'pending' ? 'Get started' : 'Continue'} <ArrowRight size={16} />
            </button>
          </div>
        )}

        {fullySetUp && (
          <div className="mt-6 rounded-sm2 border border-verified/30 bg-verified-dim p-6">
            <p className="flex items-center gap-2 font-medium text-verified">
              <PartyPopper size={18} /> You’re all set up
            </p>
            <p className="mt-1 text-sm text-ink">
              Your preparer will begin working on your return. We’ll let you know the moment anything needs your
              attention.
            </p>
            <button onClick={seeComparison} className="mt-4 flex items-center gap-1.5 text-sm font-medium text-ledger hover:underline">
              See what your homepage looks like once things are underway <ArrowRight size={14} />
            </button>
          </div>
        )}

        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-inkdim">Getting started</h2>
          <div className="mt-3 divide-y divide-paperdim rounded-sm2 border border-paperdim bg-white shadow-panel">
            {tasks.map((t) => {
              const isOpen = openUploadId === t.id
              const rowStatus = isOpen && uploadPhase === 'uploading' ? 'uploading' : t.status
              return (
                <div key={t.id} id={`task-${t.id}`}>
                  <button
                    onClick={() => openUploadPanel(t.id)}
                    disabled={t.status === 'done'}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-paperdim/30 disabled:cursor-default disabled:hover:bg-transparent"
                  >
                    <div className="flex items-center gap-3">
                      <Upload size={16} className="text-inkdim" />
                      <div>
                        <div className={t.status === 'done' ? 'text-inkdim line-through' : 'text-ink'}>{t.title}</div>
                        {t.status === 'done' && t.fileName && (
                          <div className="mt-0.5 flex items-center gap-1 text-xs text-inkdim no-underline">
                            <FileText size={11} /> {t.fileName}
                          </div>
                        )}
                      </div>
                    </div>
                    <StatusChip status={rowStatus} />
                  </button>

                  {isOpen && (
                    <div className="border-t border-paperdim bg-paperdim/20 px-4 py-4">
                      {uploadPhase === 'idle' && (
                        <div className="flex flex-col items-center gap-2 rounded-sm2 border-2 border-dashed border-inkdim/30 bg-white px-4 py-8 text-center">
                          <Upload size={20} className="text-inkdim" />
                          <p className="text-sm text-inkdim">Drag a file here, or</p>
                          <button
                            onClick={() => chooseSampleFile(t)}
                            className="mt-1 rounded-sm2 bg-ledger px-3 py-1.5 text-xs font-medium text-paper hover:bg-ledger-light"
                          >
                            Choose a sample file
                          </button>
                        </div>
                      )}

                      {(uploadPhase === 'picked' || uploadPhase === 'uploading') && (
                        <div className="rounded-sm2 border border-paperdim bg-white px-4 py-4">
                          <div className="flex items-center gap-2 text-sm text-ink">
                            <FileText size={14} className="text-inkdim" /> {t.sampleFileName}
                          </div>
                          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-paperdim">
                            <div
                              className="h-full rounded-full bg-ledger transition-[width] duration-75 ease-linear"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}

            <button
              onClick={() => document.getElementById('questionnaire-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              disabled={questionnaireStatus === 'done'}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-paperdim/30 disabled:cursor-default disabled:hover:bg-transparent"
            >
              <span className={questionnaireStatus === 'done' ? 'text-inkdim line-through' : 'text-ink'}>
                Answer a few quick questions about your year
              </span>
              <StatusChip status={questionnaireStatus} />
            </button>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-inkdim">A few quick questions</h2>
          <p className="mt-1 text-sm text-inkdim">These help us know what to look for before we start preparing your return.</p>

          <div className="mt-3 rounded-sm2 border border-paperdim bg-white p-5 shadow-panel">
            {currentQuestion ? (
              <>
                <p className="text-xs font-medium uppercase tracking-wide text-inkdim">
                  Question {currentQuestionNumber} of {questions.length}
                </p>
                <p className="mt-2 text-base text-ink">{currentQuestion.text}</p>

                {justAnswered && justAnswered.id === currentQuestion.id ? (
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-sm font-medium text-verified">
                      <CheckCircle2 size={15} /> Got it — {justAnswered.answer === 'yes' ? 'Yes' : 'No'}
                    </span>
                    {unanswered.length > 0 && (
                      <button onClick={skipConfirmation} className="flex items-center gap-1 text-sm font-medium text-ledger hover:underline">
                        Next <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => answerQuestion(currentQuestion.id, 'yes')}
                      className="rounded-sm2 border border-ledger/30 bg-ledger-dim px-4 py-1.5 text-sm font-medium text-ledger hover:bg-ledger/10"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => answerQuestion(currentQuestion.id, 'no')}
                      className="rounded-sm2 border border-paperdim bg-paperdim/30 px-4 py-1.5 text-sm font-medium text-inkdim hover:bg-paperdim/60"
                    >
                      No
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="flex items-center gap-1.5 text-sm font-medium text-verified">
                  <CheckCircle2 size={15} /> All questions answered
                </p>
                <div className="mt-3 divide-y divide-paperdim">
                  {questions.map((q) => (
                    <div key={q.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span className="text-inkdim">{q.text}</span>
                      <span className="shrink-0 font-medium text-ink">{q.answer === 'yes' ? 'Yes' : 'No'}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  )
}
