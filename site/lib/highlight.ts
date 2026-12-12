// A small, dependency-free highlighter for the code shown in the docs.
// It only has to be right for our own TSX, TS, CSS and shell snippets.

export type Lang = 'tsx' | 'css' | 'bash'
export interface Token {
  text: string
  kind?: 'comment' | 'string' | 'keyword' | 'number' | 'tag' | 'attr' | 'prop' | 'fn' | 'punct'
}

const KEYWORDS =
  'import|from|export|default|const|let|var|function|return|if|else|for|of|in|new|type|interface|extends|as|typeof|null|undefined|true|false|await|async|while|break|continue|switch|case|throw|try|catch|keyof'

const RULES: Record<Lang, [RegExp, Token['kind']][]> = {
  tsx: [
    [/^\/\/[^\n]*/, 'comment'],
    [/^\/\*[\s\S]*?\*\//, 'comment'],
    [/^(['"`])(?:\\.|(?!\1)[^\\])*\1/, 'string'],
    [/^<\/?[A-Za-z][\w.]*/, 'tag'],
    [new RegExp(`^(?:${KEYWORDS})\\b`), 'keyword'],
    [/^\d[\d_.]*(?:e[+-]?\d+)?/i, 'number'],
    [/^[A-Za-z_$][\w$]*(?==\{|="|=')/, 'attr'],
    [/^[A-Za-z_$][\w$]*(?=\()/, 'fn'],
    [/^[A-Za-z_$][\w$]*/, undefined],
    [/^[{}()[\]<>/=.,:;?!&|+*%-]+/, 'punct'],
  ],
  css: [
    [/^\/\*[\s\S]*?\*\//, 'comment'],
    [/^(['"])(?:\\.|(?!\1)[^\\])*\1/, 'string'],
    [/^@[\w-]+/, 'keyword'],
    [/^--?[\w-]+(?=\s*:)/, 'prop'],
    [/^[a-z-]+(?=\s*:[^:])/, 'prop'],
    [/^#[0-9a-f]{3,8}\b/i, 'number'],
    [/^-?\d[\d.]*(?:%|[a-z]+)?/i, 'number'],
    [/^[\w-]+(?=\()/, 'fn'],
    [/^[\w-]+/, undefined],
    [/^[{}()[\]:;,>.+*]+/, 'punct'],
  ],
  bash: [
    [/^#[^\n]*/, 'comment'],
    [/^(['"])(?:\\.|(?!\1)[^\\])*\1/, 'string'],
    [/^(?:npx|npm|pnpm|yarn|bunx|bun)\b/, 'keyword'],
    [/^https?:\/\/\S+/, 'string'],
    [/^\S+/, undefined],
  ],
}

export function highlight(code: string, lang: Lang): Token[] {
  const out: Token[] = []
  let rest = code
  const push = (text: string, kind?: Token['kind']) => {
    const last = out[out.length - 1]
    if (last && last.kind === kind) last.text += text
    else out.push({ text, kind })
  }
  while (rest) {
    const ws = /^\s+/.exec(rest)
    if (ws) {
      push(ws[0])
      rest = rest.slice(ws[0].length)
      continue
    }
    let matched = false
    for (const [re, kind] of RULES[lang]) {
      const m = re.exec(rest)
      if (m && m[0]) {
        push(m[0], kind)
        rest = rest.slice(m[0].length)
        matched = true
        break
      }
    }
    if (!matched) {
      push(rest[0])
      rest = rest.slice(1)
    }
  }
  return out
}
