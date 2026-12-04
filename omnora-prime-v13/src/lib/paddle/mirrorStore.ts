import { createAdminClient } from '@/lib/supabase/admin'
import { db } from '@/lib/db/client'
import type { MirroredSubscription } from './access'

function getSqlite(): any | null {
  try {
    return (db as any).$client || null
  } catch {
    return null
  }
}

function ensureLocalBillingTables(sqlite: any) {
  if (!sqlite) return
  try {
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS customers (
        customer_id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        user_id TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS subscriptions (
        subscription_id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL,
        status TEXT NOT NULL,
        price_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        scheduled_change_action TEXT,
        scheduled_change_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `)
  } catch {}
}

export async function upsertMirroredCustomer(input: {
  customerId: string
  email: string
  userId?: string | null
}) {
  const now = new Date().toISOString()
  const emailNorm = (input.email || '').trim().toLowerCase() || 'unknown@customer.local'

  // 1. Local SQLite mirror
  const sqlite = getSqlite()
  if (sqlite) {
    ensureLocalBillingTables(sqlite)
    try {
      sqlite
        .prepare(
          `INSERT INTO customers (customer_id, email, user_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(customer_id) DO UPDATE SET
             email = CASE WHEN excluded.email != 'unknown@customer.local' THEN excluded.email ELSE customers.email END,
             user_id = COALESCE(excluded.user_id, customers.user_id),
             updated_at = excluded.updated_at`
        )
        .run(input.customerId, emailNorm, input.userId || null, now, now)
    } catch (err) {
      console.warn('[Paddle Mirror] SQLite customer upsert warning:', err)
    }
  }

  // 2. Supabase Postgres mirror
  try {
    const supabase = createAdminClient(5000)
    const payload: Record<string, any> = {
      customer_id: input.customerId,
      email: emailNorm,
      updated_at: now,
    }
    if (input.userId) payload.user_id = input.userId

    await supabase.from('customers').upsert(payload, { onConflict: 'customer_id' })
  } catch (err) {
    console.warn('[Paddle Mirror] Supabase customer upsert warning:', err)
  }
}

export async function upsertMirroredSubscription(input: {
  subscriptionId: string
  customerId: string
  status: string
  priceId: string
  productId: string
  scheduledChangeAction?: string | null
  scheduledChangeAt?: string | null
}) {
  const now = new Date().toISOString()

  // Ensure customer row exists first for FK safety in out-of-order deliveries
  await ensureCustomerStubIfMissing(input.customerId)

  // 1. Local SQLite mirror
  const sqlite = getSqlite()
  if (sqlite) {
    ensureLocalBillingTables(sqlite)
    try {
      sqlite
        .prepare(
          `INSERT INTO subscriptions (
             subscription_id, customer_id, status, price_id, product_id,
             scheduled_change_action, scheduled_change_at, created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(subscription_id) DO UPDATE SET
             customer_id = excluded.customer_id,
             status = excluded.status,
             price_id = excluded.price_id,
             product_id = excluded.product_id,
             scheduled_change_action = excluded.scheduled_change_action,
             scheduled_change_at = excluded.scheduled_change_at,
             updated_at = excluded.updated_at`
        )
        .run(
          input.subscriptionId,
          input.customerId,
          input.status,
          input.priceId,
          input.productId,
          input.scheduledChangeAction || null,
          input.scheduledChangeAt || null,
          now,
          now
        )
    } catch (err) {
      console.warn('[Paddle Mirror] SQLite subscription upsert warning:', err)
    }
  }

  // 2. Supabase Postgres mirror
  try {
    const supabase = createAdminClient(5000)
    await supabase.from('subscriptions').upsert(
      {
        subscription_id: input.subscriptionId,
        customer_id: input.customerId,
        status: input.status,
        price_id: input.priceId,
        product_id: input.productId,
        scheduled_change_action: input.scheduledChangeAction || null,
        scheduled_change_at: input.scheduledChangeAt || null,
        updated_at: now,
      },
      { onConflict: 'subscription_id' }
    )
  } catch (err) {
    console.warn('[Paddle Mirror] Supabase subscription upsert warning:', err)
  }
}

async function ensureCustomerStubIfMissing(customerId: string) {
  const sqlite = getSqlite()
  if (sqlite) {
    ensureLocalBillingTables(sqlite)
    try {
      sqlite
        .prepare(
          `INSERT OR IGNORE INTO customers (customer_id, email) VALUES (?, ?)`
        )
        .run(customerId, 'pending@paddle.local')
    } catch {}
  }

  try {
    const supabase = createAdminClient(4000)
    const { data } = await supabase
      .from('customers')
      .select('customer_id')
      .eq('customer_id', customerId)
      .maybeSingle()

    if (!data) {
      await supabase
        .from('customers')
        .upsert(
          { customer_id: customerId, email: 'pending@paddle.local' },
          { onConflict: 'customer_id' }
        )
    }
  } catch {}
}

export async function resolveCustomerAndSubscriptionsForUser(user: {
  id: string
  email?: string | null
}): Promise<{
  customerId: string | null
  email: string | null
  subscriptions: MirroredSubscription[]
}> {
  const emailNorm = (user.email || '').trim().toLowerCase()

  // 1. Try Supabase Postgres first
  try {
    const supabase = createAdminClient(5000)
    let customerRow: any = null

    if (user.id) {
      const { data } = await supabase
        .from('customers')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()
      customerRow = data
    }

    if (!customerRow && emailNorm) {
      const { data } = await supabase
        .from('customers')
        .select('*')
        .ilike('email', emailNorm)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      customerRow = data
    }

    if (customerRow?.customer_id) {
      const { data: subs } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('customer_id', customerRow.customer_id)
        .order('updated_at', { ascending: false })

      return {
        customerId: customerRow.customer_id,
        email: customerRow.email,
        subscriptions: (subs || []) as MirroredSubscription[],
      }
    }
  } catch (err) {
    console.warn('[Paddle Mirror] Supabase lookup notice:', err)
  }

  // 2. Fallback to local SQLite
  const sqlite = getSqlite()
  if (sqlite) {
    ensureLocalBillingTables(sqlite)
    try {
      let customerRow = user.id
        ? sqlite.prepare('SELECT * FROM customers WHERE user_id = ? LIMIT 1').get(user.id)
        : null

      if (!customerRow && emailNorm) {
        customerRow = sqlite
          .prepare('SELECT * FROM customers WHERE LOWER(email) = ? ORDER BY updated_at DESC LIMIT 1')
          .get(emailNorm)
      }

      if (customerRow?.customer_id) {
        const subs = sqlite
          .prepare('SELECT * FROM subscriptions WHERE customer_id = ? ORDER BY updated_at DESC')
          .all(customerRow.customer_id)
        return {
          customerId: customerRow.customer_id,
          email: customerRow.email,
          subscriptions: (subs || []) as MirroredSubscription[],
        }
      }
    } catch {}
  }

  return { customerId: null, email: emailNorm || null, subscriptions: [] }
}
