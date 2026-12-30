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

        <h2 id="where-were-headed">Where we’re headed</h2>
        <p>
          Our gateway already uses confidential computing. The next step is to extend that protection to
          the GPUs that run the models.
        </p>
        <h3>What protects the gateway today</h3>
        <p>
          Your question travels over an encrypted connection. Our gateway decrypts it inside a
          confidential virtual machine. We use AMD SEV-SNP to give that machine a trusted execution
          environment (TEE). The CPU encrypts the virtual machine’s private memory and checks which
          memory pages belong to it. The software that manages the physical server can stop the machine,
          but it can’t simply read your question out of that memory. The gateway software inside the
          machine can.
        </p>
        <p>
          Before we release the key that unlocks the machine’s disk, we check how it started. The
          processor signs a report that includes a fingerprint of the machine’s initial memory contents.
          We verify the signature and compare the fingerprint with the one we expect. This is called
          remote attestation. It can tell us if the measured code changed before launch. It can’t tell us
          whether that code has a bug or what it does afterwards.
        </p>
        <h3>Why the GPU needs its own protection</h3>
        <p>
          The GPU has its own memory, outside the CPU’s protection. For example, many models keep a
          key-value cache there. It holds values calculated from your prompt and the answer so far, so
          the model can reuse them as it generates each new token. Those values can reveal information
          about your question. We don’t yet have confidential computing on the GPU.
        </p>
        <p>
          For confidential GPU inference, we need to verify each GPU’s signed attestation report before
          sending it your data. That means checking its identity, which firmware it loaded and whether
          confidential mode is enabled. We also need to encrypt and authenticate transfers between the
          CPU and GPU, isolate GPU memory from the host and protect the links between GPUs when a model
          runs on more than one.
        </p>
        <p>
          Today, we verify the gateway on your behalf. We want your own computer to be able to verify
          both the gateway and the GPUs before it sends your question. Our{' '}
          <Link to="/docs/confidential-computing">confidential computing guide</Link> explains what we
          check today and where you still have to trust us.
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
