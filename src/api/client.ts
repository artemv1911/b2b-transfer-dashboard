import type { BankAccount, Invoice, Transfer } from '../types'

const BASE = 'http://localhost:3000'

function headers(extra?: Record<string, string>): Record<string, string> {
  const key = localStorage.getItem('apiKey') ?? ''
  return {
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  }
}

export const api = {
  listInvoices: (): Promise<Invoice[]> =>
    fetch(`${BASE}/v1/invoices/`, { headers: headers() }).then(r => r.json()),

  createInvoice: (
    body: Record<string, unknown>,
    idempotencyKey: string,
  ): Promise<Invoice> =>
    fetch(`${BASE}/v1/invoices/`, {
      method: 'POST',
      headers: headers({ 'Idempotency-Key': idempotencyKey }),
      body: JSON.stringify(body),
    }).then(r => r.json()),

  listBankAccounts: (): Promise<BankAccount[]> =>
    fetch(`${BASE}/v1/bank-accounts/`, { headers: headers() }).then(r => r.json()),

  createBankAccount: (body: Record<string, unknown>): Promise<BankAccount> =>
    fetch(`${BASE}/v1/bank-accounts/`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(body),
    }).then(r => r.json()),

  getTransfer: (id: string): Promise<Transfer> =>
    fetch(`${BASE}/v1/transfers/${id}`, { headers: headers() }).then(r => r.json()),
}
