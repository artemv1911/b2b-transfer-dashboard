import { useState, useEffect, FormEvent } from 'react'
import { Loader2, CheckCircle, AlertCircle, Plus, Building2 } from 'lucide-react'
import { api } from '../api/client'
import type { BankAccount } from '../types'
import StatusBadge from '../components/StatusBadge'

const statusBorder: Record<string, string> = {
  VERIFIED: 'border-l-emerald-500',
  PENDING:  'border-l-amber-500',
  DISABLED: 'border-l-red-400',
}

export default function BankAccountsPage() {
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null)
  const [form, setForm] = useState({
    account_number: '',
    routing_number: '',
    currency: 'USD',
    external_id: '',
  })

  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function load() {
    setLoading(true)
    try {
      const data = await api.listBankAccounts()
      if (Array.isArray(data)) setAccounts(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setToast(null)
    try {
      const body: Record<string, unknown> = {
        account_number: form.account_number,
        routing_number: form.routing_number,
        currency: form.currency,
      }
      if (form.external_id) body.external_id = form.external_id
      const result = await api.createBankAccount(body)
      if ('detail' in result) {
        setToast({ ok: false, msg: String((result as Record<string, unknown>).detail) })
      } else {
        setToast({ ok: true, msg: 'Bank account added.' })
        setForm({ account_number: '', routing_number: '', currency: 'USD', external_id: '' })
        setShowForm(false)
        load()
      }
    } catch (err) {
      setToast({ ok: false, msg: String(err) })
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-shadow'
  const labelCls = 'block text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1'

  const verified = accounts.filter(a => a.status === 'VERIFIED').length

  return (
    <div className="max-w-2xl space-y-5">
      {/* Stats bar */}
      <div className="flex items-center gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-5 py-3 flex items-center gap-3">
          <Building2 size={16} className="text-violet-500" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Total Accounts</p>
            <p className="text-xl font-bold text-slate-800">{accounts.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-5 py-3 flex items-center gap-3">
          <CheckCircle size={16} className="text-emerald-500" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Verified</p>
            <p className="text-xl font-bold text-slate-800">{verified}</p>
          </div>
        </div>
        <div className="flex-1 flex justify-end">
          <button
            onClick={() => setShowForm(s => !s)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-xl text-sm font-medium transition-all shadow-sm"
          >
            <Plus size={14} />
            Add Account
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 border-t-4 border-t-violet-500 p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Add Bank Account</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Account Number</label>
                <input required className={inputCls} value={form.account_number} onChange={e => set('account_number', e.target.value)} />
              </div>
              <div>
                <label className={labelCls}>Routing Number</label>
                <input required className={inputCls} value={form.routing_number} onChange={e => set('routing_number', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Currency</label>
                <select className={inputCls} value={form.currency} onChange={e => set('currency', e.target.value)}>
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>External ID (optional)</label>
                <input className={inputCls} value={form.external_id} onChange={e => set('external_id', e.target.value)} />
              </div>
            </div>

            {toast && (
              <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${toast.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {toast.ok ? <CheckCircle size={16} className="shrink-0 mt-0.5" /> : <AlertCircle size={16} className="shrink-0 mt-0.5" />}
                {toast.msg}
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg text-sm font-medium hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 transition-all"
              >
                {saving && <Loader2 size={13} className="animate-spin" />}
                Save
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-500 hover:text-slate-700">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading && <p className="text-sm text-slate-400 p-5">Loading…</p>}
        {!loading && accounts.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-10">No bank accounts yet.</p>
        )}
        {accounts.map((a, i) => {
          const borderColor = statusBorder[a.status] ?? 'border-l-slate-300'
          return (
            <div
              key={a.id}
              className={`flex items-center justify-between px-5 py-4 border-l-4 ${borderColor} ${i < accounts.length - 1 ? 'border-b border-slate-50' : ''}`}
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {a.external_id
                    ? a.external_id
                    : <span className="font-mono text-xs text-slate-400">{a.id.slice(0, 12)}…</span>}
                </p>
                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                  Acct:&nbsp;
                  <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{a.account_number}</span>
                  &nbsp;·&nbsp;
                  {a.routing_number}
                  &nbsp;·&nbsp;
                  {a.currency}
                </p>
              </div>
              <StatusBadge status={a.status} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
