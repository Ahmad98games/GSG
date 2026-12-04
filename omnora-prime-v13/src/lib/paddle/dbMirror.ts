import { createClient } from '@supabase/supabase-js'
import { db } from '@/lib/db/client'

function getSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey || serviceKey === 'placeholder') return null
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

function getSqliteInstance() {
  try {
    return (db as any).$client || null
  } catch {
    return null
  }
}

function ensureLocalPaddleTables(sqlite: any) {
  if (!sqlite) return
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
}

export async function upsertPaddleCustomer(params: {
  customerId: string
  email: string
  userId?: string | null
  createdAt?: string
  updatedAt?: string
}) {
  const now = new Date().toISOString()
  const payload = {
    customer_id: params.customerId,
    email: params.email,
    ...(params.userId ? { user_id: params.userId } : {}),
    updated_at: params.updatedAt || now,
  }

  // 1. Local SQLite mirror
  const sqlite = getSqliteInstance()
  if (sqlite) {
    ensureLocalPaddleTables(sqlite)
    sqlite
      .prepare(
        `INSERT INTO customers (customer_id, email, user_id, created_at, updated_at)
         VALUES (@customer_id, @email, @user_id, @created_at, @updated_at)
         ON CONFLICT(customer_id) DO UPDATE SET
           email = excluded.email,
           user_id = COALESCE(excluded.user_id, customers.user_id),
           updated_at = excluded.updated_at`
      )
      .run({
        customer_id: params.customerId,
        email: params.email,
        user_id: params.userId || null,
        created_at: params.createdAt || now,
        updated_at: params.updatedAt || now,
      })
  }

  // 2. Supabase Postgres mirror
  const supa = getSupabaseAdminClient()
  if (supa) {
    const { error } = await supa
      .from('customers')
      .upsert(
        {
          ...payload,
          created_at: params.createdAt || now,
        },
        { onConflict: 'customer_id' }
      )
    if (error) {
      throw new Error(`Supabase customer upsert failed: ${error.message}`)
    }
  }
}

export async function upsertPaddleSubscription(params: {
  subscriptionId: string
  customerId: string
  status: string
  priceId: string
  productId: string
  scheduledChangeAction?: string | null
  scheduledChangeAt?: string | null
  createdAt?: string
  updatedAt?: string
}) {
  const now = new Date().toISOString()

  // Ensure parent customer stub exists for FK integrity if subscription webhook arrives before customer.created
  const sqlite = getSqliteInstance()
  if (sqlite) {
    ensureLocalPaddleTables(sqlite)
    sqlite
      .prepare(
        `INSERT OR IGNORE INTO customers (customer_id, email, created_at, updated_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(params.customerId, `${params.customerId}@pending.paddle`, now, now)

    sqlite
      .prepare(
        `INSERT INTO subscriptions (
          subscription_id, customer_id, status, price_id, product_id,
          scheduled_change_action, scheduled_change_at, created_at, updated_at
        ) VALUES (
          @subscription_id, @customer_id, @status, @price_id, @product_id,
          @scheduled_change_action, @scheduled_change_at, @created_at, @updated_at
        )
        ON CONFLICT(subscription_id) DO UPDATE SET
          customer_id = excluded.customer_id,
          status = excluded.status,
          price_id = excluded.price_id,
          product_id = excluded.product_id,
          scheduled_change_action = excluded.scheduled_change_action,
          scheduled_change_at = excluded.scheduled_change_at,
          updated_at = excluded.updated_at`
      )
      .run({
        subscription_id: params.subscriptionId,
        customer_id: params.customerId,
        status: params.status,
        price_id: params.priceId,
        product_id: params.productId,
        scheduled_change_action: params.scheduledChangeAction || null,
        scheduled_change_at: params.scheduledChangeAt || null,
        created_at: params.createdAt || now,
        updated_at: params.updatedAt || now,
      })
  }

  const supa = getSupabaseAdminClient()
  if (supa) {
    // Ensure customer row exists before FK upsert in out-of-order deliveries
    await supa
      .from('customers')
      .upsert(
        {
          customer_id: params.customerId,
          email: `${params.customerId}@pending.paddle`,
          created_at: now,
          updated_at: now,
        },
        { onConflict: 'customer_id', ignoreDuplicates: true }
      )

    const { error } = await supa.from('subscriptions').upsert(
      {
        subscription_id: params.subscriptionId,
        customer_id: params.customerId,
        status: params.status,
        price_id: params.priceId,
        product_id: params.productId,
        scheduled_change_action: params.scheduledChangeAction || null,
        scheduled_change_at: params.scheduledChangeAt || null,
        created_at: params.createdAt || now,
        updated_at: params.updatedAt || now,
      },
      { onConflict: 'subscription_id' }
    )
    if (error) {
      throw new Error(`Supabase subscription upsert failed: ${error.message}`)
    }
  }
}

export async function findCustomerByUserOrEmail(userId: string, email?: string | null) {
  const supa = getSupabaseAdminClient()
  if (supa) {
    const { data: byUser } = await supa
      .from('customers')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()
    if (byUser) return byUser

    if (email) {
      const { data: byEmail } = await supa
        .from('customers')
        .select('*')
        .ilike('email', email.trim())
        .maybeSingle()
      if (byEmail) return byEmail
    }
  }

  const sqlite = getSqliteInstance()
  if (sqlite) {
    ensureLocalPaddleTables(sqlite)
    const row =
      sqlite.prepare('SELECT * FROM customers WHERE user_id = ? LIMIT 1').get(userId) ||
      (email
        ? sqlite.prepare('SELECT * FROM customers WHERE LOWER(email) = LOWER(?) LIMIT 1').get(email.trim())
        : null)
    if (row) return row
  }

  return null
}

export async function findSubscriptionsForCustomer(customerId: string) {
  const supa = getSupabaseAdminClient()
  if (supa) {
    const { data } = await supa
      .from('subscriptions')
      .select('*')
      .eq('customer_id', customerId)
      .order('updated_at', { ascending: false })
    if (data) return data
  }

  const sqlite = getSqliteInstance()
  if (sqlite) {
    ensureLocalPaddleTables(sqlite)
    return sqlite
      .prepare('SELECT * FROM subscriptions WHERE customer_id = ? ORDER BY updated_at DESC')
      .all(customerId)
  }

  return []
}
