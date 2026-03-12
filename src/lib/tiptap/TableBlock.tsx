import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer, type NodeViewProps, NodeViewWrapper } from '@tiptap/react'
import { useState, useMemo } from 'react'
import Papa from 'papaparse'
import { 
  useReactTable, 
  getCoreRowModel, 
  flexRender, 
  createColumnHelper,
  getSortedRowModel,
  type SortingState
} from '@tanstack/react-table'
import { Database, ArrowDown, ArrowUp } from 'lucide-react'

export const TableBlock = Node.create({
  name: 'tableBlock',
  group: 'block',
  content: 'text*',
  marks: '',
  code: true,
  defining: true,

  addAttributes() {
    return {
      title: { default: 'Performance Metrics (CSV)' },
    }
  },

  parseHTML() {
    return [{ tag: 'pre', getAttrs: (node: any) => node.hasAttribute('data-table') && null }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['pre', mergeAttributes(HTMLAttributes, { 'data-table': '' }), ['code', 0]]
  },

  addNodeView() {
    return ReactNodeViewRenderer(TableBlockComponent)
  },
})

function TableBlockComponent({ node }: NodeViewProps) {
  const content = node.textContent
  const [sorting, setSorting] = useState<SortingState>([])

  const { data, columns } = useMemo(() => {
    const parsed = Papa.parse(content, { header: true, skipEmptyLines: true })
    const rows = parsed.data as any[]
    const headers = parsed.meta.fields || []
    
    const columnHelper = createColumnHelper<any>()
    const cols = headers.map(h => columnHelper.accessor(h, {
      header: h,
      cell: info => <span className="font-mono text-xs text-neutral-300">{info.getValue()}</span>,
    }))

    return { data: rows, columns: cols }
  }, [content])

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  if (!data.length) {
    return (
      <NodeViewWrapper className="my-8 p-4 bg-[#111] border border-dashed border-white/10 rounded-xl text-neutral-500 italic text-sm">
        Empty or invalid CSV table data...
      </NodeViewWrapper>
    )
  }

  return (
    <NodeViewWrapper className="my-10 group/table overflow-hidden">
      <div className="flex items-center gap-2 mb-3 text-[10px] font-medium text-neutral-600 uppercase tracking-[0.2em]">
        <Database size={12} className="text-neutral-500" />
        {node.attrs.title}
      </div>

      <div className="w-full overflow-x-auto border border-white/[0.05] rounded-xl bg-[#111111]/50 shadow-xl shadow-black/20">
        <table className="w-full text-left text-sm whitespace-nowrap border-collapse">
          <thead className="text-[10px] text-neutral-500 uppercase tracking-widest border-b border-white/[0.05] bg-[#0a0a0a]/50">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th 
                    key={header.id} 
                    className="px-4 py-3 font-semibold cursor-pointer hover:text-neutral-300 group/th transition-colors"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1.5">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <ArrowUp size={10} className="text-white" />,
                        desc: <ArrowDown size={10} className="text-white" />,
                      }[header.column.getIsSorted() as string] ?? (
                        <ArrowDown size={10} className="opacity-0 group-hover/th:opacity-100 transition-opacity text-neutral-700" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-white/[0.02]">
            {table.getRowModel().rows.map(row => (
              <tr key={row.id} className="hover:bg-white/[0.02] transition-colors">
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-4 py-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </NodeViewWrapper>
  )
}
