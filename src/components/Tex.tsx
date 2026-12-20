import katex from 'katex'
import 'katex/dist/katex.min.css'

// Composant mathématique centralisé : vrai LaTeX via KaTeX.
export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  let html = ''
  try { html = katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false }) }
  catch { html = tex }
  return display
    ? <div className="tex-display" dangerouslySetInnerHTML={{ __html: html }} />
    : <span className="tex-inline" dangerouslySetInnerHTML={{ __html: html }} />
}

// Rend un texte contenant $...$ (inline) et $$...$$ (display).
export function Rich({ text }: { text: any }) {
  if (text === null || text === undefined) return null
  const s = String(text)
  const parts = s.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g)
  return <>{parts.map((part, i) => {
    if (part.startsWith('$$') && part.endsWith('$$')) return <Tex key={i} display tex={part.slice(2, -2)} />
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) return <Tex key={i} tex={part.slice(1, -1)} />
    return <span key={i}>{part}</span>
  })}</>
}
