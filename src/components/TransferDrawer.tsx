import { useEffect, useState } from 'react'
import { X, ArrowUpDown } from 'lucide-react'
import { api } from '../api/client'
import type { Invoice, Transfer } from '../types'
import StatusBadge from './StatusBadge'

interface Props {
  invoice: Invoice | null
  onClose: () => void
}

const terminalEvents = new Set(['BANK_PULL_SETTLED', 'BANK_PULL_FAILED', 'TRANSFER_SETTLED', 'TRANSFER_FAILED'])

const eventDotColor: Record<string, string> = {
  INVOICE_CREATED:     'bg-slate-400',
  BANK_PULL_INITIATED: 'bg-blue-500',
  BANK_PULL_SETTLED:   'bg-emerald-500',
  BANK_PULL_FAILED:    'bg-red-500',
  TRANSFER_SETTLED:    'bg-emerald-500',
  TRANSFER_FAILED:     'bg-red-500',
}

function fmt(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export default function TransferDrawer({ invoice, onClose }: Props) {
  const [transfer, setTransfer] = useState<Transfer | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!invoice) { setTransfer(null); return }
    const tid = invoice.transfers[0]?.id
    if (!tid) return
    setLoading(true)
    api.getTransfer(tid)
      .then(setTransfer)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [invoice])

  if (!invoice) return null

  const sortedEvents = transfer
    ? [...transfer.events].sort((a, b) => a.created_at.localeCompare(b.created_at))
    : []

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-[480px] bg-white shadow-2xl z-50 flex flex-col">
        {/* Gradient header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-5 flex items-start justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge status={invoice.status} />
              <span className="font-mono text-slate-300 text-xs bg-slate-700/60 px-2 py-0.5 rounded-md">
                {invoice.external_ref ?? invoice.id.slice(0, 8)}
              </span>
            </div>
            <p className="text-2xl font-bold text-white tabular-nums">
              {invoice.currency} {Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-slate-400">{invoice.recipient_name}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors mt-0.5">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {loading && <p className="text-sm text-slate-400">Loading transfer…</p>}

          {transfer && (
            <>
              {/* Transfer meta */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Step</span>
                  <span className="text-slate-700 font-semibold">{transfer.step}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Transfer Status</span>
                  <StatusBadge status={transfer.status} />
                </div>
                {transfer.settled_at && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-medium">Settled at</span>
                    <span className="text-slate-700">{fmt(transfer.settled_at)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Transfer ID</span>
                  <span className="font-mono text-slate-600">{transfer.id.slice(0, 12)}…</span>
                </div>
              </div>

              {/* Event timeline */}
              {sortedEvents.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-4">
                    Timeline
                  </h3>
                  <ol className="relative">
                    {/* Vertical connector line */}
                    <div className="absolute left-[7px] top-2 bottom-2 border-l-2 border-slate-200" />
                    <div className="space-y-4">
                      {sortedEvents.map((ev, idx) => {
                        const isTerminal = terminalEvents.has(ev.type)
                        const dotColor = eventDotColor[ev.type] ?? 'bg-slate-300'
                        return (
                          <li key={ev.id} className="flex items-start gap-3 relative">
                            <span className={`w-4 h-4 rounded-full shrink-0 mt-0.5 ring-2 ring-white z-10 ${isTerminal ? dotColor : `${dotColor} opacity-70`}`} />
                            <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs font-semibold text-slate-700">{ev.type.replace(/_/g, ' ')}</p>
                                {idx === sortedEvents.length - 1 && (
                                  <span className="text-[10px] text-slate-400">Latest</span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-400 shrink-0 mt-0.5">{fmt(ev.created_at)}</p>
                            </div>
                          </li>
                        )
                      })}
                    </div>
                  </ol>
                </div>
              )}

              {/* Ledger entries */}
              {transfer.ledger_entries.length > 0 && (
                <div>
                  <h3 className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                    <ArrowUpDown size={11} /> Ledger
                  </h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-left">
                        <th className="pb-2 text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Account</th>
                        <th className="pb-2 text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Direction</th>
                        <th className="pb-2 text-[10px] uppercase tracking-widest text-slate-400 font-semibold text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transfer.ledger_entries.map((e, i) => (
                        <tr key={e.id} className={`border-b border-slate-50 ${i % 2 === 0 ? 'bg-slate-50' : 'bg-white'}`}>
                          <td className="py-2 text-slate-700">{e.account_type}</td>
                          <td className="py-2">
                            <span className={`font-semibold ${e.direction === 'DEBIT' ? 'text-red-600' : 'text-emerald-600'}`}>
                              {e.direction}
                            </span>
                          </td>
                          <td className="py-2 text-right tabular-nums text-slate-700">
                            {e.currency} {Number(e.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sortedEvents.length === 0 && transfer.ledger_entries.length === 0 && (
                <p className="text-xs text-slate-400">No events or ledger entries yet.</p>
              )}
            </>
          )}

          {!loading && !transfer && invoice.transfers.length === 0 && (
            <p className="text-sm text-slate-400">No transfers initiated yet.</p>
          )}
        </div>
      </div>
    </>
  )
}
