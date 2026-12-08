
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Truck,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ShoppingBag,
  Phone,
  Mail,
  MapPin,
  IndianRupee,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type Supplier = {
  id: number
  name: string
  mobile: string
  email: string
  address: string
}

type Product = {
  id: number
  name: string
  price: number
  quantity: number
}

type Purchase = {
  id: number
  supplierId: number
  supplierName: string
  product: string
  quantity: number
  purchasePrice: number
  total: number
  date: string
}



export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])

  useEffect(() => {
  const fetchSuppliers = async () => {
    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/suppliers')

      if (!response.ok) {
        throw new Error('Failed to load suppliers')
      }

      const data = await response.json()
      setSuppliers(data)
    } catch (error) {
      console.error('Fetch Suppliers Error:', error)
    }
  }

  fetchSuppliers()
}, [])

 const [products, setProducts] = useState<Product[]>([])

 useEffect(() => {
  const fetchProducts = async () => {
    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/products')

      if (!response.ok) {
        throw new Error('Failed to load products')
      }

      const data = await response.json()
      setProducts(data)
    } catch (error) {
      console.error('Fetch Products Error:', error)
    }
  }

  fetchProducts()
}, [])

  const [purchases, setPurchases] = useState<Purchase[]>([])

  useEffect(() => {
  const fetchPurchases = async () => {
    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/purchases')

      if (!response.ok) {
        throw new Error('Failed to load purchases')
      }

      const data = await response.json()
      setPurchases(data)
    } catch (error) {
      console.error('Fetch Purchases Error:', error)
    }
  }

  fetchPurchases()
}, [])

  const [showSupplierForm, setShowSupplierForm] = useState(false)
  const [showPurchaseForm, setShowPurchaseForm] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const [search, setSearch] = useState('')

  // Purchase History Filters
const [selectedSupplier, setSelectedSupplier] = useState('all')
const [selectedProduct, setSelectedProduct] = useState('all')
const [filterDate, setFilterDate] = useState('')

const [aiRestockLoading, setAiRestockLoading] = useState(false)
const [aiRestockResult, setAiRestockResult] = useState('')
const [aiRestockError, setAiRestockError] = useState('')

const [aiSupplierLoading, setAiSupplierLoading] = useState(false)
const [aiSupplierResult, setAiSupplierResult] = useState('')
const [aiSupplierError, setAiSupplierError] = useState('')


const [aiPurchaseLoading, setAiPurchaseLoading] = useState(false)
const [aiPurchaseResult, setAiPurchaseResult] = useState('')
const [aiPurchaseError, setAiPurchaseError] = useState('')


  // Purchase Analytics
const totalPurchaseAmount = purchases.reduce(
  (sum, purchase) => sum + purchase.total,
  0
)

const totalPurchaseOrders = purchases.length

const totalPurchaseQuantity = purchases.reduce(
  (sum, purchase) => sum + purchase.quantity,
  0
)

const averagePurchaseValue =
  totalPurchaseOrders > 0
    ? totalPurchaseAmount / totalPurchaseOrders
    : 0


    // Monthly Purchase Analytics
const monthlyPurchases = purchases.reduce((acc, purchase) => {
  const month = new Date(purchase.date).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  })

  acc[month] = (acc[month] || 0) + purchase.total

  return acc
}, {} as Record<string, number>)

const monthlyPurchaseData = Object.entries(monthlyPurchases).map(
  ([month, amount]) => ({
    month,
    amount,
  })
)

// Supplier-wise Purchase Analytics
const supplierPurchaseData = Object.values(
  purchases.reduce((acc, purchase) => {
    const id = purchase.supplierId

    if (!acc[id]) {
      acc[id] = {
        supplierId: id,
        supplierName: purchase.supplierName,
        totalAmount: 0,
        totalOrders: 0,
        totalQuantity: 0,
      }
    }

    acc[id].totalAmount += purchase.total
    acc[id].totalOrders += 1
    acc[id].totalQuantity += purchase.quantity

    return acc
  }, {} as Record<number, {
    supplierId: number
    supplierName: string
    totalAmount: number
    totalOrders: number
    totalQuantity: number
  }>)
)

// Filtered Purchase History
const filteredPurchases = purchases.filter(purchase => {
  const matchesSupplier =
    selectedSupplier === 'all' ||
    String(purchase.supplierId) === selectedSupplier

  const matchesProduct =
    selectedProduct === 'all' ||
    purchase.product === selectedProduct

  const matchesDate =
    !filterDate || purchase.date === filterDate

  return matchesSupplier && matchesProduct && matchesDate
})

// Smart Restocking Suggestions
const restockingSuggestions = products
  .filter(product => product.quantity < 10)
  .map(product => ({
    ...product,
    suggestedQuantity: Math.max(10 - product.quantity, 0),
    priority:
      product.quantity === 0
        ? 'Critical'
        : product.quantity <= 3
          ? 'High'
          : 'Medium',
  }))
  .sort((a, b) => a.quantity - b.quantity)


const handleAIRestock = async () => {
  setAiRestockLoading(true)
  setAiRestockError('')
  setAiRestockResult('')

  try {
    const salesResponse = await fetch(
  'http://https://vyapar-os-ai-backend.onrender.com/api/sales'
)

if (!salesResponse.ok) {
  throw new Error('Failed to load sales history.')
}

const salesHistory = await salesResponse.json()

    const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message:
          'Analyze my restockAnalysis and salesHistory. Give a prioritized smart restocking report. Suggest quantities only when sales history is sufficient. Never invent data.',
        businessData: {
          products,
          restockAnalysis: products.map(item => ({
            productName: item.name,
            currentStock: item.quantity,
            productPrice: item.price,
          })),
          salesForecastData: {
            salesHistory,
          },
        },
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'AI analysis failed.')
    }

    setAiRestockResult(data.reply || 'No AI report received.')
  } catch (error) {
    setAiRestockError(
      error instanceof Error ? error.message : 'Something went wrong.'
    )
  } finally {
    setAiRestockLoading(false)
  }
}

const handleAISupplierRecommendation = async () => {
  setAiSupplierLoading(true)
  setAiSupplierError('')
  setAiSupplierResult('')

  try {
    const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message:
          'Compare my suppliers using actual purchase history. Compare prices for the same products and recommend suitable suppliers only when enough data is available. Never invent information.',
        businessData: {
          suppliers,
          purchases,
          products,
        },
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Supplier analysis failed.')
    }

    setAiSupplierResult(data.reply || 'No recommendation received.')
  } catch (error) {
    setAiSupplierError(
      error instanceof Error ? error.message : 'Something went wrong.'
    )
  } finally {
    setAiSupplierLoading(false)
  }
}


const handleAIPurchaseIntelligence = async () => {
  setAiPurchaseLoading(true)
  setAiPurchaseError('')
  setAiPurchaseResult('')

  try {
    const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message:
          'Analyze my purchase records. Provide product-wise purchase cost analysis, supplier price comparisons for identical products, monthly purchase trends, unusual price changes only when historical records support them, and practical cost-saving suggestions. Clearly explain when data is insufficient. Never invent prices or records.',
        businessData: {
          suppliers,
          purchases,
          products,
          analytics: {
            totalPurchaseAmount,
            totalPurchaseOrders,
            totalPurchaseQuantity,
            averagePurchaseValue,
            monthlyPurchaseData,
            supplierPurchaseData,
          },
        },
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Purchase analysis failed.')
    }

    setAiPurchaseResult(
      data.reply || 'No purchase intelligence report received.'
    )
  } catch (error) {
    setAiPurchaseError(
      error instanceof Error
        ? error.message
        : 'Something went wrong.'
    )
  } finally {
    setAiPurchaseLoading(false)
  }
}


  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')

  const [supplierId, setSupplierId] = useState('')
  const [productName, setProductName] = useState('')
  const [purchaseQuantity, setPurchaseQuantity] = useState('')
  const [purchasePrice, setPurchasePrice] = useState('')



 

  const resetSupplierForm = () => {
    setName('')
    setMobile('')
    setEmail('')
    setAddress('')
    setEditingSupplier(null)
    setShowSupplierForm(false)
  }

 const saveSupplier = async () => {
  if (!name.trim() || !mobile.trim()) {
    alert('Please enter supplier name and mobile number.')
    return
  }

  try {
    const supplierData = {
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      address: address.trim(),
    }

    if (editingSupplier) {
      const response = await fetch(
        `http://https://vyapar-os-ai-backend.onrender.com/api/suppliers/${editingSupplier.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(supplierData),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update supplier')
      }

      const updatedSupplier = await response.json()

      setSuppliers(prev =>
        prev.map(supplier =>
          supplier.id === editingSupplier.id
            ? updatedSupplier
            : supplier
        )
      )
    } else {
      const response = await fetch(
        'http://https://vyapar-os-ai-backend.onrender.com/api/suppliers',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(supplierData),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to save supplier')
      }

      const newSupplier = await response.json()

      setSuppliers(prev => [...prev, newSupplier])
    }

    resetSupplierForm()
  } catch (error) {
    console.error('Save Supplier Error:', error)
    alert('Supplier save failed. Please try again.')
  }
}

  const startEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier)
    setName(supplier.name)
    setMobile(supplier.mobile)
    setEmail(supplier.email)
    setAddress(supplier.address)
    setShowSupplierForm(true)
  }

 const deleteSupplier = async (id: number) => {
  const confirmed = window.confirm(
    'Delete this supplier? Existing purchase history will remain.'
  )

  if (!confirmed) return

  try {
    const response = await fetch(
      `http://https://vyapar-os-ai-backend.onrender.com/api/suppliers/${id}`,
      {
        method: 'DELETE',
      }
    )

    if (!response.ok) {
      throw new Error('Failed to delete supplier')
    }

    setSuppliers(prev =>
      prev.filter(supplier => supplier.id !== id)
    )
  } catch (error) {
    console.error('Delete Supplier Error:', error)
    alert('Supplier delete failed. Please try again.')
  }
}
  const resetPurchaseForm = () => {
    setSupplierId('')
    setProductName('')
    setPurchaseQuantity('')
    setPurchasePrice('')
    setShowPurchaseForm(false)
  }

 const savePurchase = async () => {
  const quantity = Number(purchaseQuantity)
  const price = Number(purchasePrice)

  if (
    !supplierId ||
    !productName ||
    quantity <= 0 ||
    !Number.isInteger(quantity) ||
    price <= 0 ||
    !Number.isFinite(price)
  ) {
    alert('Please enter valid purchase details.')
    return
  }

  const selectedSupplier = suppliers.find(
    supplier => supplier.id === Number(supplierId)
  )

  const selectedProduct = products.find(
    product => product.name === productName
  )

  if (!selectedSupplier || !selectedProduct) {
    alert('Please select a valid supplier and product.')
    return
  }

  try {
    const response = await fetch(
      'http://https://vyapar-os-ai-backend.onrender.com/api/purchases',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          supplierId: selectedSupplier.id,
          product: selectedProduct.name,
          quantity,
          purchasePrice: price,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Purchase save failed')
    }

    setPurchases(prev => [data, ...prev])

    setProducts(prev =>
      prev.map(product =>
        product.id === selectedProduct.id
          ? {
              ...product,
              quantity: Number(product.quantity) + quantity,
            }
          : product
      )
    )

    resetPurchaseForm()

    alert('Purchase saved. Inventory stock updated successfully!')
  } catch (error) {
    console.error('Save Purchase Error:', error)
    alert(
      error instanceof Error
        ? error.message
        : 'Purchase save failed. Please try again.'
    )
  }
}

  const filteredSuppliers = suppliers.filter(supplier =>
    `${supplier.name} ${supplier.mobile} ${supplier.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const totalPurchases = purchases.reduce(
    (sum, purchase) => sum + purchase.total,
    0
  )

  const totalUnitsPurchased = purchases.reduce(
    (sum, purchase) => sum + purchase.quantity,
    0
  )

  return (
    <div className="min-h-screen bg-[#080d19] p-5 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-6xl"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Smart Supplier Management</h1>
            <p className="mt-2 text-slate-400">
              Manage suppliers, purchases and inventory in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                resetSupplierForm()
                setShowPurchaseForm(true)
              }}
              disabled={suppliers.length === 0 || products.length === 0}
              className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 font-medium hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ShoppingBag size={18} />
              Record Purchase
            </button>

            <button
              onClick={() => {
                resetSupplierForm()
                setShowSupplierForm(true)
              }}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 font-medium hover:bg-violet-500"
            >
              <Plus size={18} />
              Add Supplier
            </button>
          </div>
        </div>

        <div className="mb-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <Truck className="mb-3 text-violet-400" size={28} />
            <p className="text-sm text-slate-400">Total Suppliers</p>
            <h2 className="mt-2 text-3xl font-bold">{suppliers.length}</h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <ShoppingBag className="mb-3 text-cyan-400" size={28} />
            <p className="text-sm text-slate-400">Total Purchases</p>
            <h2 className="mt-2 text-3xl font-bold">{purchases.length}</h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <IndianRupee className="mb-3 text-emerald-400" size={28} />
            <p className="text-sm text-slate-400">Purchase Value</p>
            <h2 className="mt-2 text-3xl font-bold">
              ₹{totalPurchases.toLocaleString('en-IN')}
            </h2>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
  <ShoppingBag className="mb-3 text-orange-400" size={28} />
  <p className="text-sm text-slate-400">Total Purchase Quantity</p>
  <h2 className="mt-2 text-3xl font-bold">
    {totalPurchaseQuantity}
  </h2>
</div>

<div className="rounded-2xl border border-white/10 bg-white/5 p-5">
  <IndianRupee className="mb-3 text-pink-400" size={28} />
  <p className="text-sm text-slate-400">Average Purchase Value</p>
  <h2 className="mt-2 text-3xl font-bold">
    ₹{Math.round(averagePurchaseValue).toLocaleString('en-IN')}
  </h2>
</div>
        </div>

        {showSupplierForm && (
          <div className="mb-7 rounded-2xl border border-violet-500/30 bg-white/5 p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
              </h2>

              <button onClick={resetSupplierForm}>
                <X size={22} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Supplier Name *"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-violet-500"
              />

              <input
                value={mobile}
                onChange={e => setMobile(e.target.value)}
                placeholder="Mobile Number *"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-violet-500"
              />

              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email Address"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-violet-500"
              />

              <input
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Business Address"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-violet-500"
              />
            </div>

            <button
              onClick={saveSupplier}
              className="mt-5 rounded-xl bg-violet-600 px-6 py-3 font-medium hover:bg-violet-500"
            >
              {editingSupplier ? 'Update Supplier' : 'Save Supplier'}
            </button>
          </div>
        )}

        {showPurchaseForm && (
          <div className="mb-7 rounded-2xl border border-cyan-500/30 bg-white/5 p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Record New Purchase</h2>
              <button onClick={resetPurchaseForm}>
                <X size={22} />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <select
                value={supplierId}
                onChange={e => setSupplierId(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#111827] p-3 text-white outline-none"
              >
                <option value="">Select Supplier</option>
                {suppliers.map(supplier => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>

              <select
                value={productName}
                onChange={e => setProductName(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#111827] p-3 text-white outline-none"
              >
                <option value="">Select Product</option>
                {products.map(product => (
                  <option key={product.id} value={product.name}>
                    {product.name} (Current stock: {product.quantity})
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                step="1"
                value={purchaseQuantity}
                onChange={e => setPurchaseQuantity(e.target.value)}
                placeholder="Purchase Quantity"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              />

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={purchasePrice}
                onChange={e => setPurchasePrice(e.target.value)}
                placeholder="Purchase Price per Unit (₹)"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none"
              />
            </div>

            <p className="mt-4 text-sm text-slate-400">
              Total Purchase Value: ₹
              {(Number(purchaseQuantity || 0) *
                Number(purchasePrice || 0)).toLocaleString('en-IN')}
            </p>

            <button
              onClick={savePurchase}
              className="mt-5 rounded-xl bg-cyan-600 px-6 py-3 font-medium hover:bg-cyan-500"
            >
              Save Purchase & Update Stock
            </button>
          </div>
        )}

        <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <Search className="text-slate-400" size={20} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search suppliers..."
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="border-b border-white/10 p-5">
            <h2 className="text-xl font-semibold">Supplier Directory</h2>
          </div>

          {filteredSuppliers.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No suppliers found. Add your first supplier.
            </div>
          ) : (
            <div className="grid gap-4 p-5 md:grid-cols-2">
              {filteredSuppliers.map(supplier => (
                <div
                  key={supplier.id}
                  className="rounded-xl border border-white/10 bg-[#111827] p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-violet-500/10 p-3">
                        <Truck className="text-violet-400" size={23} />
                      </div>
                      <div>
                        <h3 className="font-semibold">{supplier.name}</h3>
                        <p className="text-xs text-slate-500">
                          Supplier ID: {supplier.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => startEdit(supplier)}
                        title="Edit Supplier"
                        className="text-blue-400 hover:text-blue-300"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => deleteSupplier(supplier.id)}
                        title="Delete Supplier"
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-sm text-slate-300">
                    <p className="flex items-center gap-2">
                      <Phone size={16} className="text-cyan-400" />
                      {supplier.mobile}
                    </p>

                    <p className="flex items-center gap-2">
                      <Mail size={16} className="text-cyan-400" />
                      {supplier.email || 'Email not provided'}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={16} className="text-cyan-400" />
                      {supplier.address || 'Address not provided'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

{/* AI Supplier Recommendation */}
<div className="mb-7 overflow-hidden rounded-2xl border border-purple-500/20 bg-white/5">
  <div className="border-b border-white/10 p-5">
    <h2 className="text-xl font-bold">
      ✨ AI Supplier Recommendation
    </h2>

    <p className="mt-1 text-sm text-slate-400">
      Compare suppliers using your actual purchase history
    </p>

    <button
      onClick={handleAISupplierRecommendation}
      disabled={aiSupplierLoading}
      className="mt-4 rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-500 disabled:opacity-50"
    >
      {aiSupplierLoading
        ? 'Analyzing Suppliers...'
        : '✨ Generate AI Supplier Report'}
    </button>
  </div>

  {aiSupplierError && (
    <div className="m-5 rounded-xl bg-red-500/10 p-4 text-red-300">
      {aiSupplierError}
    </div>
  )}

  {aiSupplierResult && (
    <div className="m-5 rounded-xl border border-purple-500/20 bg-purple-500/10 p-5">
      <h3 className="mb-3 font-bold text-purple-300">
        VYAPAR AI Supplier Report
      </h3>

      <div className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
        {aiSupplierResult}
      </div>
    </div>
  )}
</div>


{/* AI Purchase Intelligence */}
<div className="mb-7 overflow-hidden rounded-2xl border border-cyan-500/20 bg-white/5">
  <div className="border-b border-white/10 p-5">
    <h2 className="text-xl font-bold">
      🧠 AI Purchase Intelligence
    </h2>

    <p className="mt-1 text-sm text-slate-400">
      Analyze purchase costs, supplier prices and monthly trends
    </p>

    <button
      onClick={handleAIPurchaseIntelligence}
      disabled={aiPurchaseLoading}
      className="mt-4 rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50"
    >
      {aiPurchaseLoading
        ? 'Analyzing Purchases...'
        : '🧠 Generate AI Purchase Report'}
    </button>
  </div>

  {aiPurchaseError && (
    <div className="m-5 rounded-xl bg-red-500/10 p-4 text-red-300">
      {aiPurchaseError}
    </div>
  )}

  {aiPurchaseResult && (
    <div className="m-5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-5">
      <h3 className="mb-3 font-bold text-cyan-300">
        VYAPAR AI Purchase Intelligence Report
      </h3>

      <div className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
        {aiPurchaseResult}
      </div>
    </div>
  )}
</div>


        {/* Smart Restocking Suggestions */}
<div className="mb-7 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
  <div className="border-b border-white/10 p-5">
    <h2 className="text-xl font-bold">
      Smart Restocking Suggestions
    </h2>
    <p className="mt-1 text-sm text-slate-400">
      Products that need attention based on current stock
    </p>


<button
  onClick={handleAIRestock}
  disabled={aiRestockLoading}
  className="mt-4 rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
>
  {aiRestockLoading
    ? 'Analyzing Inventory...'
    : '✨ Generate AI Restocking Report'}
</button>

  </div>


{aiRestockError && (
  <div className="mx-5 mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
    {aiRestockError}
  </div>
)}

{aiRestockResult && (
  <div className="mx-5 mb-5 rounded-xl border border-purple-500/30 bg-purple-500/10 p-5">
    <h3 className="mb-3 text-lg font-bold text-purple-300">
      ✨ VYAPAR AI Restocking Report
    </h3>

    <div className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
      {aiRestockResult}
    </div>
  </div>
)}


  {restockingSuggestions.length === 0 ? (
    <p className="p-10 text-center text-slate-400">
      All products have sufficient stock.
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-white/5 text-sm text-slate-400">
          <tr>
            <th className="p-4">Product</th>
            <th className="p-4">Current Stock</th>
            <th className="p-4">Suggested Quantity</th>
            <th className="p-4">Priority</th>
          </tr>
        </thead>

        <tbody>
          {restockingSuggestions.map(product => (
            <tr
              key={product.id}
              className="border-t border-white/10"
            >
              <td className="p-4 font-medium">
                {product.name}
              </td>

              <td className="p-4">
                {product.quantity}
              </td>

              <td className="p-4 font-semibold text-violet-400">
                {product.suggestedQuantity}
              </td>

              <td className="p-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    product.priority === 'Critical'
                      ? 'bg-red-500/20 text-red-400'
                      : product.priority === 'High'
                        ? 'bg-orange-500/20 text-orange-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                  }`}
                >
                  {product.priority}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div> 

<div className="mb-7 rounded-2xl border border-white/10 bg-white/5 p-6">
  <h2 className="mb-5 text-xl font-bold">
    Monthly Purchase Analytics
  </h2>

  {monthlyPurchaseData.length === 0 ? (
    <p className="py-10 text-center text-slate-400">
      No purchase data available yet.
    </p>
  ) : (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={monthlyPurchaseData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="month" stroke="#94a3b8" />
          <YAxis
            stroke="#94a3b8"
            tickFormatter={(value) => `₹${value}`}
          />
          <Tooltip
            formatter={(value) => [
              `₹${Number(value).toLocaleString('en-IN')}`,
              'Purchase Amount',
            ]}
            contentStyle={{
              backgroundColor: '#111827',
              border: '1px solid #334155',
              borderRadius: '12px',
            }}
          />
          <Bar
            dataKey="amount"
            fill="#8b5cf6"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )}
</div>

{/* Supplier-wise Purchase Report */}
<div className="mb-7 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
  <div className="border-b border-white/10 p-5">
    <h2 className="text-xl font-bold">
      Supplier-wise Purchase Report
    </h2>
    <p className="mt-1 text-sm text-slate-400">
      Track purchase amount and orders by supplier
    </p>
  </div>

  {supplierPurchaseData.length === 0 ? (
    <p className="p-10 text-center text-slate-400">
      No supplier purchase data available yet.
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-white/5 text-sm text-slate-400">
          <tr>
            <th className="p-4">Supplier</th>
            <th className="p-4">Total Orders</th>
            <th className="p-4">Total Quantity</th>
            <th className="p-4">Total Purchase</th>
          </tr>
        </thead>

        <tbody>
          {supplierPurchaseData.map(supplier => (
            <tr
              key={supplier.supplierId}
              className="border-t border-white/10"
            >
              <td className="p-4 font-medium">
                {supplier.supplierName}
              </td>
              <td className="p-4">
                {supplier.totalOrders}
              </td>
              <td className="p-4">
                {supplier.totalQuantity}
              </td>
              <td className="p-4 font-semibold text-emerald-400">
                ₹{supplier.totalAmount.toLocaleString('en-IN')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
            <h2 className="text-xl font-semibold">Purchase History</h2>
            <p className="text-sm text-slate-400">
              {totalUnitsPurchased} units purchased
            </p>
          </div>
{/* Purchase History Filters */}
<div className="grid gap-4 border-b border-white/10 p-5 md:grid-cols-3">
  <div>
    <label className="mb-2 block text-sm text-slate-400">
      Filter by Supplier
    </label>
    <select
      value={selectedSupplier}
      onChange={e => setSelectedSupplier(e.target.value)}
      className="w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
    >
      <option value="all">All Suppliers</option>
      {suppliers.map(supplier => (
        <option key={supplier.id} value={String(supplier.id)}>
          {supplier.name}
        </option>
      ))}
    </select>
  </div>

  <div>
    <label className="mb-2 block text-sm text-slate-400">
      Filter by Product
    </label>
    <select
      value={selectedProduct}
      onChange={e => setSelectedProduct(e.target.value)}
      className="w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
    >
      <option value="all">All Products</option>
      {[...new Set(purchases.map(purchase => purchase.product))].map(product => (
        <option key={product} value={product}>
          {product}
        </option>
      ))}
    </select>
  </div>

  <div>
    <label className="mb-2 block text-sm text-slate-400">
      Filter by Date
    </label>
    <input
      type="date"
      value={filterDate}
      onChange={e => setFilterDate(e.target.value)}
      className="w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
    />
  </div>

  <button
    onClick={() => {
      setSelectedSupplier('all')
      setSelectedProduct('all')
      setFilterDate('')
    }}
    className="rounded-lg bg-violet-600 px-4 py-2 text-white hover:bg-violet-500 md:col-span-3"
  >
    Clear Filters
  </button>
</div>
          {purchases.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              No purchase records yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-sm text-slate-400">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Supplier</th>
                    <th className="p-4">Product</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Unit Price</th>
                    <th className="p-4">Total</th>
                  </tr>
                </thead>

                <tbody>
                    {filteredPurchases.length === 0 && (
  <tr>
    <td
      colSpan={6}
      className="p-8 text-center text-slate-400"
    >
      No purchases found for the selected filters.
    </td>
  </tr>
)}

                  {filteredPurchases.map(purchase => (
                    <tr key={purchase.id} className="border-t border-white/10">
                      <td className="p-4">{purchase.date}</td>
                      <td className="p-4">{purchase.supplierName}</td>
                      <td className="p-4">{purchase.product}</td>
                      <td className="p-4">{purchase.quantity}</td>
                      <td className="p-4">
                        ₹{purchase.purchasePrice.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4 font-semibold text-emerald-400">
                        ₹{purchase.total.toLocaleString('en-IN')}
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
