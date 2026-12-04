export type PaddleSubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'paused'
  | 'canceled'
  | string

export interface MirroredSubscription {
  subscription_id: string
  customer_id: string
  status: PaddleSubscriptionStatus
  price_id: string
  product_id: string
  scheduled_change_action?: string | null
  scheduled_change_at?: string | null
  created_at?: string
  updated_at?: string
}

/**
 * Determines whether a mirrored Paddle subscription grants paid access.
 * - Treats BOTH `active` AND `trialing` as access-granting.
 * - Does NOT revoke access merely because `scheduled_change_action` (e.g. 'cancel' or 'pause') exists.
 * - Revokes access only when `status` actually becomes `canceled`, `paused`, or `past_due`.
 */
export function hasPaidAccess(subscription: MirroredSubscription | null | undefined): boolean {
  if (!subscription) return false
  const status = String(subscription.status || '').toLowerCase()
  return status === 'active' || status === 'trialing'
}

export function getSubscriptionAccessSummary(subscription: MirroredSubscription | null | undefined): {
  allowed: boolean
  status: string
  hasScheduledChange: boolean
  scheduledAction: string | null
  scheduledAt: string | null
} {
  if (!subscription) {
    return {
      allowed: false,
      status: 'none',
      hasScheduledChange: false,
      scheduledAction: null,
      scheduledAt: null,
    }
  }
  const allowed = hasPaidAccess(subscription)
  const scheduledAction = subscription.scheduled_change_action || null
  const scheduledAt = subscription.scheduled_change_at || null
  return {
    allowed,
    status: subscription.status,
    hasScheduledChange: Boolean(scheduledAction),
    scheduledAction,
    scheduledAt,
  }
}
