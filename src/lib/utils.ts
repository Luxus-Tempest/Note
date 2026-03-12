import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return new Date(timestamp).toLocaleDateString()
}

export function extractTitle(contentJson: string): string {
  try {
    const doc = JSON.parse(contentJson)
    for (const node of doc.content || []) {
      if (node.type === 'heading' && node.attrs?.level === 1) {
        return node.content?.map((n: { text?: string }) => n.text || '').join('') || 'Untitled'
      }
    }
  } catch { /* noop */ }
  return 'Untitled'
}

export function countWords(contentJson: string): number {
  try {
    const doc = JSON.parse(contentJson)
    const text = extractText(doc)
    return text.trim().split(/\s+/).filter(Boolean).length
  } catch { return 0 }
}

function extractText(node: { type?: string; text?: string; content?: unknown[] }): string {
  if (node.text) return node.text
  if (node.content) return (node.content as typeof node[]).map(extractText).join(' ')
  return ''
}
