'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/lib/store'
import { TaxLedgerAnimation } from '@/components/TaxLedgerAnimation'
import { LogIn } from 'lucide-react'

const PEOPLE = [
  {
    key: 'client',
    name: 'Dana Whitfield',
    role: 'Individual Client',
    email: 'dana.whitfield@client.miraflores.com',
    goto: '/client',
  },
  {
    key: 'newclient',
    name: 'Priya Nathan',
    role: 'Individual Client · First login',
    email: 'priya.nathan@client.miraflores.com',
    goto: '/onboarding',
  },
  {
    key: 'preparer',
    name: 'Sofia Lindqvist',
    role: 'Senior Preparer',
    email: 's.lindqvist@miraflores.com',
    goto: '/dashboard',
  },
  {
    key: 'dual',
    name: 'Sofia Lindqvist',
    role: 'Preparer · Personal return',
    email: 's.lindqvist@miraflores.com',
    goto: '/dashboard',
  },
]

export default function LoginPage() {
  const { setRole } = useApp()
  const router = useRouter()
  const [selectedKey, setSelectedKey] = useState('preparer')
  const selected = PEOPLE.find((p) => p.key === selectedKey)

  function enter() {
    setRole(selected.key)
    router.push(selected.goto)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6 py-12">
      <div className="w-full max-w-5xl">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-inkdim">MiraFlores Tax &amp; Advisory · Prototype</p>
          <h1 className="mt-2 font-display text-2xl italic text-ink">Sign in to your workspace</h1>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-[1fr_1.1fr_0.9fr] md:items-center">
          {/* Left: decorative tax-themed animation */}
          <div className="hidden md:block">
            <TaxLedgerAnimation />
          </div>

          {/* Center: the login form */}
          <div className="rounded-sm2 border border-paperdim bg-white p-8 shadow-pop">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ledger text-sm font-semibold text-paper">
                {selected.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </span>
              <div>
                <p className="font-medium text-ink">{selected.name}</p>
                <p className="text-xs uppercase tracking-wide text-ledger">{selected.role}</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-inkdim">Email</span>
                <input
                  readOnly
                  value={selected.email}
                  className="w-full rounded-sm2 border border-paperdim bg-paperdim/30 px-3 py-2 text-sm text-ink outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-inkdim">Password</span>
                <input
                  type="password"
                  placeholder="Not checked in this prototype"
                  className="w-full rounded-sm2 border border-paperdim bg-white px-3 py-2 text-sm text-ink outline-none focus:border-ledger/40"
                />
              </label>
            </div>

            <button
              onClick={enter}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-sm2 bg-ledger px-4 py-3 text-sm font-medium text-paper shadow-panel transition-transform hover:-translate-y-0.5 hover:bg-ledger-light"
            >
              <LogIn size={16} /> Log in
            </button>
            <p className="mt-3 text-center text-xs text-inkdim">
              No real authentication in this prototype. Pick a person on the right, then log in here.
            </p>
          </div>

          {/* Right: who's logging in */}
          <div className="space-y-2">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-inkdim">Choose who\u2019s signing in</p>
            {PEOPLE.map((p) => {
              const active = p.key === selectedKey
              return (
                <button
                  key={p.key + p.role}
                  onClick={() => setSelectedKey(p.key)}
                  className={`flex w-full items-center gap-3 rounded-sm2 border-2 bg-white px-3 py-2.5 text-left shadow-panel transition-all hover:-translate-y-0.5 hover:shadow-pop ${
                    active ? 'border-ledger' : 'border-transparent hover:border-ledger/30'
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      active ? 'bg-ledger text-paper' : 'bg-paperdim text-ink'
                    }`}
                  >
                    {p.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-ink">{p.name}</span>
                    <span className="block text-xs text-inkdim">{p.role}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
