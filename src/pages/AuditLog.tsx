import { fetchAllAudit } from '@/api/client'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { cn, formatDateTime } from '@/lib/utils'
import type { AuditEntry } from '@/types'
import { Bot, FileClock, Gauge, ShieldCheck, User2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

function MetricCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string | number
  hint?: string
  icon: React.ReactNode
}) {
  return (
    <Card>
      <CardBody className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-md bg-stone-100 text-stone-600 grid place-items-center shrink-0">
          {icon}
        </div>
        <div>
          <div className="text-xs text-stone-500">{label}</div>
          <div className="text-2xl font-semibold tabular-nums text-stone-900 leading-tight">
            {value}
          </div>
          {hint && <div className="text-xs text-stone-500 mt-0.5">{hint}</div>}
        </div>
      </CardBody>
    </Card>
  )
}

export function AuditLog() {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [actorType, setActorType] = useState<'all' | 'human' | 'agent'>('all')
  const [rule, setRule] = useState('all')
  const [claimId, setClaimId] = useState('')

  useEffect(() => {
    setLoading(true)
    fetchAllAudit({ claim_id: claimId || undefined, actor_type: actorType, rule }).then((r) => {
      setEntries(r)
      setLoading(false)
    })
  }, [claimId, actorType, rule])

  const stats = useMemo(() => {
    const total = entries.length
    const agentCount = entries.filter((e) => e.actor_type === 'agent').length
    const humanCount = entries.filter((e) => e.actor_type === 'human').length
    const confidences = entries.filter((e) => e.confidence !== undefined).map((e) => e.confidence!)
    const avgConfidence =
      confidences.length > 0
        ? Math.round((confidences.reduce((a, b) => a + b, 0) / confidences.length) * 100)
        : 0
    return { total, agentCount, humanCount, avgConfidence }
  }, [entries])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Audit Log</h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Immutable record of every AI and human decision across the claims pipeline.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total entries"
          value={stats.total}
          hint="In filtered window"
          icon={<FileClock className="h-4 w-4" />}
        />
        <MetricCard
          label="AI decisions"
          value={stats.agentCount}
          hint="Agent-actioned events"
          icon={<Bot className="h-4 w-4" />}
        />
        <MetricCard
          label="Human decisions"
          value={stats.humanCount}
          hint="Adjuster / investigator events"
          icon={<User2 className="h-4 w-4" />}
        />
        <MetricCard
          label="Avg AI confidence"
          value={`${stats.avgConfidence}%`}
          hint="Across scored entries"
          icon={<Gauge className="h-4 w-4" />}
        />
      </div>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Filter entries</CardTitle>
          <span className="text-xs text-stone-500">
            {loading ? 'Loading…' : `${entries.length} entries`}
          </span>
        </CardHeader>
        <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-stone-500 mb-1">Claim ID contains</label>
            <Input
              placeholder="CLM-2026-…"
              value={claimId}
              onChange={(e) => setClaimId(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1">Actor type</label>
            <Select value={actorType} onChange={(e) => setActorType(e.target.value as 'all' | 'human' | 'agent')}>
              <option value="all">All</option>
              <option value="agent">Agent</option>
              <option value="human">Human</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs text-stone-500 mb-1">Rule applied</label>
            <Select value={rule} onChange={(e) => setRule(e.target.value)}>
              <option value="all">Any rule</option>
              <option value="Jurisdiction-Specific Escalation Thresholds">
                Jurisdiction Threshold
              </option>
              <option value="High Fraud Score Escalation">High Fraud Score</option>
              <option value="Fraud Score Explainability Requirement">Explainability</option>
            </Select>
          </div>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-left text-xs uppercase tracking-wider text-stone-500">
                <th className="px-5 py-3 font-medium">When</th>
                <th className="px-5 py-3 font-medium">Actor</th>
                <th className="px-5 py-3 font-medium">Claim</th>
                <th className="px-5 py-3 font-medium">Action</th>
                <th className="px-5 py-3 font-medium">Rule</th>
                <th className="px-5 py-3 font-medium text-right">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((a) => (
                <tr
                  key={a.id}
                  className="border-b border-stone-100 last:border-0 hover:bg-stone-50/80 align-top"
                >
                  <td className="px-5 py-3 text-stone-600 text-xs tabular-nums whitespace-nowrap">
                    {formatDateTime(a.timestamp)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          'h-6 w-6 rounded-md grid place-items-center',
                          a.actor_type === 'agent'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-stone-100 text-stone-700',
                        )}
                      >
                        {a.actor_type === 'agent' ? (
                          <Bot className="h-3.5 w-3.5" />
                        ) : (
                          <User2 className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-stone-900">{a.actor}</div>
                        <div className="text-[10px] uppercase tracking-wider text-stone-400">
                          {a.actor_type}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      to={`/claims/${a.claim_id}`}
                      className="text-stone-900 font-medium hover:text-amber-700"
                    >
                      {a.claim_id}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-stone-700 max-w-sm">
                    <div className="font-medium text-stone-900">{a.action}</div>
                    <div className="text-xs text-stone-500 mt-0.5">{a.details}</div>
                  </td>
                  <td className="px-5 py-3">
                    {a.rule_applied ? (
                      <div className="flex flex-wrap gap-1">
                        {a.rule_applied.split(' + ').map((r) => (
                          <Badge
                            key={r}
                            variant={r.includes('Fraud') ? 'destructive' : 'warning'}
                          >
                            <ShieldCheck className="h-3 w-3" />
                            {r}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-stone-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-stone-700">
                    {a.confidence !== undefined ? `${Math.round(a.confidence * 100)}%` : '—'}
                  </td>
                </tr>
              ))}
              {!loading && entries.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-stone-500">
                    No entries match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
