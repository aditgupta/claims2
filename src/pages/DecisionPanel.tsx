import { fetchClaim, fetchFraud, submitEscalation } from '@/api/client'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Input'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import type { Claim, FraudScore } from '@/types'
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Flag,
  ShieldAlert,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

export function DecisionPanel() {
  const { claim_id } = useParams<{ claim_id: string }>()
  const [claim, setClaim] = useState<Claim | null>(null)
  const [fraud, setFraud] = useState<FraudScore | null>(null)
  const [notes, setNotes] = useState('')
  const [comments, setComments] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!claim_id) return
    fetchClaim(claim_id).then(setClaim)
    fetchFraud(claim_id).then(setFraud)
  }, [claim_id])

  if (!claim || !fraud) return <div className="p-6 text-sm text-stone-500">Loading…</div>

  const dualTrigger = claim.above_threshold && claim.fraud_score >= 70
  const triggers: string[] = []
  if (claim.above_threshold)
    triggers.push(
      `Amount ${formatCurrency(claim.amount)} ≥ ${claim.jurisdiction} threshold ${formatCurrency(claim.threshold_amount)}`,
    )
  if (claim.fraud_score >= 70)
    triggers.push(`Fraud score ${claim.fraud_score} ≥ 70 escalation cutoff`)

  async function onConfirm() {
    if (!claim_id) return
    setSubmitting(true)
    const full = `${notes}\n\n${comments ? 'Additional: ' + comments : ''}`.trim()
    await submitEscalation(claim_id, full)
    navigate(`/claims/${claim_id}/handoff`)
  }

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
        <span className="text-stone-900 font-medium">Escalate</span>
      </nav>

      <div>
        <h1 className="text-xl font-semibold text-stone-900">Escalate to Senior Investigator</h1>
        <p className="text-sm text-stone-500 mt-1">
          Document the escalation rationale. A handoff package is auto-generated with the full claim
          context.
        </p>
      </div>

      <Alert
        variant={dualTrigger ? 'destructive' : 'warning'}
        title={dualTrigger ? 'Dual-trigger escalation required' : 'Escalation required'}
      >
        {triggers.map((t, i) => (
          <div key={i} className="flex items-center gap-2 mt-0.5">
            <span className="h-1 w-1 rounded-full bg-current" />
            {t}
          </div>
        ))}
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Escalation context</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3 text-sm">
            <Row label="Claim" value={claim.id} />
            <Row label="Claimant" value={claim.claimant_name} />
            <Row label="Incident" value={`${claim.incident_type} · ${formatDate(claim.incident_date)}`} />
            <Row label="Amount" value={formatCurrency(claim.amount)} />
            <Row
              label="Jurisdiction threshold"
              value={`${formatCurrency(claim.threshold_amount)} (${claim.jurisdiction})`}
            />
            <Row
              label="Applied rule(s)"
              value={
                <div className="flex flex-wrap gap-1 justify-end">
                  {claim.above_threshold && (
                    <Badge variant="warning">Jurisdiction-Specific Threshold</Badge>
                  )}
                  {claim.fraud_score >= 70 && (
                    <Badge variant="destructive">High Fraud Score Escalation</Badge>
                  )}
                </div>
              }
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-red-500" />
              Fraud score
            </CardTitle>
          </CardHeader>
          <CardBody>
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  'text-4xl font-semibold tabular-nums',
                  fraud.score >= 70 ? 'text-red-700' : 'text-amber-700',
                )}
              >
                {fraud.score}
              </span>
              <span className="text-sm text-stone-500">/ 100</span>
            </div>
            <ul className="mt-4 space-y-2">
              {fraud.factors.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-xs">
                  <Flag
                    className={cn(
                      'h-3.5 w-3.5 mt-0.5 shrink-0',
                      f.weight === 'high'
                        ? 'text-red-500'
                        : f.weight === 'medium'
                          ? 'text-amber-500'
                          : 'text-emerald-500',
                    )}
                  />
                  <div>
                    <div className="font-medium text-stone-800">{f.label}</div>
                    <div className="text-stone-500">{f.detail}</div>
                  </div>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Investigation notes</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <Textarea
              placeholder="Summarize why you are escalating. Reference any red flags, inconsistencies, or additional signals."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-32"
            />
            <div>
              <label className="block text-xs text-stone-500 mb-1">Additional comments</label>
              <Textarea
                placeholder="Optional context for the senior investigator."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="min-h-20"
              />
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Link to={`/claims/${claim.id}`}>
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button
          onClick={onConfirm}
          disabled={submitting || notes.trim().length < 10}
          variant="primary"
        >
          <AlertTriangle className="h-4 w-4" />
          {submitting ? 'Submitting…' : 'Confirm escalation'}
        </Button>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-stone-500">{label}</span>
      <span className="text-stone-900 text-right">{value}</span>
    </div>
  )
}
