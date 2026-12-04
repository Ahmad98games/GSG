'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { initializePaddle, type Paddle } from '@paddle/paddle-js'
import { Check, Loader2, AlertTriangle, Sparkles, ShieldCheck } from 'lucide-react'
import { PADDLE_TIERS, type Tier } from '@/lib/paddle/tiers'
import { createClient } from '@/lib/supabase/client'

// Module-level singleton promise so initializePaddle() is invoked at most once
let paddleSingletonPromise: Promise<Paddle | undefined> | null = null

interface PricingClientProps {
  initialCountryCode?: string
}

export default function PricingClient({ initialCountryCode }: PricingClientProps) {
  const [billingInterval, setBillingInterval] = useState<'month' | 'year'>('month')
  const [paddle, setPaddle] = useState<Paddle | null>(null)
  const [configError, setConfigError] = useState<string | null>(null)
  const [pricesByPriceId, setPricesByPriceId] = useState<Record<string, string>>({})
  const [currencyCode, setCurrencyCode] = useState<string>('')
  const [loadingPrices, setLoadingPrices] = useState<boolean>(true)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [paddleCustomerId, setPaddleCustomerId] = useState<string | null>(null)
  const paddleInitRef = useRef(false)
  const pricePreviewKeyRef = useRef<string>('')

  // Load signed-in user email and Paddle customer ID if available (for prefilling Checkout & Paddle Retain)
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!cancelled && user) {
          setUserEmail(user.email || null)
          setUserId(user.id || null)
          if (user.email) {
            const { data: cust } = await supabase
              .from('customers')
              .select('customer_id')
              .eq('email', user.email)
              .maybeSingle()
            if (!cancelled && cust?.customer_id && String(cust.customer_id).startsWith('ctm_')) {
              setPaddleCustomerId(cust.customer_id)
            }
          }
        }
      } catch {}
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // Initialize Paddle.js strictly once via module singleton with [] dependency array
  useEffect(() => {
    const paddleEnvRaw = process.env.NEXT_PUBLIC_PADDLE_ENV
    const paddleToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN

    if (!paddleEnvRaw || (paddleEnvRaw !== 'sandbox' && paddleEnvRaw !== 'production')) {
      setConfigError(
        'NEXT_PUBLIC_PADDLE_ENV must be explicitly set to "sandbox" or "production".'
      )
      setLoadingPrices(false)
      return
    }
    if (!paddleToken) {
      setConfigError(
        'NEXT_PUBLIC_PADDLE_CLIENT_TOKEN is missing. Set your Paddle client-side token in .env.local.'
      )
      setLoadingPrices(false)
      return
    }

    let cancelled = false
    if (!paddleSingletonPromise) {
      paddleSingletonPromise = initializePaddle({
        environment: paddleEnvRaw,
        token: paddleToken,
        eventCallback: (event) => {
          if (event.name === 'checkout.completed') {
            window.location.href = '/welcome'
          }
        },
      })
    }

    paddleSingletonPromise
      .then((instance) => {
        if (cancelled) return
        if (!instance) {
          setConfigError('Failed to initialize Paddle.js client.')
          setLoadingPrices(false)
          return
        }
        setPaddle(instance)
      })
      .catch((err) => {
        if (!cancelled) {
          setConfigError(err?.message || 'Paddle initialization failed.')
          setLoadingPrices(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Pass Paddle customer ID to Paddle Retain once resolved (without re-initializing)
  useEffect(() => {
    if (paddle && paddleCustomerId) {
      try {
        paddle.Update({ pwCustomer: { id: paddleCustomerId } })
      } catch {}
    }
  }, [paddle, paddleCustomerId])

  // Fetch localized prices via Paddle.PricePreview()
  const allPriceIds = useMemo(() => {
    const ids: string[] = []
    for (const tier of PADDLE_TIERS) {
      if (tier.priceId.month) ids.push(tier.priceId.month)
      if (tier.priceId.year) ids.push(tier.priceId.year)
    }
    return ids
  }, [])
  const allPriceIdsKey = allPriceIds.join(',')

  useEffect(() => {
    if (!paddle) return
    if (allPriceIds.length === 0) {
      setConfigError(
        'Paddle Price IDs are not configured in environment variables (NEXT_PUBLIC_PADDLE_*_PRICE_ID).'
      )
      setLoadingPrices(false)
      return
    }

    const requestKey = `${allPriceIdsKey}|${initialCountryCode || 'auto'}`
    if (pricePreviewKeyRef.current === requestKey) return
    pricePreviewKeyRef.current = requestKey

    let cancelled = false
    setLoadingPrices(true)

    const timeoutId = setTimeout(() => {
      if (!cancelled) {
        setConfigError(
          'Timed out fetching localized prices from Paddle. Check your internet connection or Paddle sandbox token.'
        )
        setLoadingPrices(false)
      }
    }, 10_000)

    const previewRequest: any = {
      items: allPriceIds.map((priceId) => ({ priceId, quantity: 1 })),
    }
    // Only pass countryCode if valid ISO-2 from request headers; omit otherwise so Paddle auto-detects by IP
    if (initialCountryCode && /^[A-Z]{2}$/.test(initialCountryCode)) {
      previewRequest.address = { countryCode: initialCountryCode }
    }

    paddle
      .PricePreview(previewRequest)
      .then((result) => {
        clearTimeout(timeoutId)
        if (cancelled) return
        const map: Record<string, string> = {}
        const details = result?.data?.details?.lineItems || []
        for (const line of details) {
          const id = line?.price?.id
          const formattedTotal = line?.formattedTotals?.total
          if (id && formattedTotal) {
            map[id] = formattedTotal
          }
        }
        setPricesByPriceId(map)
        setCurrencyCode(result?.data?.currencyCode || '')
        setLoadingPrices(false)
      })
      .catch((err) => {
        clearTimeout(timeoutId)
        if (!cancelled) {
          setConfigError(err?.message || 'Failed to load localized prices from Paddle.')
          setLoadingPrices(false)
        }
      })

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
      pricePreviewKeyRef.current = ''
    }
  }, [paddle, allPriceIds, initialCountryCode])

  const handleSubscribe = (tier: Tier) => {
    if (!paddle) return
    const priceId = tier.priceId[billingInterval]
    if (!priceId) {
      setConfigError(`Missing ${billingInterval} price ID for ${tier.name} tier.`)
      return
    }

    paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      settings: {
        displayMode: 'overlay',
        variant: 'one-page',
        theme: 'dark',
        successUrl: `${window.location.origin}/welcome`,
      },
      ...(userEmail ? { customer: { email: userEmail } } : {}),
      ...(userId ? { customData: { userId } } : {}),
    })
  }

  return (
    <div className="min-h-screen bg-[#060708] text-slate-200 px-6 py-16">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
            <Sparkles size={13} />
            7-Day Free Trial on All Plans
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm text-slate-400">
            Localized automatically for your region{currencyCode ? ` (${currencyCode})` : ''}. Cancel anytime in one click.
          </p>

          {/* Monthly / Yearly Toggle */}
          <div className="pt-4 inline-flex items-center rounded-xl border border-white/10 bg-[#0D1015] p-1">
            <button
              type="button"
              onClick={() => setBillingInterval('month')}
              className={`rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                billingInterval === 'month'
                  ? 'bg-[#08EBF6] text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingInterval('year')}
              className={`rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                billingInterval === 'year'
                  ? 'bg-[#08EBF6] text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Yearly (Save 2 Months)
            </button>
          </div>
        </div>

        {/* Configuration Error Banner (Fails loudly if env/token missing) */}
        {configError && (
          <div className="mt-8 mx-auto max-w-2xl flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
            <div>
              <p className="font-bold text-amber-300">Paddle Configuration Required</p>
              <p className="mt-1 text-amber-200/80">{configError}</p>
            </div>
          </div>
        )}

        {/* 3-Tier Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {PADDLE_TIERS.map((tier) => {
            const activePriceId = tier.priceId[billingInterval]
            const formattedPrice = activePriceId ? pricesByPriceId[activePriceId] : undefined
            const isPopular = tier.name === 'Pro'

            return (
              <div
                key={tier.name}
                className={`relative flex flex-col rounded-2xl border p-7 transition-all ${
                  isPopular
                    ? 'border-cyan-400/60 bg-[#0F141B] shadow-[0_0_40px_rgba(8,235,246,0.12)]'
                    : 'border-white/10 bg-[#0D1015]'
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-3 right-6 rounded-full bg-[#08EBF6] px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-black">
                    Most Popular
                  </span>
                )}

                <div>
                  <h2 className="text-xl font-black text-white">{tier.name}</h2>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed min-h-[36px]">
                    {tier.description}
                  </p>
                </div>

                <div className="mt-6 pb-6 border-b border-white/10">
                  {loadingPrices ? (
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                      <Loader2 size={16} className="animate-spin" />
                      Loading localized price...
                    </div>
                  ) : formattedPrice ? (
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-black text-white font-mono">
                        {formattedPrice}
                      </span>
                      <span className="text-xs text-slate-400">
                        / {billingInterval === 'month' ? 'month' : 'year'}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm font-mono text-slate-500">Price unavailable</span>
                  )}
                  <p className="mt-1 text-[11px] text-emerald-400 font-semibold">
                    Includes 7-day free trial
                  </p>
                </div>

                <ul className="mt-6 flex-1 space-y-3">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Check size={14} className="mt-0.5 shrink-0 text-cyan-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={!paddle || !formattedPrice || Boolean(configError)}
                  onClick={() => handleSubscribe(tier)}
                  className={`mt-8 w-full rounded-xl py-3.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isPopular
                      ? 'bg-[#08EBF6] hover:bg-[#06d0da] text-black'
                      : 'bg-white text-black hover:bg-slate-200'
                  }`}
                >
                  Subscribe
                </button>
              </div>
            )
          })}
        </div>

        {/* Footer links */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            Secure checkout powered by Paddle
          </span>
          <Link href="/account/billing" className="text-cyan-400 hover:underline">
            Already subscribed? Manage billing & invoices →
          </Link>
        </div>
      </div>
    </div>
  )
}
