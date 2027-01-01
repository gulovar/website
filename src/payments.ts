// Set this public origin at build time only when the payments service is ready.
export const paymentsOrigin: string = import.meta.env.VITE_PAYMENTS_ORIGIN || ''
if (paymentsOrigin && new URL(paymentsOrigin).origin !== paymentsOrigin) {
  throw Error('VITE_PAYMENTS_ORIGIN must be an origin without a trailing slash.')
}

// The release Stripe pairs with the API version the payments service pins.
const stripeScript = 'https://js.stripe.com/endive/stripe.js?advancedFraudSignals=false'

type StripeError = { message?: string; type?: string }
type Handler = (event: any) => void
export type StripeElement = {
  mount: (target: HTMLElement) => void
  destroy: () => void
  on: (event: string, handler: Handler) => void
}
export type StripeElements = {
  create: (type: string, options?: object) => StripeElement
  submit: () => Promise<{ error?: StripeError }>
  update: (options: object) => void
}
export type Stripe = {
  elements: (options: object) => StripeElements
  confirmPayment: (options: object) => Promise<{ error?: StripeError }>
}
declare global {
  interface Window {
    Stripe?: (key: string) => Stripe
  }
}

async function call<T>(path: string, data: object): Promise<T> {
  const res = await fetch(paymentsOrigin + '/v1/payments/' + path, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(30000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.headers.get('Content-Type')?.includes('application/json'))
    throw Error(
      path === 'status'
        ? 'We can’t check the payment right now.'
        : 'Payments are unavailable. You haven’t been charged.',
    )
  const result = await res.json()
  if (!res.ok) throw Object.assign(Error(result.error?.message), { status: res.status })
  return result
}

let loading: Promise<Stripe> | undefined
export let testMode = false

// Stripe's script runs only after someone picks a method that needs it.
export function loadStripe(): Promise<Stripe> {
  loading ??= (async () => {
    const { publishableKey } = await call<{ publishableKey: string }>('config', {})
    if (!publishableKey) throw Error('Card payments aren’t set up on this server.')
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = stripeScript
      script.onload = () => resolve()
      script.onerror = () => {
        script.remove()
        reject(Error('Stripe didn’t load. Check your connection or content blocker.'))
      }
      document.head.append(script)
    })
    if (!window.Stripe) throw Error('Stripe didn’t load.')
    testMode = publishableKey.startsWith('pk_test_')
    return window.Stripe(publishableKey)
  })()
  loading.catch(() => (loading = undefined))
  return loading
}

export type Voucher = { code: string; digest: string }

// Same symbols, grouping and digest as the wallet service. The code stays in
// this page. Only the digest goes to the payments service.
const symbols = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ23456789'
export async function newVoucher(): Promise<Voucher> {
  let code = ''
  while (code.length < 24) {
    for (const byte of crypto.getRandomValues(new Uint8Array(32))) {
      // 238 is the largest multiple of 34 in a byte, so no symbol is favored.
      if (byte < 238 && code.length < 24) code += symbols[byte % 34]
    }
  }
  const data = new TextEncoder().encode('gulovar.voucher.v1\0' + code)
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
  return {
    code: code.match(/.{4}/g)!.join('-'),
    digest: Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join(''),
  }
}

export type Started = { id: string; clientSecret: string }
export const startPayment = (method: 'card' | 'apple', dollars: number, voucher: Voucher) =>
  call<Started>('create', { method, amount: dollars * 100, voucher: voucher.digest })

type State = 'pending' | 'seen' | 'expired' | 'held' | 'canceled' | 'ready' | 'gone'

export async function paymentState(id: string): Promise<State> {
  try {
    return (await call<{ state: State }>('status', { id })).state
  } catch (e) {
    // The service forgets a payment some time after it ends. Only the voucher
    // can tell whether it was paid.
    if ((e as { status?: number }).status === 404) return 'gone'
    throw e
  }
}

// An open bitcoin payment. The page keeps it while the buyer looks elsewhere.
export type Invoice = {
  id: string
  address: string
  amount: string
  deadline: number
  dollars: number
  voucher: Voucher
}

export async function startBitcoin(dollars: number, voucher: Voucher): Promise<Invoice> {
  const { id, address, amount, seconds } = await call<{
    id: string
    address: string
    amount: string
    seconds: number
  }>('create', { method: 'bitcoin', amount: dollars * 100, voucher: voucher.digest })
  return { id, address, amount, deadline: Date.now() + seconds * 1000, dollars, voucher }
}

// Calls back with each state until the payment ends or the caller leaves.
export function watchPayment(id: string, report: (state: State) => void): () => void {
  let timer: ReturnType<typeof setTimeout>
  let gone = false
  const check = async () => {
    let state: State | undefined
    try {
      state = await paymentState(id)
    } catch {
      // Offline or busy. The next check may work.
    }
    if (gone) return
    if (state) report(state)
    if (!state || !['ready', 'canceled', 'gone'].includes(state)) timer = setTimeout(check, 4000)
  }
  void check()
  return () => {
    gone = true
    clearTimeout(timer)
  }
}

// Resolves once the voucher can be redeemed.
export async function paymentReady(id: string): Promise<void> {
  const until = Date.now() + 60_000
  while (Date.now() < until) {
    const state = await paymentState(id).catch(() => undefined)
    if (state === 'ready' || state === 'gone') return
    if (state === 'canceled') throw Error('The payment was canceled.')
    await new Promise((resolve) => setTimeout(resolve, 1500))
  }
  throw Error('The payment is taking longer than usual to confirm.')
}
