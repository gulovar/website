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

        <h2>Where we’re headed</h2>
        <p>
          We’re designing the gateway to <Link to="/docs/principles">keep requests out of storage</Link>.
          Read our <Link to="/docs/confidential-computing">confidential computing design</Link> for the
          protections we plan and the limits of encrypted memory.
        </p>

        <h2 id="careers">Careers at Gulovar</h2>
        <p>
          We look for people who cannot leave a problem alone: who take things apart to see how they
          work, read the specification for fun, and still ask why when everyone else has moved on. This
          is not about long hours. It is about caring how things really work, and we give you the time to
          find out.
        </p>
        <p>
          We’re hiring. Write to <a href="mailto:work@gulovar.com">work@gulovar.com</a> and tell us about
          a problem you couldn’t leave alone.
        </p>
      </div>
    </article>
  )
}
