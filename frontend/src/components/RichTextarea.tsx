import { useRef } from 'react'

interface RichTextareaProps {
  value: string
  onChange: (value: string) => void
  rows?: number
  placeholder?: string
  className?: string
}

type WrapFormat = { prefix: string; suffix: string; placeholder: string }
type LineFormat = { prefix: string; placeholder: string }
type FormatAction = { type: 'wrap'; format: WrapFormat } | { type: 'line'; format: LineFormat }

const TOOLBAR: Array<{
  label: string
  title: string
  action: FormatAction
}> = [
  { label: 'B', title: 'Bold', action: { type: 'wrap', format: { prefix: '**', suffix: '**', placeholder: 'bold text' } } },
  { label: 'I', title: 'Italic', action: { type: 'wrap', format: { prefix: '_', suffix: '_', placeholder: 'italic text' } } },
  { label: '`', title: 'Inline code', action: { type: 'wrap', format: { prefix: '`', suffix: '`', placeholder: 'code' } } },
  { label: '```', title: 'Code block', action: { type: 'wrap', format: { prefix: '```\n', suffix: '\n```', placeholder: 'code block' } } },
  { label: '—', title: 'Separator', action: { type: 'wrap', format: { prefix: '', suffix: '', placeholder: '' } } },
  { label: '• List', title: 'Bullet list', action: { type: 'line', format: { prefix: '- ', placeholder: 'list item' } } },
  { label: '1. List', title: 'Numbered list', action: { type: 'line', format: { prefix: '1. ', placeholder: 'list item' } } },
  { label: 'H2', title: 'Heading', action: { type: 'line', format: { prefix: '## ', placeholder: 'heading' } } },
  { label: '> Quote', title: 'Blockquote', action: { type: 'line', format: { prefix: '> ', placeholder: 'quote' } } },
]

export default function RichTextarea({
  value,
  onChange,
  rows = 5,
  placeholder = 'Write a description…',
  className = '',
}: RichTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null)

  const applyFormat = (action: FormatAction) => {
    const el = ref.current
    if (!el) return

    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = value.slice(start, end)

    let newText: string
    let cursorStart: number
    let cursorEnd: number

    if (action.type === 'wrap') {
      const { prefix, suffix, placeholder: ph } = action.format
      const inner = selected || ph
      newText = value.slice(0, start) + prefix + inner + suffix + value.slice(end)
      cursorStart = start + prefix.length
      cursorEnd = cursorStart + inner.length
    } else {
      // line prefix: apply to each selected line
      const { prefix, placeholder: ph } = action.format
      if (selected) {
        const lines = selected.split('\n').map((l) => prefix + l)
        const replacement = lines.join('\n')
        newText = value.slice(0, start) + replacement + value.slice(end)
        cursorStart = start
        cursorEnd = start + replacement.length
      } else {
        const lineStart = value.lastIndexOf('\n', start - 1) + 1
        const insert = prefix + ph
        newText = value.slice(0, lineStart) + insert + value.slice(lineStart)
        cursorStart = lineStart + prefix.length
        cursorEnd = lineStart + insert.length
      }
    }

    onChange(newText)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(cursorStart, cursorEnd)
    })
  }

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-500">
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 px-2 py-1.5 bg-gray-50 border-b border-gray-200 flex-wrap">
        {TOOLBAR.map((btn, i) =>
          btn.label === '—' ? (
            <div key={i} className="w-px h-5 bg-gray-300 mx-1" />
          ) : (
            <button
              key={i}
              type="button"
              title={btn.title}
              onClick={() => applyFormat(btn.action)}
              className="px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200 hover:text-gray-900 rounded transition-colors"
            >
              {btn.label}
            </button>
          )
        )}
      </div>
      {/* Textarea */}
      <textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-3 py-2.5 text-sm text-gray-800 bg-white resize-none focus:outline-none font-mono ${className}`}
      />
    </div>
  )
}
