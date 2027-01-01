import { useLocation } from 'react-router'
import { legalPages } from '../src/legal/pages'
import { walletOrigin } from '../src/wallet'
import { paymentsOrigin } from '../src/payments'
import { App } from '../src/App'
import { models } from '../src/models.js'
import { posts } from '../src/blog/posts'
import { pages } from '../src/manual'

export const origin = 'https://gulovar.com'
// https://docs.stripe.com/security/guide#content-security-policy
const stripe = paymentsOrigin && 'https://js.stripe.com https://*.js.stripe.com'
const connect = [walletOrigin, paymentsOrigin, paymentsOrigin && 'https://api.stripe.com']
  .filter(Boolean)
  .join(' ')
type Route = {
  path: string
  title: string
  description: string
  image?: string
  date?: string
  card?: { image: string; alt: string; title?: string; description?: string }
}
const summaries: Record<string, string> = {
  quickstart:
    'Request access to Gulovar’s closed beta, choose an open-weight model and send your first request with the Gulovar CLI.',
  wallet:
    'Learn how to set up a wallet, pair an authenticator and check your backup before adding credit.',
  billing:
    'Learn how prepaid credit works and calculate the cost of a request from input and output tokens.',
  selection:
    'Compare open-weight models by size, price and license. Learn how to read a model ID and choose a starting point for your task.',
  cli: 'Explore Gulovar CLI commands for signing in, listing models, sending questions from a file and setting a token limit.',
  opencode:
    'Review a sample OpenCode configuration for a Gulovar gateway, including model IDs, provider settings and API key handling.',
  codex:
    'See how to configure a separate Codex CLI profile for a Gulovar gateway and check which features the gateway supports.',
  coding:
    'Explore the base URL, key and model settings for editors that use OpenAI-compatible endpoints or the Messages API.',
  sdks: 'Read a Python example showing how an OpenAI SDK client can use the Gulovar gateway with a model ID and a temporary API key.',
  principles:
    'How to limit what your editor shares with AI services, reduce storage risks and understand the limits of confidential computing.',
  'confidential-computing':
    'How Gulovar uses AMD SEV-SNP, remote attestation, disk encryption and mutual TLS, and where that protection ends.',
  errors:
    'Troubleshoot Gulovar gateway errors, sign-in issues, expired keys, connection failures and delayed streaming responses.',
}
export const routes: Route[] = [
  {
    path: '/',
    title: 'Gulovar | Uncensored open-weight models, in private',
    card: {
      title: 'Gulovar: Think it through. In private.',
      description:
        'Uncensored open-weight models behind one private API. No email, no tracking, zero data retention.',
      image: '/social/gulovar-1200x630.png',
      alt: 'The Gulovar honey badger logo beside the Gulovar wordmark on dark green.',
    },
    description:
      'Uncensored open-weight models behind one private API, now in closed beta. No email, no tracking, zero data retention. Compare models and sample prices.',
  },
  {
    path: '/models',
    title: 'Open-weight model library | Gulovar',
    description:
      'Search open-weight AI models by family, task and parameter count. Compare context windows, licenses and sample input and output prices.',
  },
  {
    path: '/about',
    title: 'About Gulovar | Privacy in AI',
    description:
      'Meet the team behind Gulovar, read about our plans for private inference and find out how to apply for a job.',
  },
  {
    path: '/blog',
    title: 'AI privacy and research blog | Gulovar',
    description:
      'Read about privacy, anonymity and the choices researchers make when working with language models.',
  },
  ...legalPages.map((p) => ({ ...p, title: p.label + ' | Gulovar' })),
  ...posts.map((post) => ({ ...post, title: post.title + ' | Gulovar' })),
  ...models.map((m) => ({
    path: '/models/' + m.id,
    title: m.name + ' | Gulovar model library',
    description:
      m.name + ' has a ' + m.context.toLocaleString('en-US') + '-token context window. ' + m.text,
  })),
  ...pages.map((p) => ({
    path: p.path,
    title: p.title + ' | Gulovar docs',
    description: summaries[p.name] ?? p.lead.split('\n')[0],
  })),
]
export function canonical(path: string) {
  return origin + path.replace(/\/$/, '') + '/'
}

export type Asset = { url: string; integrity: string }
export function Site({ script, style }: { script: Asset; style: Asset }) {
  const { pathname } = useLocation()
  const route = routes.find((r) => r.path === (pathname.replace(/\/$/, '') || '/'))
  const card = route?.card
  const image = origin + (card?.image ?? route?.image ?? '/sentinel.webp')
  const shareTitle = card?.title ?? route?.title
  const shareDescription = card?.description ?? route?.description
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          httpEquiv="Content-Security-Policy"
          content={`default-src 'none'; script-src 'self'${stripe && ' ' + stripe}; style-src 'self'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-src ${stripe ? stripe + ' https://hooks.stripe.com' : "'none'"}; connect-src ${connect || "'none'"}; worker-src 'none'; upgrade-insecure-requests`}
        />
        <meta name="referrer" content="no-referrer" />
        <meta name="theme-color" content="#041c15" />
        <link rel="icon" type="image/svg+xml" href="/gulovar-icon.svg" />
        <title>{route?.title ?? 'Page not found | Gulovar'}</title>
        {route ? (
          <>
            <meta name="description" content={route.description} />
            <link rel="canonical" href={canonical(route.path)} />
            <meta property="og:url" content={canonical(route.path)} />
            <meta property="og:site_name" content="Gulovar" />
            <meta property="og:type" content={route.date ? 'article' : 'website'} />
            {route.date && <meta property="article:published_time" content={route.date} />}
            <meta property="og:title" content={shareTitle} />
            <meta property="og:description" content={shareDescription} />
            <meta property="og:image" content={image} />
            <meta name="twitter:card" content="summary_large_image" />
            {card && (
              <>
                <meta property="og:image:secure_url" content={image} />
                <meta property="og:image:type" content="image/png" />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:image:alt" content={card.alt} />
                <meta name="twitter:title" content={shareTitle} />
                <meta name="twitter:description" content={shareDescription} />
                <meta name="twitter:image" content={image} />
                <meta name="twitter:image:alt" content={card.alt} />
              </>
            )}
          </>
        ) : (
          <meta name="robots" content="noindex" />
        )}
        <link rel="stylesheet" href={style.url} integrity={style.integrity} crossOrigin="anonymous" />
      </head>
      <body>
        <div id="root">
          <App missingPage={!route} />
        </div>
        <script type="module" src={script.url} integrity={script.integrity} crossOrigin="anonymous" />
      </body>
    </html>
  )
}
