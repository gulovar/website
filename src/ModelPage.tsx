import { useState } from 'react'
import { Link } from './Link'
import { ArrowLeft, ArrowUpRight, ArrowRight } from 'lucide-react'
import { Code } from './manual/Code'
import { pages, expand } from './manual'
import { CopyButton } from './ui'
import type { models } from './models.js'
import './model.css'

const clients = [
  ['CLI', 'cli', 'sh', 'Shell', 'Run this in a terminal after signing in with the Gulovar CLI.'],
  [
    'OpenCode',
    'opencode',
    'json',
    'opencode.jsonc',
    'Save this file in your project, run gulovar auth login, and start OpenCode.',
  ],
  [
    'Codex',
    'codex',
    'toml',
    'gulovar.config.toml',
    'Save this file in ~/.codex, run gulovar auth login, and start codex --profile gulovar.',
  ],
  [
    'OpenAI SDK',
    'sdks',
    'python',
    'example.py',
    'This example uses Python, but any OpenAI SDK works. The setup guide shows how to install and run it.',
  ],
]
type Props = {
  model: (typeof models)[number]
  mark: string
  size: string
  input: string
  output: string
}
export default function ModelPage({ model, mark, size, input, output }: Props) {
  const [active, select] = useState(0)
  // Publishers put the active parameters of a mixture of experts in the name, as in 480B-A35B.
  const experts = model.id.match(/-A(\d+)B/)?.[1]
  const publisher = model.id.split('/')[0]
  const [client, name, language, file, instruction] = clients[active]
  const guide = pages.find((page) => page.name === name)!
  const code =
    active === 0
      ? `export GULOVAR_BASE_URL='{{base}}'
gulovar auth login
gulovar chat -m {{alias}} 'Explain DNS in one sentence.'`
      : guide.raw
          .split('\x60\x60\x60' + language)[1]
          .replace(/^.*\n/, '')
          .split('\x60\x60\x60')[0]
          .trim()
  const state = { model: model.id }
  return (
    <div className="wrap model-page">
      <Link className="back-link" to="/models">
        <ArrowLeft size={16} />
        Model library
      </Link>
      <div className="model-title">
        <img src={mark} width="42" height="42" alt="" />
        <h1>{model.name}</h1>
      </div>
      <div className="model-id">
        <code>{model.id}</code>
        <CopyButton value={model.id} label="Copy ID" />
      </div>
      <p className="model-lede">{model.text}</p>
      <div className="model-layout">
        <aside>
          <h2>Model details</h2>
          <dl>
            <div>
              <dt>Parameters</dt>
              <dd>{size}</dd>
            </div>
            {experts && (
              <div>
                <dt>Active per token</dt>
                <dd>{experts}B</dd>
              </div>
            )}
            <div>
              <dt>Context window</dt>
              <dd>{model.context.toLocaleString('en-US')} tokens</dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>{model.license}</dd>
            </div>
            <div>
              <dt>Model card</dt>
              <dd>
                <a target="_blank" rel="noreferrer" href={'https://huggingface.co/' + model.id}>
                  {publisher} <ArrowUpRight size={14} />
                </a>
              </dd>
            </div>
          </dl>
          <h2>Preview prices</h2>
          <p>USD per million tokens</p>
          <dl>
            <div>
              <dt>Input: what you send</dt>
              <dd>{input}</dd>
            </div>
            <div>
              <dt>Output: what the model writes</dt>
              <dd>{output}</dd>
            </div>
          </dl>
          <Link to="/docs/selection#estimate-token-costs" state={state}>
            How pricing works <ArrowRight size={14} />
          </Link>
        </aside>
        <section>
          <h2>Use this model</h2>
          <div className="examples">
            {clients.map(([label], i) => (
              <button key={label} aria-pressed={i === active} onClick={() => select(i)}>
                {label}
              </button>
            ))}
          </div>
          <p>
            {active === 0 ? (
              <>
                Install the{' '}
                <Link state={state} to="/docs/cli">
                  Gulovar CLI
                </Link>{' '}
                and configure a trusted API endpoint before running this example.
              </>
            ) : (
              instruction
            )}
          </p>
          <Code key={name} source={expand(code, model.id)} language={language} filename={file} />
          <Link state={state} to={guide.path}>
            {client} setup guide <ArrowRight size={15} />
          </Link>
        </section>
      </div>
    </div>
  )
}
