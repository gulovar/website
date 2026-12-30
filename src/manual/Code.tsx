import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import json from 'highlight.js/lib/languages/json'
import python from 'highlight.js/lib/languages/python'
import javascript from 'highlight.js/lib/languages/javascript'
import ini from 'highlight.js/lib/languages/ini'
import { CopyButton } from '../ui'
import { useMemo } from 'react'
import './code.css'

const grammar = { sh: bash, json, python, javascript, toml: ini }
for (const [id, language] of Object.entries(grammar)) hljs.registerLanguage(id, language)

export function Code({
  source,
  language,
  filename,
}: {
  source: string
  language: string
  filename?: string
}) {
  const known = language in grammar
  const html = useMemo(
    () => (known ? hljs.highlight(source, { language, ignoreIllegals: true }).value : ''),
    [known, language, source],
  )
  const title = filename || (known ? '' : language === 'prompt' ? 'Prompt' : 'Output')
  return (
    <div className="source">
      <div className={title ? 'bar titled' : 'bar'}>
        {title}
        {language !== 'text' && <CopyButton value={source} />}
      </div>
      <pre tabIndex={0}>
        {known ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{source}</code>}
      </pre>
    </div>
  )
}
