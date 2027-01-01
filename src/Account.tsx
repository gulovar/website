import { QRCodeSVG } from 'qrcode.react'
import {
  walletOrigin,
  walletRequest,
  redeemVoucher,
  SessionExpired,
  type Info,
  type Session,
  type Setup,
} from './wallet'
import { useState, useEffect, useRef, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  LockKeyhole,
  RefreshCw,
  Settings2,
  SquareTerminal,
  Ticket,
} from 'lucide-react'
import { Code, Modal, CopyButton, betaSignup } from './ui'
import { AddCredit } from './AddCredit'
import { Start } from './Start'
import type { Invoice } from './payments'

import './wallet.css'

const walletHeadings = {
  home: 'Wallet',
  settings: 'Wallet settings',
  credit: 'Add credit',
  start: 'Start with Gulovar',
  delete: 'Delete wallet?',
  revoke: 'End all API keys?',
}
type WalletView = keyof typeof walletHeadings
const parentView: Partial<Record<WalletView, WalletView>> = {
  delete: 'settings',
  revoke: 'settings',
}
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
  kept: string[]
  setKept: Dispatch<SetStateAction<string[]>>
}

export function Account({ panel, setPanel, session, setSession, kept, setKept }: Props) {
  const [setup, setSetup] = useState<Setup>()
  const [info, setInfo] = useState<Info>()
  const [busy, setBusy] = useState(false)
  const [invoice, setInvoice] = useState<Invoice>()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [view, setView] = useState<WalletView>('home')
  const title = useRef<HTMLHeadingElement>(null)
  function openView(next: WalletView) {
    setError('')
    setNotice('')

    setView(next)
  }
  // The next person on this page must not see an open payment.
  useEffect(() => {
    if (!session) setInvoice(undefined)
  }, [session])
  useEffect(() => {
    if (panel === 'wallet') title.current?.focus()
  }, [view, panel])
  const [code, setCode] = useState('')
  const [otp, setOtp] = useState('')
  const sample = !walletOrigin

  const go = (next: Panel) => {
    setPanel(next)
    openView('home')
    setOtp('')
    setCode('')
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
    setSession({ token: '', expires, validUntil: expires })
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
      // Nobody should activate a wallet whose code they didn't keep.
      const plain = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '')
      if (pair && setup && plain(code) !== plain(setup.code))
        throw Error('That isn’t the access code from step 1. Go back, save it and try again.')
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
      if (path === 'lock') {
        // Lock this page first. Whoever clicks Lock is about to walk away.
        setSession(null)
        go(kept.length ? 'expired' : '')
        if (!sample)
          await walletRequest('lock', {}, session.token).catch((e) => {
            if (e instanceof SessionExpired) return
            go('expired')
            setNotice('We couldn’t reach the server. It ends this session within 15 minutes.')
          })
        return
      }
      if (!sample) await walletRequest(path, {}, session.token)
      if (path === 'delete') {
        setSession(null)
        go('deleted')
        return
      }
      openView('home')
      if (path === 'revoke') setNotice('All API keys ended.')
    })
  }
  const pairing = panel === 'pair'
  const crediting = view === 'credit' && !sample && !!info
  const unkeep = (code: string) => setKept((codes) => codes.filter((other) => other !== code))
  const keptCodes = kept.length > 0 && !busy && !crediting && !pairing && panel !== 'create' && (
    <div className="kept" role="status">
      <strong>Save this voucher</strong>
      <p>Your payment went through or is still being checked. Only this code can add the credit.</p>
      {kept.map((code) => (
        <div key={code}>
          <Code value={code} />
          <CopyButton value={code} label="Copy voucher" />
          {session && info?.configured && (
            <button
              type="button"
              className="wallet-secondary"
              onClick={() =>
                run(async () => {
                  setInfo(await redeemVoucher(code, session.token))
                  unkeep(code)
                  setNotice('Credit added.')
                })
              }
            >
              Add to this wallet
            </button>
          )}
          <button type="button" className="textlink" onClick={() => unkeep(code)}>
            I saved it
          </button>
        </div>
      ))}
    </div>
  )
  // Two wallets made on one day need two names, or the second login would
  // replace the first.
  const [suffix] = useState(() => {
    const bytes = crypto.getRandomValues(new Uint8Array(2))
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  })
  const created = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const problem = error && (
    <p className="error" role="alert">
      {error}
    </p>
  )
  // A name for the saved login, which keeps two wallets apart. It never leaves
  // the browser. 1Password skips read-only fields, so this only ignores changes.
  const loginName = setup && !sample && (
    <input
      className="login-field"
      type="text"
      name="username"
      autoComplete="username"
      value={`Wallet ${created}, ${suffix}`}
      onChange={() => {}}
      tabIndex={-1}
      aria-hidden="true"
    />
  )
  const codeField = (
    <label>
      Secret access code
      <input
        required
        data-initial-focus={panel === 'unlock' || undefined}
        type="password"
        id="wallet-access-code"
        name="access-code"
        autoComplete="current-password"
        placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
    </label>
  )
  const otpField = (
    <label>
      6-digit authenticator code
      <input
        required
        id="wallet-otp"
        name="otp"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        placeholder="000000"
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
      />
    </label>
  )
  const head = (
    <div className="wallet-head">
      {view !== 'home' && (
        <button
          className="wallet-icon back"
          aria-label={parentView[view] ? 'Back' : 'Back to wallet'}
          disabled={busy}
          onClick={() => openView(parentView[view] ?? 'home')}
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
  )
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
      {(panel === 'create' || pairing) && (
        <div className="setup">
          {pairing ? (
            <form id="wallet-activate" method="post" onSubmit={verify}>
              {loginName}
              <div className="stage">{sample ? 'Sample wallet' : 'Step 2 of 2'}</div>
              <h2 id="modal-heading">Pair your authenticator</h2>
              <p>
                {sample
                  ? 'A real wallet uses an authenticator app as a second factor. This example QR code doesn’t pair a device.'
                  : 'Scan the QR code, then sign in with your saved access code and the six-digit code.'}
              </p>
              {setup && (
                <QRCodeSVG
                  className="qr"
                  value={setup.uri}
                  size={200}
                  marginSize={0}
                  title="Authenticator setup QR code"
                />
              )}
              {setup && !sample && (
                <a className="textlink setup-open" href={setup.uri}>
                  Open in your authenticator app
                </a>
              )}
              {setup && !sample && (
                <details className="setup-key">
                  <summary>
                    Use a setup key instead <ChevronDown size={16} />
                  </summary>
                  <div>
                    <code>
                      {setup.secret.match(/.{1,4}/g)?.map((group, i) => (
                        <span key={i}>{group}</span>
                      ))}
                    </code>
                    <CopyButton value={setup.secret} label="Copy key" />
                  </div>
                </details>
              )}
              {!sample && codeField}
              {!sample && otpField}
              {problem}
              {sample ? (
                <button type="button" className="btn wide" onClick={exploreSample}>
                  Open sample wallet
                </button>
              ) : (
                <button disabled={busy} className="btn wide">
                  Activate wallet
                </button>
              )}
              <button type="button" disabled={busy} className="textlink" onClick={() => go('create')}>
                Back to access code
              </button>
            </form>
          ) : (
            <form
              id="wallet-create"
              method="post"
              onSubmit={(e) => {
                e.preventDefault()
                if (setup) go('pair')
              }}
            >
              <div className="stage">{sample ? 'Sample wallet' : 'Step 1 of 2'}</div>
              <h2 id="modal-heading">Save your access code</h2>
              <p>
                {sample
                  ? 'This example shows what an access code looks like. You don’t need to save it.'
                  : 'Save it in 1Password or another password manager. We can’t recover it.'}
              </p>
              {setup ? (
                <div className="access-code">
                  <Code value={setup.code} />
                  {!sample && <CopyButton value={setup.code} label="Copy code" />}
                </div>
              ) : (
                !error && <p role="status">Generating code…</p>
              )}
              {problem}
              {setup ? (
                <button className="btn wide">Continue</button>
              ) : (
                error && (
                  <button type="button" className="btn wide" onClick={generate}>
                    Try again
                  </button>
                )
              )}
              {setup && !sample && (
                <p className="consent">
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
            </form>
          )}
        </div>
      )}
      {panel === 'unlock' && (
        <>
          <h2 id="modal-heading">Unlock your wallet</h2>
          <form id="wallet-unlock" method="post" onSubmit={verify}>
            {codeField}
            {otpField}
            <button disabled={busy} className="btn wide">
              Unlock wallet
            </button>
          </form>
          <button disabled={busy} className="textlink" onClick={() => go('create')}>
            Create a new wallet
          </button>
        </>
      )}
      {panel === 'wallet' && session && (
        <div className="wallet-view">
          {!crediting && head}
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
              <button
                className="btn wide"
                disabled={busy}
                onClick={() => openView(info.balance > 0 ? 'start' : 'credit')}
              >
                {info.balance > 0 ? 'Start with Gulovar' : 'Add credit'} <ArrowRight size={17} />
              </button>
              <div className="wallet-actions">
                {info.balance > 0 ? (
                  <button onClick={() => openView('credit')} disabled={busy}>
                    <Ticket size={18} />
                    Add credit
                    <ChevronRight size={17} />
                  </button>
                ) : (
                  <button onClick={() => openView('start')} disabled={busy}>
                    <SquareTerminal size={18} />
                    Start with Gulovar
                    <ChevronRight size={17} />
                  </button>
                )}
                <button onClick={() => manage('lock')} disabled={busy}>
                  <LockKeyhole size={18} />
                  Lock wallet
                </button>
              </div>
            </>
          )}
          {view === 'credit' && sample && <p>Sample wallets can’t receive or spend credit.</p>}
          {crediting && (
            <AddCredit
              head={head}
              balance={info.balance}
              busy={busy}
              setBusy={setBusy}
              redeem={async (code) => {
                const updated = await redeemVoucher(code, session.token)
                setInfo(updated)
                unkeep(code)
                return updated
              }}
              close={() => openView('home')}
              start={() => openView('start')}
              vouchers={info.configured}
              invoice={invoice}
              setInvoice={setInvoice}
              kept={kept}
              keep={(code) => setKept((codes) => (codes.includes(code) ? codes : [...codes, code]))}
              unkeep={unkeep}
              expires={session.expires}
            />
          )}
          {view === 'start' && <Start leave={() => setPanel('')} />}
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
              <button className="wallet-secondary" onClick={() => openView('revoke')}>
                End all API keys
              </button>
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
                <button disabled={busy} onClick={() => openView('settings')}>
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
      {panel !== 'create' && !pairing && problem}
      {keptCodes}
      {notice && <p role="status">{notice}</p>}
    </Modal>
  )
}
