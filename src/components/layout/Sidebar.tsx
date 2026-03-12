import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Trash2, Sun, Moon, Search, LayoutGrid, Settings, PanelLeftClose, PanelLeftOpen
} from 'lucide-react'
import { useDocuments } from '../../hooks/useDocuments'
import { useTheme } from '../../context/ThemeContext'
import { extractTitle } from '../../lib/utils'

interface SidebarProps {
  onOpenCommand: () => void
}

export function Sidebar({ onOpenCommand }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const { documents, createDocument, deleteDocument } = useDocuments()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const handleNew = () => {
    const doc = createDocument('Untitled')
    navigate(`/doc/${doc.id}`)
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    e.preventDefault()
    deleteDocument(id)
    if (location.pathname === `/doc/${id}`) navigate('/')
  }

  return (
    <motion.aside
      className="nexus-sidebar h-full border-r border-white/[0.05] bg-[#0a0a0a] flex flex-col shrink-0 z-20 select-none overflow-hidden"
      animate={{ width: collapsed ? 0 : 240 }}
      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
    >
      {/* Header */}
      <div className="h-12 flex items-center px-4 border-b border-white/[0.05] justify-between shrink-0">
        <div className="flex items-center gap-2 text-neutral-200">
          <div className="w-5 h-5 rounded-[4px] bg-white text-black flex items-center justify-center font-bold text-[10px] tracking-tighter">N</div>
          <span className="text-sm font-medium tracking-tight uppercase">Nexus</span>
        </div>
        <button 
          onClick={() => setCollapsed(true)}
          className="text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      {/* Navigation Content */}
      <div className="flex-1 overflow-y-auto pt-4 px-2 space-y-6 min-h-0">
        {/* Workspace section */}
        <div>
          <div className="px-2 text-[10px] font-medium text-neutral-600 mb-2 uppercase tracking-[0.2em]">Workspace</div>
          <ul className="space-y-0.5">
            <SidebarNavItem 
              icon={<Search size={14} />} 
              label="Search" 
              onClick={onOpenCommand} 
              kbd="⌘K"
            />
            <SidebarNavItem 
              icon={<LayoutGrid size={14} />} 
              label="Documents" 
              isActive={location.pathname === '/'} 
              onClick={() => navigate('/')} 
            />
            <SidebarNavItem 
              icon={<Plus size={14} />} 
              label="New Page" 
              onClick={handleNew} 
            />
          </ul>
        </div>

        {/* Recent section */}
        <div>
          <div className="px-2 text-[10px] font-medium text-neutral-600 mb-2 uppercase tracking-[0.2em]">Recent</div>
          <ul className="space-y-0.5">
            {documents.slice(0, 8).map(doc => {
              const title = extractTitle(doc.content)
              const isActive = location.pathname === `/doc/${doc.id}`
              return (
                <li key={doc.id} className="relative group">
                  <button
                    onClick={() => navigate(`/doc/${doc.id}`)}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors cursor-pointer text-left
                      ${isActive ? 'bg-white/[0.05] text-neutral-100' : 'text-neutral-500 hover:text-neutral-100 hover:bg-white/[0.03]'}`}
                  >
                    <span className="shrink-0 text-xs">{doc.emoji || '📄'}</span>
                    <span className="truncate flex-1">{title}</span>
                  </button>
                  <button
                    onClick={(e) => handleDelete(e, doc.id)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 rounded text-neutral-600 hover:text-red-400 transition-all cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-white/[0.05] shrink-0">
        <button 
          onClick={toggleTheme}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-neutral-400 hover:bg-white/[0.03] transition-colors cursor-pointer"
        >
          <div className="w-5 h-5 rounded-full bg-neutral-900 border border-white/[0.05] flex items-center justify-center text-[10px]">
            {theme === 'dark' ? <Moon size={10} /> : <Sun size={10} />}
          </div>
          <span className="flex-1 text-left">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          <Settings size={14} className="text-neutral-600" />
        </button>
      </div>

      {/* Collapsed Trigger (Hidden when Sidebar open) */}
      <AnimatePresence>
        {collapsed && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCollapsed(false)}
            className="fixed top-3 left-4 z-30 p-1.5 rounded-md bg-[#0a0a0a] border border-white/[0.05] text-neutral-500 hover:text-neutral-300 transition-colors shadow-lg cursor-pointer"
          >
            <PanelLeftOpen size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.aside>
  )
}

function SidebarNavItem({ 
  icon, label, onClick, isActive, kbd 
}: { 
  icon: React.ReactNode, 
  label: string, 
  onClick?: () => void, 
  isActive?: boolean,
  kbd?: string
}) {
  return (
    <li>
      <button
        onClick={onClick}
        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors cursor-pointer text-left
          ${isActive ? 'bg-white/[0.05] text-neutral-100' : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/[0.03]'}`}
      >
        <span className="shrink-0 text-neutral-500">{icon}</span>
        <span className="flex-1 truncate">{label}</span>
        {kbd && (
          <span className="text-[10px] text-neutral-600 font-mono tracking-tighter">{kbd}</span>
        )}
      </button>
    </li>
  )
}
