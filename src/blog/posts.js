export const posts = [
  {
    path: '/blog/staying-completely-anonymous',
    title: 'Staying completely anonymous',
    date: '2026-12-30',
    description:
      'What a connection or a question can reveal about a reader or researcher, even when a service keeps no conversation history.',
    image: '/stories/trail.webp',
    card: {
      image: '/social/article-1200x630.png',
      alt: 'Gulovar — Staying completely anonymous. A honey badger looks back at its tracks in the snow.',
    },
    alt: 'A honey badger looks back at pawprints in the snow beneath a coral sun.',
  },
]

export const postByPath = (path) => posts.find((post) => post.path === path.replace(/\/$/, ''))
