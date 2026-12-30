import { Link } from './Link'
import { useLocation } from 'react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { postByPath } from './blog/posts'
import { ArrowRight, Menu, X, Plus } from 'lucide-react'
import { Features } from './Features'
import { About } from './About'
import { Footer } from './Footer'
import { Brand } from './ui'
import { Catalogue } from './Catalogue'
import './style.css'

const Docs = lazy(() => import('./Docs').then((m) => ({ default: m.Docs })))
const Blog = lazy(() => import('./Blog').then((m) => ({ default: m.Blog })))

const links = ['Models', 'Privacy', 'Docs', 'Blog', 'About', 'FAQ']
const sections = ['Privacy', 'FAQ']
const faq = [
  [
    'Can I use the API today?',
    'This site is a preview. You can compare models and explore client examples while the API is in development. GitHub Pages logs visitor IP addresses for security.',
  ],
  [
    'Who publishes the models?',
    'We list releases from the original model developers. Each model page links to the developer’s model card, where you can review its training, limitations and license.',
  ],
  [
    'What does zero data retention mean?',
    'Our design calls for processing prompts and answers in memory without keeping transcripts. Your editor or terminal may keep a local history.',
  ],
]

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
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', key)

    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    const target = document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
    setMenu(false)
  }, [pathname, hash, routeKey])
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
    <>
      <header id="home" className={home || about ? undefined : 'compact'}>
        <div className="wrap">
          <Brand />
          <nav className={menu ? 'open' : ''} id="navigation" aria-label="Main">
            {nav}
          </nav>
          <div className="actions">
            <a className="btn small" href="https://github.com/gulovar/cli" rel="noreferrer">
              Gulovar CLI
            </a>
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
          <div className="preview-notice">
            <div className="wrap">
              <strong>Project preview.</strong> The API is in development.{' '}
              <Link to="/privacy">Website privacy</Link>
            </div>
          </div>
        )}
        {library ? (
          <Catalogue />
        ) : about ? (
          <About />
        ) : blog ? (
          <Suspense>
            <Blog post={post} />
          </Suspense>
        ) : docs ? (
          <Suspense>
            <Docs />
          </Suspense>
        ) : pathname.replace(/\/$/, '') === '/privacy' ? (
          <article className="wrap block site-privacy">
            <h1>Website privacy</h1>
            <p>
              This site is a preview of the Gulovar project. You can read the guides and search the model
              library here. The gateway described in the documentation is offline.
            </p>
            <h2>When you visit</h2>
            <p>
              GitHub Pages hosts these files and logs visitor IP addresses for security. Read{' '}
              <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection">
                GitHub’s data collection notice
              </a>{' '}
              for details.
            </p>
            <p>
              Cloudflare provides DNS for gulovar.com. When its proxy serves a page, Cloudflare also
              processes your IP address and the requested URL. See{' '}
              <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare’s privacy policy</a>.
            </p>
            <p>
              Searches and filters run in your browser. We serve the fonts and images with the site and
              use no analytics or advertising scripts. External links take you to sites with their own
              privacy policies.
            </p>
            <h2>Security reports</h2>
            <p>
              Send a private report through{' '}
              <a href="https://github.com/gulovar/website/security/advisories/new">GitHub</a>. Leave out
              credentials and personal information.
            </p>
          </article>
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
                    A private API for open-weight models, in development.
                    <br />
                    Explore the catalogue and read the design.
                  </p>
                  <div className="buttons">
                    <Link className="btn" to="/docs">
                      Read the docs <ArrowRight size={18} />
                    </Link>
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
    </>
  )
}
