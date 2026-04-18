import { fetchAllAudit, fetchClaims } from '@/api/client'
import { Badge } from '@/components/ui/Badge'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { cn, formatCurrency } from '@/lib/utils'
import type { AuditEntry, Claim, Jurisdiction } from '@/types'
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Flag,
  Gauge,
  Inbox,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { useState } from 'react'

type Tone = 'default' | 'success' | 'warning' | 'danger'

const TONES: Record<Tone, string> = {
  default: 'text-stone-900',
  success: 'text-emerald-700',
  warning: 'text-amber-700',
  danger: 'text-red-700',
}

function Metric({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  delta,
}: {
  label: string
  value: string | number
  hint?: string
  icon: React.ReactNode
  tone?: Tone
  delta?: string
}) {
  return (
    <Card>
      <CardBody className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-md bg-stone-100 text-stone-600 grid place-items-center shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-xs text-stone-500">{label}</div>
          <div
            className={cn(
              'text-2xl font-semibold tabular-nums leading-tight',
              TONES[tone],
            )}
          >
            {value}
          </div>
          {hint && <div className="text-xs text-stone-500 mt-0.5">{hint}</div>}
          {delta && (
            <div className="text-xs text-emerald-700 mt-0.5 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              {delta}
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  )
}

function Bar({
  label,
  value,
  max,
  tone = 'default',
  valueFormatter,
}: {
  label: string
  value: number
  max: number
  tone?: Tone
  valueFormatter?: (v: number) => string
}) {
  const pct = max === 0 ? 0 : (value / max) * 100
  const barColor: Record<Tone, string> = {
    default: 'bg-stone-800',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
  }
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-stone-700">{label}</span>
        <span className="tabular-nums text-stone-900 font-medium">
          {valueFormatter ? valueFormatter(value) : value}
        </span>
      </div>
      <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all', barColor[tone])}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
    </div>
  )
}

function fraudBucket(score: number) {
  if (score < 30) return '0–29'
  if (score < 45) return '30–44'
  if (score < 60) return '45–59'
  if (score < 70) return '60–69'
  if (score < 85) return '70–84'
  return '85–100'
}

export function Metrics() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [audit, setAudit] = useState<AuditEntry[]>([])

  useEffect(() => {
    fetchClaims().then(setClaims)
    fetchAllAudit({}).then(setAudit)
  }, [])

  const stats = useMemo(() => {
    const total = claims.length
    const openClaims = claims.filter(
      (c) => c.status === 'Under Adjuster Review' || c.status === 'Under Senior Investigation',
    ).length
    const escalated = claims.filter(
      (c) => c.status === 'Under Senior Investigation' || c.status === 'Escalated',
    ).length
    const approved = claims.filter((c) => c.status === 'Approved').length
    const denied = claims.filter((c) => c.status === 'Denied').length
    const thresholdEscalations = claims.filter((c) => c.above_threshold).length
    const fraudEscalations = claims.filter((c) => c.fraud_score >= 70).length
    const dualTrigger = claims.filter((c) => c.above_threshold && c.fraud_score >= 70).length
    const escalationRate = total > 0 ? Math.round((escalated / total) * 100) : 0
    const avgFraud =
      total > 0 ? Math.round(claims.reduce((a, c) => a + c.fraud_score, 0) / total) : 0
    const totalValue = claims.reduce((a, c) => a + c.amount, 0)
    const aiDecisions = audit.filter((a) => a.actor_type === 'agent').length
    const avgConfidence =
      claims.length > 0
        ? Math.round((claims.reduce((a, c) => a + c.ai_confidence, 0) / claims.length) * 100)
        : 0

    const byJurisdiction: Record<Jurisdiction, number> = { CA: 0, FL: 0, TX: 0, FEDERAL: 0 }
    claims.forEach((c) => (byJurisdiction[c.jurisdiction] += 1))

    const fraudBuckets = ['0–29', '30–44', '45–59', '60–69', '70–84', '85–100'].map((b) => ({
      label: b,
      count: claims.filter((c) => fraudBucket(c.fraud_score) === b).length,
    }))

    const queueDist = {
      adjuster: claims.filter((c) => c.queue === 'Claims Adjuster').length,
      senior: claims.filter((c) => c.queue === 'Senior Investigator').length,
      underwriting: claims.filter((c) => c.queue === 'Underwriting Manager').length,
    }

    return {
      total,
      openClaims,
      escalated,
      approved,
      denied,
      thresholdEscalations,
      fraudEscalations,
      dualTrigger,
      escalationRate,
      avgFraud,
      totalValue,
      aiDecisions,
      avgConfidence,
      byJurisdiction,
      fraudBuckets,
      queueDist,
    }
  }, [claims, audit])

  const maxJurisdiction = Math.max(1, ...Object.values(stats.byJurisdiction))
  const maxBucket = Math.max(1, ...stats.fraudBuckets.map((b) => b.count))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Metrics</h1>
        <p className="text-sm text-stone-500 mt-0.5">
          Pipeline health across triage, fraud, and escalation activity.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Metric
          label="Total claims in view"
          value={stats.total}
          hint={`${formatCurrency(stats.totalValue)} total value`}
          icon={<Inbox className="h-4 w-4" />}
        />
        <Metric
          label="Open claims"
          value={stats.openClaims}
          hint={`${stats.escalated} under senior investigation`}
          icon={<ArrowUpRight className="h-4 w-4" />}
        />
        <Metric
          label="Escalation rate"
          value={`${stats.escalationRate}%`}
          hint={`${stats.escalated} of ${stats.total} routed to senior`}
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="warning"
        />
        <Metric
          label="Avg fraud score"
          value={stats.avgFraud}
          hint={`${stats.fraudEscalations} claims ≥ 70`}
          icon={<Gauge className="h-4 w-4" />}
          tone={stats.avgFraud >= 60 ? 'danger' : stats.avgFraud >= 45 ? 'warning' : 'default'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Status breakdown</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-stone-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Approved
              </span>
              <span className="tabular-nums font-medium">{stats.approved}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-stone-700">
                <XCircle className="h-4 w-4 text-red-500" /> Denied
              </span>
              <span className="tabular-nums font-medium">{stats.denied}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-stone-700">
                <AlertTriangle className="h-4 w-4 text-amber-500" /> Escalated
              </span>
              <span className="tabular-nums font-medium">{stats.escalated}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-stone-700">
                <Inbox className="h-4 w-4 text-sky-500" /> Under review
              </span>
              <span className="tabular-nums font-medium">{stats.openClaims}</span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Queue distribution</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <Bar label="Claims Adjuster" value={stats.queueDist.adjuster} max={stats.total} />
            <Bar
              label="Senior Investigator"
              value={stats.queueDist.senior}
              max={stats.total}
              tone="warning"
            />
            <Bar
              label="Underwriting Manager"
              value={stats.queueDist.underwriting}
              max={stats.total}
              tone="danger"
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By jurisdiction</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            {(['CA', 'FL', 'TX', 'FEDERAL'] as Jurisdiction[]).map((j) => (
              <Bar key={j} label={j} value={stats.byJurisdiction[j]} max={maxJurisdiction} />
            ))}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-stone-400" />
              Fraud score distribution
            </CardTitle>
          </CardHeader>
          <CardBody>
            <div className="flex items-end gap-2 h-40">
              {stats.fraudBuckets.map((b) => {
                const pct = maxBucket === 0 ? 0 : (b.count / maxBucket) * 100
                const isHigh = b.label === '70–84' || b.label === '85–100'
                const isMid = b.label === '45–59' || b.label === '60–69'
                return (
                  <div key={b.label} className="flex-1 flex flex-col items-center gap-1.5">
                    <div className="text-xs tabular-nums text-stone-600 font-medium">
                      {b.count}
                    </div>
                    <div
                      className={cn(
                        'w-full rounded-t-md transition-all',
                        isHigh ? 'bg-red-400' : isMid ? 'bg-amber-400' : 'bg-emerald-400',
                      )}
                      style={{ height: `${Math.max(pct, 5)}%`, minHeight: '6px' }}
                    />
                    <div className="text-[10px] text-stone-500 tabular-nums">{b.label}</div>
                  </div>
                )
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-stone-100 text-xs text-stone-500 flex items-center justify-between">
              <span>Escalation cutoff at 70 shown in red</span>
              <span>{stats.fraudEscalations} claims in fraud zone</span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rule triggers</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Badge variant="warning">
                  <ShieldCheck className="h-3 w-3" />
                  Jurisdiction threshold
                </Badge>
                <p className="text-xs text-stone-500 mt-1.5">
                  Claims at or above state-specific dollar cutoff.
                </p>
              </div>
              <span className="text-2xl font-semibold tabular-nums text-amber-700">
                {stats.thresholdEscalations}
              </span>
            </div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <Badge variant="destructive">
                  <ShieldAlert className="h-3 w-3" />
                  High fraud score
                </Badge>
                <p className="text-xs text-stone-500 mt-1.5">
                  Fraud score at or above 70 escalation cutoff.
                </p>
              </div>
              <span className="text-2xl font-semibold tabular-nums text-red-700">
                {stats.fraudEscalations}
              </span>
            </div>
            <div className="flex items-start justify-between gap-2 pt-2 border-t border-stone-100">
              <div>
                <Badge variant="destructive">Dual-trigger</Badge>
                <p className="text-xs text-stone-500 mt-1.5">
                  Both thresholds breached — highest priority.
                </p>
              </div>
              <span className="text-2xl font-semibold tabular-nums text-red-700">
                {stats.dualTrigger}
              </span>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-amber-500" />
            Agent activity
          </CardTitle>
        </CardHeader>
        <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-xs text-stone-500">Automated decisions</div>
            <div className="text-3xl font-semibold tabular-nums text-stone-900">
              {stats.aiDecisions}
            </div>
            <div className="text-xs text-stone-500 mt-1">
              Triage and fraud explanation events logged
            </div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Avg routing confidence</div>
            <div className="text-3xl font-semibold tabular-nums text-stone-900">
              {stats.avgConfidence}%
            </div>
            <div className="text-xs text-stone-500 mt-1">
              Confidence in AI triage recommendations
            </div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Claims auto-routed</div>
            <div className="text-3xl font-semibold tabular-nums text-stone-900">
              {claims.filter((c) => c.ai_confidence >= 0.7).length}
            </div>
            <div className="text-xs text-stone-500 mt-1">
              Confidence ≥ 70% — below threshold falls back to Underwriting Manager
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
