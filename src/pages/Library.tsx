import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Clock, LayoutGrid, List as ListIcon, Search } from 'lucide-react'
import { useDocuments } from '../hooks/useDocuments'
import { formatRelativeTime, extractTitle, countWords } from '../lib/utils'

export function Library() {
  const { documents, createDocument } = useDocuments()
  const navigate = useNavigate()
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const handleNew = () => {
    const doc = createDocument('Untitled')
    navigate(`/doc/${doc.id}`)
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-[#0a0a0a] selection:bg-neutral-800">
      {/* Header */}
      <div className="max-w-[800px] w-full mx-auto pt-24 pb-12 px-6">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h1 className="text-4xl font-semibold tracking-tighter text-white">
              Documents
            </h1>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-neutral-600">
              {documents.length} Records found
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* View switcher */}
            <div className="flex items-center p-1 rounded-md bg-white/[0.03] border border-white/[0.05]">
              <button
                onClick={() => setView('grid')}
                className={`p-1.5 rounded transition-colors cursor-pointer ${view === 'grid' ? 'text-white bg-white/10' : 'text-neutral-600 hover:text-neutral-400'}`}
              >
                <LayoutGrid size={14} />
              </button>
              <button
                onClick={() => setView('list')}
                className={`p-1.5 rounded transition-colors cursor-pointer ${view === 'list' ? 'text-white bg-white/10' : 'text-neutral-600 hover:text-neutral-400'}`}
              >
                <ListIcon size={14} />
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNew}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-white text-black cursor-pointer shadow-lg shadow-white/5"
            >
              <Plus size={16} />
              New Page
            </motion.button>
          </div>
        </div>

        {/* Content */}
        {documents.length === 0 ? (
          <div className="py-24 flex flex-col items-center text-center">
            <div className="w-16 h-16 mb-8 rounded-2xl border border-white/[0.05] bg-white/[0.02] flex items-center justify-center text-neutral-700">
              <Plus size={24} />
            </div>
            <h2 className="text-lg font-medium text-white mb-2">Initialize your workspace</h2>
            <p className="text-sm text-neutral-500 max-w-[280px]">Create your first document to begin structuring your knowledge.</p>
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {documents.map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 400, damping: 30 }}
                onClick={() => navigate(`/doc/${doc.id}`)}
                className="group p-6 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-white/10 hover:bg-white/[0.04] transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="text-3xl mb-4 grayscale group-hover:grayscale-0 transition-all">{doc.emoji || '📄'}</div>
                <h3 className="text-base font-medium text-neutral-200 mb-1 truncate">{extractTitle(doc.content)}</h3>
                <div className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-wider text-neutral-600 mt-4">
                   <span className="flex items-center gap-1"><Clock size={10} /> {formatRelativeTime(doc.updatedAt)}</span>
                   <span>{countWords(doc.content)} Words</span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {documents.map((doc) => (
              <button
                key={doc.id}
                onClick={() => navigate(`/doc/${doc.id}`)}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-lg border border-white/0 hover:border-white/[0.05] hover:bg-white/[0.02] transition-all cursor-pointer group text-left"
              >
                <span className="text-xl grayscale group-hover:grayscale-0">{doc.emoji || '📄'}</span>
                <span className="flex-1 font-medium text-sm text-neutral-300 group-hover:text-white transition-colors">{extractTitle(doc.content)}</span>
                <span className="text-[10px] font-medium text-neutral-600 uppercase tracking-widest">{formatRelativeTime(doc.updatedAt)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Global search command hint */}
      <div className="fixed bottom-8 right-8 px-4 py-2 rounded-full bg-[#111] border border-white/5 opacity-40 hover:opacity-100 transition-opacity flex items-center gap-2 text-[10px] uppercase font-medium tracking-widest text-neutral-400">
        <Search size={12} />
        Press <kbd className="font-mono text-neutral-200 bg-white/5 px-1 rounded">⌘K</kbd> to jump
      </div>
    </div>
  )
}
