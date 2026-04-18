import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { ClaimsQueue } from '@/pages/ClaimsQueue'
import { ClaimWorkspace } from '@/pages/ClaimWorkspace'
import { DecisionPanel } from '@/pages/DecisionPanel'
import { EscalationHandoff } from '@/pages/EscalationHandoff'
import { AuditLog } from '@/pages/AuditLog'
import { Metrics } from '@/pages/Metrics'

function Placeholder({ title }: { title: string }) {
  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold text-stone-900">{title}</h1>
      <p className="text-sm text-stone-500 mt-1">Not wired in this build.</p>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/claims" replace />} />
          <Route path="/claims" element={<ClaimsQueue />} />
          <Route path="/claims/:claim_id" element={<ClaimWorkspace />} />
          <Route path="/claims/:claim_id/decision" element={<DecisionPanel />} />
          <Route path="/claims/:claim_id/handoff" element={<EscalationHandoff />} />
          <Route path="/audit" element={<AuditLog />} />
          <Route path="/metrics" element={<Metrics />} />
          <Route path="/settings" element={<Placeholder title="Settings" />} />
          <Route path="*" element={<Navigate to="/claims" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
