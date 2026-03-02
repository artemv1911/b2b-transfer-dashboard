import { useState, useEffect, FormEvent } from 'react'
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { api } from '../api/client'
import type { BankAccount } from '../types'

interface Props {
  onCreated: () => void
}

export default function InvoiceForm({ onCreated }: Props) {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null)

  const defaultRef = `INV-${Date.now()}`
  const [form, setForm] = useState({
    external_ref: defaultRef,
    due_date: '',
    recipient_name: '',
    bank_name: '',
    account_number: '',
    routing_number: '',
    amount: '',
    currency: 'USD',
    bank_account_id: '',
  })

  useEffect(() => {
    api.listBankAccounts().then(data => { if (Array.isArray(data)) setBankAccounts(data) }).catch(console.error)
  }, [])

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setToast(null)
    try {
      const body = {
        external_ref: form.external_ref || undefined,
        due_date: form.due_date ? new Date(form.due_date).toISOString() : undefined,
        recipient_name: form.recipient_name,
        recipient_bank_details: {
          bank_name: form.bank_name,
          account_number: form.account_number,
          routing_number: form.routing_number,
        },
        amount: form.amount,
        currency: form.currency,
        bank_account_id: form.bank_account_id,
      }
      const result = await api.createInvoice(body, `idem-${Date.now()}`)
      if ('detail' in result) {
        setToast({ ok: false, msg: String((result as Record<string, unknown>).detail) })
      } else {
        setToast({ ok: true, msg: `Invoice created — status: ${result.status}` })
        setForm(f => ({ ...f, external_ref: `INV-${Date.now()}`, amount: '' }))
        onCreated()
      }
    } catch (err) {
      setToast({ ok: false, msg: String(err) })
    } finally {
      setLoading(false)
    }
  }

  const inputCls =
    'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-shadow'

  const labelCls = 'block text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-base font-semibold text-slate-800">New Invoice</h2>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Invoice #</label>
          <input className={inputCls} value={form.external_ref} onChange={e => set('external_ref', e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Due Date</label>
          <input type="date" className={inputCls} value={form.due_date} onChange={e => set('due_date', e.target.value)} />
        </div>
      </div>

      <div>
        <label className={labelCls}>Recipient Name</label>
        <input required className={inputCls} value={form.recipient_name} onChange={e => set('recipient_name', e.target.value)} />
      </div>

      <fieldset className="border border-slate-100 rounded-xl p-3 space-y-3">
        <legend className={`${labelCls} px-1`}>Recipient Bank</legend>
        <div>
          <label className={labelCls}>Bank Name</label>
          <input className={inputCls} value={form.bank_name} onChange={e => set('bank_name', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Account #</label>
            <input required className={inputCls} value={form.account_number} onChange={e => set('account_number', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Routing #</label>
            <input className={inputCls} value={form.routing_number} onChange={e => set('routing_number', e.target.value)} />
          </div>
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Amount</label>
          <input required type="number" step="0.01" min="0.01" className={inputCls} value={form.amount} onChange={e => set('amount', e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Currency</label>
          <select className={inputCls} value={form.currency} onChange={e => set('currency', e.target.value)}>
            <option>USD</option>
            <option>EUR</option>
            <option>GBP</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelCls}>Source Bank Account</label>
        <select required className={inputCls} value={form.bank_account_id} onChange={e => set('bank_account_id', e.target.value)}>
          <option value="">— select —</option>
          {bankAccounts.map(a => (
            <option key={a.id} value={a.id}>
              {a.external_id ?? a.id} · {a.account_number} ({a.currency})
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white py-2 rounded-lg disabled:opacity-60 text-sm font-medium transition-all"
      >
        {loading && <Loader2 size={14} className="animate-spin" />}
        {loading ? 'Creating…' : 'Create Invoice'}
      </button>

      {toast && (
        <div className={`toast-enter fixed bottom-5 right-5 flex items-start gap-2 p-3.5 rounded-xl shadow-lg text-sm z-50 ${toast.ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
          {toast.ok ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> : <AlertCircle size={16} className="shrink-0 mt-0.5" />}
          {toast.msg}
        </div>
      )}
    </form>
  )
}
