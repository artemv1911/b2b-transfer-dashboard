import { useState, useCallback, useEffect } from 'react'
import { api } from '../api/client'
import type { Invoice } from '../types'
import InvoiceForm from '../components/InvoiceForm'
import InvoiceTable from '../components/InvoiceTable'
import TransferDrawer from '../components/TransferDrawer'

function fmtAmount(n: number) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2 })
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<Invoice | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.listInvoices()
      if (Array.isArray(data)) setInvoices(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const total = invoices.length
  const settled = invoices.filter(i => i.status === 'SETTLED').length
  const processing = invoices.filter(i => i.status === 'PROCESSING').length
  const volume = invoices.reduce((sum, i) => sum + Number(i.amount), 0)

  const statCards = [
    {
      label: 'Total Invoices',
      value: String(total),
      accent: 'from-violet-500 to-indigo-500',
      light: 'bg-violet-50 text-violet-700',
    },
    {
      label: 'Settled',
      value: String(settled),
      accent: 'from-emerald-500 to-teal-500',
      light: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Processing',
      value: String(processing),
      accent: 'from-blue-500 to-cyan-500',
      light: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Total Volume',
      value: fmtAmount(volume),
      gradient: true,
    },
  ]

  return (
    <div className="space-y-5 h-full flex flex-col">
      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4 shrink-0">
        {statCards.map(card =>
          card.gradient ? (
            <div key={card.label} className="bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl p-4 text-white shadow-md">
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-200">{card.label}</p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{card.value}</p>
            </div>
          ) : (
            <div key={card.label} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{card.label}</p>
              <p className="text-2xl font-bold mt-1 text-slate-800 tabular-nums">{card.value}</p>
              <div className={`mt-2 inline-block h-1 w-8 rounded-full bg-gradient-to-r ${card.accent}`} />
            </div>
          )
        )}
      </div>

      {/* Split layout */}
      <div className="flex gap-5 flex-1 min-h-0">
        {/* Left: create form */}
        <div className="w-80 shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 border-t-4 border-t-violet-500 p-5 h-full overflow-y-auto">
            <InvoiceForm onCreated={load} />
          </div>
        </div>

        {/* Right: table */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 h-full overflow-y-auto">
            <InvoiceTable
              invoices={invoices}
              loading={loading}
              onRefresh={load}
              onSelect={setSelected}
              selectedId={selected?.id}
            />
          </div>
        </div>
      </div>

      <TransferDrawer invoice={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
