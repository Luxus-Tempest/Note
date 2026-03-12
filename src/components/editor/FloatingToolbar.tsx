import { useEffect, useRef, useState } from 'react'
import { type Editor } from '@tiptap/react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bold, Italic, Underline, Link, Code, Highlighter } from 'lucide-react'

export function FloatingToolbar({ editor }: { editor: Editor }) {
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = () => {
      const { from, to } = editor.state.selection
      if (from === to) { setVisible(false); return }

      const selection = window.getSelection()
      if (!selection || selection.rangeCount === 0) { setVisible(false); return }

      const range = selection.getRangeAt(0)
      const rect = range.getBoundingClientRect()

      if (rect.width === 0) { setVisible(false); return }

      setPosition({
        x: rect.left + rect.width / 2,
        y: rect.top - 12,
      })
      setVisible(true)
    }

    editor.on('selectionUpdate', update)
    document.addEventListener('mouseup', update)
    return () => {
      editor.off('selectionUpdate', update)
      document.removeEventListener('mouseup', update)
    }
  }, [editor])

  const handleLink = () => {
    const url = window.prompt('Enter URL:')
    if (url) editor.chain().focus().setLink({ href: url }).run()
    else editor.chain().focus().unsetLink().run()
  }

  const tools = [
    { icon: <Bold size={14} />, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
    { icon: <Italic size={14} />, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
    { icon: <Underline size={14} />, action: () => editor.chain().focus().toggleUnderline().run(), active: editor.isActive('underline') },
    { icon: <Code size={14} />, action: () => editor.chain().focus().toggleCode().run(), active: editor.isActive('code') },
    { icon: <Link size={14} />, action: handleLink, active: editor.isActive('link') },
    { icon: <Highlighter size={14} />, action: () => editor.chain().focus().toggleHighlight().run(), active: editor.isActive('highlight') },
  ]

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, scale: 0.9, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="fixed z-50 flex items-center gap-1 bg-[#1a1a1a] border border-white/10 rounded-lg px-2 py-1.5 shadow-2xl"
          style={{
            left: position.x,
            top: position.y,
            transform: 'translateX(-50%) translateY(-100%)',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.05), 0 16px 32px rgba(0,0,0,0.6)',
          }}
          onMouseDown={e => e.preventDefault()}
        >
          {tools.map((tool, i) => (
            <button
              key={i}
              onClick={tool.action}
              className={`p-1.5 rounded transition-colors cursor-pointer ${tool.active ? 'bg-white/10 text-white' : 'text-neutral-400 hover:text-white hover:bg-white/5'}`}
            >
              {tool.icon}
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
