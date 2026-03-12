import { useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

import { MoreVertical } from 'lucide-react'
import { useDocuments } from '../hooks/useDocuments'
import { NexusEditor } from '../components/editor/NexusEditor'
import { extractTitle } from '../lib/utils'

export function EditorPage() {
  const { id } = useParams<{ id: string }>()
  const { getDocument, updateDocument } = useDocuments()
  const navigate = useNavigate()
  const doc = id ? getDocument(id) : undefined

  useEffect(() => {
    if (!doc && id) navigate('/')
  }, [doc, id, navigate])

  const handleChange = useCallback((content: string) => {
    if (!id) return
    const title = extractTitle(content)
    updateDocument(id, { content, title })
  }, [id, updateDocument])

  if (!doc) return null

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#0a0a0a] selection:bg-neutral-800">
      {/* Precision Header / Breadcrumbs */}
      <header className="h-12 flex items-center justify-between px-6 z-10 sticky top-0 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-transparent">
        <div className="flex items-center gap-2 text-sm text-neutral-500 font-medium">
          <span className="hover:text-neutral-300 cursor-pointer transition-colors" onClick={() => navigate('/')}>Nexus</span>
          <span className="text-neutral-800">/</span>
          <span className="text-neutral-200 truncate max-w-[200px]">{extractTitle(doc.content)}</span>
        </div>
        <div className="flex items-center gap-4 text-neutral-500">
          <span className="text-[10px] uppercase tracking-widest font-semibold">Edited recently</span>
          <div className="w-px h-4 bg-white/10"></div>
          <button className="hover:text-neutral-200 transition-colors cursor-pointer">
            <MoreVertical size={16} />
          </button>
        </div>
      </header>

      {/* Editor Content area */}
      <div className="flex-1 overflow-y-auto pt-20 pb-40">
        <div className="max-w-[760px] mx-auto px-6">
          <NexusEditor
            key={doc.id}
            content={doc.content}
            onChange={handleChange}
          />
        </div>
      </div>
    </div>
  )
}
