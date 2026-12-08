
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Wallet,
  Plus,
  Trash2,
  X,
  TrendingDown
} from 'lucide-react'

type Expense = {
  id: number
  title: string
  category: string
  amount: number
  date: string
}

export default function Expenses() {
const [expenses, setExpenses] = useState<Expense[]>([])

useEffect(() => {
  const loadExpenses = async () => {
    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/expenses')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Expenses load failed')
      }

      setExpenses(data)
    } catch (error) {
      console.error('Expenses Fetch Error:', error)
      alert('Expenses load nahi ho paayi. Backend check karo.')
    }
  }

  loadExpenses()
}, [])
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Other')
  const [amount, setAmount] = useState('')

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount, 0
  )

const addExpense = async () => {
  if (
    !title.trim() ||
    !amount ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) <= 0
  ) {
    alert('Please enter valid expense details')
    return
  }

  try {
    const expenseData = {
      title: title.trim(),
      category,
      amount: Number(amount),
      date: new Date().toLocaleDateString('en-IN')
    }

    const response = await fetch(
      'http://https://vyapar-os-ai-backend.onrender.com/api/expenses',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(expenseData)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Expense save failed')
    }

    setExpenses(prev => [...prev, data])
    setTitle('')
    setCategory('Other')
    setAmount('')
    setShowForm(false)

    alert('Expense saved successfully!')

  } catch (error) {
    console.error('Expense Save Error:', error)
    alert(error instanceof Error ? error.message : 'Expense save failed')
  }
}

  const deleteExpense = async (id: number) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this expense?'
  )

  if (!confirmed) return

  try {
    const response = await fetch(
      `http://https://vyapar-os-ai-backend.onrender.com/api/expenses/${id}`,
      {
        method: 'DELETE'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Expense delete failed')
    }

    setExpenses(prev =>
      prev.filter(expense => expense.id !== id)
    )

    alert('Expense deleted successfully!')

  } catch (error) {
    console.error('Expense Delete Error:', error)
    alert(error instanceof Error ? error.message : 'Expense delete failed')
  }
}

  return (
    <div className="min-h-screen bg-[#080d19] p-5 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-6xl"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Expenses Management</h1>
            <p className="mt-2 text-slate-400">
              Track and manage your business expenses.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 hover:bg-violet-500"
          >
            <Plus size={19} />
            Add Expense
          </button>
        </div>

        <div className="mb-8 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Wallet className="mb-4 text-violet-400" size={30} />
            <p className="text-slate-400">Total Expenses</p>
            <h2 className="mt-2 text-3xl font-bold">
              ₹{totalExpenses.toLocaleString('en-IN')}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <TrendingDown className="mb-4 text-amber-400" size={30} />
            <p className="text-slate-400">Total Records</p>
            <h2 className="mt-2 text-3xl font-bold">
              {expenses.length}
            </h2>
          </div>
        </div>

        {showForm && (
          <div className="mb-6 rounded-2xl border border-violet-500/30 bg-white/5 p-6">
            <div className="mb-5 flex justify-between">
              <h2 className="text-xl font-semibold">Add New Expense</h2>
              <button onClick={() => setShowForm(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Expense Name"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              />

              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              >
                <option>Other</option>
                <option>Rent</option>
                <option>Salary</option>
                <option>Inventory</option>
                <option>Transport</option>
                <option>Marketing</option>
                <option>Utilities</option>
              </select>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              />
            </div>

            <button
              onClick={addExpense}
              className="mt-5 rounded-xl bg-violet-600 px-6 py-3 hover:bg-violet-500"
            >
              Save Expense
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="border-b border-white/10 p-5">
            <h2 className="text-xl font-semibold">Expense History</h2>
          </div>

          {expenses.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No expenses recorded yet. Click Add Expense to get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-sm text-slate-400">
                  <tr>
                    <th className="p-4">Expense</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {expenses.map(expense => (
                    <tr key={expense.id} className="border-t border-white/10">
                      <td className="p-4 font-medium">{expense.title}</td>
                      <td className="p-4">{expense.category}</td>
                      <td className="p-4 font-semibold">
                        ₹{expense.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4">{expense.date}</td>
                      <td className="p-4">
                        <button
                          onClick={() => deleteExpense(expense.id)}
                          className="text-red-400 hover:text-red-300"
                          title="Delete Expense"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
