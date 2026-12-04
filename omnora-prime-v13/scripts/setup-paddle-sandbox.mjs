/**
 * Complete Paddle Sandbox Provisioning Script (IPv4-safe https.request)
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const envLocalPath = path.join(rootDir, '.env.local');

function loadEnvLocal() {
  if (!fs.existsSync(envLocalPath)) return;
  const lines = fs.readFileSync(envLocalPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

function updateEnvLocal(vars) {
  let content = fs.existsSync(envLocalPath) ? fs.readFileSync(envLocalPath, 'utf8') : '';
  for (const [k, v] of Object.entries(vars)) {
    if (!v) continue;
    const re = new RegExp(`^${k}=.*$`, 'm');
    if (re.test(content)) {
      content = content.replace(re, `${k}=${v}`);
    } else {
      content += (content.endsWith('\n') || content === '' ? '' : '\n') + `${k}=${v}\n`;
    }
  }
  fs.writeFileSync(envLocalPath, content, 'utf8');
}

loadEnvLocal();

const API_KEY = process.env.PADDLE_SANDBOX_API_KEY || process.env.PADDLE_API_KEY;
const DOMAIN = process.env.PADDLE_CHECKOUT_DOMAIN || 'https://noxishub.app';

if (!API_KEY) {
  console.error('❌ Missing PADDLE_SANDBOX_API_KEY (or PADDLE_API_KEY).');
  process.exit(1);
}

function paddleApi(method, endpoint, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request(
      {
        hostname: 'sandbox-api.paddle.com',
        path: endpoint,
        method,
        family: 4,
        timeout: 20000,
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          let json = {};
          try {
            json = JSON.parse(raw);
          } catch {}
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            data: json.data,
            error: json.error || raw,
          });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const PLANS = [
  {
    name: 'Starter',
    tax_category: 'saas',
    description: 'Starter plan — core factory & POS operations with 7-day free trial.',
    monthly: {
      amount: '1000',
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '800', currency_code: 'GBP' } },
        { country_codes: ['IE'], unit_price: { amount: '900', currency_code: 'EUR' } },
        { country_codes: ['AU'], unit_price: { amount: '1500', currency_code: 'AUD' } },
      ],
    },
    annual: {
      amount: '10000',
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '8000', currency_code: 'GBP' } },
        { country_codes: ['IE'], unit_price: { amount: '9000', currency_code: 'EUR' } },
        { country_codes: ['AU'], unit_price: { amount: '15000', currency_code: 'AUD' } },
      ],
    },
  },
  {
    name: 'Pro',
    tax_category: 'saas',
    description: 'Pro plan — multi-terminal operations, analytics & 7-day free trial.',
    monthly: {
      amount: '4000',
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '3200', currency_code: 'GBP' } },
        { country_codes: ['IE'], unit_price: { amount: '3600', currency_code: 'EUR' } },
        { country_codes: ['AU'], unit_price: { amount: '5900', currency_code: 'AUD' } },
      ],
    },
    annual: {
      amount: '40000',
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '32000', currency_code: 'GBP' } },
        { country_codes: ['IE'], unit_price: { amount: '36000', currency_code: 'EUR' } },
        { country_codes: ['AU'], unit_price: { amount: '59000', currency_code: 'AUD' } },
      ],
    },
  },
  {
    name: 'Advanced',
    tax_category: 'saas',
    description: 'Advanced plan — enterprise scale, priority support & 7-day free trial.',
    monthly: {
      amount: '12000',
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '9500', currency_code: 'GBP' } },
        { country_codes: ['IE'], unit_price: { amount: '10900', currency_code: 'EUR' } },
        { country_codes: ['AU'], unit_price: { amount: '17900', currency_code: 'AUD' } },
      ],
    },
    annual: {
      amount: '120000',
      overrides: [
        { country_codes: ['GB'], unit_price: { amount: '95000', currency_code: 'GBP' } },
        { country_codes: ['IE'], unit_price: { amount: '109000', currency_code: 'EUR' } },
        { country_codes: ['AU'], unit_price: { amount: '179000', currency_code: 'AUD' } },
      ],
    },
  },
];

async function main() {
  console.log('\n=== 1. CURRENT SANDBOX SETTINGS (READ-ONLY) ===');
  const pm = await paddleApi('GET', '/settings/checkout-payment-methods');
  const tax = await paddleApi('GET', '/settings/tax');
  const bal = await paddleApi('GET', '/settings/balance-currency');
  console.log('Checkout Payment Methods:', JSON.stringify(pm.ok ? pm.data : { status: pm.status, error: pm.error }));
  console.log('Sales Tax Mode:', JSON.stringify(tax.ok ? tax.data : { status: tax.status, error: tax.error }));
  console.log('Balance Currency:', JSON.stringify(bal.ok ? bal.data : { status: bal.status, error: bal.error }));

  console.log('\n=== 2. DEFAULT CHECKOUT URL ===');
  const checkoutUrlRes = await paddleApi('PATCH', '/settings/checkout-url', {
    default_url: `${DOMAIN}/pricing`,
  });
  if (checkoutUrlRes.ok) {
    console.log('✓ Default checkout URL set to:', `${DOMAIN}/pricing`);
  } else {
    console.warn(`⚠ Could not set default checkout URL (status ${checkoutUrlRes.status}):`, JSON.stringify(checkoutUrlRes.error));
  }

  console.log('\n=== 3. WEBHOOK NOTIFICATION DESTINATION ===');
  let webhookSecret = '';
  const hookRes = await paddleApi('POST', '/notification-settings', {
    description: 'Noxis Hub Webhook Fulfillment',
    destination: `${DOMAIN}/api/webhooks/paddle`,
    type: 'url',
    active: true,
    api_version: 1,
    subscribed_events: [
      'subscription.created',
      'subscription.updated',
      'subscription.canceled',
      'customer.created',
      'customer.updated',
      'transaction.completed',
    ],
  });
  if (hookRes.ok && hookRes.data) {
    webhookSecret = hookRes.data.endpoint_secret_key || '';
    console.log('✓ Notification setting created:', hookRes.data.id);
    console.log('✓ Signing secret:', webhookSecret ? `${webhookSecret.slice(0, 14)}...` : 'none');
  } else {
    console.warn(`⚠ Could not create webhook destination (status ${hookRes.status}):`, JSON.stringify(hookRes.error));
  }

  console.log('\n=== 4. CREATING 3-TIER PRODUCT CATALOG ===');
  const catalog = [];
  for (const plan of PLANS) {
    const prodRes = await paddleApi('POST', '/products', {
      name: plan.name,
      tax_category: plan.tax_category,
      description: plan.description,
    });
    if (!prodRes.ok) {
      throw new Error(`Failed creating product ${plan.name} (${prodRes.status}): ${JSON.stringify(prodRes.error)}`);
    }
    const product = prodRes.data;

    const mRes = await paddleApi('POST', '/prices', {
      product_id: product.id,
      name: 'Monthly',
      description: `${plan.name} monthly USD`,
      unit_price: { amount: plan.monthly.amount, currency_code: 'USD' },
      billing_cycle: { interval: 'month', frequency: 1 },
      trial_period: { interval: 'day', frequency: 7 },
      unit_price_overrides: plan.monthly.overrides,
    });
    if (!mRes.ok) throw new Error(`Failed creating monthly price for ${plan.name}: ${JSON.stringify(mRes.error)}`);

    const yRes = await paddleApi('POST', '/prices', {
      product_id: product.id,
      name: 'Annual',
      description: `${plan.name} annual USD`,
      unit_price: { amount: plan.annual.amount, currency_code: 'USD' },
      billing_cycle: { interval: 'year', frequency: 1 },
      trial_period: { interval: 'day', frequency: 7 },
      unit_price_overrides: plan.annual.overrides,
    });
    if (!yRes.ok) throw new Error(`Failed creating annual price for ${plan.name}: ${JSON.stringify(yRes.error)}`);

    catalog.push({
      plan: plan.name,
      product_id: product.id,
      monthly_price_id: mRes.data.id,
      annual_price_id: yRes.data.id,
    });
  }

  console.log('\n✅ CATALOG CREATED:\n', JSON.stringify(catalog, null, 2));

  const starter = catalog.find((c) => c.plan === 'Starter');
  const pro = catalog.find((c) => c.plan === 'Pro');
  const adv = catalog.find((c) => c.plan === 'Advanced');

  updateEnvLocal({
    PADDLE_WEBHOOK_SECRET: webhookSecret || undefined,
    NEXT_PUBLIC_PADDLE_STARTER_MONTH_PRICE_ID: starter?.monthly_price_id,
    NEXT_PUBLIC_PADDLE_STARTER_YEAR_PRICE_ID: starter?.annual_price_id,
    NEXT_PUBLIC_PADDLE_PRO_MONTH_PRICE_ID: pro?.monthly_price_id,
    NEXT_PUBLIC_PADDLE_PRO_YEAR_PRICE_ID: pro?.annual_price_id,
    NEXT_PUBLIC_PADDLE_ADVANCED_MONTH_PRICE_ID: adv?.monthly_price_id,
    NEXT_PUBLIC_PADDLE_ADVANCED_YEAR_PRICE_ID: adv?.annual_price_id,
  });

  console.log('\n✓ Updated .env.local with Price IDs and Webhook Signing Secret!');
}

main().catch((err) => {
  console.error('❌ Setup failed:', err.message);
  process.exit(1);
});
