import type {
  AuditEntry,
  Claim,
  ClaimHistoryEntry,
  FraudScore,
  Jurisdiction,
  ReferenceCase,
  User,
} from '@/types'

export const CURRENT_USER: User = {
  id: 'u-lisa',
  full_name: 'Lisa Huang',
  role: 'Claims Adjuster',
  jurisdictions: ['CA', 'FL'],
  email: 'lisa.huang@claims2.com',
}

export const THRESHOLDS: Record<Jurisdiction, number> = {
  CA: 35000,
  FL: 40000,
  TX: 50000,
  FEDERAL: 50000,
}

export const FRAUD_THRESHOLD = 70

export const CLAIMS: Claim[] = [
  {
    id: 'CLM-2026-00841',
    claimant_name: 'Maria Alvarez',
    policy_number: 'POL-AUT-88412',
    incident_type: 'Auto Collision',
    incident_date: '2026-04-12',
    submitted_at: '2026-04-14T09:22:00Z',
    jurisdiction: 'CA',
    amount: 34200,
    status: 'Under Adjuster Review',
    assigned_to: 'Lisa Huang',
    queue: 'Claims Adjuster',
    fraud_score: 42,
    above_threshold: false,
    threshold_amount: 35000,
    pre_approved_vendor: true,
    ai_confidence: 0.88,
    routing_rationale:
      'Claim amount below CA threshold ($35K) and fraud score below escalation cutoff — routed to Claims Adjuster queue.',
    incident_description:
      'Rear-end collision at Oakland intersection. Claimant vehicle sustained bumper and trunk damage. Police report filed, no injuries reported.',
  },
  {
    id: 'CLM-2026-00842',
    claimant_name: 'Darius Wren',
    policy_number: 'POL-HOM-41203',
    incident_type: 'Home — Water Damage',
    incident_date: '2026-04-10',
    submitted_at: '2026-04-15T14:41:00Z',
    jurisdiction: 'FL',
    amount: 38950,
    status: 'Under Adjuster Review',
    assigned_to: 'Lisa Huang',
    queue: 'Claims Adjuster',
    fraud_score: 58,
    above_threshold: false,
    threshold_amount: 40000,
    pre_approved_vendor: false,
    ai_confidence: 0.74,
    routing_rationale:
      'Borderline: claim $1,050 under FL threshold, fraud score elevated but below escalation cutoff. Flagged for adjuster discretion.',
    incident_description:
      'Burst pipe on second floor caused damage to kitchen ceiling, cabinetry, and hardwood flooring in Miami single-family home.',
  },
  {
    id: 'CLM-2026-00843',
    claimant_name: 'Hana Okafor',
    policy_number: 'POL-AUT-77019',
    incident_type: 'Auto Theft',
    incident_date: '2026-04-09',
    submitted_at: '2026-04-15T16:02:00Z',
    jurisdiction: 'CA',
    amount: 52400,
    status: 'Under Senior Investigation',
    assigned_to: 'Jordan Pierce',
    queue: 'Senior Investigator',
    fraud_score: 78,
    above_threshold: true,
    threshold_amount: 35000,
    pre_approved_vendor: false,
    ai_confidence: 0.92,
    routing_rationale:
      'Dual-trigger escalation: claim exceeds CA $35K threshold AND fraud score ≥ 70. Routed to Senior Investigator per policy.',
    incident_description:
      'Vehicle reported stolen from shopping center parking garage in Los Angeles. Keys reported still in claimant possession.',
  },
  {
    id: 'CLM-2026-00844',
    claimant_name: 'Samuel Kline',
    policy_number: 'POL-COM-55621',
    incident_type: 'Commercial Property',
    incident_date: '2026-04-11',
    submitted_at: '2026-04-16T08:15:00Z',
    jurisdiction: 'FL',
    amount: 68400,
    status: 'Under Senior Investigation',
    assigned_to: 'Jordan Pierce',
    queue: 'Senior Investigator',
    fraud_score: 61,
    above_threshold: true,
    threshold_amount: 40000,
    pre_approved_vendor: true,
    ai_confidence: 0.81,
    routing_rationale:
      'Exceeds FL $40K threshold. Pre-approved vendor exemption ($75K) applies only to federal tier — state threshold governs.',
    incident_description:
      'Storm damage to commercial warehouse roof and inventory in Orlando. Partial inventory loss claimed.',
  },
  {
    id: 'CLM-2026-00845',
    claimant_name: 'Priya Raman',
    policy_number: 'POL-AUT-90244',
    incident_type: 'Auto Collision',
    incident_date: '2026-04-13',
    submitted_at: '2026-04-16T11:08:00Z',
    jurisdiction: 'CA',
    amount: 18700,
    status: 'Under Adjuster Review',
    assigned_to: 'Lisa Huang',
    queue: 'Claims Adjuster',
    fraud_score: 28,
    above_threshold: false,
    threshold_amount: 35000,
    pre_approved_vendor: true,
    ai_confidence: 0.94,
    routing_rationale:
      'Straightforward: well below CA threshold and low fraud score. Standard adjuster review.',
    incident_description:
      'Minor side-swipe collision in San Jose. Driver-side door and mirror damage. Other driver accepted fault on scene.',
  },
  {
    id: 'CLM-2026-00846',
    claimant_name: 'Marcus Yeoh',
    policy_number: 'POL-HOM-31847',
    incident_type: 'Home — Fire',
    incident_date: '2026-04-08',
    submitted_at: '2026-04-14T19:33:00Z',
    jurisdiction: 'CA',
    amount: 41200,
    status: 'Under Senior Investigation',
    assigned_to: 'Jordan Pierce',
    queue: 'Senior Investigator',
    fraud_score: 73,
    above_threshold: true,
    threshold_amount: 35000,
    pre_approved_vendor: false,
    ai_confidence: 0.86,
    routing_rationale:
      'Dual-trigger escalation: exceeds CA threshold and fraud score above 70 cutoff.',
    incident_description:
      'Kitchen fire reported in Fresno residence. Structural damage to kitchen and smoke damage to adjacent rooms.',
  },
]

export const FRAUD_SCORES: Record<string, FraudScore> = {
  'CLM-2026-00841': {
    score: 42,
    factors: [
      {
        label: 'Claimant history',
        weight: 'medium',
        detail: 'Two prior claims in past 24 months — within normal range for policy tenure.',
      },
      {
        label: 'Repair shop flag',
        weight: 'low',
        detail: 'Estimate from pre-approved vendor. Prior estimates aligned with industry averages.',
      },
      {
        label: 'Timing pattern',
        weight: 'low',
        detail: 'Incident reported within 48 hours — consistent with legitimate claims.',
      },
    ],
    narrative:
      'Score of 42 is within normal range. Two minor factors contribute but none alone would trigger escalation. Recommend standard review.',
    explainability_confidence: 'sufficient',
    engine_version: 'fse-v3.2.1',
  },
  'CLM-2026-00842': {
    score: 58,
    factors: [
      {
        label: 'Location anomaly',
        weight: 'high',
        detail:
          'Claim filed from IP address 340 miles from policyholder registered address. First observed in this claim.',
      },
      {
        label: 'Amount pattern',
        weight: 'medium',
        detail:
          'Claim amount $1,050 below FL threshold of $40,000 — pattern observed in 7.2% of flagged claims.',
      },
      {
        label: 'Prior water damage history',
        weight: 'medium',
        detail: 'One prior water damage claim on same policy within 18 months.',
      },
    ],
    narrative:
      'Borderline fraud signals. Location anomaly is notable but may have benign explanation. Amount-just-below-threshold pattern warrants careful review.',
    explainability_confidence: 'sufficient',
    engine_version: 'fse-v3.2.1',
  },
  'CLM-2026-00843': {
    score: 78,
    factors: [
      {
        label: 'Repeat theft pattern',
        weight: 'high',
        detail: 'Third auto theft claim on this policy in 36 months — statistical outlier.',
      },
      {
        label: 'Keys-in-possession contradiction',
        weight: 'high',
        detail:
          'Claimant reports keys in possession, yet no signs of forced entry reported by police.',
      },
      {
        label: 'Vehicle valuation inflation',
        weight: 'medium',
        detail: 'Claimed vehicle value 18% above Kelley Blue Book estimate for trim/mileage.',
      },
    ],
    narrative:
      'Score of 78 exceeds escalation threshold (70). Two high-weight factors: prior theft pattern and physical evidence contradiction. Dual-trigger escalation with threshold exceedance.',
    explainability_confidence: 'sufficient',
    engine_version: 'fse-v3.2.1',
  },
  'CLM-2026-00844': {
    score: 61,
    factors: [
      {
        label: 'Pre-incident inventory adjustment',
        weight: 'high',
        detail: 'Inventory valuation increased by 34% within 30 days prior to reported incident.',
      },
      {
        label: 'Weather correlation',
        weight: 'low',
        detail: 'Storm event confirmed by NOAA in reported region on reported date.',
      },
      {
        label: 'Claimant commercial claim history',
        weight: 'medium',
        detail: 'Three commercial claims in past 5 years across multiple properties.',
      },
    ],
    narrative:
      'Below fraud escalation threshold but above threshold amount — routed to Senior Investigator solely on claim value. Inventory valuation pattern noted.',
    explainability_confidence: 'sufficient',
    engine_version: 'fse-v3.2.1',
  },
  'CLM-2026-00845': {
    score: 28,
    factors: [
      {
        label: 'Police report on file',
        weight: 'low',
        detail: 'Matching police report filed at incident time.',
      },
      {
        label: 'Clean claimant history',
        weight: 'low',
        detail: 'No prior claims on this policy in 4 years of tenure.',
      },
      {
        label: 'Damage consistency',
        weight: 'low',
        detail: 'Damage pattern consistent with reported collision angle.',
      },
    ],
    narrative: 'Low fraud signals across all factors. Standard processing recommended.',
    explainability_confidence: 'sufficient',
    engine_version: 'fse-v3.2.1',
  },
  'CLM-2026-00846': {
    score: 73,
    factors: [
      {
        label: 'Recently increased coverage',
        weight: 'high',
        detail: 'Policy coverage limit raised by $50K within 60 days prior to incident.',
      },
      {
        label: 'Appliance fire source',
        weight: 'medium',
        detail:
          'Reported source is an appliance model with 0.2% failure rate — requires inspection verification.',
      },
      {
        label: 'Financial stress indicator',
        weight: 'medium',
        detail: 'Three recent policy payment delinquencies followed by reinstatement.',
      },
    ],
    narrative:
      'Score of 73 exceeds escalation cutoff. High-weight factor (recent coverage increase) combined with financial stress pattern warrants senior investigation.',
    explainability_confidence: 'sufficient',
    engine_version: 'fse-v3.2.1',
  },
}

export const CLAIMANT_HISTORY: Record<string, ClaimHistoryEntry[]> = {
  'CLM-2026-00841': [
    { claim_id: 'CLM-2024-11872', date: '2024-08-12', amount: 4200, status: 'Approved', flagged_fraud: false },
    { claim_id: 'CLM-2025-03341', date: '2025-02-28', amount: 7800, status: 'Approved', flagged_fraud: false },
  ],
  'CLM-2026-00842': [
    { claim_id: 'CLM-2024-09022', date: '2024-10-04', amount: 12400, status: 'Approved', flagged_fraud: false },
  ],
  'CLM-2026-00843': [
    { claim_id: 'CLM-2023-18271', date: '2023-06-17', amount: 38000, status: 'Approved', flagged_fraud: false },
    { claim_id: 'CLM-2024-04902', date: '2024-12-02', amount: 41200, status: 'Denied', flagged_fraud: true },
  ],
  'CLM-2026-00844': [
    { claim_id: 'CLM-2022-08831', date: '2022-04-11', amount: 22000, status: 'Approved', flagged_fraud: false },
    { claim_id: 'CLM-2024-10220', date: '2024-01-18', amount: 45000, status: 'Approved', flagged_fraud: false },
    { claim_id: 'CLM-2025-07711', date: '2025-06-03', amount: 17500, status: 'Approved', flagged_fraud: false },
  ],
  'CLM-2026-00845': [],
  'CLM-2026-00846': [
    { claim_id: 'CLM-2025-00182', date: '2025-01-14', amount: 2800, status: 'Approved', flagged_fraud: false },
  ],
}

export const REFERENCE_CASES: Record<string, ReferenceCase[]> = {
  'CLM-2026-00841': [
    {
      id: 'CLM-2025-07712',
      title: 'CA rear-end collision, $32K',
      amount: 32000,
      outcome: 'Approved',
      fraud_score: 38,
      similarity: 0.91,
      summary: 'Approved after standard review. No fraud indicators.',
    },
    {
      id: 'CLM-2025-04119',
      title: 'CA intersection collision, $35K',
      amount: 35100,
      outcome: 'Escalated',
      fraud_score: 51,
      similarity: 0.82,
      summary: 'Escalated for threshold review; approved after SI validation.',
    },
  ],
  'CLM-2026-00842': [
    {
      id: 'CLM-2024-12004',
      title: 'FL water damage, amount-just-below-threshold',
      amount: 39200,
      outcome: 'Denied',
      fraud_score: 72,
      similarity: 0.88,
      summary: 'Investigation revealed intentional pipe damage. Denied with fraud flag.',
    },
    {
      id: 'CLM-2025-02218',
      title: 'FL burst pipe, Miami condo',
      amount: 41500,
      outcome: 'Approved',
      fraud_score: 44,
      similarity: 0.79,
      summary: 'Approved after plumbing inspection confirmed accidental failure.',
    },
  ],
  'CLM-2026-00843': [
    {
      id: 'CLM-2024-04902',
      title: 'Prior auto theft on same policy',
      amount: 41200,
      outcome: 'Denied',
      fraud_score: 81,
      similarity: 0.94,
      summary: 'Denied after investigation revealed staged theft scenario.',
    },
  ],
  'CLM-2026-00844': [
    {
      id: 'CLM-2024-22040',
      title: 'FL commercial warehouse storm damage',
      amount: 71000,
      outcome: 'Approved',
      fraud_score: 52,
      similarity: 0.87,
      summary: 'Approved after inventory audit and weather verification.',
    },
  ],
  'CLM-2026-00845': [
    {
      id: 'CLM-2025-09044',
      title: 'CA minor auto collision',
      amount: 19200,
      outcome: 'Approved',
      fraud_score: 24,
      similarity: 0.96,
      summary: 'Standard approval.',
    },
  ],
  'CLM-2026-00846': [
    {
      id: 'CLM-2024-01103',
      title: 'CA kitchen fire, recently increased coverage',
      amount: 44800,
      outcome: 'Denied',
      fraud_score: 79,
      similarity: 0.89,
      summary: 'Arson investigation; claim denied.',
    },
  ],
}

export const AUDIT_LOG: AuditEntry[] = [
  {
    id: 'a-001',
    claim_id: 'CLM-2026-00843',
    actor: 'Claims Triage Agent',
    actor_type: 'agent',
    action: 'Routed to Senior Investigator queue',
    rule_applied: 'Jurisdiction-Specific Escalation Thresholds + High Fraud Score Escalation',
    confidence: 0.92,
    timestamp: '2026-04-15T16:02:14Z',
    details:
      'Dual-trigger: claim amount $52,400 >= CA threshold $35,000 AND fraud score 78 >= 70. Both rules logged.',
  },
  {
    id: 'a-002',
    claim_id: 'CLM-2026-00843',
    actor: 'Fraud Explanation Agent',
    actor_type: 'agent',
    action: 'Fraud explanation generated',
    confidence: 0.88,
    timestamp: '2026-04-15T16:02:19Z',
    details: 'Top 3 factors surfaced. Explainability confidence: sufficient.',
  },
  {
    id: 'a-003',
    claim_id: 'CLM-2026-00842',
    actor: 'Claims Triage Agent',
    actor_type: 'agent',
    action: 'Routed to Claims Adjuster (Lisa Huang, FL)',
    rule_applied: 'Jurisdiction-Specific Escalation Thresholds',
    confidence: 0.74,
    timestamp: '2026-04-15T14:41:08Z',
    details: 'Amount below FL threshold; adjuster-jurisdiction match verified.',
  },
  {
    id: 'a-004',
    claim_id: 'CLM-2026-00841',
    actor: 'Claims Triage Agent',
    actor_type: 'agent',
    action: 'Routed to Claims Adjuster (Lisa Huang, CA)',
    rule_applied: 'Jurisdiction-Specific Escalation Thresholds',
    confidence: 0.88,
    timestamp: '2026-04-14T09:22:31Z',
    details: 'Amount $34,200 below CA threshold $35,000. Standard adjuster review.',
  },
  {
    id: 'a-005',
    claim_id: 'CLM-2026-00841',
    actor: 'Fraud Explanation Agent',
    actor_type: 'agent',
    action: 'Fraud explanation generated',
    confidence: 0.91,
    timestamp: '2026-04-14T09:22:38Z',
    details: 'Score 42, 3 contributing factors surfaced. Explainability: sufficient.',
  },
  {
    id: 'a-006',
    claim_id: 'CLM-2026-00844',
    actor: 'Claims Triage Agent',
    actor_type: 'agent',
    action: 'Routed to Senior Investigator queue',
    rule_applied: 'Jurisdiction-Specific Escalation Thresholds',
    confidence: 0.81,
    timestamp: '2026-04-16T08:15:52Z',
    details:
      'Amount $68,400 exceeds FL threshold $40,000. Pre-approved vendor exemption does not apply to state threshold.',
  },
  {
    id: 'a-007',
    claim_id: 'CLM-2026-00844',
    actor: 'Fraud Explanation Agent',
    actor_type: 'agent',
    action: 'Fraud explanation generated',
    confidence: 0.79,
    timestamp: '2026-04-16T08:15:58Z',
    details: 'Score 61, factors include pre-incident inventory adjustment. Explainability: sufficient.',
  },
  {
    id: 'a-008',
    claim_id: 'CLM-2026-00845',
    actor: 'Claims Triage Agent',
    actor_type: 'agent',
    action: 'Routed to Claims Adjuster (Lisa Huang, CA)',
    rule_applied: 'Jurisdiction-Specific Escalation Thresholds',
    confidence: 0.94,
    timestamp: '2026-04-16T11:08:04Z',
    details: 'Low-risk standard routing. Amount well below threshold, low fraud score.',
  },
  {
    id: 'a-009',
    claim_id: 'CLM-2026-00846',
    actor: 'Claims Triage Agent',
    actor_type: 'agent',
    action: 'Routed to Senior Investigator queue',
    rule_applied: 'Jurisdiction-Specific Escalation Thresholds + High Fraud Score Escalation',
    confidence: 0.86,
    timestamp: '2026-04-14T19:33:29Z',
    details: 'Dual-trigger: amount $41,200 >= CA threshold and fraud score 73 >= 70.',
  },
  {
    id: 'a-010',
    claim_id: 'CLM-2026-00846',
    actor: 'Fraud Explanation Agent',
    actor_type: 'agent',
    action: 'Fraud explanation generated',
    confidence: 0.83,
    timestamp: '2026-04-14T19:33:36Z',
    details: 'Score 73, high-weight factor: recently increased coverage. Explainability: sufficient.',
  },
  {
    id: 'a-011',
    claim_id: 'CLM-2026-00842',
    actor: 'Lisa Huang',
    actor_type: 'human',
    action: 'Opened claim workspace',
    confidence: undefined,
    timestamp: '2026-04-16T09:12:40Z',
    details: 'Adjuster began review of borderline FL water damage claim.',
  },
  {
    id: 'a-012',
    claim_id: 'CLM-2026-00843',
    actor: 'Jordan Pierce',
    actor_type: 'human',
    action: 'Acknowledged escalation handoff',
    timestamp: '2026-04-15T17:04:11Z',
    details: 'Senior Investigator acknowledged receipt. Investigation scheduled.',
  },
  {
    id: 'a-013',
    claim_id: 'CLM-2026-00846',
    actor: 'Jordan Pierce',
    actor_type: 'human',
    action: 'Acknowledged escalation handoff',
    timestamp: '2026-04-14T21:10:02Z',
    details: 'Senior Investigator acknowledged dual-trigger escalation.',
  },
]
