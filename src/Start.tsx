import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from './Link'
import { apiBase } from './manual'
import { alias } from './manual/alias.js'
import { models } from './models.js'
import { CopyButton } from './ui'

const model = models[0].id
const guides = [
  ['OpenCode', '/docs/opencode'],
  ['Codex', '/docs/codex'],
  ['Other editors', '/docs/coding'],
  ['OpenAI SDKs', '/docs/sdks'],
]

function Row({ name, value, command }: { name: string; value: string; command?: boolean }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{command ? <code>{value}</code> : value}</dd>
      <CopyButton value={value} label={'Copy ' + name.toLowerCase()} />
    </div>
  )
}

// How to spend the credit: from a terminal, or from another program.
export function Start({ leave }: { leave: () => void }) {
  const [editor, setEditor] = useState(false)
  return (
    <div className="start">
      <fieldset className="tabs">
        <legend>Where you use Gulovar</legend>
        {['Terminal', 'Editor or app'].map((name, i) => (
          <label key={name}>
            <input type="radio" name="place" checked={editor === !!i} onChange={() => setEditor(!!i)} />
            <span>{name}</span>
          </label>
        ))}
      </fieldset>
      {editor ? (
        <>
          <dl className="rows">
            <Row name="Base URL" value={apiBase} />
            <Row name="Model" value={model} />
            <Row name="API key" value="gulovar api-key" command />
          </dl>
          <p>Sign in from your terminal first. The command then prints a key that works for an hour.</p>
          <nav aria-label="Setup guides">
            {guides.map(([name, to]) => (
              <Link key={to} to={to} onClick={leave}>
                {name}
              </Link>
            ))}
          </nav>
        </>
      ) : (
        <>
          <dl className="rows">
            <Row name="Sign in" value="gulovar auth login" command />
            <Row name="Ask" value={`gulovar chat -m ${alias(model)} 'What is DNS?'`} command />
          </dl>
          <p>Sign in with your access code and the next six-digit code.</p>
          <nav aria-label="Installation">
            <Link to="/docs#install-the-command-line-tool" onClick={leave}>
              Install the gulovar command <ArrowRight size={16} />
            </Link>
          </nav>
        </>
      )}
    </div>
  )
}
