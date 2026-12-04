import { Environment, Paddle } from '@paddle/paddle-node-sdk'

let _paddleInstance: Paddle | null = null

export function getPaddleEnvironment(): Environment {
  const raw = process.env.PADDLE_ENV || process.env.NEXT_PUBLIC_PADDLE_ENV
  if (!raw) {
    throw new Error(
      'Missing Paddle environment variable: set PADDLE_ENV or NEXT_PUBLIC_PADDLE_ENV to "sandbox" or "production".'
    )
  }
  const normalized = raw.trim().toLowerCase()
  if (normalized === 'sandbox') return Environment.sandbox
  if (normalized === 'production') return Environment.production
  throw new Error(
    `Invalid Paddle environment "${raw}". Must be explicitly "sandbox" or "production".`
  )
}

export function getPaddleClient(): Paddle {
  if (_paddleInstance) return _paddleInstance

  const apiKey = process.env.PADDLE_API_KEY || process.env.PADDLE_SANDBOX_API_KEY
  if (!apiKey) {
    throw new Error(
      'Missing PADDLE_API_KEY (or PADDLE_SANDBOX_API_KEY) server-side environment variable.'
    )
  }

  const environment = getPaddleEnvironment()
  _paddleInstance = new Paddle(apiKey, { environment })
  return _paddleInstance
}
