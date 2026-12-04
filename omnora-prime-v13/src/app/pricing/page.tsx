import React from 'react'
import { headers } from 'next/headers'
import PricingClient from './PricingClient'

export const metadata = {
  title: 'Noxis Hub Pricing — Starter, Pro & Advanced Plans',
  description:
    'Start your 7-day free trial with localized pricing. Monthly and annual plans for factories, retail POS, and garment businesses.',
}

export default async function PricingPage() {
  let detectedCountry: string | undefined = undefined

  // In static export builds (Cloudflare Pages), headers() is unavailable at build time;
  // Paddle.PricePreview() will auto-detect location from the visitor's IP on the client.
  if (process.env.CLOUDFLARE_DEPLOY !== 'true') {
    try {
      const h = await headers()
      const raw =
        h.get('x-vercel-ip-country') ||
        h.get('cf-ipcountry') ||
        h.get('x-country-code') ||
        ''
      const cleaned = raw.trim().toUpperCase()
      if (/^[A-Z]{2}$/.test(cleaned) && cleaned !== 'XX' && cleaned !== 'T1') {
        detectedCountry = cleaned
      }
    } catch {
      detectedCountry = undefined
    }
  }

  return <PricingClient initialCountryCode={detectedCountry} />
}
