import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { ArrowUpRight, Search, X, LayoutGrid, List, SlidersHorizontal, ArrowRight } from 'lucide-react'
import { Link } from './Link'
import { useLocation } from 'react-router'
import { models, findRelease } from './models.js'
import { CopyButton } from './ui'
import deepseek from '@lobehub/icons-static-svg/icons/deepseek.svg'
import qwen from '@lobehub/icons-static-svg/icons/qwen.svg'
import mistral from '@lobehub/icons-static-svg/icons/mistral.svg'
import gemma from '@lobehub/icons-static-svg/icons/gemma.svg'
import ibm from '@lobehub/icons-static-svg/icons/ibm.svg'
import zai from '@lobehub/icons-static-svg/icons/zai.svg'
import liquid from '@lobehub/icons-static-svg/icons/liquid.svg'
import kimi from '@lobehub/icons-static-svg/icons/kimi.svg'
import minimax from '@lobehub/icons-static-svg/icons/minimax.svg'
import openai from '@lobehub/icons-static-svg/icons/openai.svg'
import nvidia from '@lobehub/icons-static-svg/icons/nvidia.svg'
import mimo from '@lobehub/icons-static-svg/icons/xiaomimimo.svg'
import './library.css'

const ModelPage = lazy(() => import('./ModelPage'))
const marks: Record<string, string> = {
  DeepSeek: deepseek,
  Qwen: qwen,
  Mistral: mistral,
  Google: gemma,
  IBM: ibm,
  'Z.ai': zai,
  Liquid: liquid,
  Kimi: kimi,
  MiniMax: minimax,
  OpenAI: openai,
  NVIDIA: nvidia,
  Xiaomi: mimo,
}
type Model = (typeof models)[number]
const price = (cents: number) => '$' + (cents / 100).toFixed(2)
const size = (n: number) => (n >= 1000 ? n / 1000 + 'T' : n < 1 ? n * 1000 + 'M' : n + 'B')
const ranges = [
  { max: 8, label: 'Under 8B' },
  { max: 30, label: '8B to 29B' },
  { max: 100, label: '30B to 99B' },
  { max: 500, label: '100B to 499B' },
  { max: 1000, label: '500B to 999B' },
  { max: Infinity, label: '1T and above' },
]
const facets = [
  {
    label: 'Model family',
    value: (m: Model) => m.family,
    options: [...new Set(models.map((m) => m.family))].sort((a, b) => a.localeCompare(b)),
  },
  {
    label: 'Parameters',
    options: ranges.map((r) => r.label),
    value: (m: Model) => ranges.find((r) => m.size < r.max)!.label,
  },
]
// Show a mix of releases first without changing the default model used by clients.
const first = [
  'Kimi K3.1 Pro',
  'DeepSeek V4 Pro',
  'Qwen3 Coder 480B',
  'GLM 5.3',
  'MiniMax M3',
  'Mistral Large 4',
]
const rank = (m: Model) => {
  const index = first.indexOf(m.name)
  return index < 0 ? first.length : index
}
const catalogue = [...models].sort((a, b) => rank(a) - rank(b))

export function Catalogue() {
  const [query, search] = useState('')
  const [sort, order] = useState('default')
  const [selected, filter] = useState<string[]>([])
  const path = useLocation().pathname.replace(/\/$/, '')
  const detail = findRelease(path.slice('/models/'.length))
  const scroll = useRef(0)
  useEffect(() => {
    if (!detail && scroll.current) {
      const offset = scroll.current
      const frame = requestAnimationFrame(() => {
        window.scrollTo({ top: offset, behavior: 'instant' })
        scroll.current = 0
      })
      return () => cancelAnimationFrame(frame)
    }
  }, [detail])

  const [rows, view] = useState(false)
  const [open, toggle] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !document.querySelector('dialog[open]') &&
        e.target !== input.current
      ) {
        e.preventDefault()
        input.current?.focus()
      }
      if (e.key === 'Escape' && e.target === input.current) search('')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  if (detail)
    return (
      <Suspense>
        <ModelPage
          model={detail}
          mark={marks[detail.family]}
          size={size(detail.size)}
          input={price(detail.input)}
          output={price(detail.output)}
        />
      </Suspense>
    )
  const clear = () => {
    filter([])
    search('')
  }
  const terms = query.trim().toLowerCase().split(/\s+/)
  const found = catalogue.filter((m) =>
    terms.every((t) => [m.name, m.id, m.family, m.use, m.text].join(' ').toLowerCase().includes(t)),
  )
  function matches(m: Model, skip = '') {
    return facets.every(
      (f) =>
        f.label === skip ||
        !f.options.some((k) => selected.includes(k)) ||
        selected.includes(f.value(m)),
    )
  }
  const list = found.filter((m) => matches(m))
  if (sort === 'input' || sort === 'output') list.sort((a, b) => a[sort] - b[sort])
  if (sort === 'high-input') list.sort((a, b) => b.input - a.input)
  if (sort === 'high-output') list.sort((a, b) => b.output - a.output)
  if (sort === 'size') list.sort((a, b) => b.size - a.size)
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
  return (
    <section className="library">
      <div className="wrap">
        <div className="lib-title">
          <div>
            <h1>Model library</h1>
            <p>Compare open-weight models by size, task and preview price.</p>
          </div>
          <img src="/mascot/scout.webp" width="264" height="245" alt="" />
          <Link to="/docs/selection">
            Choosing a model <ArrowRight size={16} />
          </Link>
        </div>
        <div className="library-grid">
          <div className="filter-title">
            <button aria-expanded={open} aria-controls="facets" onClick={() => toggle(!open)}>
              <SlidersHorizontal size={16} />
              Filters {selected.length > 0 && '(' + selected.length + ')'}
            </button>
            <span>
              <SlidersHorizontal size={16} />
              Filters
            </span>
            {(query || selected.length > 0) && <button onClick={clear}>Clear all</button>}
          </div>
          <div className="facets" id="facets" data-open={open}>
            {facets.map((f) => (
              <fieldset key={f.label}>
                <legend>{f.label}</legend>
                {f.options.map((k) => {
                  const checked = selected.includes(k)
                  const count = found.filter((m) => matches(m, f.label) && k === f.value(m)).length
                  return (
                    <label key={k}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!checked && !count}
                        onChange={() =>
                          filter(checked ? selected.filter((s) => s !== k) : [...selected, k])
                        }
                      />
                      {k}
                      <span>{count}</span>
                    </label>
                  )
                })}
              </fieldset>
            ))}
          </div>
          <div className="toolbar">
            <div className="search">
              <Search size={18} />
              <input
                ref={input}
                aria-label="Search models"
                placeholder="Search models"
                autoComplete="off"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              {query ? (
                <button
                  aria-label="Clear search"
                  onClick={() => {
                    search('')
                    input.current?.focus()
                  }}
                >
                  <X size={15} />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </div>
            <select aria-label="Sort models" value={sort} onChange={(e) => order(e.target.value)}>
              <option value="default">Default order</option>
              <option value="input">Lowest input price</option>
              <option value="high-input">Highest input price</option>
              <option value="output">Lowest output price</option>
              <option value="high-output">Highest output price</option>
              <option value="size">Largest model</option>
              <option value="name">Name A–Z</option>
            </select>
            <div className="view-switch">
              <button
                aria-label="Card view"
                title="Card view"
                aria-pressed={!rows}
                onClick={() => view(false)}
              >
                <LayoutGrid size={17} />
              </button>
              <button
                aria-label="List view"
                title="List view"
                aria-pressed={rows}
                onClick={() => view(true)}
              >
                <List size={19} />
              </button>
            </div>
          </div>
          <div className="inventory">
            <div className="results">
              <span aria-live="polite">
                {list.length} {list.length === 1 ? 'model' : 'models'}
              </span>
              <span>
                Preview prices in USD per million (1M) tokens. Input is what you send, output is what the
                model writes.
              </span>
            </div>
            <div className={rows ? 'cards rows' : 'cards'}>
              {list.map((m) => (
                <article className="model-card" key={m.id}>
                  <div className="model-by">
                    <img src={marks[m.family]} alt="" width="24" height="24" />
                    {m.family}
                  </div>
                  <h2>
                    <Link
                      to={'/models/' + m.id}
                      onClick={() => {
                        scroll.current = window.scrollY
                      }}
                    >
                      {m.name}
                      <ArrowUpRight size={17} />
                    </Link>
                  </h2>
                  <p>{m.text}</p>
                  <div className="rates">
                    <span>
                      Params<b>{size(m.size)}</b>
                    </span>
                    <span>
                      Input / 1M<b>{price(m.input)}</b>
                    </span>
                    <span>
                      Output / 1M<b>{price(m.output)}</b>
                    </span>
                    <CopyButton label="Copy ID" value={m.id} />
                  </div>
                </article>
              ))}
            </div>
            {!list.length && (
              <div className="empty">
                No models match your filters. <button onClick={clear}>Reset filters</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
// The guides show the model the reader came from, or the first one.
export function useSelected() {
  const { state } = useLocation()
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return (ready && models.find((m) => m.id === state?.model)) || models[0]
}
