import { useState, useEffect, useRef, useCallback } from 'react'
import { type Editor } from '@tiptap/react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heading1, Heading2, Heading3, AlignLeft, List,
  CheckSquare, Quote, Code2, Minus, Braces, Database
} from 'lucide-react'

interface SlashItem {
  id: string
  label: string
  description: string
  icon: React.ReactNode
  action: (editor: Editor) => void
}

const SLASH_ITEMS: SlashItem[] = [
  {
    id: 'h1', label: 'Heading 1', description: 'Large section heading',
    icon: <Heading1 size={16} />,
    action: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    id: 'h2', label: 'Heading 2', description: 'Medium section heading',
    icon: <Heading2 size={16} />,
    action: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    id: 'h3', label: 'Heading 3', description: 'Small section heading',
    icon: <Heading3 size={16} />,
    action: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    id: 'p', label: 'Paragraph', description: 'Plain text block',
    icon: <AlignLeft size={16} />,
    action: (e) => e.chain().focus().setParagraph().run(),
  },
  {
    id: 'ul', label: 'Bullet List', description: 'Simple bulleted list',
    icon: <List size={16} />,
    action: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    id: 'task', label: 'Task List', description: 'Interactive checkboxes',
    icon: <CheckSquare size={16} />,
    action: (e) => e.chain().focus().toggleTaskList().run(),
  },
  {
    id: 'quote', label: 'Quote', description: 'Highlighted blockquote',
    icon: <Quote size={16} />,
    action: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    id: 'code', label: 'Code Block', description: 'Syntax highlighted code',
    icon: <Code2 size={16} />,
    action: (e) => e.chain().focus().toggleCodeBlock().run(),
  },
  {
    id: 'hr', label: 'Divider', description: 'Horizontal separator',
    icon: <Minus size={16} />,
    action: (e) => e.chain().focus().setHorizontalRule().run(),
  },
  {
    id: 'json', label: 'JSON Block', description: 'Interactive JSON node',
    icon: <Braces size={16} />,
    action: (e) => e.chain().focus().insertContent({ type: 'jsonBlock', content: [{ type: 'text', text: '{\n  "key": "value"\n}' }] }).run(),
  },
  {
    id: 'table', label: 'Data Table', description: 'CSV-powered grid',
    icon: <Database size={16} />,
    action: (e) => e.chain().focus().insertContent({ type: 'tableBlock', content: [{ type: 'text', text: 'ID,Name,Status\n1,Prod,Online\n2,Dev,Busy' }] }).run(),
  },
]

export function SlashMenu({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  const filtered = SLASH_ITEMS.filter(item =>
    item.label.toLowerCase().includes(query.toLowerCase())
  )

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setSelectedIndex(0)
  }, [])

  const selectItem = useCallback((item: SlashItem) => {
    const { from } = editor.state.selection
    editor.chain().focus()
      .deleteRange({ from: from - query.length - 1, to: from })
      .run()
    item.action(editor)
    close()
  }, [editor, query, close])

  useEffect(() => {
    const handleKey = ({ editor: e }: { editor: Editor }) => {
      const { $from } = e.state.selection
      const textBefore = $from.nodeBefore?.text || ''
      const slashIdx = textBefore.lastIndexOf('/')
      
      const isSearchActive = slashIdx !== -1 && !textBefore.slice(0, slashIdx).includes(' ')
      
      if (isSearchActive) {
        const q = textBefore.slice(slashIdx + 1)
        const coords = e.view.coordsAtPos($from.pos)
        
        // Ensure menu stays within viewport
        let top = coords.bottom + 8
        let left = coords.left

        // Simple boundary check (assuming w=280, h~400)
        if (left + 280 > window.innerWidth) left = window.innerWidth - 300
        if (top + 400 > window.innerHeight) top = coords.top - 410 // Show above if no space below

        setPosition({ x: left, y: top })
        setQuery(q)
        setOpen(true)
      } else {
        close()
      }
    }

    editor.on('update', handleKey)
    return () => { editor.off('update', handleKey) }
  }, [editor, close])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => (i + 1) % filtered.length) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => (i - 1 + filtered.length) % filtered.length) }
      if (e.key === 'Enter') { e.preventDefault(); if (filtered[selectedIndex]) selectItem(filtered[selectedIndex]) }
      if (e.key === 'Tab') { e.preventDefault(); if (filtered[selectedIndex]) selectItem(filtered[selectedIndex]) }
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, filtered, selectedIndex, selectItem, close])

  useEffect(() => { setSelectedIndex(0) }, [query])

  return (
    <AnimatePresence>
      {open && filtered.length > 0 && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
          className="fixed z-50 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden w-[280px]"
          style={{
            left: position.x,
            top: position.y,
            boxShadow: '0 0 0 1px rgba(255,255,255,0.05), 0 16px 48px rgba(0,0,0,0.6)',
          }}
        >
           <div className="p-1 text-[10px] font-medium text-neutral-600 uppercase tracking-widest px-3 pt-2 pb-1 bg-white/[0.02]">Basic Blocks</div>
          <div className="p-1.5 max-h-[400px] overflow-y-auto">
            {filtered.map((item, i) => (
              <button
                key={item.id}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-left transition-colors
                  ${i === selectedIndex ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-white hover:bg-white/5'}`}
                onMouseEnter={() => setSelectedIndex(i)}
                onMouseDown={(e) => {
                  e.preventDefault() // Prevent focus theft from editor
                  selectItem(item)
                }}
              >
                <span className="shrink-0 text-neutral-500 group-hover:text-neutral-300">{item.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight">{item.label}</p>
                  <p className="text-[10px] leading-tight mt-0.5 text-neutral-600 truncate">{item.description}</p>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
