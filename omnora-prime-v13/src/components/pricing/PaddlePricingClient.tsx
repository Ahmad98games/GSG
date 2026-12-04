'use client'

import React, { useEffect, useRef, useState } from 'react'
import { initializePaddle, type Paddle } from '@paddle/paddle-js'
import { createClient } from '@/lib/supabase/client'
import { PADDLE_TIERS, type Tier } from '@/lib/paddle/tiers'
import PublicNavbar from '@/components/shell/PublicNavbar'
import { Check, Sparkles, Loader2, AlertTriangle, Globe, ShieldCheck } from 'lucide-react'

let paddleClientSingletonPromise: Promise<Paddle | undefined> | null = null

interface PaddlePricingClientProps {
  initialCountryCode?: string
}

type BillingInterval = 'month' | 'year'

export default function PaddlePricingClient({ initialCountryCode }: PaddlePricingClientProps) {
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('month')
  const [paddle, setPaddle] = useState<Paddle | null>(null)
  const [configError, setConfigError] = useState<string | null>(null)
  const [loadingPrices, setLoadingPrices] = useState(true)
  const [formattedPrices, setFormattedPrices] = useState<Record<string, string>>({})
  const [detectedCountry, setDetectedCountry] = useState<string | undefined>(initialCountryCode)
  const [customerEmail, setCustomerEmail] = useState<string | undefined>(undefined)
  const [paddleCustomerId, setPaddleCustomerId] = useState<string | undefined>(undefined)
  const [openingTier, setOpeningTier] = useState<string | null>(null)
  const paddleInitRef = useRef(false)

  // Check if user is signed in so we can prefill email & pass pwCustomer (ctm_...) for Paddle Retain
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const supabase = createClient()
        const { data: sessionData } = await supabase.auth.getSession()
        const token = sessionData?.session?.access_token
        const email = sessionData?.session?.user?.email
        if (active && email) {
          setCustomerEmail(email)
        }
        if (token) {
          const portalRes = await fetch('/api/paddle/portal', {
            headers: { Authorization: `Bearer ${token}` },
          })
          if (portalRes.ok) {
            const portalJson = await portalRes.json()
            if (active && portalJson?.customerId && String(portalJson.customerId).startsWith('ctm_')) {
              setPaddleCustomerId(portalJson.customerId)
            }
          }
        }
      } catch {}
    })()
    return () => {
      active = false
    }
  }, [])

  // Initialize Paddle.js strictly once via module singleton with [] dependency array
  useEffect(() => {
    const rawEnv = process.env.NEXT_PUBLIC_PADDLE_ENV
    const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN

    if (!rawEnv || (rawEnv !== 'sandbox' && rawEnv !== 'production')) {
      setConfigError(
        'Paddle configuration error: NEXT_PUBLIC_PADDLE_ENV must be explicitly set to "sandbox" or "production".'
      )
      setLoadingPrices(false)
      return
    }

    if (!clientToken) {
      setConfigError(
        'Paddle configuration error: NEXT_PUBLIC_PADDLE_CLIENT_TOKEN is not set.'
      )
      setLoadingPrices(false)
      return
    }

    let cancelled = false
    if (!paddleClientSingletonPromise) {
      paddleClientSingletonPromise = initializePaddle({
        environment: rawEnv,
        token: clientToken,
        eventCallback: (event) => {
          if (event?.name === 'checkout.completed') {
            window.location.href = '/welcome'
          }
        },
      })
    }

    paddleClientSingletonPromise
      .then((instance) => {
        if (!cancelled && instance) {
          setPaddle(instance)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setConfigError(err?.message || 'Failed to initialize Paddle.js')
          setLoadingPrices(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Update pwCustomer for Paddle Retain once signed-in customer ID resolves (without re-initializing Paddle)
  useEffect(() => {
    if (paddle && paddleCustomerId) {
      try {
        paddle.Update({ pwCustomer: { id: paddleCustomerId } })
      } catch {}
    }
  }, [paddle, paddleCustomerId])

  // Fetch localized prices via Paddle.PricePreview()
  useEffect(() => {
    if (!paddle) return

    const allPriceIds = PADDLE_TIERS.flatMap((t) => [t.priceId.month, t.priceId.year]).filter(Boolean)
    if (allPriceIds.length === 0) {
      setConfigError(
        'Paddle Price IDs are not configured yet. Run scripts/setup-paddle-sandbox.mjs and add NEXT_PUBLIC_PADDLE_*_PRICE_ID to .env.local.'
      )
      setLoadingPrices(false)
      return
    }

    let cancelled = false
    setLoadingPrices(true)

    const validCountry =
      initialCountryCode && /^[A-Z]{2}$/.test(initialCountryCode) && initialCountryCode !== 'XX'
        ? initialCountryCode
        : undefined

    paddle
      .PricePreview({
        items: allPriceIds.map((priceId) => ({ priceId, quantity: 1 })),
        ...(validCountry ? { address: { countryCode: validCountry } } : {}),
      })
      .then((preview) => {
        if (cancelled) return
        const nextMap: Record<string, string> = {}
        const details = preview?.data?.details?.lineItems || []
        for (const item of details) {
          const pid = item?.price?.id
          const formatted = item?.formattedTotals?.total
          if (pid && formatted) {
            nextMap[pid] = formatted
          }
        }
        if (preview?.data?.address?.countryCode) {
          setDetectedCountry(preview.data.address.countryCode)
        }
        setFormattedPrices(nextMap)
        setLoadingPrices(false)
      })
      .catch((err) => {
        if (!cancelled) {
          setConfigError(err?.message || 'Failed to fetch localized prices from Paddle')
          setLoadingPrices(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [paddle, initialCountryCode])

  const handleSubscribe = (tier: Tier) => {
    if (!paddle) return
    const priceId = tier.priceId[billingInterval]
    if (!priceId) {
      setConfigError(`Missing price ID for ${tier.name} (${billingInterval}).`)
      return
    }

    setOpeningTier(tier.name)
    try {
      paddle.Checkout.open({
        items: [{ priceId, quantity: 1 }],
        settings: {
          displayMode: 'overlay',
          variant: 'one-page',
          theme: 'dark',
          successUrl: `${window.location.origin}/welcome`,
        },
        ...(customerEmail ? { customer: { email: customerEmail } } : {}),
      })
    } finally {
      setOpeningTier(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#060708] text-slate-200">
      <PublicNavbar />

      <main className="mx-auto max-w-6xl px-6 pt-28 pb-24">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1 text-[11px] font-bold uppercase tracking-widest text-cyan-400">
            <Sparkles size={13} />
            7-Day Free Trial on All Plans
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm text-slate-400">
            Start with a 7-day free trial. Cancel anytime. Localized pricing powered by Paddle.
          </p>

          {detectedCountry && (
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Globe size={13} className="text-cyan-400" />
              <span>Showing prices for region: <strong className="text-white">{detectedCountry}</strong></span>
            </div>
          )}

          {/* Billing Interval Toggle */}
          <div className="pt-4 flex justify-center">
            <div className="inline-flex items-center rounded-xl border border-white/10 bg-[#0D1015] p-1">
              <button
                type="button"
                onClick={() => setBillingInterval('month')}
                className={`rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  billingInterval === 'month'
                    ? 'bg-cyan-500 text-black shadow'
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
                    ? 'bg-cyan-500 text-black shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Yearly <span className="ml-1 text-[10px] opacity-80">(Save 2 months)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Config / Environment Warning */}
        {configError && (
          <div className="mt-8 mx-auto max-w-2xl flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-400" />
            <div>
              <p className="font-bold text-amber-300">Paddle Configuration Required</p>
              <p className="mt-1 text-slate-300">{configError}</p>
            </div>
          </div>
        )}

        {/* 3-Tier Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {PADDLE_TIERS.map((tier) => {
            const priceId = tier.priceId[billingInterval]
            const displayPrice = priceId ? formattedPrices[priceId] : undefined
            const isPopular = tier.name === 'Pro'

            return (
              <div
                key={tier.name}
                className={`relative flex flex-col justify-between rounded-2xl border p-7 transition-all ${
                  isPopular
                    ? 'border-cyan-500/50 bg-[#0F141B] shadow-[0_0_40px_rgba(8,235,246,0.08)]'
                    : 'border-white/10 bg-[#0D1015]'
                }`}
              >
                {isPopular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-cyan-500 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-black">
                    Most Popular
                  </span>
                )}

                <div>
                  <h2 className="text-xl font-black text-white">{tier.name}</h2>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">{tier.description}</p>

                  <div className="mt-6 pb-6 border-b border-white/10">
                    {loadingPrices ? (
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Loader2 size={16} className="animate-spin text-cyan-400" />
                        Loading price...
                      </div>
                    ) : displayPrice ? (
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl font-black text-white font-mono">
                          {displayPrice}
                        </span>
                        <span className="text-xs text-slate-400">
                          / {billingInterval === 'month' ? 'month' : 'year'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-mono text-slate-500">
                        Price unavailable
                      </span>
                    )}
                    <p className="mt-1.5 text-[11px] font-semibold text-emerald-400">
                      Includes 7-day free trial
                    </p>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs text-slate-300">
                        <Check size={14} className="mt-0.5 shrink-0 text-cyan-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={!paddle || !priceId || Boolean(configError) || openingTier === tier.name}
                  onClick={() => handleSubscribe(tier)}
                  className={`mt-8 w-full rounded-xl py-3 px-4 text-xs font-black uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isPopular
                      ? 'bg-cyan-500 hover:bg-cyan-400 text-black'
                      : 'bg-white/10 hover:bg-white/15 text-white border border-white/15'
                  }`}
                >
                  {openingTier === tier.name ? 'Opening Checkout...' : `Subscribe to ${tier.name}`}
                </button>
              </div>
            )
          })}
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Secure checkout, tax calculation & invoicing handled by Paddle.</span>
        </div>
      </main>
    </div>
  )
}
