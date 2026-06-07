import DecisionForm from '@/components/DecisionForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function CreateDecision() {
  return (
    <div className="p-8 space-y-6 full-bleed">
      <div style={{ maxWidth: 900, margin: '0 auto 1.25rem' }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add Decision</h1>
        <p className="text-sm text-gray-500 mt-1">
          Document an architectural or technical decision for your project memory.
        </p>
      </div>

      <Card style={{ maxWidth: 900, margin: '0 auto' }}>
        <CardHeader>
          <CardTitle className="text-lg">New Decision</CardTitle>
        </CardHeader>
        <CardContent>
          <DecisionForm />
        </CardContent>
      </Card>
    </div>
  )
}
