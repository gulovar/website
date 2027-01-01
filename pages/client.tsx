import { hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { Site, origin } from './Site'

const asset = (selector: string, name: string) => {
  const el = document.querySelector(selector)!
  return { url: el.getAttribute(name)!, integrity: el.getAttribute('integrity')! }
}
// A proxied Pages domain can still serve the initial document over HTTP.
if (location.protocol === 'http:' && location.hostname === new URL(origin).hostname) {
  const secure = new URL(location.href)
  secure.protocol = 'https:'
  location.replace(secure.href)
} else if (window.top === window.self) {
  // In another site's frame the page stays plain text, so that nobody can
  // lay something over the wallet.
  hydrateRoot(
    document,
    <BrowserRouter>
      <Site
        script={asset('script[type="module"]', 'src')}
        style={asset('link[rel="stylesheet"]', 'href')}
      />
    </BrowserRouter>,
  )
}
