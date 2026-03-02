export interface LedgerEntry {
  id: string
  transfer_id: string
  account_type: string
  direction: string
  amount: string
  currency: string
  created_at: string
}

export interface Event {
  id: string
  transfer_id: string | null
  invoice_id: string | null
  type: string
  payload: Record<string, unknown>
  created_at: string
}

export interface Transfer {
  id: string
  invoice_id: string
  org_id: string
  amount: string
  currency: string
  step: string
  status: string
  idempotency_key: string
  external_ref: string | null
  settled_at: string | null
  created_at: string
  updated_at: string
  ledger_entries: LedgerEntry[]
  events: Event[]
}

export interface Invoice {
  id: string
  org_id: string
  bank_account_id: string | null
  external_ref: string | null
  amount: string
  currency: string
  recipient_name: string
  recipient_bank_details: Record<string, unknown>
  due_date: string | null
  status: string
  raw_payload: Record<string, unknown>
  created_at: string
  updated_at: string
  transfers: Transfer[]
}

export interface BankAccount {
  id: string
  org_id: string
  external_id: string | null
  account_number: string
  routing_number: string
  currency: string
  status: string
  created_at: string
  updated_at: string
}
