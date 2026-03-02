interface Props {
  status: string
}

const styles: Record<string, { bg: string; text: string; dot: string }> = {
  PENDING:     { bg: 'bg-slate-100',   text: 'text-slate-600',   dot: 'bg-slate-400' },
  INITIATED:   { bg: 'bg-slate-100',   text: 'text-slate-600',   dot: 'bg-slate-400' },
  PROCESSING:  { bg: 'bg-blue-50',     text: 'text-blue-700',    dot: 'bg-blue-500' },
  SETTLED:     { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500' },
  FAILED:      { bg: 'bg-red-50',      text: 'text-red-700',     dot: 'bg-red-500' },
  VERIFIED:    { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500' },
  DISABLED:    { bg: 'bg-red-50',      text: 'text-red-700',     dot: 'bg-red-500' },
  PENDING_KYB: { bg: 'bg-amber-50',    text: 'text-amber-700',   dot: 'bg-amber-500' },
  ACTIVE:      { bg: 'bg-emerald-50',  text: 'text-emerald-700', dot: 'bg-emerald-500' },
}

const fallback = { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' }

export default function StatusBadge({ status }: Props) {
  const { bg, text, dot } = styles[status] ?? fallback
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
      {status}
    </span>
  )
}
