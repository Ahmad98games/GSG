import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getPaddleClient } from '@/lib/paddle/server'
import {
  findCustomerByUserOrEmail,
  findSubscriptionsForCustomer,
} from '@/lib/paddle/dbMirror'
import { getSubscriptionAccessSummary } from '@/lib/paddle/access'

export const dynamic = 'force-dynamic'

async function getAuthenticatedUser(req: NextRequest) {
  const supabase = await createClient()
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim()
    const { data } = await supabase.auth.getUser(token)
    if (data?.user) return data.user
  }
  const { data } = await supabase.auth.getUser()
  return data?.user || null
}

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const customer = await findCustomerByUserOrEmail(user.id, user.email)
    if (!customer) {
      return NextResponse.json({
        customer: null,
        subscription: null,
        access: getSubscriptionAccessSummary(null),
      })
    }

    const subs = await findSubscriptionsForCustomer(customer.customer_id)
    const primarySub = subs[0] || null
    return NextResponse.json({
      customer,
      subscription: primarySub,
      subscriptions: subs,
      access: getSubscriptionAccessSummary(primarySub),
    })
  } catch (err: any) {
    console.error('[Paddle Portal GET] Error:', err?.message)
    return NextResponse.json({ error: 'Failed to load billing status' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req)
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Resolve customer_id strictly server-side from authenticated session
    const customer = await findCustomerByUserOrEmail(user.id, user.email)
    if (!customer?.customer_id) {
      return NextResponse.json(
        { error: 'No billing profile found for your account yet.' },
        { status: 404 }
      )
    }

    const subs = await findSubscriptionsForCustomer(customer.customer_id)
    const subscriptionIds = subs
      .map((s: any) => s.subscription_id)
      .filter(Boolean)

    const paddle = getPaddleClient()
    const session = await paddle.customerPortalSessions.create(
      customer.customer_id,
      subscriptionIds
    )

    const overviewUrl = session?.urls?.general?.overview
    if (!overviewUrl) {
      return NextResponse.json(
        { error: 'Paddle did not return a portal session URL.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ url: overviewUrl })
  } catch (err: any) {
    console.error('[Paddle Portal POST] Error:', err?.message)
    return NextResponse.json(
      { error: err?.message || 'Failed to create customer portal session' },
      { status: 500 }
    )
  }
}
