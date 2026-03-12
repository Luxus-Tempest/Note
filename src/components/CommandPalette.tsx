import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Command } from 'cmdk'
import { Plus, Search, Sun, Moon, Hash, AlignLeft, List } from 'lucide-react'
import { useDocuments } from '../hooks/useDocuments'
import { useTheme } from '../context/ThemeContext'
import { extractTitle } from '../lib/utils'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'actions' | 'docs' | 'blocks'>('all')
  const { documents, createDocument } = useDocuments()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) {
      setSearch('')
      setActiveTab('all')
    }
  }, [open])

  const handleSelect = (action: () => void) => {
    action()
    onClose()
  }

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'actions', label: 'Actions' },
    { id: 'docs', label: 'Documents' },
    { id: 'blocks', label: 'Blocks' },
  ] as const

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            className="fixed top-1/4 left-1/2 z-50 w-full max-w-xl -translate-x-1/2 glass"
            style={{
              borderRadius: 14,
              boxShadow: 'var(--shadow-palette)',
              overflow: 'hidden',
            }}
          >
            <Command shouldFilter className="flex flex-col">
              {/* Input Area */}
              <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <Search size={16} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
                <Command.Input
                  value={search}
                  onValueChange={setSearch}
                  placeholder="Search or run a command..."
                  style={{
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--color-text-primary)',
                    width: '100%',
                    fontSize: 15,
                    fontFamily: 'var(--font-sans)',
                  }}
                  autoFocus
                />
              </div>

              {/* Tabs Area */}
              <div className="flex items-center gap-1 px-4 py-2 border-b border-white/[0.03] bg-white/[0.01]">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1 rounded-md text-[10px] font-medium uppercase tracking-wider transition-all cursor-pointer
                      ${activeTab === tab.id ? 'bg-white/10 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/[0.05]'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <Command.List style={{ maxHeight: 340, overflowY: 'auto', padding: '6px 6px' }}>
                <Command.Empty style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: 14 }}>
                  No results found.
                </Command.Empty>

                {(activeTab === 'all' || activeTab === 'actions') && (
                  <CommandGroup heading="Actions">
                    <CommandItem
                      icon={<Plus size={15} />}
                      label="New Document"
                      kbd="⌘N"
                      onSelect={() => handleSelect(() => {
                        const doc = createDocument('Untitled')
                        navigate(`/doc/${doc.id}`)
                      })}
                    />
                    <CommandItem
                      icon={theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                      label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                      onSelect={() => handleSelect(toggleTheme)}
                    />
                  </CommandGroup>
                )}

                {(activeTab === 'all' || activeTab === 'docs') && documents.length > 0 && (
                  <CommandGroup heading="Documents">
                    {documents.map(doc => (
                      <CommandItem
                        key={doc.id}
                        icon={<span style={{ fontSize: 14 }}>{doc.emoji || '📄'}</span>}
                        label={extractTitle(doc.content)}
                        onSelect={() => handleSelect(() => navigate(`/doc/${doc.id}`))}
                      />
                    ))}
                  </CommandGroup>
                )}

                {(activeTab === 'all' || activeTab === 'blocks') && (
                  <CommandGroup heading="Insert Block">
                    {[
                      { icon: <Hash size={15} />, label: 'Heading 1' },
                      { icon: <Hash size={14} />, label: 'Heading 2' },
                      { icon: <AlignLeft size={15} />, label: 'Paragraph' },
                      { icon: <List size={15} />, label: 'Bullet List' },
                      { icon: <span style={{ fontSize: 13 }}>☑</span>, label: 'Task List' },
                      { icon: <span style={{ fontSize: 13 }}>{'{}'}</span>, label: 'Code Block' },
                    ].map(item => (
                      <CommandItem key={item.label} icon={item.icon} label={item.label} onSelect={onClose} />
                    ))}
                  </CommandGroup>
                )}
              </Command.List>
            </Command>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function CommandGroup({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <Command.Group
      heading={heading}
      style={{ marginBottom: 4 }}
    >
      <div style={{
        padding: '6px 10px 4px',
        fontSize: 11,
        fontWeight: 500,
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        color: 'var(--color-text-tertiary)',
      }}>{heading}</div>
      {children}
    </Command.Group>
  )
}

function CommandItem({
  icon, label, kbd, onSelect
}: {
  icon: React.ReactNode
  label: string
  kbd?: string
  onSelect?: () => void
}) {
  return (
    <Command.Item
      value={label}
      onSelect={onSelect}
      style={{ listStyle: 'none' }}
    >
      <div
        className="flex items-center gap-3 px-3 py-2 rounded cursor-pointer transition-colors"
        style={{
          borderRadius: 8,
          color: 'var(--color-text-secondary)',
          fontSize: 14,
        }}
        data-cmdk-item-wrapper
        onMouseEnter={e => {
          const el = e.currentTarget as HTMLElement
          el.style.background = 'var(--color-bg-hover)'
          el.style.color = 'var(--color-text-primary)'
        }}
        onMouseLeave={e => {
          const el = e.currentTarget as HTMLElement
          el.style.background = 'transparent'
          el.style.color = 'var(--color-text-secondary)'
        }}
      >
        <span style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }}>{icon}</span>
        <span style={{ flex: 1 }}>{label}</span>
        {kbd && (
          <kbd style={{
            fontSize: 11,
            background: 'var(--color-bg-elevated)',
            padding: '2px 6px',
            borderRadius: 4,
            color: 'var(--color-text-tertiary)',
            border: '1px solid var(--color-border)',
            fontFamily: 'var(--font-mono)',
          }}>{kbd}</kbd>
        )}
      </div>
    </Command.Item>
  )
}
