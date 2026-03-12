import { Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { Sidebar } from './components/layout/Sidebar'
import { CommandPalette } from './components/CommandPalette'
import { Library } from './pages/Library'
import { EditorPage } from './pages/EditorPage'
import { useFocusMode } from './hooks/useFocusMode'


function AppInner() {
  const [cmdOpen, setCmdOpen] = useState(false)
  useFocusMode()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(o => !o)
      }
      if (e.key === 'Escape') setCmdOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ background: 'var(--color-bg-base)', color: 'var(--color-text-primary)' }}
    >
      <Sidebar onOpenCommand={() => setCmdOpen(true)} />

      <main className="flex-1 min-w-0 overflow-hidden">
        <Routes>
          <Route path="/" element={<Library />} />
          <Route path="/doc/:id" element={<EditorPage />} />
        </Routes>
      </main>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  )
}
