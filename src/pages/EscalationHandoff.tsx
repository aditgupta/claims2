import {
  fetchClaim,
  fetchFraud,
  fetchHistory,
  fetchReferenceCases,
} from '@/api/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { cn, formatCurrency, formatDate, formatDateTime } from '@/lib/utils'
import type {
  Claim,
  ClaimHistoryEntry,
  FraudScore,
  ReferenceCase,
} from '@/types'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

const steps = [
  { key: 'submitted', label: 'Escalation submitted', done: true },
  { key: 'acknowledged', label: 'SI acknowledgement', done: false },
  { key: 'investigation', label: 'Investigation in progress', done: false },
  { key: 'decision', label: 'Final decision', done: false },
] as const

export function EscalationHandoff() {
  const { claim_id } = useParams<{ claim_id: string }>()
  const [claim, setClaim] = useState<Claim | null>(null)
  const [fraud, setFraud] = useState<FraudScore | null>(null)
  const [history, setHistory] = useState<ClaimHistoryEntry[]>([])
  const [cases, setCases] = useState<ReferenceCase[]>([])

  useEffect(() => {
    if (!claim_id) return
    fetchClaim(claim_id).then(setClaim)
    fetchFraud(claim_id).then(setFraud)
    fetchHistory(claim_id).then(setHistory)
    fetchReferenceCases(claim_id).then(setCases)
  }, [claim_id])

  if (!claim || !fraud) return <div className="p-6 text-sm text-stone-500">Loading…</div>

  const submittedAt = new Date().toISOString()

  return (
    <div className="p-6 space-y-4 max-w-5xl">
      <nav className="flex items-center gap-1.5 text-sm text-stone-500">
        <Link to="/claims" className="hover:text-stone-900 flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" />
          Claims Queue
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/claims/${claim.id}`} className="hover:text-stone-900">
          {claim.id}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-stone-900 font-medium">Handoff</span>
      </nav>

      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge variant="success" className="mb-2">
            <CheckCircle2 className="h-3 w-3" />
            Escalation submitted
          </Badge>
          <h1 className="text-xl font-semibold text-stone-900">Handoff package ready</h1>
          <p className="text-sm text-stone-500 mt-1">
            Senior investigator has been notified. The full context has been packaged and attached to
            the claim.
          </p>
        </div>
        <Link to="/claims">
          <Button variant="outline">Return to queue</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status tracker</CardTitle>
        </CardHeader>
        <CardBody>
          <ol className="flex items-start justify-between gap-2">
            {steps.map((s, i) => (
              <li key={s.key} className="flex-1 flex flex-col items-center text-center">
                <div
                  className={cn(
                    'h-8 w-8 rounded-full grid place-items-center text-xs font-medium',
                    s.done
                      ? 'bg-emerald-500 text-white'
                      : i === 1
                        ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-300'
                        : 'bg-stone-100 text-stone-500',
                  )}
                >
                  {s.done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                </div>
                <div className="text-xs mt-2 text-stone-700 max-w-[8rem]">{s.label}</div>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute" />
                )}
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-stone-400" />
              Handoff summary
            </CardTitle>
          </CardHeader>
          <CardBody className="space-y-2 text-sm">
            <Row label="Claim" value={claim.id} />
            <Row label="Claimant" value={claim.claimant_name} />
            <Row label="Policy" value={claim.policy_number} />
            <Row
              label="Incident"
              value={`${claim.incident_type} · ${formatDate(claim.incident_date)}`}
            />
            <Row label="Amount" value={formatCurrency(claim.amount)} />
            <Row
              label="Jurisdiction / threshold"
              value={`${claim.jurisdiction} · ${formatCurrency(claim.threshold_amount)}`}
            />
            <Row
              label="Routing rationale"
              value={<span className="text-right text-stone-700">{claim.routing_rationale}</span>}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fraud score package</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2 text-sm">
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  'text-3xl font-semibold tabular-nums',
                  fraud.score >= 70 ? 'text-red-700' : 'text-amber-700',
                )}
              >
                {fraud.score}
              </span>
              <span className="text-stone-500">/ 100</span>
            </div>
            <ul className="pt-2 space-y-1.5">
              {fraud.factors.map((f, i) => (
                <li key={i} className="flex items-center justify-between text-xs">
                  <span className="text-stone-700">{f.label}</span>
                  <Badge
                    variant={
                      f.weight === 'high'
                        ? 'destructive'
                        : f.weight === 'medium'
                          ? 'warning'
                          : 'success'
                    }
                  >
                    {f.weight}
                  </Badge>
                </li>
              ))}
            </ul>
            <div className="text-xs text-stone-500 pt-2 border-t border-stone-100">
              Engine {fraud.engine_version} · {fraud.explainability_confidence}
            </div>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="h-4 w-4 text-stone-400" />
              Claimant history
            </CardTitle>
          </CardHeader>
          <CardBody>
            {history.length === 0 ? (
              <p className="text-sm text-stone-500">No prior claims on record.</p>
            ) : (
              <ul className="space-y-2">
                {history.map((h) => (
                  <li
                    key={h.claim_id}
                    className="flex items-center justify-between text-sm border-b border-stone-100 last:border-0 pb-2 last:pb-0"
                  >
                    <div>
                      <div className="font-medium text-stone-900">{h.claim_id}</div>
                      <div className="text-xs text-stone-500">{formatDate(h.date)}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-stone-900">
                        {formatCurrency(h.amount)}
                      </span>
                      <Badge variant={h.status === 'Approved' ? 'success' : 'destructive'}>
                        {h.status}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reference cases</CardTitle>
          </CardHeader>
          <CardBody>
            {cases.length === 0 ? (
              <p className="text-sm text-stone-500">None.</p>
            ) : (
              <ul className="space-y-2">
                {cases.slice(0, 3).map((c) => (
                  <li key={c.id} className="text-xs border-b border-stone-100 last:border-0 pb-2 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-stone-800">{c.id}</span>
                      <Badge
                        variant={
                          c.outcome === 'Approved'
                            ? 'success'
                            : c.outcome === 'Denied'
                              ? 'destructive'
                              : 'warning'
                        }
                      >
                        {c.outcome}
                      </Badge>
                    </div>
                    <div className="text-stone-500 mt-0.5">{c.summary}</div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-stone-400" />
            Timeline
          </CardTitle>
        </CardHeader>
        <CardBody>
          <ol className="relative border-l border-stone-200 ml-2 space-y-4">
            <li className="ml-4">
              <div className="absolute -left-1.5 h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-white" />
              <div className="text-sm font-medium text-stone-900">Escalation submitted</div>
              <div className="text-xs text-stone-500">{formatDateTime(submittedAt)} · Lisa Huang</div>
            </li>
            <li className="ml-4">
              <div className="absolute -left-1.5 h-3 w-3 rounded-full bg-amber-400 ring-4 ring-white" />
              <div className="text-sm font-medium text-stone-900">
                Handoff package delivered to Senior Investigator
              </div>
              <div className="text-xs text-stone-500">
                {formatDateTime(submittedAt)} · Auto-generated
              </div>
            </li>
            <li className="ml-4 opacity-50">
              <div className="absolute -left-1.5 h-3 w-3 rounded-full bg-stone-300 ring-4 ring-white" />
              <div className="text-sm text-stone-600">Awaiting SI acknowledgement</div>
              <div className="text-xs text-stone-400">SLA: 4 hours</div>
            </li>
          </ol>
        </CardBody>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-stone-500 shrink-0">{label}</span>
      <span className="text-stone-900 text-right">{value}</span>
    </div>
  )
}
