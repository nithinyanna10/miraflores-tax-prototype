'use client'
import { Loader2, Sparkle } from 'lucide-react'

// When a genuine (synthetic, fictional) source PDF exists, it is embedded
// directly and clearly badged as such. Only documents without a real file
// fall back to the stylized placeholder page with a simulated highlight —
// see README for exactly which documents are which.
export function DocumentPreview({ docName, region, pages = 1, page = 1, processing = false, fileUrl = null, hint = null }) {
  if (fileUrl && !processing) {
    return (
      <div className="rounded-sm2 border border-paperdim bg-paperdim/40 p-3">
        <div className="flex items-center justify-between text-xs text-inkdim">
          <span className="font-medium text-ink">{docName}</span>
          <span className="flex items-center gap-1 rounded-full bg-ai-dim px-2 py-0.5 font-medium text-ai">
            <Sparkle size={11} /> Synthetic PDF
          </span>
        </div>
        {hint && (
          <p className="mt-1.5 text-xs text-inkdim">
            Look for <span className="font-medium text-ink">{hint}</span> on this page.
          </p>
        )}
        <div className="relative mt-2 aspect-[8.5/11] w-full overflow-hidden rounded-sm2 border border-paperdim bg-white shadow-inner">
          <iframe src={`${fileUrl}#toolbar=0&navpanes=0`} title={docName} className="h-full w-full" />
        </div>
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 block text-center text-xs font-medium text-ledger hover:underline"
        >
          Open full size ↗
        </a>
      </div>
    )
  }

  return (
    <div className="rounded-sm2 border border-paperdim bg-paperdim/40 p-3">
      <div className="flex items-center justify-between text-xs text-inkdim">
        <span className="font-medium text-ink">{docName}</span>
        <span>
          Page {page} of {pages}
        </span>
      </div>
      <div className="relative mt-2 aspect-[8.5/11] w-full rounded-sm2 border border-paperdim bg-white shadow-inner">
        {/* fake text lines — used only when no real source file exists */}
        <div className={`space-y-2.5 p-5 ${processing ? 'opacity-30' : ''}`}>
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="h-2 rounded bg-paperdim" style={{ width: `${65 + ((i * 13) % 30)}%` }} />
          ))}
        </div>
        {region && !processing && (
          <div
            className="absolute animate-[pulse_2s_ease-in-out_1] rounded-sm border-2 border-ai bg-ai/10"
            style={{
              left: `${region.x}%`,
              top: `${region.y}%`,
              width: `${region.w}%`,
              height: `${region.h}%`,
            }}
          />
        )}
        {processing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-locked">
            <Loader2 size={20} className="animate-spin" />
            <p className="text-xs">Still reading this document</p>
          </div>
        )}
      </div>
    </div>
  )
}
