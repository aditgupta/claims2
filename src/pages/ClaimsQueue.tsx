import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { fetchClaims } from '@/api/client'
import type { Claim } from '@/types'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import {
  AlertTriangle,
  ArrowUpRight,
  Flag,
  Gauge,
  Inbox,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

type FraudLevel = 'low' | 'medium' | 'high'

function fraudLevel(score: number): FraudLevel {
  if (score >= 70) return 'high'
  if (score >= 45) return 'medium'
  return 'low'
}

function StatusBadge({ status }: { status: Claim['status'] }) {
  const map: Partial<Record<Claim['status'], Parameters<typeof Badge>[0]['variant']>> = {
    'Under Adjuster Review': 'info',
    'Under Senior Investigation': 'warning',
    Approved: 'success',
    Denied: 'destructive',
    Escalated: 'warning',
    'Fraud Score Unexplainable': 'destructive',
  }
  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>
}

function FraudChip({ score }: { score: number }) {
  const level = fraudLevel(score)
  const styles: Record<FraudLevel, string> = {
    low: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    medium: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    high: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium tabular-nums',
        styles[level],
      )}
    >
      <Flag className="h-3 w-3" />
      {score}
    </span>
  )
}

function Metric({
  label,
  value,
  hint,
  icon,
  tone = 'default',
}: {
  label: string
  value: string | number
  hint?: string
  icon: React.ReactNode
  tone?: 'default' | 'warning' | 'danger'
}) {
  const tones = {
    default: 'text-stone-900',
    warning: 'text-amber-700',
    danger: 'text-red-700',
  }
  return (
    <Card>
      <CardBody className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-md bg-stone-100 text-stone-600 grid place-items-center shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-xs text-stone-500">{label}</div>
          <div className={cn('text-2xl font-semibold tabular-nums leading-tight', tones[tone])}>
            {value}
          </div>
          {hint && <div className="text-xs text-stone-500 mt-0.5">{hint}</div>}
        </div>
      </CardBody>
    </Card>
  )
}

export function ClaimsQueue() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [jurisdiction, setJurisdiction] = useState('ALL')
  const [status, setStatus] = useState('ALL')
  const [fraudMin, setFraudMin] = useState(0)
  const [search, setSearch] = useState('')

  async function load() {
    setLoading(true)
    const data = await fetchClaims({ jurisdiction, status, fraud_min: fraudMin })
    setClaims(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [jurisdiction, status, fraudMin])

  const filtered = claims.filter((c) =>
    search
      ? [c.id, c.claimant_name, c.policy_number, c.incident_type]
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase())
      : true,
  )

  const openCount = claims.filter((c) =>
    ['Under Adjuster Review', 'Under Senior Investigation'].includes(c.status),
  ).length
  const aboveThreshold = claims.filter((c) => c.above_threshold).length
  const flaggedFraud = claims.filter((c) => c.fraud_score >= 70).length
  const avgFraud =
    claims.length > 0
      ? Math.round(claims.reduce((a, c) => a + c.fraud_score, 0) / claims.length)
      : 0

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">Claims Queue</h1>
          <p className="text-sm text-stone-500 mt-0.5">
            Triage, review, and adjudicate claims assigned to you and your team.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric
          label="Open claims"
          value={openCount}
          hint="Active across your jurisdictions"
          icon={<Inbox className="h-4 w-4" />}
        />
        <Metric
          label="Above threshold"
          value={aboveThreshold}
          hint="Requires senior review"
          icon={<ArrowUpRight className="h-4 w-4" />}
          tone="warning"
        />
        <Metric
          label="Flagged for fraud"
          value={flaggedFraud}
          hint="Fraud score ≥ 70"
          icon={<ShieldAlert className="h-4 w-4" />}
          tone="danger"
        />
        <Metric
          label="Avg fraud score"
          value={avgFraud}
          hint="Across filtered claims"
          icon={<Gauge className="h-4 w-4" />}
        />
      </div>

      {flaggedFraud > 0 && (
        <Alert variant="warning" title={`${flaggedFraud} claim(s) require senior investigator attention`}>
          One or more claims have breached the fraud score escalation cutoff (≥ 70) or the
          jurisdiction threshold. Review in the queue below.
        </Alert>
      )}

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Filters</CardTitle>
          <span className="text-xs text-stone-500">{filtered.length} claims</span>
        </CardHeader>
        <CardBody className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-stone-500 mb-1">Search</label>
            <Input
              placeholder="Claim ID, claimant, policy…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1">Jurisdiction</label>
            <Select value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)}>
              <option value="ALL">All</option>
              <option value="CA">California</option>
              <option value="FL">Florida</option>
              <option value="TX">Texas</option>
              <option value="FEDERAL">Federal</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1">Status</label>
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ALL">All</option>
              <option>Under Adjuster Review</option>
              <option>Under Senior Investigation</option>
              <option>Approved</option>
              <option>Denied</option>
              <option>Escalated</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1">
              Fraud score ≥ <span className="tabular-nums font-medium">{fraudMin}</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={fraudMin}
              onChange={(e) => setFraudMin(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-left text-xs uppercase tracking-wider text-stone-500">
                <th className="px-5 py-3 font-medium">Claim</th>
                <th className="px-5 py-3 font-medium">Claimant</th>
                <th className="px-5 py-3 font-medium">Incident</th>
                <th className="px-5 py-3 font-medium">Jur.</th>
                <th className="px-5 py-3 font-medium text-right">Amount</th>
                <th className="px-5 py-3 font-medium">Fraud</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Submitted</th>
                <th className="px-5 py-3 w-10" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((claim) => (
                <tr
                  key={claim.id}
                  className="border-b border-stone-100 last:border-0 hover:bg-stone-50/80 transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/claims/${claim.id}`}
                        className="font-medium text-stone-900 hover:text-amber-700"
                      >
                        {claim.id}
                      </Link>
                      {claim.above_threshold && (
                        <span title="Above jurisdiction threshold">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500 mt-0.5">{claim.policy_number}</div>
                  </td>
                  <td className="px-5 py-3 text-stone-700">{claim.claimant_name}</td>
                  <td className="px-5 py-3 text-stone-700">{claim.incident_type}</td>
                  <td className="px-5 py-3">
                    <Badge variant="outline">{claim.jurisdiction}</Badge>
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-stone-900">
                    {formatCurrency(claim.amount)}
                    <div className="text-xs text-stone-400 tabular-nums">
                      {formatCurrency(claim.threshold_amount)} limit
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <FraudChip score={claim.fraud_score} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={claim.status} />
                  </td>
                  <td className="px-5 py-3 text-stone-500 text-xs">
                    {formatDate(claim.submitted_at)}
                  </td>
                  <td className="px-5 py-3">
                    <Link to={`/claims/${claim.id}`}>
                      <Button size="sm" variant="ghost">
                        View
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-sm text-stone-500">
                    No claims match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
          <span>
            Showing {filtered.length} of {claims.length}
          </span>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" disabled>
              Prev
            </Button>
            <span className="px-2">1</span>
            <Button size="sm" variant="ghost" disabled>
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
