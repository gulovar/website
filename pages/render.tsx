import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { Site, type Asset, routes, canonical, origin } from './Site'

export { routes, canonical, origin }
export async function render(path: string, script: Asset, style: Asset) {
  const { prelude } = await prerender(
    <StaticRouter location={path}>
      <Site script={script} style={style} />
    </StaticRouter>,
    {
      // Keep Suspense content in the HTML. Streaming would require inline scripts.
      progressiveChunkSize: Number.MAX_SAFE_INTEGER,
      onError(err) {
        throw err
      },
    },
  )
  return new Response(prelude).text()
}
