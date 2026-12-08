
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Sparkles,
  Brain,
  Loader2,
  UserCheck
} from 'lucide-react'

type Sale = {
  id: number
  customer: string
  product: string
  quantity: number
  amount: number
  date: string
}

export default function CustomerIntelligence() {
  const [loading, setLoading] = useState(false)
  const [aiResult, setAiResult] = useState('')
  const [error, setError] = useState('')

  const handleCustomerAnalysis = async () => {
    setLoading(true)
    setError('')
    setAiResult('')

    try {
      const salesResponse = await fetch(
  'http://https://vyapar-os-ai-backend.onrender.com/api/sales'
)

if (!salesResponse.ok) {
  throw new Error('Failed to load sales records.')
}

const sales: Sale[] = await salesResponse.json()

      if (!Array.isArray(sales) || sales.length === 0) {
        throw new Error('Please add some sales records first.')
      }

      const response = await fetch(
        'http://https://vyapar-os-ai-backend.onrender.com/api/chat',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `Analyze my customer purchase records.

Use only the supplied sales data. Do not invent figures.

Provide:
1. Total number of unique customers.
2. Customers ranked by total purchase amount.
3. Repeat customers based on multiple sales records.
4. Each customer's total orders and purchase amount.
5. Customers who may need attention.
6. Practical suggestions to improve customer retention.

If customer names are missing or data is insufficient, clearly explain this.
Do not treat different spellings as confirmed identical customers.`,
            businessData: {
              sales,
              totalOrders: sales.length,
              totalCustomers: new Set(
                sales
                  .map(sale => sale.customer?.trim().toLowerCase())
                  .filter(Boolean)
              ).size,
              totalRevenue: sales.reduce(
                (sum, sale) => sum + Number(sale.amount || 0),
                0
              ),
            },
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Customer analysis failed.')
      }

      setAiResult(data.reply || 'No AI report received.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#080d19] p-6 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-6xl"
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            AI Customer Intelligence
          </h1>
          <p className="mt-2 text-slate-400">
            Understand customer behavior and improve customer relationships.
          </p>
        </div>

        <div className="rounded-2xl border border-cyan-500/20 bg-white/5 p-6">
          <div className="flex items-center gap-3">
            <Brain className="text-cyan-400" size={32} />
            <div>
              <h2 className="text-xl font-bold">
                AI Customer Analysis
              </h2>
              <p className="text-sm text-slate-400">
                Analyze your actual customer purchase records.
              </p>
            </div>
          </div>

          <button
            onClick={handleCustomerAnalysis}
            disabled={loading}
            className="mt-6 flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-3 font-semibold hover:bg-cyan-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Analyzing Customers...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Customer Report
              </>
            )}
          </button>

          {error && (
            <div className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-300">
              {error}
            </div>
          )}

          {aiResult && (
            <div className="mt-6 rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-bold text-cyan-300">
                <UserCheck size={20} />
                AI Customer Intelligence Report
              </h3>

              <div className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
                {aiResult}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
