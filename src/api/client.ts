import {
  AUDIT_LOG,
  CLAIMANT_HISTORY,
  CLAIMS,
  CURRENT_USER,
  FRAUD_SCORES,
  REFERENCE_CASES,
  THRESHOLDS,
} from '@/data/mock'
import type { Claim, ClaimStatus } from '@/types'

const runtimeClaims: Claim[] = [...CLAIMS]

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms))

export async function fetchCurrentUser() {
  await delay()
  return CURRENT_USER
}

export async function fetchClaims(filters?: {
  jurisdiction?: string
  status?: string
  fraud_min?: number
  fraud_max?: number
}) {
  await delay()
  return runtimeClaims.filter((c) => {
    if (filters?.jurisdiction && filters.jurisdiction !== 'ALL' && c.jurisdiction !== filters.jurisdiction)
      return false
    if (filters?.status && filters.status !== 'ALL' && c.status !== filters.status) return false
    if (filters?.fraud_min !== undefined && c.fraud_score < filters.fraud_min) return false
    if (filters?.fraud_max !== undefined && c.fraud_score > filters.fraud_max) return false
    return true
  })
}

export async function fetchClaim(id: string) {
  await delay()
  const claim = runtimeClaims.find((c) => c.id === id)
  if (!claim) throw new Error('Claim not found')
  return claim
}

export async function fetchFraud(id: string) {
  await delay()
  return FRAUD_SCORES[id]
}

export async function fetchHistory(id: string) {
  await delay()
  return CLAIMANT_HISTORY[id] ?? []
}

export async function fetchReferenceCases(id: string) {
  await delay()
  return REFERENCE_CASES[id] ?? []
}

export async function fetchThresholds() {
  await delay()
  return THRESHOLDS
}

export async function fetchAuditForClaim(id: string) {
  await delay()
  return AUDIT_LOG.filter((a) => a.claim_id === id)
}

export async function fetchAllAudit(filters?: {
  claim_id?: string
  actor_type?: 'all' | 'human' | 'agent'
  rule?: string
}) {
  await delay()
  return AUDIT_LOG.filter((a) => {
    if (filters?.claim_id && !a.claim_id.toLowerCase().includes(filters.claim_id.toLowerCase()))
      return false
    if (filters?.actor_type && filters.actor_type !== 'all' && a.actor_type !== filters.actor_type)
      return false
    if (filters?.rule && filters.rule !== 'all') {
      if (!a.rule_applied?.includes(filters.rule)) return false
    }
    return true
  }).sort((a, b) => b.timestamp.localeCompare(a.timestamp))
}

export async function submitDecision(
  id: string,
  decision: 'approve' | 'deny' | 'escalate',
  _notes: string,
) {
  await delay(250)
  const claim = runtimeClaims.find((c) => c.id === id)
  if (!claim) throw new Error('Claim not found')
  const next: ClaimStatus =
    decision === 'approve' ? 'Approved' : decision === 'deny' ? 'Denied' : 'Escalated'
  claim.status = next
  return claim
}

export async function submitEscalation(id: string, _notes: string) {
  await delay(250)
  const claim = runtimeClaims.find((c) => c.id === id)
  if (!claim) throw new Error('Claim not found')
  claim.status = 'Escalated'
  claim.queue = 'Senior Investigator'
  return claim
}
