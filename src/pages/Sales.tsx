
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  Plus,
  Trash2,
  X
} from 'lucide-react'

type Sale = {
  id: number
  customer: string
  product: string
  quantity: number
  amount: number
  date: string
}

export default function Sales() {
 const [sales, setSales] = useState<Sale[]>([])

useEffect(() => {
  const loadSales = async () => {
    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/sales')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Sales load failed')
      }

      setSales(data)
    } catch (error) {
      console.error('Sales Fetch Error:', error)
      alert('Sales load nahi ho paayi. Backend check karo.')
    }
  }

  loadSales()
}, [])
  const [showForm, setShowForm] = useState(false)

  const [customer, setCustomer] = useState('')
  const [product, setProduct] = useState('')
  const [amount, setAmount] = useState('')
  const [quantity, setQuantity] = useState('1')

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0)


const addSale = async () => {
  const saleQuantity = Number(quantity)
  const saleAmount = Number(amount)

  if (
    !customer.trim() ||
    !product.trim() ||
    !Number.isInteger(saleQuantity) ||
    saleQuantity <= 0 ||
    !Number.isFinite(saleAmount) ||
    saleAmount <= 0
  ) {
    alert('Please enter valid sale details')
    return
  }

  try {
    const saleData = {
      customer: customer.trim(),
      product: product.trim(),
      quantity: saleQuantity,
      amount: saleAmount
    }

    const response = await fetch(
      'http://https://vyapar-os-ai-backend.onrender.com/api/sales',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(saleData)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Sale save failed')
    }

    setSales(prev => [...prev, data])

    setCustomer('')
    setProduct('')
    setAmount('')
    setQuantity('1')
    setShowForm(false)

    alert('Sale saved and inventory stock updated!')

  } catch (error) {
    console.error('Sale Save Error:', error)
    alert(error instanceof Error ? error.message : 'Sale save failed')
  }
}



const deleteSale = async (id: number) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this sale?'
  )

  if (!confirmed) return

  try {
    const response = await fetch(
      `http://https://vyapar-os-ai-backend.onrender.com/api/sales/${id}`,
      {
        method: 'DELETE'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Sale delete failed')
    }

    setSales(prev => prev.filter(sale => sale.id !== id))

    alert('Sale deleted and stock restored!')

  } catch (error) {
    console.error('Sale Delete Error:', error)
    alert(error instanceof Error ? error.message : 'Sale delete failed')
  }
}


  return (
    <div className="min-h-screen bg-[#080d19] p-6 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-6xl"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Sales Management</h1>
            <p className="mt-2 text-slate-400">
              Track your business sales and revenue.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 hover:bg-violet-500"
          >
            <Plus size={19} />
            Add New Sale
          </button>
        </div>

        <div className="mb-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <IndianRupee className="mb-4 text-emerald-400" size={28} />
            <p className="text-slate-400">Total Revenue</p>
            <h2 className="mt-2 text-3xl font-bold">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <ShoppingCart className="mb-4 text-violet-400" size={28} />
            <p className="text-slate-400">Total Orders</p>
            <h2 className="mt-2 text-3xl font-bold">{sales.length}</h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <TrendingUp className="mb-4 text-blue-400" size={28} />
            <p className="text-slate-400">Average Sale</p>
            <h2 className="mt-2 text-3xl font-bold">
              ₹{sales.length
                ? Math.round(totalRevenue / sales.length).toLocaleString('en-IN')
                : 0}
            </h2>
          </div>
        </div>

        {showForm && (
          <div className="mb-6 rounded-2xl border border-violet-500/30 bg-white/5 p-6">
            <div className="mb-5 flex justify-between">
              <h2 className="text-xl font-semibold">Add New Sale</h2>
              <button onClick={() => setShowForm(false)}>
                <X size={22} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <input
                value={customer}
                onChange={e => setCustomer(e.target.value)}
                placeholder="Customer Name"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              />

              <input
                value={product}
                onChange={e => setProduct(e.target.value)}
                placeholder="Product Name"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              />
<input
  type="number"
  min="1"
  step="1"
  value={quantity}
  onChange={e => setQuantity(e.target.value)}
  placeholder="Quantity"
  className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
/>
              <input
                type="number"
                min="0.01"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Sale Amount (₹)"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              />
            </div>

            <button
              onClick={addSale}
              className="mt-5 rounded-xl bg-violet-600 px-6 py-3 hover:bg-violet-500"
            >
              Save Sale
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="border-b border-white/10 p-5">
            <h2 className="text-xl font-semibold">Sales History</h2>
          </div>

          {sales.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No sales recorded yet. Click Add New Sale to get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-sm text-slate-400">
                  <tr>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Product</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map(sale => (
                    <tr key={sale.id} className="border-t border-white/10">
                      <td className="p-4">{sale.customer}</td>
                      <td className="p-4">{sale.product}</td>
                      <td className="p-4">{sale.quantity || 1}</td>
                      <td className="p-4 font-semibold">
                        ₹{sale.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4">{sale.date}</td>
                      <td className="p-4">
                        <button
                          onClick={() => deleteSale(sale.id)}
                          className="text-red-400"
                          title="Delete Sale"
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
