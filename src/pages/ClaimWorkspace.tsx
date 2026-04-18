import {
  fetchAuditForClaim,
  fetchClaim,
  fetchFraud,
  fetchHistory,
  fetchReferenceCases,
} from '@/api/client'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { cn, formatCurrency, formatDate, formatDateTime } from '@/lib/utils'
import type {
  AuditEntry,
  Claim,
  ClaimHistoryEntry,
  FraudScore,
  ReferenceCase,
} from '@/types'
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronRight,
  FileSearch,
  History,
  Scale,
  ShieldCheck,
  Sparkles,
  User2,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

type Tab = 'details' | 'fraud' | 'cases' | 'decision'

const WEIGHTS = {
  high: { bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-200', bar: 'bg-red-500', label: 'High' },
  medium: { bg: 'bg-amber-50', text: 'text-amber-800', ring: 'ring-amber-200', bar: 'bg-amber-500', label: 'Medium' },
  low: { bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', bar: 'bg-emerald-500', label: 'Low' },
} as const

function Breadcrumb({ claimId }: { claimId: string }) {
  return (
    <nav className="flex items-center gap-1.5 text-sm text-stone-500">
      <Link to="/claims" className="hover:text-stone-900 flex items-center gap-1">
        <ArrowLeft className="h-3.5 w-3.5" />
        Claims Queue
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-stone-900 font-medium">{claimId}</span>
    </nav>
  )
}

function ClaimHeader({ claim }: { claim: Claim }) {
  const statusVariant =
    claim.status === 'Approved'
      ? 'success'
      : claim.status === 'Denied'
        ? 'destructive'
        : claim.status === 'Under Senior Investigation' || claim.status === 'Escalated'
          ? 'warning'
          : 'info'

  return (
    <Card>
      <CardBody className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-semibold text-stone-900 tracking-tight">{claim.id}</h1>
            <Badge variant={statusVariant}>{claim.status}</Badge>
            {claim.above_threshold && (
              <Badge variant="warning">
                <AlertTriangle className="h-3 w-3" />
                Above Threshold
              </Badge>
            )}
            {claim.fraud_score >= 70 && (
              <Badge variant="destructive">
                <ShieldCheck className="h-3 w-3" />
                Fraud Flag
              </Badge>
            )}
          </div>
          <div className="text-sm text-stone-600 mt-1">
            {claim.claimant_name} · {claim.policy_number} · {claim.incident_type}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-stone-500">
            <span className="flex items-center gap-1">
              <Scale className="h-3.5 w-3.5" />
              {claim.jurisdiction}
            </span>
            <span>Submitted {formatDate(claim.submitted_at)}</span>
            <span>Incident {formatDate(claim.incident_date)}</span>
            {claim.assigned_to && (
              <span className="flex items-center gap-1">
                <User2 className="h-3.5 w-3.5" />
                {claim.assigned_to}
              </span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-xs text-stone-500">Claim amount</div>
          <div className="text-2xl font-semibold tabular-nums text-stone-900">
            {formatCurrency(claim.amount)}
          </div>
          <div className="text-xs text-stone-500 mt-0.5 tabular-nums">
            Threshold: {formatCurrency(claim.threshold_amount)} ({claim.jurisdiction})
          </div>
        </div>
      </CardBody>
    </Card>
  )
}

function TabButton({
  active,
  onClick,
  children,
  icon,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  icon: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-4 h-10 text-sm font-medium border-b-2 -mb-px transition-colors',
        active
          ? 'border-amber-500 text-stone-900'
          : 'border-transparent text-stone-500 hover:text-stone-800',
      )}
    >
      {icon}
      {children}
    </button>
  )
}

function DetailsTab({
  claim,
  history,
}: {
  claim: Claim
  history: ClaimHistoryEntry[]
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Incident description</CardTitle>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-stone-700 leading-relaxed">{claim.incident_description}</p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Policyholder</CardTitle>
        </CardHeader>
        <CardBody className="space-y-2 text-sm">
          <Row label="Claimant" value={claim.claimant_name} />
          <Row label="Policy" value={claim.policy_number} />
          <Row label="Jurisdiction" value={claim.jurisdiction} />
          <Row
            label="Pre-approved vendor"
            value={
              claim.pre_approved_vendor ? (
                <span className="text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Yes
                </span>
              ) : (
                <span className="text-stone-500">No</span>
              )
            }
          />
        </CardBody>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-stone-400" />
            Claimant history
          </CardTitle>
        </CardHeader>
        <CardBody className="p-0">
          {history.length === 0 ? (
            <div className="px-5 py-6 text-sm text-stone-500 text-center">
              No prior claims on record for this claimant.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-left text-xs uppercase tracking-wider text-stone-500">
                  <th className="px-5 py-2.5 font-medium">Claim</th>
                  <th className="px-5 py-2.5 font-medium">Date</th>
                  <th className="px-5 py-2.5 font-medium text-right">Amount</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                  <th className="px-5 py-2.5 font-medium">Fraud flag</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.claim_id} className="border-b border-stone-100 last:border-0">
                    <td className="px-5 py-2.5 font-medium text-stone-900">{h.claim_id}</td>
                    <td className="px-5 py-2.5 text-stone-600">{formatDate(h.date)}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums text-stone-900">
                      {formatCurrency(h.amount)}
                    </td>
                    <td className="px-5 py-2.5">
                      <Badge variant={h.status === 'Approved' ? 'success' : 'destructive'}>
                        {h.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-2.5">
                      {h.flagged_fraud ? (
                        <span className="text-red-700 flex items-center gap-1 text-xs">
                          <XCircle className="h-3.5 w-3.5" />
                          Flagged
                        </span>
                      ) : (
                        <span className="text-stone-400 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-stone-500">{label}</span>
      <span className="text-stone-900">{value}</span>
    </div>
  )
}

function FraudTab({ claim, fraud }: { claim: Claim; fraud: FraudScore }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Fraud score</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="flex items-end gap-3">
            <div
              className={cn(
                'text-5xl font-semibold tabular-nums',
                fraud.score >= 70
                  ? 'text-red-700'
                  : fraud.score >= 45
                    ? 'text-amber-700'
                    : 'text-emerald-700',
              )}
            >
              {fraud.score}
            </div>
            <div className="text-sm text-stone-500 pb-1.5">/ 100</div>
          </div>
          <div className="mt-3 h-2 w-full bg-stone-100 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full',
                fraud.score >= 70
                  ? 'bg-red-500'
                  : fraud.score >= 45
                    ? 'bg-amber-500'
                    : 'bg-emerald-500',
              )}
              style={{ width: `${fraud.score}%` }}
            />
          </div>
          <div className="mt-3 text-xs text-stone-500 flex items-center justify-between">
            <span>Engine {fraud.engine_version}</span>
            <Badge
              variant={fraud.explainability_confidence === 'sufficient' ? 'success' : 'destructive'}
            >
              {fraud.explainability_confidence === 'sufficient'
                ? 'Explainable'
                : 'Unexplainable — escalate'}
            </Badge>
          </div>
        </CardBody>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Top contributing factors</CardTitle>
        </CardHeader>
        <CardBody className="space-y-3">
          {fraud.factors.map((f, i) => {
            const w = WEIGHTS[f.weight]
            return (
              <div key={i} className={cn('rounded-lg border border-stone-200 p-3')}>
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium text-sm text-stone-900">{f.label}</div>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1',
                      w.bg,
                      w.text,
                      w.ring,
                    )}
                  >
                    {w.label} weight
                  </span>
                </div>
                <div className="text-xs text-stone-600 mt-1.5">{f.detail}</div>
                <div className="mt-2 h-1 w-full bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full', w.bar)}
                    style={{
                      width: f.weight === 'high' ? '85%' : f.weight === 'medium' ? '55%' : '25%',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </CardBody>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            AI narrative
          </CardTitle>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-stone-700 leading-relaxed">{fraud.narrative}</p>
          <div className="mt-3 pt-3 border-t border-stone-100">
            <div className="text-xs font-medium text-stone-500 mb-1.5">AI triage recommendation</div>
            <p className="text-sm text-stone-800">{claim.routing_rationale}</p>
            <div className="mt-2 flex items-center gap-2 text-xs text-stone-500">
              <Bot className="h-3.5 w-3.5" />
              Confidence:{' '}
              <span className="tabular-nums font-medium text-stone-800">
                {Math.round(claim.ai_confidence * 100)}%
              </span>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

function CasesTab({ cases }: { cases: ReferenceCase[] }) {
  if (cases.length === 0) {
    return (
      <Card>
        <CardBody className="py-10 text-center text-sm text-stone-500">
          No comparable reference cases found.
        </CardBody>
      </Card>
    )
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {cases.map((c) => {
        const outcomeVariant =
          c.outcome === 'Approved'
            ? 'success'
            : c.outcome === 'Denied'
              ? 'destructive'
              : 'warning'
        return (
          <Card key={c.id}>
            <CardBody className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-stone-900">{c.title}</div>
                  <div className="text-xs text-stone-500 mt-0.5">{c.id}</div>
                </div>
                <Badge variant={outcomeVariant}>{c.outcome}</Badge>
              </div>
              <p className="text-sm text-stone-600">{c.summary}</p>
              <div className="flex items-center justify-between text-xs text-stone-500 pt-1 border-t border-stone-100">
                <span className="tabular-nums">{formatCurrency(c.amount)}</span>
                <span>Fraud score {c.fraud_score}</span>
                <span>{Math.round(c.similarity * 100)}% similar</span>
              </div>
            </CardBody>
          </Card>
        )
      })}
    </div>
  )
}

function DecisionTab({ claim, audit }: { claim: Claim; audit: AuditEntry[] }) {
  const navigate = useNavigate()
  const mustEscalate = claim.above_threshold || claim.fraud_score >= 70
  return (
    <div className="space-y-4">
      {mustEscalate && (
        <Alert
          variant="warning"
          title="This claim must be escalated"
        >
          {claim.above_threshold && (
            <>
              Claim amount ({formatCurrency(claim.amount)}) exceeds the{' '}
              {claim.jurisdiction} threshold ({formatCurrency(claim.threshold_amount)}).{' '}
            </>
          )}
          {claim.fraud_score >= 70 && (
            <>Fraud score ({claim.fraud_score}) is at or above the escalation cutoff (70). </>
          )}
          Adjuster cannot approve unilaterally — route to Senior Investigator.
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Decision documentation</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <textarea
              className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 min-h-32"
              placeholder="Document your findings, rationale, and any supporting notes. Required for audit trail."
            />
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => navigate(`/claims/${claim.id}/decision`)}
                disabled={!mustEscalate && false}
              >
                <AlertTriangle className="h-4 w-4" />
                Escalate to Senior Investigator
              </Button>
              <Button variant="primary" disabled={mustEscalate}>
                <CheckCircle2 className="h-4 w-4" />
                Approve claim
              </Button>
              <Button variant="destructive">
                <XCircle className="h-4 w-4" />
                Deny claim
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Applicable threshold</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2 text-sm">
            <Row
              label="Jurisdiction"
              value={<Badge variant="outline">{claim.jurisdiction}</Badge>}
            />
            <Row label="Threshold" value={formatCurrency(claim.threshold_amount)} />
            <Row label="Claim amount" value={formatCurrency(claim.amount)} />
            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <span className="text-stone-500">Position</span>
              <span
                className={cn(
                  'font-medium',
                  claim.above_threshold ? 'text-amber-700' : 'text-emerald-700',
                )}
              >
                {claim.above_threshold
                  ? `+${formatCurrency(claim.amount - claim.threshold_amount)} over`
                  : `${formatCurrency(claim.threshold_amount - claim.amount)} under`}
              </span>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSearch className="h-4 w-4 text-stone-400" />
            Audit trail
          </CardTitle>
        </CardHeader>
        <CardBody className="p-0">
          {audit.length === 0 ? (
            <div className="px-5 py-6 text-center text-sm text-stone-500">No entries yet.</div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {audit.map((a) => (
                <li key={a.id} className="px-5 py-3 flex items-start gap-3">
                  <div
                    className={cn(
                      'h-7 w-7 rounded-md grid place-items-center shrink-0 mt-0.5',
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
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium text-sm text-stone-900">
                        {a.actor} · {a.action}
                      </div>
                      <div className="text-xs text-stone-500 tabular-nums">
                        {formatDateTime(a.timestamp)}
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5">{a.details}</p>
                    {a.rule_applied && (
                      <div className="text-[10px] uppercase tracking-wider text-stone-400 mt-1">
                        Rule: {a.rule_applied}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export function ClaimWorkspace() {
  const { claim_id } = useParams<{ claim_id: string }>()
  const [tab, setTab] = useState<Tab>('details')
  const [claim, setClaim] = useState<Claim | null>(null)
  const [fraud, setFraud] = useState<FraudScore | null>(null)
  const [history, setHistory] = useState<ClaimHistoryEntry[]>([])
  const [cases, setCases] = useState<ReferenceCase[]>([])
  const [audit, setAudit] = useState<AuditEntry[]>([])

  useEffect(() => {
    if (!claim_id) return
    fetchClaim(claim_id).then(setClaim)
    fetchFraud(claim_id).then(setFraud)
    fetchHistory(claim_id).then(setHistory)
    fetchReferenceCases(claim_id).then(setCases)
    fetchAuditForClaim(claim_id).then(setAudit)
  }, [claim_id])

  const tabs = useMemo(
    () =>
      [
        { id: 'details', label: 'Claim details', icon: <FileSearch className="h-4 w-4" /> },
        { id: 'fraud', label: 'Fraud analysis', icon: <ShieldCheck className="h-4 w-4" /> },
        { id: 'cases', label: 'Reference cases', icon: <History className="h-4 w-4" /> },
        { id: 'decision', label: 'Decision', icon: <CheckCircle2 className="h-4 w-4" /> },
      ] as { id: Tab; label: string; icon: React.ReactNode }[],
    [],
  )

  if (!claim || !fraud) {
    return (
      <div className="p-6 text-sm text-stone-500">Loading claim…</div>
    )
  }

  return (
    <div className="p-6 space-y-4">
      <Breadcrumb claimId={claim.id} />
      <ClaimHeader claim={claim} />

      <div className="border-b border-stone-200 flex items-center gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <TabButton key={t.id} active={tab === t.id} onClick={() => setTab(t.id)} icon={t.icon}>
            {t.label}
          </TabButton>
        ))}
      </div>

      <div>
        {tab === 'details' && <DetailsTab claim={claim} history={history} />}
        {tab === 'fraud' && <FraudTab claim={claim} fraud={fraud} />}
        {tab === 'cases' && <CasesTab cases={cases} />}
        {tab === 'decision' && <DecisionTab claim={claim} audit={audit} />}
      </div>
    </div>
  )
}
