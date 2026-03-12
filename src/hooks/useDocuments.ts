import { useState, useCallback } from 'react'

export interface NexusDocument {
  id: string
  title: string
  content: string // Tiptap JSON string
  createdAt: number
  updatedAt: number
  emoji?: string
}

const STORAGE_KEY = 'nexus_documents'

function loadDocuments(): NexusDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveDocuments(docs: NexusDocument[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs))
}

export function useDocuments() {
  const [documents, setDocuments] = useState<NexusDocument[]>(loadDocuments)

  const createDocument = useCallback((title = 'Untitled', emoji = '📄') => {
    const doc: NexusDocument = {
      id: crypto.randomUUID(),
      title,
      content: JSON.stringify({
        type: 'doc',
        content: [{ type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: title }] }]
      }),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      emoji,
    }
    setDocuments(prev => {
      const next = [doc, ...prev]
      saveDocuments(next)
      return next
    })
    return doc
  }, [])

  const updateDocument = useCallback((id: string, updates: Partial<NexusDocument>) => {
    setDocuments(prev => {
      const next = prev.map(d => d.id === id ? { ...d, ...updates, updatedAt: Date.now() } : d)
      saveDocuments(next)
      return next
    })
  }, [])

  const deleteDocument = useCallback((id: string) => {
    setDocuments(prev => {
      const next = prev.filter(d => d.id !== id)
      saveDocuments(next)
      return next
    })
  }, [])

  const getDocument = useCallback((id: string) => {
    return documents.find(d => d.id === id)
  }, [documents])

  return { documents, createDocument, updateDocument, deleteDocument, getDocument }
}
