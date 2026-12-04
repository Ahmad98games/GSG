/**
 * Paddle Sandbox Catalog Seed Script
 * Creates Starter, Pro, and Advanced products with Monthly + Annual prices,
 * 7-day free trials, and PPP-adjusted country overrides (GB, IE, AU).
 *
 * Usage:
 *   PADDLE_SANDBOX_API_KEY=pdl_sdbx_... node scripts/seed-paddle-sandbox.mjs
 *   (or set PADDLE_SANDBOX_API_KEY / PADDLE_API_KEY in .env.local)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load .env.local if key is not already in process.env
if (!process.env.PADDLE_SANDBOX_API_KEY && !process.env.PADDLE_API_KEY) {
  const envLocalPath = path.join(rootDir, '.env.local');
  if (fs.existsSync(envLocalPath)) {
    const lines = fs.readFileSync(envLocalPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*(PADDLE_SANDBOX_API_KEY|PADDLE_API_KEY)\s*=\s*(.+)\s*$/);
      if (match) {
        process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
      }
    }
  }
}

const API_KEY = process.env.PADDLE_SANDBOX_API_KEY || process.env.PADDLE_API_KEY;
const BASE_URL = 'https://sandbox-api.paddle.com';

if (!API_KEY) {
  console.error('\n❌ Missing PADDLE_SANDBOX_API_KEY (or PADDLE_API_KEY).');
  console.error('   Get one at: https://sandbox-vendors.paddle.com/settings/authentication');
  console.error('   Required permissions: product.write, price.write');
  console.error('   Then add PADDLE_SANDBOX_API_KEY=pdl_sdbx_... to omnora-prime-v13/.env.local and re-run.\n');
  process.exit(1);
}

const PLANS = [
  {
    name: 'Starter',
    tax_category: 'saas',
    description: 'Starter plan — core factory & POS operations with 7-day free trial.',
    monthly: {
      amount: '1000', // USD 10.00
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '800', currency_code: 'GBP' } },   // £8.00
        { country_codes: ['IE'], unit_price: { amount: '900', currency_code: 'EUR' } },   // €9.00
        { country_codes: ['AU'], unit_price: { amount: '1500', currency_code: 'AUD' } },  // A$15.00
      ],
    },
    annual: {
      amount: '10000', // USD 100.00
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '8000', currency_code: 'GBP' } },  // £80.00
        { country_codes: ['IE'], unit_price: { amount: '9000', currency_code: 'EUR' } },  // €90.00
        { country_codes: ['AU'], unit_price: { amount: '15000', currency_code: 'AUD' } }, // A$150.00
      ],
    },
  },
  {
    name: 'Pro',
    tax_category: 'saas',
    description: 'Pro plan — multi-terminal operations, analytics & 7-day free trial.',
    monthly: {
      amount: '4000', // USD 40.00
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '3200', currency_code: 'GBP' } },  // £32.00
        { country_codes: ['IE'], unit_price: { amount: '3600', currency_code: 'EUR' } },  // €36.00
        { country_codes: ['AU'], unit_price: { amount: '5900', currency_code: 'AUD' } },  // A$59.00
      ],
    },
    annual: {
      amount: '40000', // USD 400.00
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '32000', currency_code: 'GBP' } }, // £320.00
        { country_codes: ['IE'], unit_price: { amount: '36000', currency_code: 'EUR' } }, // €360.00
        { country_codes: ['AU'], unit_price: { amount: '59000', currency_code: 'AUD' } }, // A$590.00
      ],
    },
  },
  {
    name: 'Advanced',
    tax_category: 'saas',
    description: 'Advanced plan — enterprise scale, priority support & 7-day free trial.',
    monthly: {
      amount: '12000', // USD 120.00
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '9500', currency_code: 'GBP' } },   // £95.00
        { country_codes: ['IE'], unit_price: { amount: '10900', currency_code: 'EUR' } },  // €109.00
        { country_codes: ['AU'], unit_price: { amount: '17900', currency_code: 'AUD' } },  // A$179.00
      ],
    },
    annual: {
      amount: '120000', // USD 1200.00
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '95000', currency_code: 'GBP' } },  // £950.00
        { country_codes: ['IE'], unit_price: { amount: '109000', currency_code: 'EUR' } }, // €1,090.00
        { country_codes: ['AU'], unit_price: { amount: '179000', currency_code: 'AUD' } }, // A$1,790.00
      ],
    },
  },
];

async function paddleRequest(endpoint, body) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`Paddle API ${endpoint} failed (${res.status}): ${JSON.stringify(json)}`);
  }
  return json.data;
}

async function main() {
  const mapping = [];

  for (const plan of PLANS) {
    console.log(`Creating product: ${plan.name}...`);
    const product = await paddleRequest('/products', {
      name: plan.name,
      tax_category: plan.tax_category,
      description: plan.description,
    });

    const monthlyPrice = await paddleRequest('/prices', {
      product_id: product.id,
      name: 'Monthly',
      description: `${plan.name} monthly USD`,
      unit_price: { amount: plan.monthly.amount, currency_code: 'USD' },
      billing_cycle: { interval: 'month', frequency: 1 },
      trial_period: { interval: 'day', frequency: 7 },
      unit_price_overrides: plan.monthly.overrides,
    });

    const annualPrice = await paddleRequest('/prices', {
      product_id: product.id,
      name: 'Annual',
      description: `${plan.name} annual USD`,
      unit_price: { amount: plan.annual.amount, currency_code: 'USD' },
      billing_cycle: { interval: 'year', frequency: 1 },
      trial_period: { interval: 'day', frequency: 7 },
      unit_price_overrides: plan.annual.overrides,
    });

    mapping.push({
      plan: plan.name,
      product_id: product.id,
      monthly_price_id: monthlyPrice.id,
      annual_price_id: annualPrice.id,
    });
  }

  console.log('\n✅ Paddle Sandbox Catalog Created:\n');
  console.log(JSON.stringify(mapping, null, 2));
}

main().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
