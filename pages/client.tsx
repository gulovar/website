import { hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { Site } from './Site'

const asset = (selector: string, name: string) => {
  const el = document.querySelector(selector)!
  return { url: el.getAttribute(name)!, integrity: el.getAttribute('integrity')! }
}
hydrateRoot(
  document,
  <BrowserRouter>
    <Site
      script={asset('script[type="module"]', 'src')}
      style={asset('link[rel="stylesheet"]', 'href')}
    />
  </BrowserRouter>,
)
