import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { TaskList } from '@tiptap/extension-task-list'
import { TaskItem } from '@tiptap/extension-task-item'
import { CodeBlockLowlight } from '@tiptap/extension-code-block-lowlight'
import { Link } from '@tiptap/extension-link'
import { Placeholder } from '@tiptap/extension-placeholder'
import { Underline } from '@tiptap/extension-underline'
import { Highlight } from '@tiptap/extension-highlight'
import { TextAlign } from '@tiptap/extension-text-align'
import { createLowlight } from 'lowlight'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import sql from 'highlight.js/lib/languages/sql'
import { useEffect, useRef, useState, useCallback } from 'react'
import { SlashMenu } from './SlashMenu'
import { FloatingToolbar } from './FloatingToolbar'
import { SmartPasteExtension } from '../../lib/tiptap/smartPaste'
import { JSONBlock } from '../../lib/tiptap/JSONBlock'
import { TableBlock } from '../../lib/tiptap/TableBlock'
import { Plus, GripVertical } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const lowlight = createLowlight()
lowlight.register({ javascript, typescript, python, css, xml, json, bash, sql })

export interface NexusEditorProps {
  content: string
  onChange: (json: string) => void
}

export function NexusEditor({ content, onChange }: NexusEditorProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [handlePos, setHandlePos] = useState<{ top: number; left: number } | null>(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      CodeBlockLowlight.configure({ lowlight, defaultLanguage: 'javascript' }),
      Link.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'heading' && (node.attrs as { level: number }).level === 1) {
            return 'Untitled'
          }
          return "Press '/' for commands..."
        },
      }),
      Underline,
      Highlight.configure({ multicolor: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      JSONBlock,
      TableBlock,
      SmartPasteExtension,
    ],
    content: (() => {
      try { return JSON.parse(content) } catch { return content }
    })(),
    onUpdate: ({ editor }) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        onChange(JSON.stringify(editor.getJSON()))
      }, 300)
    },
    editorProps: {
      attributes: {
        class: 'nexus-editor outline-none',
        spellcheck: 'true',
      },
      handleDOMEvents: {
        scroll: () => { setHandlePos(null); return false },
        blur: () => { setHandlePos(null); return false },
      },
    },
  }, [])

  // Smart Paste Handler
  useEffect(() => {
    if (!editor) return

    const handleSmartPaste = (e: any) => {
      const { type, text } = e.detail
      
      if (type === 'json') {
        editor.chain().focus().insertContent({
          type: 'jsonBlock',
          content: [{ type: 'text', text }]
        }).run()
      } else if (type === 'csv') {
        editor.chain().focus().insertContent({
          type: 'tableBlock',
          content: [{ type: 'text', text }]
        }).run()
      }
    }

    document.addEventListener('nexus:smart-paste', handleSmartPaste)
    return () => document.removeEventListener('nexus:smart-paste', handleSmartPaste)
  }, [editor])

  // Update content when switching documents
  useEffect(() => {
    if (!editor) return
    try {
      const json = JSON.parse(content)
      const current = JSON.stringify(editor.getJSON())
      if (current !== content) {
        editor.commands.setContent(json)
      }
    } catch { /* noop */ }
  }, [content, editor])

  // Block handle logic via mouse move tracking
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!editor || !containerRef.current) return
    const target = e.target as HTMLElement
    const nodeElement = target.closest('.nexus-editor > *') as HTMLElement
    if (!nodeElement) {
      setHandlePos(null)
      return
    }

    const rect = nodeElement.getBoundingClientRect()
    const containerRect = containerRef.current.getBoundingClientRect()
    
    setHandlePos({
      top: rect.top - containerRect.top + 4,
      left: -40, // Outside to the left
    })
  }, [editor])

  const handleMouseLeave = () => setHandlePos(null)

  if (!editor) return null

  return (
    <div 
      className="relative group/editor" 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <BlockHandle position={handlePos} editor={editor} />
      <SlashMenu editor={editor} />
      <FloatingToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )
}

function BlockHandle({ position, editor }: { position: { top: number; left: number } | null, editor: Editor }) {
  const handleAdd = () => {
    editor.chain().focus().insertContent({ type: 'paragraph' }).run()
  }

  return (
    <AnimatePresence>
      {position && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.15 }}
          className="absolute z-10 flex items-center group/handle"
          style={{ 
            top: position.top, 
            left: position.left,
            paddingRight: '20px', // Hit area bridge
            transform: 'translateX(-100%)' 
          }}
        >
          <div className="flex items-center gap-0.5 bg-[#0a0a0a] border border-white/[0.05] rounded-md p-0.5 shadow-xl">
            <button 
              onClick={handleAdd}
              className="p-1 rounded text-neutral-600 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              <Plus size={16} />
            </button>
            <button 
              className="p-1 rounded text-neutral-600 hover:text-white hover:bg-white/[0.05] transition-colors cursor-grab"
            >
              <GripVertical size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
