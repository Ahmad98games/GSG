'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { CreditCard, ExternalLink, Loader2, ShieldCheck, AlertTriangle, ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface BillingState {
  customer: any
  subscription: any
  access: {
    allowed: boolean
    status: string
    hasScheduledChange: boolean
    scheduledAction: string | null
    scheduledAt: string | null
  }
}

export default function AccountBillingPage() {
  const [loading, setLoading] = useState(true)
  const [redirecting, setRedirecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [billing, setBilling] = useState<BillingState | null>(null)
  const [isSignedIn, setIsSignedIn] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        if (!session?.user) {
          if (!cancelled) {
            setIsSignedIn(false)
            setLoading(false)
          }
          return
        }
        setIsSignedIn(true)
        const res = await fetch('/api/paddle/portal', {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        })
        if (!res.ok) {
          throw new Error('Could not load subscription status')
        }
        const json = await res.json()
        if (!cancelled) setBilling(json)
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Failed to load billing details')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const handleOpenPortal = async () => {
    setRedirecting(true)
    setError(null)
    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.access_token) {
        throw new Error('Please sign in first to manage your billing.')
      }
      const res = await fetch('/api/paddle/portal', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      })
      const json = await res.json()
      if (!res.ok || !json?.url) {
        throw new Error(json?.error || 'Unable to open customer portal')
      }
      window.location.href = json.url
    } catch (err: any) {
      setError(err?.message || 'Portal redirect failed')
      setRedirecting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#060708] text-slate-200 px-6 py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#0D1015] p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <CreditCard size={20} />
            </div>
            <div>
              <h1 className="text-xl font-black text-white">Billing & Subscription</h1>
              <p className="text-xs text-slate-400">
                Manage your payment method, download invoices, or update your plan.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-10 text-sm text-slate-400">
              <Loader2 size={16} className="animate-spin" />
              Loading subscription details...
            </div>
          ) : !isSignedIn ? (
            <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-200">
              <p className="font-semibold">Sign in required</p>
              <p className="mt-1 text-xs text-amber-300/80">
                Please sign in to your account to access the Paddle self-service billing portal.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black"
              >
                Go to Login
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300">
                  <AlertTriangle size={15} />
                  <span>{error}</span>
                </div>
              )}

              <div className="rounded-xl border border-white/10 bg-[#07090C] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                    Subscription Status
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider ${
                      billing?.access?.allowed
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-white/5 text-slate-400 border border-white/10'
                    }`}
                  >
                    {billing?.access?.status || 'none'}
                  </span>
                </div>

                {billing?.subscription && (
                  <div className="text-xs text-slate-400 space-y-1 font-mono">
                    <div>Subscription ID: {billing.subscription.subscription_id}</div>
                    <div>Price ID: {billing.subscription.price_id}</div>
                  </div>
                )}

                {billing?.access?.hasScheduledChange && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                    Scheduled {billing.access.scheduledAction}
                    {billing.access.scheduledAt
                      ? ` on ${new Date(billing.access.scheduledAt).toLocaleDateString()}`
                      : ''}
                    . Your paid access remains active until then.
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {billing?.customer ? (
                  <button
                    type="button"
                    disabled={redirecting}
                    onClick={handleOpenPortal}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#08EBF6] hover:bg-[#06d0da] px-5 py-3 text-xs font-black uppercase tracking-wider text-black transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {redirecting ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <ExternalLink size={14} />
                    )}
                    <span>{redirecting ? 'Opening Portal...' : 'Manage Billing & Invoices'}</span>
                  </button>
                ) : (
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#08EBF6] hover:bg-[#06d0da] px-5 py-3 text-xs font-black uppercase tracking-wider text-black transition-colors"
                  >
                    View Plans & Subscribe
                  </Link>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck size={14} />
                  <span>Hosted securely by Paddle</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
