'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useApp } from '@/lib/store'
import { ChevronRight, LayoutGrid, FileStack, LogOut, Home, FileText, ChevronDown } from 'lucide-react'
import { useState, useEffect } from 'react'
import { FOCUS_RETURN_ID } from '@/lib/mockData'
import { Toast } from '@/components/Toast'

const NAV = {
  preparer: [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
    { href: `/return/${FOCUS_RETURN_ID}`, label: 'Return workspace', icon: FileText },
    { href: `/return/${FOCUS_RETURN_ID}/documents`, label: 'Document library', icon: FileStack },
  ],
  client: [
    { href: '/client', label: 'Home', icon: Home },
    { href: `/return/${FOCUS_RETURN_ID}`, label: 'My return', icon: FileText },
    { href: `/return/${FOCUS_RETURN_ID}/documents`, label: 'My documents', icon: FileStack },
  ],
  newclient: [{ href: '/onboarding', label: 'Home', icon: Home }],
  dual: [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
    { href: `/return/${FOCUS_RETURN_ID}`, label: 'Return workspace', icon: FileText },
    { href: '/client', label: 'My personal return', icon: Home },
  ],
}

export function Breadcrumbs({ trail }) {
  return (
    <nav className="flex items-center gap-1.5 text-sm text-inkdim">
      {trail.map((t, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={13} className="text-locked" />}
          {t.href ? (
            <Link href={t.href} className="hover:text-ink transition-colors">
              {t.label}
            </Link>
          ) : (
            <span className="text-ink font-medium">{t.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

function RoleSwitcher() {
  const { role, setRole, identity, identities, logout } = useApp()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-sm2 border border-paperdim bg-white px-2.5 py-1.5 shadow-panel hover:border-ledger/40 transition-colors"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ledger text-[11px] font-semibold text-paper">
          {identity.initials}
        </span>
        <span className="text-left leading-tight">
          <span className="block text-xs font-medium text-ink">{identity.name}</span>
          <span className="block text-[11px] text-inkdim">{identity.title}</span>
        </span>
        <ChevronDown size={14} className="text-inkdim" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 w-64 rounded-sm2 border border-paperdim bg-white p-1 shadow-pop">
          <p className="px-2 py-1.5 text-[11px] uppercase tracking-wide text-inkdim">Switch role (demo)</p>
          {Object.values(identities).map((id) => (
            <button
              key={id.key}
              onClick={() => {
                setRole(id.key)
                setOpen(false)
                // Land on that role's home page — staying on the current
                // route would leave you on a page its nav doesn't even list.
                router.push(NAV[id.key]?.[0]?.href || '/')
              }}
              className={`flex w-full items-center gap-2 rounded-sm2 px-2 py-1.5 text-left text-sm hover:bg-paperdim ${
                role === id.key ? 'bg-ledger-dim' : ''
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ledger text-[11px] font-semibold text-paper">
                {id.initials}
              </span>
              <span>
                <span className="block font-medium text-ink">{id.name}</span>
                <span className="block text-[11px] text-inkdim">{id.title}</span>
              </span>
            </button>
          ))}
          <div className="mt-1 border-t border-paperdim pt-1">
            <button
              onClick={() => {
                logout()
                setOpen(false)
                router.push('/')
              }}
              className="flex w-full items-center gap-2 rounded-sm2 px-2 py-1.5 text-left text-sm text-inkdim hover:bg-paperdim hover:text-ink"
            >
              <LogOut size={14} />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function AppShell({ trail, children }) {
  const { role, hydrated, logout } = useApp()
  const pathname = usePathname()
  const router = useRouter()
  const items = NAV[role] || NAV.preparer
  const isPersonalContext = pathname.startsWith('/client')

  function handleLogout() {
    logout()
    router.push('/')
  }

  // No session (fresh browser, or a refresh that found nothing stored) ->
  // only the home/login page is reachable. Bail before rendering anything
  // so a mismatched identity is never painted, even for a frame.
  useEffect(() => {
    if (hydrated && !role) router.replace('/')
  }, [hydrated, role, router])

  if (!hydrated || !role) return <div className="min-h-screen bg-paper" />

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col border-r border-paperdim bg-white">
        <div className="border-b border-paperdim px-5 py-5">
          <p className="font-display text-lg italic text-ink">MiraFlores</p>
          <p className="text-[11px] uppercase tracking-wide text-inkdim">Tax &amp; Advisory</p>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-3">
          {items.map((item) => {
            const active = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-sm2 px-3 py-2 text-sm transition-colors ${
                  active ? 'bg-ledger text-paper font-medium' : 'text-inkdim hover:bg-paperdim hover:text-ink'
                }`}
              >
                <Icon size={16} strokeWidth={2} />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-paperdim p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-sm2 px-3 py-2 text-left text-sm text-inkdim hover:bg-paperdim hover:text-ink"
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        {role === 'dual' && (
          <div
            className={`flex items-center justify-center gap-2 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide ${
              isPersonalContext ? 'bg-review-dim text-review' : 'bg-ledger-dim text-ledger'
            }`}
          >
            {isPersonalContext ? 'Personal return — you’re the taxpayer here, not the preparer' : 'Preparer workspace — firm-wide view'}
          </div>
        )}
        <header className="flex items-center justify-between border-b border-paperdim bg-paper/90 px-6 py-3 backdrop-blur">
          <Breadcrumbs trail={trail} />
          <RoleSwitcher />
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      <Toast />
    </div>
  )
}
