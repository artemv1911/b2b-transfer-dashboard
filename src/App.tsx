import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import InvoicesPage from './pages/InvoicesPage'
import BankAccountsPage from './pages/BankAccountsPage'

export default function App() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <Routes>
          <Route path="/" element={<InvoicesPage />} />
          <Route path="/bank-accounts" element={<BankAccountsPage />} />
        </Routes>
      </main>
    </div>
  )
}
