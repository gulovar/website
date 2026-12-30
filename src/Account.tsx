import { QRCodeSVG } from 'qrcode.react'
import {
  walletOrigin,
  walletRequest,
  SessionExpired,
  type Info,
  type Session,
  type Setup,
} from './wallet'
import { useState, useEffect, useRef, type FormEvent } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  RefreshCw,
  Settings2,
  Ticket,
} from 'lucide-react'
import { Modal, CopyButton, betaSignup } from './ui'

import './wallet.css'

const walletHeadings = {
  home: 'Wallet',
  settings: 'Wallet settings',
  credit: 'Add credit',
  access: 'API key',
  delete: 'Delete wallet?',
  revoke: 'End all API keys?',
}
type WalletView = keyof typeof walletHeadings
const time = (t: number) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const formatBalance = (balance: number) =>
  balance.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  })
export type Panel = '' | 'create' | 'pair' | 'unlock' | 'wallet' | 'deleted' | 'expired'
type Props = {
  panel: Panel
  setPanel: (value: Panel) => void
  session: Session | null
  setSession: (value: Session | null) => void
}

export function Account({ panel, setPanel, session, setSession }: Props) {
  const [setup, setSetup] = useState<Setup>()
  const [info, setInfo] = useState<Info>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [view, setView] = useState<WalletView>('home')
  const [visible, setVisible] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  function openView(next: WalletView) {
    setError('')
    setVisible(false)
    setNotice('')

    setView(next)
  }
  useEffect(() => {
    if (panel === 'wallet') title.current?.focus()
  }, [view, panel])
  const [code, setCode] = useState('')
  const [otp, setOtp] = useState('')
  const [voucher, setVoucher] = useState('')
  const sample = !walletOrigin

  const go = (next: Panel) => {
    setPanel(next)
    openView('home')
    setOtp('')
    setCode('')
    setVoucher('')
  }
  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
    } catch (e) {
      if (e instanceof SessionExpired) {
        setSession(null)
        go('expired')
      } else setError(e instanceof Error ? e.message : 'Try again.')
    } finally {
      setBusy(false)
    }
  }
  const refresh = async () => {
    if (sample) setInfo({ balance: 0, configured: false })
    else if (session) setInfo(await walletRequest('account', {}, session.token))
  }
  function exploreSample() {
    const expires = Date.now() + 15 * 60_000
    setSetup(undefined)
    setSession({ token: '', expires, validUntil: expires, inference: 'example-only' })
    go('wallet')
  }
  useEffect(() => {
    if (panel === 'wallet' && session) void run(refresh)
    if (!sample && panel === 'create' && !setup) generate()
  }, [panel, session?.token])
  function generate() {
    void run(async () => {
      setSetup(await walletRequest('create', {}))
    })
  }
  function verify(e: FormEvent) {
    e.preventDefault()
    void run(async () => {
      const pair = panel === 'pair'
      const result = await walletRequest(pair ? 'activate' : 'unlock', {
        code: pair && setup ? setup.code : code,
        otp,
      })
      setSetup(undefined)
      setSession(result)
      go('wallet')
    })
  }
  function manage(path: 'lock' | 'delete' | 'revoke') {
    if (!session) return
    void run(async () => {
      if (!sample) await walletRequest(path, {}, session.token)
      if (path === 'delete' || path === 'lock') {
        setSession(null)
        go(path === 'delete' ? 'deleted' : '')
        return
      }
      openView('home')
      if (path === 'revoke' && session) {
        setSession({ ...session, inference: undefined })
        setNotice('All API keys ended.')
      }
    })
  }
  function redeem(event: FormEvent) {
    event.preventDefault()
    if (!session || sample || !info?.configured) return
    void run(async () => {
      const updated = await walletRequest('redeem', { voucher: voucher.trim() }, session.token)
      setInfo(updated)
      setVoucher('')
      openView('home')
      setNotice('Credit added.')
    })
  }
  const pairing = panel === 'pair'
  if (sample && !setup && (panel === 'create' || panel === 'unlock')) {
    return (
      <Modal className="account-dialog" close={() => setPanel('')}>
        <div className="stage">Closed beta</div>
        <h2 id="modal-heading">
          {panel === 'create' ? 'Get started with Gulovar' : 'Unlock your wallet'}
        </h2>
        <p>
          Wallets aren’t connected on this site yet. Email beta@gulovar.com to request access or explore
          a sample wallet.
        </p>
        <a className="btn wide" href={betaSignup}>
          Request beta access <ArrowRight size={17} />
        </a>
        <button
          className="textlink"
          onClick={() => {
            if (panel === 'unlock') exploreSample()
            else
              setSetup({
                code: 'DEMO-0000-0000-0000-0000-0000',
                secret: '',
                uri: 'Gulovar sample wallet. No authenticator setup required.',
              })
          }}
        >
          Explore a sample wallet
        </button>
      </Modal>
    )
  }
  return (
    <Modal
      className="account-dialog"
      close={() => {
        if (!busy) setPanel('')
      }}
    >
      {panel === 'create' && (
        <>
          <div className="stage">{sample ? 'Sample wallet' : 'Wallet setup'} · 1 of 2</div>
          <h2 id="modal-heading">Save your access code</h2>
          <p>
            {sample
              ? 'This example shows what an access code looks like. You don’t need to save it.'
              : 'Store it in a password manager. We can’t recover it.'}
          </p>
          {setup ? (
            <>
              <div className="secret access-code">
                <code>{setup.code}</code>
                {!sample && <CopyButton value={setup.code} />}
              </div>
              <button className="btn wide" onClick={() => go('pair')}>
                Continue <ArrowRight size={17} />
              </button>
              {!sample && (
                <p className="fine consent">
                  By continuing, you accept the{' '}
                  <a href="/legal/terms/" target="_blank">
                    terms of service
                  </a>{' '}
                  and{' '}
                  <a href="/legal/acceptable-use/" target="_blank">
                    acceptable use policy
                  </a>
                  . The{' '}
                  <a href="/legal/privacy/" target="_blank">
                    privacy policy
                  </a>{' '}
                  explains what we store.
                </p>
              )}
            </>
          ) : error ? (
            <button className="btn wide" onClick={generate}>
              Try again
            </button>
          ) : (
            <p role="status">Generating code…</p>
          )}
        </>
      )}
      {(pairing || panel === 'unlock') && (
        <>
          {pairing && <div className="stage">{sample ? 'Sample wallet' : 'Wallet setup'} · 2 of 2</div>}
          <h2 id="modal-heading">{pairing ? 'Pair your authenticator' : 'Unlock your wallet'}</h2>
          {pairing && setup && (
            <>
              <p>
                {sample
                  ? 'A real wallet uses an authenticator app as a second factor. This example QR code doesn’t pair a device.'
                  : 'Scan the QR code and enter the six-digit code.'}
              </p>
              <QRCodeSVG
                className="qr"
                value={setup.uri}
                size={200}
                marginSize={4}
                title="Authenticator setup QR code"
              />
              {!sample && (
                <details className="setup-key">
                  <summary>
                    Use a setup key instead <ChevronDown size={16} />
                  </summary>
                  <div className="secret">
                    <code>
                      {setup.secret.match(/.{1,4}/g)?.map((group, i) => (
                        <span key={i}>{group}</span>
                      ))}
                    </code>
                    <CopyButton value={setup.secret} />
                  </div>
                  <small>Back up this key separately from your access code.</small>
                </details>
              )}
            </>
          )}
          {sample ? (
            <button className="btn wide" onClick={exploreSample}>
              Open sample wallet <ArrowRight size={17} />
            </button>
          ) : (
            <form onSubmit={verify}>
              {!pairing && (
                <label>
                  Secret access code
                  <input
                    required
                    data-initial-focus
                    type="password"
                    autoComplete="off"
                    placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </label>
              )}
              <label>
                6-digit authenticator code
                <input
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
              </label>
              <button disabled={busy} className="btn wide">
                {pairing ? 'Activate wallet' : 'Unlock wallet'}
                <ArrowRight size={20} />
              </button>
            </form>
          )}
          <button disabled={busy} className="textlink" onClick={() => go('create')}>
            {pairing ? 'Back to access code' : 'Create a new wallet'}
          </button>
        </>
      )}
      {panel === 'wallet' && session && (
        <div className="wallet-view">
          <div className="wallet-head">
            {view !== 'home' && (
              <button
                className="wallet-icon back"
                aria-label="Back to wallet"
                disabled={busy}
                onClick={() =>
                  openView(view === 'delete' ? 'settings' : view === 'revoke' ? 'access' : 'home')
                }
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h2 id="modal-heading" ref={title} tabIndex={-1}>
              {sample && view === 'home' ? 'Sample wallet' : walletHeadings[view]}
            </h2>
            {view === 'home' && (
              <button
                className="wallet-icon"
                disabled={busy}
                title="Wallet settings"
                aria-label="Wallet settings"
                onClick={() => openView('settings')}
              >
                <Settings2 size={19} />
              </button>
            )}
          </div>
          {!info &&
            (busy ? (
              <p role="status">Checking balance…</p>
            ) : (
              <button className="textlink" onClick={() => run(refresh)}>
                Retry
              </button>
            ))}
          {info && view === 'home' && (
            <>
              <div className="funds">
                <div className="funds-top">
                  {sample || info.demo ? 'Sample balance' : 'Available balance'}
                  <button
                    aria-label="Refresh balance"
                    title="Refresh balance"
                    disabled={busy}
                    onClick={() => run(refresh)}
                  >
                    <RefreshCw size={15} />
                  </button>
                </div>
                <div className="funds-amount">
                  <output aria-label="Prepaid balance">{formatBalance(info.balance)}</output>
                  <span>USD</span>
                </div>
              </div>
              <div className="wallet-actions">
                <button onClick={() => openView('credit')} disabled={busy}>
                  <Ticket size={18} />
                  Add credit
                  <ChevronRight size={17} />
                </button>
                <button onClick={() => openView('access')} disabled={busy}>
                  <KeyRound size={18} />
                  API key
                  <ChevronRight size={17} />
                </button>
                <button onClick={() => manage('lock')} disabled={busy}>
                  <LockKeyhole size={18} />
                  Lock wallet
                </button>
              </div>
            </>
          )}
          {view === 'credit' &&
            (!sample && info?.configured ? (
              <form onSubmit={redeem}>
                <label>
                  Prepaid voucher
                  <input
                    required
                    autoComplete="off"
                    type="password"
                    value={voucher}
                    onChange={(e) => setVoucher(e.target.value)}
                  />
                </label>
                <button className="btn wide" disabled={busy || !voucher.trim()}>
                  Redeem voucher
                </button>
              </form>
            ) : (
              <p>
                {sample
                  ? 'Sample wallets can’t receive or spend credit.'
                  : 'Voucher redemption is unavailable.'}
              </p>
            ))}
          {view === 'access' && (
            <>
              {session.inference ? (
                <>
                  <p>
                    {sample
                      ? 'This sample key cannot make API requests.'
                      : `Use this key in your client’s API key field. It can spend credit until ${time(session.validUntil)}, even if you lock the wallet.`}
                  </p>
                  <div className="key-tools">
                    <button
                      className="wallet-icon"
                      aria-label={visible ? 'Hide API key' : 'Show API key'}
                      onClick={() => setVisible((v) => !v)}
                    >
                      {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                    <code>{visible ? session.inference : '•••• •••• ••••'}</code>
                    <CopyButton value={session.inference} />
                  </div>
                </>
              ) : (
                <p>
                  Unlock the wallet again or run <code>gulovar api-key</code> for a new key.
                </p>
              )}
              <button className="wallet-secondary" disabled={busy} onClick={() => openView('revoke')}>
                End all API keys
              </button>
            </>
          )}
          {view === 'settings' && (
            <>
              <p>
                This wallet locks at {time(session.expires)} or when you reload the page. Clients can
                keep using their API keys until they expire.
              </p>
              {!sample && !info?.configured && (
                <p>
                  {info?.demo
                    ? 'Sample credit expires when the server restarts.'
                    : 'Voucher redemption is unavailable on this server.'}
                </p>
              )}
              <button className="wallet-secondary danger" onClick={() => openView('delete')}>
                Delete wallet
              </button>
            </>
          )}
          {(view === 'delete' || view === 'revoke') && (
            <>
              <p>
                {view === 'delete'
                  ? sample
                    ? 'This closes your sample wallet.'
                    : 'This permanently removes the wallet, its remaining credit and all API keys. You can’t undo this.'
                  : 'Every client using this wallet will need a new API key. A request already running may still finish.'}
              </p>
              <div className="wallet-confirm">
                <button
                  disabled={busy}
                  onClick={() => openView(view === 'delete' ? 'settings' : 'access')}
                >
                  Cancel
                </button>
                <button
                  disabled={busy}
                  className={view === 'delete' ? 'remove' : ''}
                  onClick={() => manage(view)}
                >
                  {view === 'delete' ? 'Yes, delete' : 'Yes, revoke'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {panel === 'deleted' && (
        <>
          <h2 id="modal-heading">Wallet deleted</h2>
          <p>
            {sample
              ? 'Your sample wallet has been cleared.'
              : 'Your access code and API keys no longer work.'}
          </p>
        </>
      )}
      {panel === 'expired' && (
        <>
          <h2 id="modal-heading">Wallet locked</h2>
          <button className="textlink" onClick={() => go('unlock')}>
            Unlock again
          </button>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
    </Modal>
  )
}
