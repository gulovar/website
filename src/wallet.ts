// Set this public origin at build time only when the wallet API is ready.
export const walletOrigin: string = import.meta.env.VITE_WALLET_ORIGIN || ''
if (walletOrigin) {
  const url = new URL(walletOrigin)
  if (url.protocol !== 'https:' || url.origin !== walletOrigin) {
    throw Error('VITE_WALLET_ORIGIN must be an HTTPS origin without a trailing slash.')
  }
}

export type Info = { balance: number; configured: boolean; demo?: boolean }
export type Setup = { code: string; secret: string; uri: string }
export type Session = { token: string; expires: number; validUntil: number }
type Responses = {
  create: Setup
  activate: Session
  unlock: Session
  account: Info
  revoke: Info
  redeem: Info
  lock: { locked: true }
  delete: { deleted: true }
}

// Route of each action under the gateway's /v1/wallet/ prefix.
const routes: Record<keyof Responses, string> = {
  create: 'create',
  activate: 'activate',
  unlock: 'sessions/create',
  account: 'balance',
  revoke: 'keys/revoke',
  redeem: 'vouchers/redeem',
  lock: 'sessions/end',
  delete: 'delete',
}

export class SessionExpired extends Error {}

export async function walletRequest<T extends keyof Responses>(
  action: T,
  data: Record<string, string>,
  token?: string,
): Promise<Responses[T]> {
  if (!walletOrigin) throw Error('Wallet service unavailable.')
  const res = await fetch(walletOrigin + '/v1/wallet/' + routes[action], {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(15000),
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify(data),
  })
  if (res.status === 401 && token) throw new SessionExpired()
  if (!res.headers.get('Content-Type')?.includes('application/json'))
    throw Error('Wallet service unavailable. Please try again later.')
  // The server never says which part was wrong, so name what to check.
  if (res.status === 401)
    throw Error(
      action === 'activate'
        ? 'That code didn’t work. Enter a new code from your authenticator. Setup expires after 15 minutes.'
        : 'That didn’t work. Check that the access code and authenticator belong to the same wallet, and use a new six-digit code.',
    )
  const result = await res.json()
  if (!res.ok)
    throw Object.assign(Error(result.error?.message || 'Please try again.'), { status: res.status })
  return result
}

// A slow server can add the credit and still answer too late. Trying again
// would then call the voucher invalid, so let the balance decide.
export async function redeemVoucher(voucher: string, token: string): Promise<Info> {
  const before = await walletRequest('account', {}, token)
  try {
    return await walletRequest('redeem', { voucher }, token)
  } catch (e) {
    if (e instanceof SessionExpired || (e as { status?: number }).status === 400) throw e
    await new Promise((done) => setTimeout(done, 5000))
    const after = await walletRequest('account', {}, token).catch(() => undefined)
    if (after && after.balance > before.balance) return after
    throw e
  }
}
