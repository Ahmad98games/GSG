export interface Tier {
  name: 'Starter' | 'Pro' | 'Advanced'
  description: string
  features: string[]
  priceId: { month: string; year: string }
}

export const PADDLE_TIERS: Tier[] = [
  {
    name: 'Starter',
    description: 'Essential offline-first POS, invoicing, and stock tracking for single-counter businesses.',
    features: [
      '7-day free trial included',
      'Offline-first SQLite POS & billing',
      'Up to 1,000 inventory SKUs',
      'Customer & supplier ledger (Khata)',
      'Thermal receipt & A4 invoice printing',
    ],
    priceId: {
      month: process.env.NEXT_PUBLIC_PADDLE_STARTER_MONTH_PRICE_ID || '',
      year: process.env.NEXT_PUBLIC_PADDLE_STARTER_YEAR_PRICE_ID || '',
    },
  },
  {
    name: 'Pro',
    description: 'Complete factory floor, karigar payroll, multi-terminal LAN sync, and WhatsApp automation.',
    features: [
      '7-day free trial included',
      'Unlimited inventory & garment sizing matrix',
      'Karigar piece-rate wages & Peshgi ledger',
      'Multi-workstation LAN sync (up to 15 PCs)',
      'Automated WhatsApp invoicing & alerts',
    ],
    priceId: {
      month: process.env.NEXT_PUBLIC_PADDLE_PRO_MONTH_PRICE_ID || '',
      year: process.env.NEXT_PUBLIC_PADDLE_PRO_YEAR_PRICE_ID || '',
    },
  },
  {
    name: 'Advanced',
    description: 'Enterprise multi-branch grid, priority support, compliance audit trail, and custom API access.',
    features: [
      '7-day free trial included',
      'Multi-branch inventory & transfer grid',
      'Cryptographically sealed audit trail',
      '50+ LAN & mobile companion terminals',
      'Dedicated priority onboarding & SLA',
    ],
    priceId: {
      month: process.env.NEXT_PUBLIC_PADDLE_ADVANCED_MONTH_PRICE_ID || '',
      year: process.env.NEXT_PUBLIC_PADDLE_ADVANCED_YEAR_PRICE_ID || '',
    },
  },
]
