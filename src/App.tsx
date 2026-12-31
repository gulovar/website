import { Link } from './Link'
import { useLocation } from 'react-router'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { postByPath } from './blog/posts'
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  Menu,
  Plus,
  BookOpen,
  Boxes,
  ChevronRight,
  CircleHelp,
  Info,
  Newspaper,
  ShieldCheck,
} from 'lucide-react'
import { NavigationSheet } from './MobileNavigation'
import { Features } from './Features'
import { About } from './About'
import { Footer } from './Footer'
import { betaSignup, Brand } from './ui'
import { Catalogue } from './Catalogue'
import { legalByPath } from './legal/pages'
import type { Panel } from './Account'
import type { Session } from './wallet'
import sentinel from '../public/sentinel.svg?raw'
import './style.css'

const Account = lazy(() => import('./Account').then((m) => ({ default: m.Account })))
const Legal = lazy(() => import('./Legal').then((m) => ({ default: m.Legal })))

const Docs = lazy(() => import('./Docs').then((m) => ({ default: m.Docs })))
const Blog = lazy(() => import('./Blog').then((m) => ({ default: m.Blog })))

const faq = [
  [
    'Can I use the API today?',
    <>
      We’re in closed beta. Email <a href={betaSignup}>beta@gulovar.com</a> to request access. Anyone can
      browse the model library and read the guides.
    </>,
  ],
  [
    'What is an abliterated model?',
    <>
      An open-weight model edited so that it refuses far less often. Researchers found that refusals in
      many chat models depend on{' '}
      <a href="https://arxiv.org/abs/2406.11717" target="_blank" rel="noreferrer">
        a single direction
      </a>{' '}
      inside the model, which can be removed with little effect on its other abilities.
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

function HeroArt() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const art = ref.current!
    const mobile = matchMedia('(max-width: 740px), (hover: none)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const reset = () => art.classList.remove('lifting-paw')
    let ready = false
    // Trigger once per downward pass. Ignore clipping below the fold on short screens.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.boundingClientRect.top >= 0) {
            ready = true
          } else if (ready && entry.intersectionRatio < 0.9) {
            ready = false
            if (entry.intersectionRatio > 0 && mobile.matches && !reduced.matches) {
              art.classList.add('lifting-paw')
            }
          }
        }
      },
      { rootMargin: '0px 0px 100% 0px', threshold: [0.9, 1] },
    )
    observer.observe(art.parentElement!)
    reduced.addEventListener('change', reset)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', reset)
    }
  }, [])

  return (
    <div
      ref={ref}
      className="hero-art"
      aria-hidden="true"
      onPointerEnter={(event) => event.currentTarget.classList.add('lifting-paw')}
      onAnimationEnd={(event) => event.currentTarget.classList.remove('lifting-paw')}
      dangerouslySetInnerHTML={{ __html: sentinel }}
    />
  )
}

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
            AI models have become part of how many of us think and work. But most of them come with
            conditions. Some subjects are refused even when you have a good reason to ask, and your
            questions may be stored. If you work in security, biology or cryptography, you have probably
            run into this.
          </p>
          <p>
            We built Gulovar for people who want to do their work without being held back, and who care
            about privacy, even a little.
          </p>
          <p>
            We think you should be able to use a good model without explaining yourself, and without
            someone keeping a copy. So we do not ask who you are, and we do not save what you write.
          </p>
          <p>
            Gulovar is for anyone who wants to think something through in private. You might be a
            researcher, a biologist, a cryptographer, a journalist or a lawyer, or you might be a
            student, a writer, or someone with a question you would rather keep to yourself. You do not
            need a special reason to want privacy.
          </p>
        </div>
      </div>
    </section>
  )
}

function ConfidentialComputing() {
  return (
    <section className="dark block mission" id="confidential-computing">
      <div className="wrap split">
        <div>
          <h2>Confidential computing</h2>
          <Link className="textlink" to="/docs/confidential-computing">
            How the design works <ArrowRight size={17} />
          </Link>
        </div>
        <div>
          <p>
            Not saving your question is the first step. The model still has to read it, and while it
            does, the question is in our server's memory. We do not want to be able to see it there
            either.
          </p>
          <p>
            That is why we are building Gulovar on confidential computing. In our design, your question
            stays encrypted until it reaches a protected part of the server, and the processor encrypts
            the memory it is kept in. This is meant to keep out the data center, and us.
          </p>
          <p>
            We are still working on it. The graphics card has its own memory, which needs separate
            protection. Someone with physical access to the server and the right equipment may still get
            in. And for now, you have to trust that we run the software we say we run. We want your own
            computer to be able to check that before it sends anything. Until it can, we will say so
            here.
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
  const unlock = () => {
    setMenu(false)
    setPanel('unlock')
  }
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
  const links = [
    { title: 'Models', to: '/models', current: library, icon: Boxes },
    { title: 'Privacy', to: '/#privacy', current: home && hash === '#privacy', icon: ShieldCheck },
    { title: 'Docs', to: '/docs', current: docs, icon: BookOpen },
    { title: 'Blog', to: '/blog', current: blog, icon: Newspaper },
    { title: 'About', to: '/about', current: about, icon: Info },
    { title: 'FAQ', to: '/#faq', current: home && hash === '#faq', icon: CircleHelp },
  ]
  const navigation = (mobile: boolean) => (
    <nav aria-label="Main">
      {links.map(({ title, to, current, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          aria-current={current ? (to.includes('#') ? 'location' : 'page') : undefined}
        >
          {mobile && <Icon size={21} />}
          {title}
          {mobile && <ChevronRight size={18} />}
        </Link>
      ))}
    </nav>
  )
  return (
    // Keep the previous page visible until the next route and its lazy imports are ready.
    <Suspense>
      <header id="home" className={home || about ? undefined : 'compact'}>
        <div className="wrap">
          <Brand />
          {navigation(false)}
          <div className="actions">
            {!session && (
              <button className="returning" aria-label="Unlock wallet" onClick={unlock}>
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
              aria-haspopup="dialog"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <NavigationSheet kind="main" label="Main menu" title={<Brand />} close={() => setMenu(false)}>
          {navigation(true)}
          <div className="menu-actions">
            <button className="btn small" onClick={start}>
              {session ? 'My wallet' : 'Get started'} <ArrowRight size={17} />
            </button>
            {!session && (
              <button className="menu-unlock" onClick={unlock}>
                <LockKeyhole size={16} /> Unlock wallet
              </button>
            )}
          </div>
        </NavigationSheet>
      )}
      <main>
        <div className="beta-notice">
          {!home && !modelList && <img src="/mascot/scout.webp" width="264" height="245" alt="" />}
          <strong>We’re in closed beta.</strong>
          {!home && (
            <a href={betaSignup}>
              <Mail size={16} aria-hidden="true" /> Request access
            </a>
          )}
        </div>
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
              <HeroArt />
              <div className="wrap">
                <div className="intro">
                  <h1>
                    Think it through.
                    <br />
                    <span>In private.</span>
                  </h1>
                  <p>
                    Uncensored open-weight models behind one private API.
                    <br className="desktop" /> No email, no tracking, zero data retention.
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
