import { RefreshCw } from 'lucide-react'
import type { Invoice } from '../types'
import StatusBadge from './StatusBadge'

interface Props {
  invoices: Invoice[]
  loading: boolean
  onRefresh: () => void
  onSelect: (inv: Invoice) => void
  selectedId?: string
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function InvoiceTable({ invoices, loading, onRefresh, onSelect, selectedId }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-800">Recent Invoices</h2>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-violet-600 transition-colors"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {invoices.length === 0 && !loading && (
        <p className="text-sm text-slate-400 text-center py-10">No invoices yet.</p>
      )}

      {invoices.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left">
                <th className="pb-2.5 pr-4 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Invoice #</th>
                <th className="pb-2.5 pr-4 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Recipient</th>
                <th className="pb-2.5 pr-4 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Amount</th>
                <th className="pb-2.5 pr-4 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Status</th>
                <th className="pb-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Date</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr
                  key={inv.id}
                  onClick={() => onSelect(inv)}
                  className={`border-b border-slate-50 hover:bg-violet-50/50 cursor-pointer transition-colors ${
                    selectedId === inv.id ? 'border-l-2 border-l-violet-500' : ''
                  }`}
                >
                  <td className="py-3 pr-4">
                    <span className="bg-slate-100 font-mono text-xs px-2 py-0.5 rounded-md text-slate-700">
                      {inv.external_ref ?? inv.id.slice(0, 8)}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-700">{inv.recipient_name}</td>
                  <td className="py-3 pr-4 text-slate-800 font-semibold tabular-nums">
                    {inv.currency} {Number(inv.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-3 text-slate-400 text-xs">{fmt(inv.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
