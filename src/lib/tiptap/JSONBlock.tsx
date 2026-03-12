import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer, type NodeViewProps, NodeViewWrapper } from '@tiptap/react'
import { useState } from 'react'
import { ChevronDown, ChevronRight, Braces, Copy, Check } from 'lucide-react'

export const JSONBlock = Node.create({
  name: 'jsonBlock',
  group: 'block',
  content: 'text*',
  marks: '',
  code: true,
  defining: true,

  addAttributes() {
    return {
      language: { default: 'json' },
    }
  },

  parseHTML() {
    return [{ tag: 'pre', getAttrs: (node: any) => node.hasAttribute('data-json') && null }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['pre', mergeAttributes(HTMLAttributes, { 'data-json': '' }), ['code', 0]]
  },

  addNodeView() {
    return ReactNodeViewRenderer(JSONBlockComponent)
  },
})

function JSONBlockComponent({ node }: NodeViewProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [copied, setCopied] = useState(false)
  const content = node.textContent

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  let parsed: any = null
  let error: string | null = null
  try {
    parsed = JSON.parse(content || '{}')
  } catch (e: any) {
    error = e.message
  }

  return (
    <NodeViewWrapper className="group/json relative my-8 bg-[#111] border border-white/[0.05] rounded-xl overflow-hidden font-mono text-sm">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.05] bg-[#0a0a0a]/50">
        <div className="flex items-center gap-2">
          <Braces size={14} className="text-neutral-500" />
          <span className="text-[10px] font-sans font-medium text-neutral-500 tracking-[0.2em] uppercase">Configuration Node</span>
        </div>
        <div className="flex items-center gap-3">
          <div className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5
            ${error ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${error ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
            {error ? 'Invalid' : 'Validated'}
          </div>
          <button 
            onClick={handleCopy}
            className="text-neutral-500 hover:text-white transition-colors flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest cursor-pointer"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <div className="p-4 overflow-x-auto min-h-[60px]">
        {error ? (
          <div className="text-red-400 opacity-80 whitespace-pre-wrap">{content}</div>
        ) : (
          <div className="pl-2 border-l border-white/5 relative">
             <button 
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="absolute -left-5 top-1 text-neutral-600 hover:text-neutral-300 transition-colors cursor-pointer"
             >
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
             </button>
             {isCollapsed ? (
               <span className="text-neutral-500">{"{ ... }"}</span>
             ) : (
               <div className="space-y-1">
                  <JSONRenderer data={parsed} depth={0} />
               </div>
             )}
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}

function JSONRenderer({ data, depth }: { data: any; depth: number }) {
  if (data === null) return <span className="text-neutral-500 italic">null</span>
  if (typeof data === 'boolean') return <span className="text-neutral-400 font-bold">{data.toString()}</span>
  if (typeof data === 'number') return <span className="text-neutral-300">{data}</span>
  if (typeof data === 'string') return <span className="text-neutral-300">"{data}"</span>
  
  if (Array.isArray(data)) {
    return (
      <div className="pl-4">
        <span className="text-neutral-500">[</span>
        {data.map((item, i) => (
          <div key={i} className="pl-4">
            <JSONRenderer data={item} depth={depth + 1} />
            {i < data.length - 1 && <span className="text-neutral-500">,</span>}
          </div>
        ))}
        <span className="text-neutral-500">]</span>
      </div>
    )
  }

  if (typeof data === 'object') {
    return (
      <div className="pl-4">
        {depth === 0 && <span className="text-neutral-500 -ml-4">{"{"}</span>}
        {Object.entries(data).map(([key, value], i, arr) => (
          <div key={key} className="pl-4">
            <span className="text-neutral-500 italic">"{key}"</span>
            <span className="text-neutral-500 px-1">:</span>
            <JSONRenderer data={value} depth={depth + 1} />
            {i < arr.length - 1 && <span className="text-neutral-500">,</span>}
          </div>
        ))}
        {depth === 0 && <span className="text-neutral-500 -ml-4">{"}"}</span>}
      </div>
    )
  }

  return null
}
