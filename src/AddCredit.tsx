import { Banknote, Bitcoin, CreditCard, Pencil, Ticket, Check } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Code, CopyButton } from './ui'
import type { Info } from './wallet'
import {
  loadStripe,
  newVoucher,
  paymentReady,
  paymentState,
  paymentsOrigin,
  startBitcoin,
  startPayment,
  testMode,
  watchPayment,
  type Invoice,
  type Started,
  type Stripe,
  type StripeElements,
  type Voucher,
} from './payments'

// Cash has no backend yet. These values are examples and must not look like
// something that can receive money.
const mailTo = ['Gulovar, Cash by Mail', 'Voorbeeldstraat 1', '0000 AA Voorbeeldstad', 'The Netherlands']
const sampleVoucher = 'SAMPLE-0000-0000-0000-0000-0000'
const sampleReference = 'SAMPLE-0000'

const presets = [10, 25, 50, 100]
// The payments service enforces the same range.
const least = 5
const most = 2500
const dollars = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

type Method = 'card' | 'apple' | 'bitcoin' | 'cash' | 'voucher'
const methods: [Method, string, ReactNode][] = [
  ['card', 'Card', <CreditCard />],
  ['apple', 'Apple Pay', <AppleLogo />],
  ['bitcoin', 'Bitcoin', <Bitcoin />],
  ['cash', 'Cash', <Banknote />],
  ['voucher', 'Voucher', <Ticket />],
]

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M11.932 6.908c.95 0 2.727-1.291 4.595-1.1.782.032 2.976.316 4.388 2.38-.113.069-2.622 1.528-2.593 4.565.034 3.617 3.166 4.828 3.221 4.85-.029.086-.506 1.723-1.658 3.416-1.002 1.463-2.039 2.919-3.675 2.95-1.606.03-2.125-.955-3.96-.955s-2.409.923-3.931.984c-1.581.06-2.78-1.58-3.79-3.037-2.065-2.98-3.64-8.422-1.527-12.087 1.051-1.824 2.93-2.98 4.969-3.009 1.549-.032 3.011 1.043 3.96 1.043zM16.552 0c.153 1.407-.411 2.817-1.251 3.833-.837 1.013-2.214 1.804-3.555 1.7-.185-1.378.495-2.814 1.27-3.712C13.883.805 15.346.05 16.553 0z" />
    </svg>
  )
}

function ApplePayMark() {
  return (
    <svg
      className="apple-mark"
      viewBox="0 4 24 16"
      fill="currentColor"
      role="img"
      aria-label="Apple Pay"
    >
      <path d="M2.15 4.318a42.16 42.16 0 0 0-.454.003c-.15.005-.303.013-.452.04a1.44 1.44 0 0 0-1.06.772c-.07.138-.114.278-.14.43-.028.148-.037.3-.04.45A10.2 10.2 0 0 0 0 6.222v11.557c0 .07.002.138.003.207.004.15.013.303.04.452.027.15.072.291.142.429a1.436 1.436 0 0 0 .63.63c.138.07.278.115.43.142.148.027.3.036.45.04l.208.003h20.194l.207-.003c.15-.004.303-.013.452-.04.15-.027.291-.071.428-.141a1.432 1.432 0 0 0 .631-.631c.07-.138.115-.278.141-.43.027-.148.036-.3.04-.45.002-.07.003-.138.003-.208l.001-.246V6.221c0-.07-.002-.138-.004-.207a2.995 2.995 0 0 0-.04-.452 1.446 1.446 0 0 0-1.2-1.201 3.022 3.022 0 0 0-.452-.04 10.448 10.448 0 0 0-.453-.003zm0 .512h19.942c.066 0 .131.002.197.003.115.004.25.01.375.032.109.02.2.05.287.094a.927.927 0 0 1 .407.407.997.997 0 0 1 .094.288c.022.123.028.258.031.374.002.065.003.13.003.197v11.552c0 .065 0 .13-.003.196-.003.115-.009.25-.032.375a.927.927 0 0 1-.5.693 1.002 1.002 0 0 1-.286.094 2.598 2.598 0 0 1-.373.032l-.2.003H1.906c-.066 0-.133-.002-.196-.003a2.61 2.61 0 0 1-.375-.032c-.109-.02-.2-.05-.288-.094a.918.918 0 0 1-.406-.407 1.006 1.006 0 0 1-.094-.288 2.531 2.531 0 0 1-.032-.373 9.588 9.588 0 0 1-.002-.197V6.224c0-.065 0-.131.002-.197.004-.114.01-.248.032-.375.02-.108.05-.199.094-.287a.925.925 0 0 1 .407-.406 1.03 1.03 0 0 1 .287-.094c.125-.022.26-.029.375-.032.065-.002.131-.002.196-.003zm4.71 3.7c-.3.016-.668.199-.88.456-.191.22-.36.58-.316.918.338.03.675-.169.888-.418.205-.258.345-.603.308-.955zm2.207.42v5.493h.852v-1.877h1.18c1.078 0 1.835-.739 1.835-1.812 0-1.07-.742-1.805-1.808-1.805zm.852.719h.982c.739 0 1.161.396 1.161 1.089 0 .692-.422 1.092-1.164 1.092h-.979zm-3.154.3c-.45.01-.83.28-1.05.28-.235 0-.593-.264-.981-.257a1.446 1.446 0 0 0-1.23.747c-.527.908-.139 2.255.374 2.995.249.366.549.769.944.754.373-.014.52-.242.973-.242.454 0 .586.242.98.235.41-.007.667-.366.915-.733.286-.417.403-.82.41-.841-.007-.008-.79-.308-.797-1.209-.008-.754.615-1.113.644-1.135-.352-.52-.9-.578-1.09-.593a1.123 1.123 0 0 0-.092-.002zm8.204.397c-.99 0-1.606.533-1.652 1.256h.777c.072-.358.369-.586.845-.586.502 0 .803.266.803.711v.309l-1.097.064c-.951.054-1.488.484-1.488 1.184 0 .72.548 1.207 1.332 1.207.526 0 1.032-.281 1.264-.727h.019v.659h.788v-2.76c0-.803-.62-1.317-1.591-1.317zm1.94.072l1.446 4.009c0 .003-.073.24-.073.247-.125.41-.33.571-.711.571-.069 0-.206 0-.267-.015v.666c.06.011.267.019.335.019.83 0 1.226-.312 1.568-1.283l1.5-4.214h-.868l-1.012 3.259h-.015l-1.013-3.26zm-1.167 2.189v.316c0 .521-.45.917-1.024.917-.442 0-.731-.228-.731-.579 0-.342.278-.56.769-.593z" />
    </svg>
  )
}

type Props = {
  head: ReactNode
  balance: number
  busy: boolean
  setBusy: (value: boolean) => void
  redeem: (code: string) => Promise<Info>
  close: () => void
  start: () => void
  vouchers: boolean
  invoice?: Invoice
  setInvoice: (value?: Invoice) => void
} & Keeping

// Codes of payments that went through or may have.
type Keeping = {
  kept: string[]
  keep: (code: string) => void
  unkeep: (code: string) => void
  expires: number
}

export function AddCredit({
  head,
  balance,
  busy,
  setBusy,
  redeem,
  close,
  start,
  vouchers,
  invoice,
  setInvoice,
  kept,
  keep,
  unkeep,
  expires,
}: Props) {
  const [typed, setTyped] = useState(String(invoice?.dollars ?? 25))
  const [method, setMethod] = useState<Method | undefined>(invoice ? 'bitcoin' : undefined)
  const [added, setAdded] = useState<{ sum: number; balance: number }>()
  // Don't sell a voucher that this server would refuse.
  const selling = paymentsOrigin && vouchers
  const amount = Number(typed)
  const valid = amount >= least && amount <= most
  const fixed = busy || !!added || method === 'voucher' || (method === 'bitcoin' && !!invoice)
  async function credit(code: string) {
    const info = await redeem(code)
    setAdded({ sum: info.balance - balance, balance: info.balance })
  }
  return (
    <div className="credit">
      <aside className="credit-amount">
        {head}
        <label className="credit-sum">
          <span className="credit-name">Amount</span>
          <span className="credit-box">
            <span>$</span>
            <input
              aria-label="Amount in US dollars"
              aria-describedby="credit-hint"
              aria-invalid={!valid}
              inputMode="numeric"
              autoComplete="off"
              data-1p-ignore
              maxLength={4}
              disabled={fixed}
              value={typed}
              onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').replace(/^0+/, ''))}
              onFocus={(e) => e.target.select()}
            />
            {!fixed && <Pencil size={18} aria-hidden="true" />}
          </span>
        </label>
        <div className="credit-presets">
          {presets.map((value) => (
            <button
              key={value}
              aria-pressed={amount === value}
              disabled={fixed}
              onClick={() => setTyped(String(value))}
            >
              ${value}
            </button>
          ))}
        </div>
        <p id="credit-hint" role="status">
          {added
            ? `Your balance is ${dollars(added.balance)}`
            : method === 'voucher'
              ? 'The voucher sets the amount'
              : valid
                ? `Your balance will be ${dollars(balance + amount)}`
                : `Enter $${least} to $${most.toLocaleString('en-US')}`}
        </p>
      </aside>
      {added ? (
        <div className="credit-pay credit-done" role="status">
          <span className="credit-check">
            <Check size={30} aria-hidden="true" />
          </span>
          <h3>{dollars(added.sum)} added</h3>
          <p>Your wallet is ready to use.</p>
          <button className="btn wide" onClick={start}>
            Start with Gulovar
          </button>
          <button className="wallet-secondary" onClick={close}>
            Done
          </button>
        </div>
      ) : (
        <div className="credit-pay">
          <fieldset className="methods" disabled={busy}>
            <legend>Payment method</legend>
            {methods.map(([id, name, icon]) => (
              <label key={id}>
                <input
                  type="radio"
                  name="method"
                  checked={id === method}
                  onChange={() => {
                    setMethod(id)
                    if (id === 'bitcoin' && invoice) setTyped(String(invoice.dollars))
                  }}
                />
                <span>
                  {icon}
                  {name}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="credit-body" key={method}>
            {/* Nothing is chosen for you. A card form would already contact Stripe. */}
            {!method && <Page title="Choose how to pay" text="We add the credit to this wallet." />}
            {method === 'cash' && <Cash amount={valid ? dollars(amount) : 'the amount'} />}
            {method === 'bitcoin' &&
              (selling ? (
                <BitcoinPay {...{ amount, valid, busy, setBusy, credit, invoice, setInvoice }} />
              ) : (
                <Page title="Pay with bitcoin">
                  <p>This payment method isn’t set up on this server.</p>
                </Page>
              ))}
            {method === 'voucher' && (
              <RedeemVoucher {...{ vouchers, busy, setBusy, credit }} saved={kept[0]} />
            )}
            {(method === 'card' || method === 'apple') &&
              (selling ? (
                <StripePay
                  {...{ method, amount, valid, busy, setBusy, credit, kept, keep, unkeep, expires }}
                  useCard={() => setMethod('card')}
                />
              ) : (
                <Page title={method === 'apple' ? 'Apple Pay' : 'Pay by card'}>
                  <p>This payment method isn’t set up on this server.</p>
                </Page>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Every method has the same frame: what it is, the content, and one action
// at the bottom.
function Page({
  title,
  text,
  error,
  foot,
  submit,
  children,
}: {
  title: string
  text?: string
  error?: string
  foot?: ReactNode
  submit?: () => void
  children?: ReactNode
}) {
  return (
    <form
      className="credit-page"
      onSubmit={(e) => {
        e.preventDefault()
        submit?.()
      }}
    >
      <h3>{title}</h3>
      {text && <p role="status">{text}</p>}
      <div className="credit-main">
        {children}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
      {foot && <div className="credit-foot">{foot}</div>}
    </form>
  )
}

function RedeemVoucher({
  vouchers,
  busy,
  setBusy,
  credit,
  saved,
}: {
  saved?: string
  vouchers: boolean
  busy: boolean
  setBusy: (value: boolean) => void
  credit: (code: string) => Promise<void>
}) {
  const [code, setCode] = useState(saved ?? '')
  const [error, setError] = useState('')
  if (!vouchers)
    return (
      <Page title="Redeem a voucher">
        <p>Voucher redemption is unavailable.</p>
      </Page>
    )
  async function submit() {
    setBusy(true)
    setError('')
    try {
      await credit(code.trim())
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Page
      title="Redeem a voucher"
      text="Each voucher works once."
      error={error}
      submit={submit}
      foot={
        <button className="btn wide" disabled={busy || !code.trim()}>
          Redeem voucher
        </button>
      }
    >
      <label className="ticket">
        <Ticket size={26} aria-hidden="true" />
        Voucher code
        <input
          required
          type="password"
          name="voucher"
          autoComplete="off"
          data-1p-ignore
          placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </label>
    </Page>
  )
}

function StripePay({
  method,
  amount,
  valid,
  busy,
  setBusy,
  credit,
  useCard,
  kept,
  keep,
  unkeep,
  expires,
}: Keeping & {
  useCard: () => void
  method: 'card' | 'apple'
  amount: number
  valid: boolean
  busy: boolean
  setBusy: (value: boolean) => void
  credit: (code: string) => Promise<void>
}) {
  const mount = useRef<HTMLDivElement>(null)
  const elements = useRef<StripeElements>(undefined)
  const stripe = useRef<Stripe>(undefined)
  const started = useRef<Started & { amount: number }>(undefined)
  const [voucher, setVoucher] = useState<Voucher>()
  const [shown, setShown] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [error, setError] = useState('')
  const [paid, setPaid] = useState(false)
  const [replaced, setReplaced] = useState(false)

  async function pay(walletFailed?: (payload: object) => void) {
    if (!stripe.current || !elements.current || !voucher || !valid) {
      walletFailed?.({ reason: 'fail' })
      return
    }
    if (expires - Date.now() < 5 * 60_000) {
      walletFailed?.({ reason: 'fail' })
      setError('Your wallet locks in a few minutes. Lock it, unlock it again and then pay.')
      return
    }
    const dialog = mount.current?.closest('dialog')
    setBusy(true)
    setError('')
    let confirmed = false
    try {
      const { error } = await elements.current.submit()
      if (error) throw Error(error.message)
      // A declined card can be tried again on the same payment.
      if (started.current?.amount !== amount) {
        let fresh = voucher
        if (started.current) {
          // An earlier try may have been paid after all. Its code is then
          // worth money, so find out before it is replaced.
          const before = await paymentState(started.current.id)
          const saved = kept.includes(voucherInUse.current!.code)
          if (before === 'ready' || (before === 'gone' && saved)) {
            confirmed = true
            setPaid(true)
            await credit(voucherInUse.current!.code)
            return
          }
          started.current = undefined
          fresh = await newVoucher()
          setVoucher(fresh)
          setReplaced(true)
        }
        try {
          started.current = { ...(await startPayment(method, amount, fresh)), amount }
        } catch (e) {
          // The service may know this code although its answer got lost.
          setVoucher(await newVoucher())
          setReplaced(true)
          throw e
        }
        voucherInUse.current = fresh
      }
      // Stripe adds its bank check to the page body, where an open modal
      // dialog would block it.
      if (method === 'card' && dialog) {
        dialog.close()
        dialog.show()
      }
      // From here on the code can be worth money.
      keep(voucherInUse.current!.code)
      const result = await stripe.current.confirmPayment({
        elements: elements.current,
        clientSecret: started.current.clientSecret,
        confirmParams: { return_url: location.origin + '/' },
        redirect: 'if_required',
      })
      if (result.error) {
        // Stripe also reports an error when only its answer got lost.
        const state = await paymentState(started.current.id).catch(() => undefined)
        if (!state)
          throw Error('We couldn’t check whether you paid. Keep your voucher code and try again.')
        if (state !== 'ready') {
          // Only the bank's refusal is final. Anything else may still arrive.
          const final =
            state === 'canceled' || ['card_error', 'validation_error'].includes(result.error.type ?? '')
          if (final) unkeep(voucherInUse.current!.code)
          throw Error(
            (result.error.message ?? 'The payment didn’t go through.') +
              (final ? '' : ' You may still have paid, so save this code.'),
          )
        }
      }
      confirmed = true
      setPaid(true)
      await paymentReady(started.current.id)
      await credit(voucherInUse.current!.code)
    } catch (e) {
      if (!confirmed) walletFailed?.({ reason: 'fail' })
      const message = (e instanceof Error && e.message) || ''
      setError(
        confirmed
          ? `${message || 'You paid, but your wallet locked first.'} Save your voucher code and redeem it in a few minutes.`
          : message || 'The payment didn’t go through.',
      )
    } finally {
      if (dialog?.isConnected && !dialog.matches(':modal')) {
        dialog.close()
        dialog.showModal()
      }
      setBusy(false)
    }
  }
  const voucherInUse = useRef<Voucher>(undefined)
  // Stripe keeps the first handler, so give it one that finds the latest state.
  const latest = useRef(pay)
  latest.current = pay

  useEffect(() => {
    void newVoucher().then(setVoucher)
  }, [])
  useEffect(() => {
    let gone = false
    let element: ReturnType<StripeElements['create']> | undefined
    setShown('loading')
    setError('')
    // Stripe's fields are in its own frame, which can't use the page's font.
    const font = import('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?inline')
    Promise.all([loadStripe(), font]).then(
      ([loaded, inter]) => {
        if (gone || !mount.current) return
        stripe.current = loaded
        elements.current = loaded.elements({
          mode: 'payment',
          amount: (valid ? amount : least) * 100,
          currency: 'usd',
          allowedPaymentMethodTypes: ['card'],
          fonts: [
            {
              family: 'Inter',
              src: `url(${inter.default})`,
              weight: '100 900',
            },
          ],
          appearance: {
            variables: {
              colorPrimary: '#14604b',
              colorText: '#142720',
              colorDanger: '#ab3022',
              borderRadius: '8px',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSizeBase: '15px',
              spacingUnit: '4px',
              gridRowSpacing: '18px',
            },
            rules: {
              '.Label': { fontSize: '15px', color: '#142720' },
              '.Input': { boxShadow: 'none', borderColor: '#cdd8d2', padding: '14px' },
            },
          },
        })
        if (method === 'card') {
          element = elements.current.create('payment', {
            layout: 'tabs',
            // Link would ask for an email address, phone number and name.
            wallets: { link: 'never', applePay: 'never', googlePay: 'never' },
          })
          element.on('ready', () => setShown('ready'))
          element.on('loaderror', () => setShown('unavailable'))
        } else {
          element = elements.current.create('expressCheckout', {
            paymentMethods: {
              applePay: 'always',
              googlePay: 'never',
              link: 'never',
              paypal: 'never',
              klarna: 'never',
              amazonPay: 'never',
            },
            buttonHeight: 50,
            billingAddressRequired: false,
          })
          element.on('availablepaymentmethodschange', ({ paymentMethods }) =>
            setShown(paymentMethods?.applePay?.available ? 'ready' : 'unavailable'),
          )
          element.on('loaderror', () => setShown('unavailable'))
          element.on('confirm', (event) => void latest.current((p) => event.paymentFailed(p)))
        }
        element.mount(mount.current)
      },
      (e) => {
        if (gone) return
        setShown('unavailable')
        setError(e.message)
      },
    )
    return () => {
      gone = true
      element?.destroy()
    }
  }, [attempt])
  useEffect(() => {
    if (valid) elements.current?.update({ amount: amount * 100 })
  }, [amount, valid])

  const apple = method === 'apple'
  const holder = <div ref={mount} className="stripe-mount" hidden={shown === 'unavailable' || paid} />
  return (
    <Page
      title={apple ? 'Apple Pay' : 'Pay by card'}
      text={
        paid && busy
          ? 'Payment received. Adding your credit…'
          : shown === 'loading'
            ? 'Connecting to Stripe…'
            : 'Your bank and Stripe see the purchase, but not your wallet.'
      }
      error={error}
      submit={() => {
        if (!apple) void pay()
      }}
      foot={
        <>
          {apple && holder}
          {!apple && shown === 'ready' && !paid && (
            <button className="btn wide" disabled={busy || !voucher || !valid}>
              {busy ? 'Waiting for your bank…' : valid ? `Pay ${dollars(amount)}` : 'Enter an amount'}
            </button>
          )}
          {shown === 'unavailable' && apple && !error && (
            <button type="button" className="btn wide" onClick={useCard}>
              Pay by card instead
            </button>
          )}
          {shown === 'unavailable' && (!apple || error) && (
            <button type="button" className="wallet-secondary" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          )}
          {shown === 'ready' && voucher && (
            <p className="credit-note">
              {replaced ? 'Your backup voucher changed.' : 'Bad connection?'}{' '}
              <CopyButton
                key={voucher.code}
                value={voucher.code}
                label={replaced ? 'Copy the new one' : 'Copy a backup voucher'}
              />
            </p>
          )}
        </>
      }
    >
      {apple && (
        <div className="credit-tile credit-apple">
          <ApplePayMark />
          <strong>{valid ? dollars(amount) : 'Enter an amount'}</strong>
          <p>Gulovar credit</p>
          {shown !== 'loading' && !error && !paid && !('ApplePaySession' in window) && (
            <p className="credit-apple-note">
              {shown === 'ready'
                ? 'Choose Apple Pay, then scan the code with your iPhone.'
                : testMode
                  ? 'The code to scan with your iPhone shows here once Stripe has approved this web address.'
                  : 'Apple Pay didn’t load in this browser.'}
            </p>
          )}
        </div>
      )}
      {error && voucherInUse.current && kept.includes(voucherInUse.current.code) && (
        <div className="ticket">
          <Ticket size={26} aria-hidden="true" />
          <Code value={voucherInUse.current.code} />
          <CopyButton value={voucherInUse.current.code} label="Copy voucher" />
        </div>
      )}
      {!apple && holder}
      {!apple && shown === 'unavailable' && !error && (
        <p className="credit-tile">The card form didn’t load.</p>
      )}
      {!apple && shown === 'ready' && !paid && !error && testMode && (
        <p className="credit-tile credit-test">
          <span>
            Test mode. Pay with <strong>4242 4242 4242 4242</strong>, any future date and any code.
          </span>
          <CopyButton value="4242424242424242" label="Copy" />
        </p>
      )}
    </Page>
  )
}

function Details({ rows }: { rows: [string, string[]][] }) {
  return (
    <dl className="rows">
      {rows.map(([name, lines]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>
            {lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </dd>
          <CopyButton value={lines.join('\n')} label={'Copy ' + name.toLowerCase()} />
        </div>
      ))}
    </dl>
  )
}

function Cash({ amount }: { amount: string }) {
  return (
    <Page
      title="Mail cash"
      text={`Mail ${amount} in banknotes. Put the reference in the envelope.`}
      foot={
        <p className="credit-warning">This is a preview with example details. Don’t send cash yet.</p>
      }
    >
      <div className="envelope">
        <address>
          {mailTo.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </address>
        <img src="/gulovar-icon.svg" alt="" width="44" height="44" />
        <CopyButton value={mailTo.join('\n')} label="Copy address" />
      </div>
      <Details
        rows={[
          ['Reference', [sampleReference]],
          ['Voucher', [sampleVoucher]],
        ]}
      />
      <p>Redeem the voucher once your envelope arrives.</p>
    </Page>
  )
}

function BitcoinPay({
  amount,
  valid,
  busy,
  setBusy,
  credit,
  invoice,
  setInvoice,
}: {
  amount: number
  valid: boolean
  busy: boolean
  setBusy: (value: boolean) => void
  credit: (code: string) => Promise<void>
  invoice?: Invoice
  setInvoice: (value?: Invoice) => void
}) {
  const [voucher, setVoucher] = useState<Voucher>()
  const [state, setState] = useState('pending')
  const [now, setNow] = useState(Date.now)
  const [error, setError] = useState('')
  const latest = useRef(credit)
  latest.current = credit

  useEffect(() => {
    if (!invoice) void newVoucher().then(setVoucher)
  }, [invoice])
  useEffect(() => {
    if (!invoice) return
    setState('pending')
    const tick = setInterval(() => setNow(Date.now()), 1000)
    const stop = watchPayment(invoice.id, async (state) => {
      setState(state)
      if (state !== 'ready' && state !== 'gone') return
      setBusy(true)
      try {
        await latest.current(invoice.voucher.code)
        setInvoice(undefined)
      } catch (e) {
        const message = (e instanceof Error && e.message) || 'We couldn’t add the credit.'
        setError(message + ' Redeem your voucher code under Voucher.')
      } finally {
        setBusy(false)
      }
    })
    return () => {
      stop()
      clearInterval(tick)
    }
  }, [invoice?.id])

  async function begin() {
    if (!voucher) return
    setBusy(true)
    setError('')
    try {
      setNow(Date.now())
      setInvoice(await startBitcoin(amount, voucher))
    } catch (e) {
      setError((e instanceof Error && e.message) || 'Bitcoin payments are unavailable.')
    } finally {
      setBusy(false)
    }
  }
  if (!invoice)
    return (
      <Page
        title="Save your voucher first"
        text="Bitcoin can take an hour to confirm. If you close this page, this code holds your credit. We can’t recover it."
        error={error}
        submit={begin}
        foot={
          <button className="btn wide" disabled={busy || !voucher || !valid}>
            {valid ? 'I saved it, continue' : 'Enter an amount'}
          </button>
        }
      >
        <div className="ticket">
          <Ticket size={26} aria-hidden="true" />
          <Code value={voucher?.code ?? '…'} />
          {voucher && <CopyButton value={voucher.code} label="Copy voucher" />}
        </div>
      </Page>
    )

  const left = Math.max(0, Math.ceil((invoice.deadline - now) / 1000))
  const open = state === 'pending' && left > 0
  const over = state === 'expired' || (state === 'pending' && left === 0)
  const closed = state === 'canceled' || (state === 'gone' && !busy)
  const uri = `bitcoin:${invoice.address}?amount=${invoice.amount}`
  const [title, text] =
    state === 'seen'
      ? [
          'Payment received',
          'We add your credit once the network confirms it. You can also redeem the voucher later.',
        ]
      : state === 'ready'
        ? ['Payment confirmed', 'Adding your credit…']
        : state === 'gone' || state === 'canceled'
          ? ['This payment is closed', 'If you paid, redeem your voucher code under Voucher.']
          : state === 'held'
            ? [
                'Payment on hold',
                'You sent more than one voucher can hold. Email support with the address below.',
              ]
            : over
              ? [
                  'This price has expired',
                  'Already paid? Keep your voucher. We credit a late payment at this price or the current one, whichever is lower.',
                ]
              : ['Send bitcoin', 'Scan the code and send the exact amount in one payment.']
  return (
    <Page
      title={title}
      text={text}
      error={error}
      foot={
        (open || over || closed) && (
          <>
            {open && (
              <a className="btn wide" href={uri}>
                Open bitcoin app
              </a>
            )}
            <button type="button" className="wallet-secondary" onClick={() => setInvoice(undefined)}>
              {over || closed ? 'Get a new price' : 'Change amount'}
            </button>
          </>
        )
      }
    >
      {open && (
        <div className="credit-tile credit-scan">
          <QRCodeSVG
            className="qr"
            value={uri}
            size={200}
            marginSize={0}
            title="Bitcoin payment QR code"
          />
          <div>
            <strong>{invoice.amount} BTC</strong>
            <CopyButton value={invoice.amount} label="Copy amount" />
            <p>
              Price holds for {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
            </p>
          </div>
        </div>
      )}
      <Details
        rows={[
          ['Address', [invoice.address]],
          ['Voucher', [invoice.voucher.code]],
        ]}
      />
    </Page>
  )
}
