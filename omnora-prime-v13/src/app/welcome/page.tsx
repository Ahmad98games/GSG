'use client'

import React from 'react'
import Link from 'next/link'
import { CheckCircle2, ArrowRight, CreditCard } from 'lucide-react'

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-[#060708] text-slate-200 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-emerald-500/30 bg-[#0D1015] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
          <CheckCircle2 size={34} />
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">
          Welcome to Noxis Hub!
        </h1>
        <p className="mt-2 text-sm text-slate-400 leading-relaxed">
          Your subscription and 7-day free trial have been confirmed. Your workspace access is being provisioned automatically.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#08EBF6] hover:bg-[#06d0da] px-6 py-3 text-xs font-black uppercase tracking-wider text-black transition-colors"
          >
            <span>Open Dashboard</span>
            <ArrowRight size={14} />
          </Link>
          <Link
            href="/account/billing"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors"
          >
            <CreditCard size={14} />
            <span>Manage Billing</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
