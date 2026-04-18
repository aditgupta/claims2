export type Jurisdiction = 'CA' | 'FL' | 'TX' | 'FEDERAL'

export type ClaimStatus =
  | 'Submitted'
  | 'In Triage'
  | 'Under Adjuster Review'
  | 'Under Senior Investigation'
  | 'Approved'
  | 'Denied'
  | 'Escalated'
  | 'Closed'
  | 'Fraud Score Unexplainable'

export type RoutingQueue = 'Claims Adjuster' | 'Senior Investigator' | 'Underwriting Manager'

export interface FraudFactor {
  label: string
  weight: 'high' | 'medium' | 'low'
  detail: string
}

export interface FraudScore {
  score: number
  factors: FraudFactor[]
  narrative: string
  explainability_confidence: 'sufficient' | 'insufficient'
  engine_version: string
}

export interface ClaimHistoryEntry {
  claim_id: string
  date: string
  amount: number
  status: string
  flagged_fraud: boolean
}

export interface ReferenceCase {
  id: string
  title: string
  amount: number
  outcome: 'Approved' | 'Denied' | 'Escalated'
  fraud_score: number
  similarity: number
  summary: string
}

export interface Claim {
  id: string
  claimant_name: string
  policy_number: string
  incident_type: string
  incident_date: string
  submitted_at: string
  jurisdiction: Jurisdiction
  amount: number
  status: ClaimStatus
  assigned_to: string | null
  queue: RoutingQueue
  fraud_score: number
  above_threshold: boolean
  threshold_amount: number
  pre_approved_vendor: boolean
  ai_confidence: number
  routing_rationale: string
  incident_description: string
}

export interface AuditEntry {
  id: string
  claim_id: string
  actor: string
  actor_type: 'human' | 'agent'
  action: string
  rule_applied?: string
  confidence?: number
  timestamp: string
  details: string
}

export interface User {
  id: string
  full_name: string
  role: 'Claims Adjuster' | 'Senior Investigator' | 'Underwriting Manager' | 'Compliance Manager'
  jurisdictions: Jurisdiction[]
  email: string
}
