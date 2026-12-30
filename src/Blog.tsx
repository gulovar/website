import { Link } from './Link'
import Markdown from 'react-markdown'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { posts } from './blog/posts'
import './blog.css'

const articles = import.meta.glob('./blog/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>
type Post = (typeof posts)[number]
function DateLine({ date }: { date: string }) {
  return (
    <time dateTime={date}>
      {new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })}
    </time>
  )
}

export function Blog({ post }: { post?: Post }) {
  if (!post)
    return (
      <div className="wrap blog blog-index">
        <h1>Blog</h1>
        {posts.map((entry) => (
          <Link className="blog-entry" key={entry.path} to={entry.path}>
            <img src={entry.image} alt="" width="1774" height="887" />
            <div>
              <DateLine date={entry.date} />
              <h2>{entry.title}</h2>
              <p>{entry.description}</p>
              <span className="textlink">
                Read post <ArrowRight size={17} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    )

  return (
    <article className="wrap blog post">
      <div className="post-meta">
        <Link to="/blog">
          <ArrowLeft size={16} /> Blog
        </Link>
        <DateLine date={post.date} />
      </div>
      <h1>{post.title}</h1>
      <img className="post-cover" src={post.image} alt={post.alt} width="1774" height="887" />
      <div className="post-copy">
        <Markdown
          components={{
            a: ({ href = '', children }) =>
              href.startsWith('/') ? <Link to={href}>{children}</Link> : <a href={href}>{children}</a>,
          }}
        >
          {articles['.' + post.path + '.md']}
        </Markdown>
        <Link className="textlink" to="/blog">
          <ArrowLeft size={16} /> All posts
        </Link>
      </div>
    </article>
  )
}
