import { Link } from './Link'
import { useLocation } from 'react-router'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { postByPath } from './blog/posts'
import { ArrowRight, LockKeyhole, Mail, Menu, X, Plus } from 'lucide-react'
import { Features } from './Features'
import { About } from './About'
import { Footer } from './Footer'
import { betaSignup, Brand } from './ui'
import { Catalogue } from './Catalogue'
import { legalByPath } from './legal/pages'
import type { Panel } from './Account'
import type { Session } from './wallet'
import './style.css'

const Account = lazy(() => import('./Account').then((m) => ({ default: m.Account })))
const Legal = lazy(() => import('./Legal').then((m) => ({ default: m.Legal })))

const Docs = lazy(() => import('./Docs').then((m) => ({ default: m.Docs })))
const Blog = lazy(() => import('./Blog').then((m) => ({ default: m.Blog })))

const links = ['Models', 'Privacy', 'Docs', 'Blog', 'About', 'FAQ']
const sections = ['Privacy', 'FAQ']
const faq = [
  [
    'Can I use the API today?',
    <>
      We’re in closed beta. Email <a href={betaSignup}>beta@gulovar.com</a> to request access. Anyone can
      browse the model library and read the guides.
    </>,
  ],
  [
    'Who publishes the models?',
    'We list releases from the original model developers. Each model page links to the developer’s model card, where you can review its training, limitations and license.',
  ],
  [
    'What does zero data retention mean?',
    'Our design calls for processing prompts and answers in memory without keeping transcripts. Your editor or terminal may keep a local history.',
  ],
] as const

function Privacy() {
  return (
    <section className="block mission" id="privacy">
      <div className="wrap split">
        <div>
          <h2>Why we built Gulovar</h2>
          <Link className="textlink" to="/docs/principles">
            Our privacy principles <ArrowRight size={17} />
          </Link>
        </div>
        <div>
          <p>
            Every investigation, every discovery and every defense begins with a question that is not
            ready to be shared. Today, that question often goes through a frontier AI lab, which can
            store it, judge it too sensitive, and refuse to answer. As these companies tighten their
            safeguards, legitimate work is blocked too.
          </p>
          <p>
            We believe you should be able to ask yours without anyone keeping a copy. So we do not ask
            who you are, and we do not save what you write. When you are ready to share your work, that
            decision is yours.
          </p>
          <p>
            We built Gulovar for investigative journalists, vulnerability researchers, molecular
            biologists, defense lawyers, human rights investigators, psychiatrists and diplomats, and for
            everyone who cares even a little about privacy.
          </p>
        </div>
      </div>
    </section>
  )
}

function ConfidentialComputing() {
  return (
    <section className="dark block" id="confidential-computing">
      <div className="wrap split">
        <div>
          <h2>Confidential computing</h2>
          <p>
            An encrypted connection protects your question on its way to us. Confidential computing is
            how we plan to protect it while the model works on an answer.
          </p>
          <Link className="textlink" to="/docs/confidential-computing">
            How the design works <ArrowRight size={17} />
          </Link>
        </div>
        <div className="principles">
          <h3>What do you get out of it?</h3>
          <p>
            An extra layer of protection while the model works on your question. Servers usually keep the
            data they’re working on unencrypted in memory. With confidential computing, the processor
            encrypts that memory. The data center operator, our own staff, or an intruder on the physical
            server would only see encrypted data.
          </p>
          <h3>Who can still read your question?</h3>
          <p>
            Our software, because it has to read your question to answer it. In our design, the question
            stays encrypted until it’s inside the protected part of the server, where the model runs. The
            processor feature that protects it is called AMD SEV-SNP.
          </p>
          <h3>Where does that protection end?</h3>
          <p>
            At the software inside. A breach there could expose questions while they’re being answered.
            You also have to trust the maker of the processor, and trust us to run the software we
            describe, because we don’t yet give you a way to verify it. Graphics processors (GPUs) have
            their own memory, which AMD SEV-SNP doesn’t cover.
          </p>
        </div>
      </div>
    </section>
  )
}

export function App({ missingPage }: { missingPage?: boolean }) {
  const { pathname, hash, key: routeKey } = useLocation()
  const library = !missingPage && /^\/models(?:\/|$)/.test(pathname)
  const docs = !missingPage && /^\/docs(\/|$)/.test(pathname)
  const about = /^\/about\/?$/.test(pathname)
  const post = postByPath(pathname)
  const blog = !!post || /^\/blog\/?$/.test(pathname)
  const home = pathname === '/'
  const [menu, setMenu] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [panel, setPanel] = useState<Panel>('')
  useEffect(() => {
    if (!session) return
    const t = setTimeout(() => {
      setSession(null)
      setPanel((prev) => (prev === 'wallet' ? 'expired' : prev))
    }, session.expires - Date.now())
    return () => clearTimeout(t)
  }, [session])
  const start = () => {
    setMenu(false)
    setPanel(session ? 'wallet' : 'create')
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', key)

    return () => window.removeEventListener('keydown', key)
  }, [])
  const modelList = /^\/models\/?$/.test(pathname)
  const previousPath = useRef(pathname)
  const catalogueScroll = useRef(0)
  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) {
      target.scrollIntoView({ behavior: previousPath.current === pathname ? 'auto' : 'instant' })
    } else {
      const top = modelList ? catalogueScroll.current : 0
      window.scrollTo({ top, behavior: 'instant' })
    }
    if (!library || modelList) catalogueScroll.current = 0
    previousPath.current = pathname
    setMenu(false)
  }, [pathname, hash, routeKey, library, modelList])
  const nav = links.map((link) => (
    <Link
      key={link}
      to={(sections.includes(link) ? '/#' : '/') + link.toLowerCase()}
      aria-current={
        (link === 'Models' && library) ||
        (link === 'Docs' && docs) ||
        (link === 'About' && about) ||
        (link === 'Blog' && blog)
          ? 'page'
          : undefined
      }
      onClick={() => setMenu(false)}
    >
      {link}
    </Link>
  ))
  return (
    // Keep the previous page visible until the next route and its lazy imports are ready.
    <Suspense>
      <header id="home" className={home || about ? undefined : 'compact'}>
        <div className="wrap">
          <Brand />
          <nav className={menu ? 'open' : ''} id="navigation" aria-label="Main">
            {nav}
          </nav>
          <div className="actions">
            {!session && (
              <button
                className="returning"
                aria-label="Unlock wallet"
                onClick={() => {
                  setPanel('unlock')
                  setMenu(false)
                }}
              >
                <LockKeyhole size={17} />
                <span>Unlock wallet</span>
              </button>
            )}
            <button className={session ? 'btn small logged-in' : 'btn small'} onClick={start}>
              {session ? 'My wallet' : 'Get started'}
            </button>
            <button
              className="menu"
              aria-label="Menu"
              aria-expanded={menu}
              aria-controls="navigation"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        {!home && (
          <div className="beta-notice">
            {!modelList && <img src="/mascot/scout.webp" width="264" height="245" alt="" />}
            <strong>We’re in closed beta.</strong>
            <a href={betaSignup}>
              <Mail size={16} aria-hidden="true" /> Request access
            </a>
          </div>
        )}
        {library ? (
          <Catalogue
            onSelect={() => {
              catalogueScroll.current = window.scrollY
            }}
          />
        ) : about ? (
          <About />
        ) : blog ? (
          <Blog post={post} />
        ) : docs ? (
          <Docs />
        ) : legalByPath(pathname) ? (
          <Legal />
        ) : !home ? (
          <div className="wrap block">
            <h1>Page not found</h1>
            <Link className="textlink" to="/">
              Go to the home page <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <>
            <section className="hero">
              <div className="wrap">
                <div className="intro">
                  <h1>
                    Think it through.
                    <br />
                    <span>In private.</span>
                  </h1>
                  <p>
                    One private API for open-weight models.
                    <br className="desktop" /> Zero data retention. No email. No tracking.
                  </p>
                  <div className="buttons">
                    <button className="btn" onClick={start}>
                      {session ? 'My wallet' : 'Get started'}
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                    <Link className="btn explore" to="/models">
                      Explore models
                    </Link>
                  </div>
                </div>
              </div>
            </section>
            <Features />
            <Privacy />
            <ConfidentialComputing />
            <section className="block" id="faq">
              <div className="wrap split">
                <div className="faq-title">
                  <h2>Frequently asked questions</h2>
                  <img src="/mascot/reader.webp" width="506" height="201" alt="" loading="lazy" />
                </div>
                <div>
                  {faq.map(([question, answer]) => (
                    <details key={question}>
                      <summary>
                        {question}
                        <Plus size={19} />
                      </summary>
                      <p>{answer}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
      {panel && (
        <Suspense fallback={null}>
          <Account {...{ panel, setPanel, session, setSession }} />
        </Suspense>
      )}
    </Suspense>
  )
}
