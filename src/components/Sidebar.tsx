import { useState } from 'react'
import { FileText, Building2, Key } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Invoices', icon: FileText },
  { to: '/bank-accounts', label: 'Bank Accounts', icon: Building2 },
]

export default function Sidebar() {
  const [key, setKey] = useState(localStorage.getItem('apiKey') ?? '')
  const [editing, setEditing] = useState(!localStorage.getItem('apiKey'))

  function save() {
    localStorage.setItem('apiKey', key)
    setEditing(false)
    window.location.reload()
  }

  return (
    <aside className="w-60 min-h-screen bg-slate-950 flex flex-col">
      {/* Logo */}
      <div className="px-5 py-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shrink-0">
          <span className="text-white text-xs font-bold">B2</span>
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-none">B2B Transfer</p>
          <p className="text-slate-400 text-xs mt-0.5">Payments</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* API Key section */}
      <div className="px-4 pb-5 pt-3 border-t border-slate-800">
        {editing ? (
          <div className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">API Key</p>
            <input
              type="text"
              value={key}
              onChange={e => setKey(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && save()}
              placeholder="sk_test_…"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500"
            />
            <button
              onClick={save}
              className="w-full py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700"
            >
              Save
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Key size={14} className="text-violet-400 shrink-0" />
            <span className="text-xs font-mono truncate">{key ? key.slice(0, 14) + '…' : 'Set API key'}</span>
          </button>
        )}
      </div>
    </aside>
  )
}
