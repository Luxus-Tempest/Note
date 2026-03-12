import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'


function isCsv(text: string): boolean {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return false
  const commas = lines[0].split(',').length
  if (commas < 2) return false
  return lines.every(l => Math.abs(l.split(',').length - commas) <= 1)
}

function isMarkdown(text: string): boolean {
  return /^#{1,3}\s|^\*\*|^-\s|^\d+\.\s|^>\s|`{1,3}/.test(text)
}

function isJson(text: string): boolean {
  const trimmed = text.trim()
  if (!((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']')))) {
    return false
  }
  try {
    JSON.parse(trimmed)
    return true
  } catch {
    return false
  }
}

export const SmartPasteExtension = Extension.create({
  name: 'smartPaste',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('smartPaste'),
        props: {
          handlePaste: (_view, event) => {
            const text = event.clipboardData?.getData('text/plain') || ''
            if (!text) return false

            if (isJson(text)) {
              const customEvent = new CustomEvent('nexus:smart-paste', {
                detail: { type: 'json', text },
                bubbles: true,
              })
              document.dispatchEvent(customEvent)
            } else if (isCsv(text)) {
              // Let SmartPasteEvent bubble; handled by CSVBlock detection in the editor page
              const customEvent = new CustomEvent('nexus:smart-paste', {
                detail: { type: 'csv', text },
                bubbles: true,
              })
              document.dispatchEvent(customEvent)
              return false // still let tiptap paste the raw text for now
            } else if (isMarkdown(text)) {
              const customEvent = new CustomEvent('nexus:smart-paste', {
                detail: { type: 'markdown', text },
                bubbles: true,
              })
              document.dispatchEvent(customEvent)
            }

            return false
          },
        },
      }),
    ]
  },
})
