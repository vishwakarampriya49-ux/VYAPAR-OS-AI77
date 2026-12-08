
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp,
  Sparkles,
  Brain,
  Loader2
} from 'lucide-react'

type Sale = {
  id: number
  customer: string
  product: string
  quantity: number
  amount: number
  date: string
}

export default function SalesPrediction() {
  const [loading, setLoading] = useState(false)
  const [aiResult, setAiResult] = useState('')
  const [error, setError] = useState('')

  const handleSalesPrediction = async () => {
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
            message: `Analyze my historical sales and provide a sales forecast.

Use only the supplied records. Do not invent figures or dates.

Explain:
1. Historical sales performance.
2. Best-selling products based on available records.
3. Sales trends that can actually be identified.
4. A cautious future sales outlook.
5. Practical suggestions to improve sales.

Clearly explain that predictions are estimates, not guarantees. If the records are insufficient, say so.`,
            businessData: {
              sales,
              totalOrders: sales.length,
              totalRevenue: sales.reduce(
                (sum, sale) => sum + Number(sale.amount || 0),
                0
              ),
              totalQuantity: sales.reduce(
                (sum, sale) => sum + Number(sale.quantity || 0),
                0
              ),
            },
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'AI prediction failed.')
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
            Smart AI Sales Prediction
          </h1>
          <p className="mt-2 text-slate-400">
            Understand sales trends and get AI-powered business insights.
          </p>
        </div>

        <div className="rounded-2xl border border-purple-500/20 bg-white/5 p-6">
          <div className="flex items-center gap-3">
            <Brain className="text-purple-400" size={32} />
            <div>
              <h2 className="text-xl font-bold">
                AI Sales Intelligence
              </h2>
              <p className="text-sm text-slate-400">
                Analyze your actual sales records.
              </p>
            </div>
          </div>

          <button
            onClick={handleSalesPrediction}
            disabled={loading}
            className="mt-6 flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 font-semibold hover:bg-purple-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Analyzing Sales...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate AI Sales Forecast
              </>
            )}
          </button>

          {error && (
            <div className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-300">
              {error}
            </div>
          )}

          {aiResult && (
            <div className="mt-6 rounded-xl border border-purple-500/20 bg-purple-500/10 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-bold text-purple-300">
                <TrendingUp size={20} />
                AI Sales Prediction Report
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
