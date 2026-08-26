'use client'
import { useApp } from '@/lib/store'
import { CheckCircle2 } from 'lucide-react'

export function Toast() {
  const { toast } = useApp()
  if (!toast) return null
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <div className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper shadow-pop">
        <CheckCircle2 size={15} className="text-verified" />
        {toast}
      </div>
    </div>
  )
}
