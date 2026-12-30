import { Link } from './Link'
import './about.css'

export function About() {
  return (
    <article className="about">
      <div className="about-sky">
        <div className="wrap">
          <h1>About Gulovar</h1>
        </div>
      </div>
      <div className="about-story wrap">
        <h2>The freedom to be wrong</h2>
        <p>
          Most of what you think in a day is unfinished, and a fair amount of it is wrong. You argue for
          an idea on Monday and can’t believe you did by Thursday. You ask something you’re fairly sure
          you should know by now. Normally that’s fine, because nobody wrote it down.
        </p>
        <p>
          Now a lot of that thinking happens in a chat box, and the box often keeps what you type. The
          idea you dropped on Thursday is still there, stored under your name.
        </p>
        <p>
          So you get careful. You reword the question to sound smarter, or leave out the detail that
          would have made the answer useful. Sometimes you close the tab. It happens to a researcher with
          a hunch that might be silly, a security engineer looking at an unpatched flaw, and someone on
          their fifth attempt at a message to their brother.
        </p>
        <p>
          We built Gulovar so you can ask the question the way it first came to you. If it turns out to
          be a bad one, we don’t have a copy. If it turns into something good, you decide who hears about
          it.
        </p>

        <h2>Where we’re headed</h2>
        <p>
          We’re designing the gateway to <Link to="/docs/principles">keep requests out of storage</Link>.
          Read our <Link to="/docs/confidential-computing">confidential computing design</Link> for the
          protections we plan and the limits of encrypted memory.
        </p>
        <h2>Who we are</h2>
        <p>
          We’re a small team with backgrounds in distributed systems, machine learning, inference, AI
          safety and security. We’re all a bit obsessed with privacy, including our own.
        </p>
        <p>
          That’s why you won’t find our names or photos here. It’s partly for our safety, and everyone
          who works here decides for themselves what to make public. We know that’s a lot to ask of
          someone deciding whether to trust us, so we write down{' '}
          <Link to="/docs/principles">how Gulovar works</Link> in as much detail as we can.
        </p>
      </div>
    </article>
  )
}
