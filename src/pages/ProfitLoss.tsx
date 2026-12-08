
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  IndianRupee,
  Percent
} from 'lucide-react'

type Sale = {
  amount: number
}

type Expense = {
  amount: number
}

export default function ProfitLoss() {

      const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState('')
  const [aiError, setAiError] = useState('') 


 const [sales, setSales] = useState<Sale[]>([])
const [expenses, setExpenses] = useState<Expense[]>([])

useEffect(() => {
  const fetchData = async () => {
    try {
      const [salesRes, expensesRes] = await Promise.all([
        fetch('http://https://vyapar-os-ai-backend.onrender.com/api/sales'),
        fetch('http://https://vyapar-os-ai-backend.onrender.com/api/expenses')
      ])

      if (!salesRes.ok || !expensesRes.ok) {
        throw new Error('Failed to load financial records')
      }

      const salesData = await salesRes.json()
      const expensesData = await expensesRes.json()

      setSales(salesData)
      setExpenses(expensesData)
    } catch (error) {
      console.error('Profit & Loss Data Error:', error)
    }
  }

  fetchData()
}, [])

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + Number(sale.amount || 0), 0
  )

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0), 0
  )

  const netProfit = totalRevenue - totalExpenses

  const profitMargin = totalRevenue > 0
    ? (netProfit / totalRevenue) * 100
    : 0

  const stats = [
    {
      title: 'Total Revenue',
      value: totalRevenue,
      icon: TrendingUp,
      color: 'text-emerald-400'
    },
    {
      title: 'Total Expenses',
      value: totalExpenses,
      icon: Wallet,
      color: 'text-amber-400'
    },
    {
      title: netProfit >= 0 ? 'Net Profit' : 'Net Loss',
      value: Math.abs(netProfit),
      icon: netProfit >= 0 ? IndianRupee : TrendingDown,
      color: netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'
    }
  ]


  const handleAIProfitAnalysis = async () => {
    setAiLoading(true)
    setAiError('')
    setAiResult('')

    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message:
            'Analyze my business profit and loss using the actual sales and expense records. Explain total revenue, expenses, net profit or loss, profit margin, financial trends and practical ways to improve profitability. Do not invent data. Clearly mention if records are insufficient.',
          businessData: {
            sales,
            expenses,
            financialSummary: {
              totalRevenue,
              totalExpenses,
              netProfit,
              profitMargin,
            },
          },
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'AI analysis failed.')
      }

      setAiResult(data.reply || 'No AI report received.')
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : 'Something went wrong.'
      )
    } finally {
      setAiLoading(false)
    }
  }


  return (
    <div className="min-h-screen bg-[#080d19] p-5 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-6xl"
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Profit & Loss Analysis</h1>
          <p className="mt-2 text-slate-400">
            Your business financial performance based on saved records.
          </p>
        </div>

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          {stats.map((stat, index) => {
            const Icon = stat.icon

            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <Icon className={`mb-4 ${stat.color}`} size={30} />
                <p className="text-slate-400">{stat.title}</p>
                <h2 className="mt-2 text-3xl font-bold">
                  ₹{stat.value.toLocaleString('en-IN')}
                </h2>
              </motion.div>
            )
          })}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center gap-3">
              <Percent className="text-violet-400" size={28} />
              <h2 className="text-xl font-semibold">Profit Margin</h2>
            </div>

            <h3 className="mt-5 text-4xl font-bold">
              {profitMargin.toFixed(1)}%
            </h3>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-violet-500"
                style={{
                  width: `${Math.min(Math.max(profitMargin, 0), 100)}%`
                }}
              />
            </div>

            <p className="mt-3 text-sm text-slate-400">
              Net profit divided by total revenue.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold">Financial Summary</h2>

            <div className="mt-5 flex justify-between border-b border-white/10 py-4">
              <span className="text-slate-400">Revenue</span>
              <span>₹{totalRevenue.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between border-b border-white/10 py-4">
              <span className="text-slate-400">Expenses</span>
              <span>₹{totalExpenses.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-4 font-semibold">
              <span>{netProfit >= 0 ? 'Net Profit' : 'Net Loss'}</span>
              <span className={netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                ₹{Math.abs(netProfit).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* AI Profit & Loss Intelligence */}
        <div className="mt-7 rounded-2xl border border-purple-500/20 bg-white/5 p-6">
          <h2 className="text-xl font-bold">
            ✨ AI Profit & Loss Intelligence
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Analyze your business revenue, expenses and profitability.
          </p>

          <button
            onClick={handleAIProfitAnalysis}
            disabled={aiLoading}
            className="mt-5 rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
          >
            {aiLoading ? 'Analyzing Business...' : '✨ Generate AI Profit Report'}
          </button>

          {aiError && (
            <div className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-300">
              {aiError}
            </div>
          )}

          {aiResult && (
            <div className="mt-5 rounded-xl border border-purple-500/20 bg-purple-500/10 p-5">
              <h3 className="mb-3 font-bold text-purple-300">
                VYAPAR AI Financial Report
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
