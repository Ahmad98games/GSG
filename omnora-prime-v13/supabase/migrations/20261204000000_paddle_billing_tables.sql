-- Paddle Billing Mirror Tables (Customers & Subscriptions)
-- Supports idempotent webhook mirroring for subscription lifecycle & portal resolution.

CREATE TABLE IF NOT EXISTS public.customers (
  customer_id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_email ON public.customers (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON public.customers (user_id);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  subscription_id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES public.customers(customer_id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  price_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  scheduled_change_action TEXT,
  scheduled_change_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_customer_id ON public.subscriptions (customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions (status);

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can read their own customer & subscription rows
CREATE POLICY IF NOT EXISTS "Users can view own customer row"
  ON public.customers FOR SELECT
  USING (auth.uid() = user_id OR LOWER(email) = LOWER(auth.jwt()->>'email'));

CREATE POLICY IF NOT EXISTS "Users can view own subscriptions"
  ON public.subscriptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.customers c
      WHERE c.customer_id = subscriptions.customer_id
        AND (c.user_id = auth.uid() OR LOWER(c.email) = LOWER(auth.jwt()->>'email'))
    )
  );
