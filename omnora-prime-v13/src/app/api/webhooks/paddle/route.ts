import { NextRequest, NextResponse } from 'next/server'
import { EventName } from '@paddle/paddle-node-sdk'
import { getPaddleClient } from '@/lib/paddle/server'
import {
  upsertMirroredCustomer,
  upsertMirroredSubscription,
} from '@/lib/paddle/mirrorStore'

export const dynamic = 'force-dynamic'

// Dynamic Paddle IP allowlist cache (fetched from official Paddle /ips endpoint)
let cachedAllowedIps: { ips: Set<string>; expiresAt: number } | null = null

async function getPaddleAllowedIps(): Promise<Set<string>> {
  const now = Date.now()
  if (cachedAllowedIps && now < cachedAllowedIps.expiresAt) {
    return cachedAllowedIps.ips
  }

  const env = (process.env.PADDLE_ENV || process.env.NEXT_PUBLIC_PADDLE_ENV || '').toLowerCase()
  const ipsUrl = env === 'production' ? 'https://api.paddle.com/ips' : 'https://sandbox-api.paddle.com/ips'

  const res = await fetch(ipsUrl, { cache: 'no-store' })
  if (!res.ok) {
    throw new Error(`Failed to fetch Paddle IPs from ${ipsUrl}: ${res.status}`)
  }
  const json = await res.json()
  const cidrs: string[] = Array.isArray(json?.data?.ipv4_cidrs) ? json.data.ipv4_cidrs : []
  const ips = new Set(cidrs.map((c) => String(c).replace(/\/32$/, '').trim()))

  cachedAllowedIps = {
    ips,
    expiresAt: now + 60 * 60 * 1000, // 1 hour TTL
  }
  return ips
}

function extractClientIp(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip')
  if (cfIp) return cfIp.trim()
  const xff = req.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  return (req.headers.get('x-real-ip') || '').trim()
}

/**
 * POST /api/webhooks/paddle
 * Receives Paddle webhook deliveries, enforces Paddle IP allowlist in live/enforced mode,
 * verifies signature with raw request body, and idempotently mirrors customers & subscriptions.
 */
export async function POST(req: NextRequest) {
  try {
    const env = (process.env.PADDLE_ENV || process.env.NEXT_PUBLIC_PADDLE_ENV || '').toLowerCase()
    const enforceIp = env === 'production' || process.env.PADDLE_ENFORCE_IP_ALLOWLIST === 'true'
    if (enforceIp) {
      const clientIp = extractClientIp(req)
      const allowedIps = await getPaddleAllowedIps()
      if (!clientIp || !allowedIps.has(clientIp)) {
        console.warn('[Paddle Webhook] Rejected non-Paddle IP:', clientIp)
        return NextResponse.json({ error: 'Forbidden: IP not in Paddle allowlist' }, { status: 403 })
      }
    }

    const signature = req.headers.get('paddle-signature') || ''
    const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET || ''

    if (!signature) {
      return NextResponse.json({ error: 'Missing paddle-signature header' }, { status: 400 })
    }
    if (!webhookSecret) {
      console.error('[Paddle Webhook] Missing PADDLE_WEBHOOK_SECRET environment variable')
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
    }

    // Read RAW request body as text (never JSON.parse before unmarshal)
    const rawBody = await req.text()
    if (!rawBody) {
      return NextResponse.json({ error: 'Empty request body' }, { status: 400 })
    }

    const paddle = getPaddleClient()
    let eventData: any
    try {
      eventData = await paddle.webhooks.unmarshal(rawBody, webhookSecret, signature)
    } catch (verifyErr: any) {
      console.warn('[Paddle Webhook] Signature verification failed:', verifyErr?.message)
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401 }
      )
    }

    if (!eventData || !eventData.eventType) {
      return NextResponse.json({ error: 'Malformed Paddle event' }, { status: 400 })
    }

    const eventType = eventData.eventType
    const data = eventData.data

    switch (eventType) {
      case EventName.CustomerCreated:
      case EventName.CustomerUpdated: {
        await upsertMirroredCustomer({
          customerId: data.id,
          email: data.email || 'unknown@paddle.local',
          userId: data.customData?.userId || data.customData?.user_id || null,
        })
        break
      }

      case EventName.SubscriptionCreated:
      case EventName.SubscriptionUpdated:
      case EventName.SubscriptionCanceled: {
        const firstItem = Array.isArray(data.items) && data.items.length > 0 ? data.items[0] : null
        const priceId = firstItem?.price?.id || firstItem?.priceId || ''
        const productId = firstItem?.price?.productId || firstItem?.product?.id || ''

        await upsertMirroredSubscription({
          subscriptionId: data.id,
          customerId: data.customerId,
          status: data.status,
          priceId,
          productId,
          scheduledChangeAction: data.scheduledChange?.action || null,
          scheduledChangeAt: data.scheduledChange?.effectiveAt || null,
        })
        break
      }

      case EventName.TransactionCompleted: {
        if (data.customerId) {
          const email = data.customer?.email || data.customData?.email
          if (email) {
            await upsertMirroredCustomer({
              customerId: data.customerId,
              email,
              userId: data.customData?.userId || data.customData?.user_id || null,
            })
          }
        }
        break
      }

      default:
        // Safely ignore unhandled event types
        break
    }

    return NextResponse.json({ received: true, eventType }, { status: 200 })
  } catch (err: any) {
    console.error('[Paddle Webhook] Handler error:', err)
    return NextResponse.json(
      { error: err?.message || 'Webhook processing error' },
      { status: 500 }
    )
  }
}
