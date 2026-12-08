import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Truck,
  Bot,
  
  Settings,
  Bell,
  Search,
  TrendingUp,
  Wallet,
  ShoppingCart,
  Users,
  ArrowUpRight,
  MoreHorizontal,
  Menu,
  X,
  Sparkles,
  ChevronDown,
  CircleHelp,
  FileText,
} from 'lucide-react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import { motion } from 'framer-motion'


const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Products', icon: Package, path: '/products' },
  { name: 'Sales', icon: ShoppingCart, path: '/sales' },
  { name: 'AI Sales Prediction', icon: TrendingUp, path: '/sales-prediction' },
  { name: 'AI Customer Intelligence', icon: Users, path: '/customer-intelligence' },
  { name: 'Expenses', icon: Wallet, path: '/expenses' },
  { name: 'Profit & Loss', icon: TrendingUp, path: '/profit-loss' },
  { name: 'AI Assistant', icon: Bot, path: '/ai-assistant' },
  { name: 'About', icon: CircleHelp, path: '/about' },
  {
  name: 'Invoice',
  icon: FileText,
  path: '/invoice'
},
{
  name: 'Suppliers',
  icon: Truck,
  path: '/suppliers'
},
]




type Transaction = {
  id: number
  customer: string
  product: string
  amount: number
}


function App() {

 const [businessName] = useState(
  localStorage.getItem('businessName') || 'Business Owner'
)


  const [savedSales, setSavedSales] = useState<any[]>([])
const [savedExpenses, setSavedExpenses] = useState<any[]>([])
const [savedProducts, setSavedProducts] = useState<any[]>([])

useEffect(() => {
  const loadDashboardData = async () => {
    try {
      const [salesRes, expensesRes, productsRes] = await Promise.all([
        fetch('http://https://vyapar-os-ai-backend.onrender.com/api/sales'),
        fetch('http://https://vyapar-os-ai-backend.onrender.com/api/expenses'),
        fetch('http://https://vyapar-os-ai-backend.onrender.com/api/products')
      ])

      if (!salesRes.ok || !expensesRes.ok || !productsRes.ok) {
        throw new Error('Failed to load dashboard data')
      }

      const [sales, expenses, products] = await Promise.all([
        salesRes.json(),
        expensesRes.json(),
        productsRes.json()
      ])

      setSavedSales(sales)
      setSavedExpenses(expenses)
      setSavedProducts(products)
    } catch (error) {
      console.error('Dashboard Data Error:', error)
    }
  }

  loadDashboardData()
}, [])


    const [healthData, setHealthData] = useState<any>(null)
  const [healthLoading, setHealthLoading] = useState(false)
  const [healthError, setHealthError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [search, setSearch] = useState('')

  const navigate = useNavigate()
  const location = useLocation()

  const activePage =
    navigation.find((item) => item.path === location.pathname)?.name || 'Dashboard'




 const lowStockProducts = savedProducts.filter(
  (product: any) =>
    Number(product.quantity) > 0 &&
    Number(product.quantity) < 10
)

const outOfStockProducts = savedProducts.filter(
  (product: any) => Number(product.quantity) === 0
)

  const salesData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))

    const daySales = savedSales.filter(
      (sale: { date?: string; amount?: number }) => {
        if (!sale.date) return false

        let saleDate: Date

        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(sale.date)) {
          const [day, month, year] = sale.date.split('/')
          saleDate = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
          )
        } else {
          saleDate = new Date(sale.date)
        }

        return (
          !isNaN(saleDate.getTime()) &&
          saleDate.toDateString() === date.toDateString()
        )
      }
    )

    return {
      day: date.toLocaleDateString('en-IN', {
        weekday: 'short',
      }),
      sales: daySales.reduce(
        (sum: number, sale: { amount?: number }) =>
          sum + Number(sale.amount || 0),
        0
      ),
    }
  })

  const totalRevenue = savedSales.reduce(
    (sum: number, sale: { amount: number }) =>
      sum + Number(sale.amount || 0),
    0
  )
   const currentDate = new Date()

const currentMonthSales = savedSales.filter((sale: any) => {
  const saleDate = new Date(sale.date)

  return (
    saleDate.getMonth() === currentDate.getMonth() &&
    saleDate.getFullYear() === currentDate.getFullYear()
  )
})

const previousMonthDate = new Date(
  currentDate.getFullYear(),
  currentDate.getMonth() - 1,
  1
)

const previousMonthSales = savedSales.filter((sale: any) => {
  const saleDate = new Date(sale.date)

  return (
    saleDate.getMonth() === previousMonthDate.getMonth() &&
    saleDate.getFullYear() === previousMonthDate.getFullYear()
  )
})

const currentMonthRevenue = currentMonthSales.reduce(
  (sum: number, sale: any) =>
    sum + Number(sale.amount || 0),
  0
)

const previousMonthRevenue = previousMonthSales.reduce(
  (sum: number, sale: any) =>
    sum + Number(sale.amount || 0),
  0
)

const salesGrowth =
  previousMonthRevenue > 0
    ? ((currentMonthRevenue - previousMonthRevenue) /
        previousMonthRevenue) * 100
    : null
  const analyzeBusinessHealth = async () => {
  setHealthLoading(true)
  setHealthError('')
  setHealthData(null)

  try {
    const totalExpenses = savedExpenses.reduce(
      (sum: number, expense: { amount: number }) =>
        sum + Number(expense.amount || 0),
      0
    )

    const businessData = {
      summary: {
        totalRevenue,
        totalExpenses,
        estimatedProfit: totalRevenue - totalExpenses,
        totalOrders: savedSales.length,
        totalProducts: savedProducts.length,
      },
      sales: savedSales,
      expenses: savedExpenses,
      products: savedProducts.map((product: any) => ({
        name: product.name,
        price: Number(product.price || 0),
        quantity: Number(product.quantity || 0),
      })),
    }

    const response = await fetch(
      'http://https://vyapar-os-ai-backend.onrender.com/api/business-health',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ businessData }),
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || 'Analysis failed.')
    }

    setHealthData(result)

  } catch (error) {
    setHealthError(
      error instanceof Error
        ? error.message
        : 'Something went wrong.'
    )
  } finally {
    setHealthLoading(false)
  }
}

  const totalExpenses = savedExpenses.reduce(
    (sum: number, expense: { amount: number }) =>
      sum + Number(expense.amount || 0),
    0
  )

  const netProfit = totalRevenue - totalExpenses
  const totalOrders = savedSales.length
  const totalCustomers = new Set(
  savedSales
    .map((sale: { customer?: string }) =>
      sale.customer?.trim().toLowerCase()
    )
    .filter(Boolean)
).size
 const transactions: Transaction[] = savedSales.map(
  (
    sale: {
      customer: string
      product: string
      amount: number
    },
    index: number
  ) => ({
    id: index,
    customer: sale.customer || 'Unknown Customer',
    product: sale.product || 'Unknown Product',
    amount: Number(sale.amount || 0),
  })
)
  const stats = [
  {
    title: 'Total Revenue',
value: `₹${totalRevenue.toLocaleString('en-IN')}`,
change:
  salesGrowth === null
    ? 'No previous month data'
    : `${salesGrowth >= 0 ? '+' : ''}${salesGrowth.toFixed(1)}% vs last month`,
positive: salesGrowth !== null && salesGrowth >= 0,
  },
  {
    title: 'Total Orders',
value: totalOrders.toLocaleString('en-IN'),
change: `${totalOrders} total orders`,
positive: true,
    icon: ShoppingCart,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
  },
  {
    title: 'Total Customers',
value: totalCustomers.toLocaleString('en-IN'),
change: `${totalCustomers} recorded customers`,
positive: true,
    icon: Users,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  {
    title: 'Net Profit',
value: `₹${netProfit.toLocaleString('en-IN')}`,
change: 'Estimated profit',
positive: netProfit >= 0,
    icon: TrendingUp,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
  },
]

  return (
    <div className="min-h-screen bg-[#080D19] text-slate-100">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 z-50 flex flex h-screen max-h-screen w-[260px] flex-col overflow-y-hidden border-r border-white/[0.07] bg-[#0C1220] p-5 transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>

        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-600 p-2.5">
              <Sparkles size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wide">
                VYAPAR <span className="text-violet-400">OS</span>
              </h1>
              <p className="text-[10px] tracking-widest text-slate-500">
                INTELLIGENCE PLATFORM
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 lg:hidden"
            aria-label="Close navigation"
          >
            <X />
          </button>
        </div>

        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-slate-500">
          Workspace
        </p>

        <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto">
     
{navigation.map((item) => {
  const Icon = item.icon
  const active = location.pathname === item.path

  return (
    <button
      key={item.name}
      onClick={() => {
        navigate(item.path)
        setSidebarOpen(false)
      }}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
        active
          ? 'bg-violet-600/15 text-violet-300'
          : 'text-slate-400 hover:bg-white/5 hover:text-white'
      }`}
    >
      <Icon size={19} />
      {item.name}

      {active && (
        <span className="ml-auto h-2 w-2 rounded-full bg-violet-400" />
      )}
    </button>
  )
})}

        </nav>

     <div className="relative mb-5">

  {profileMenuOpen && (
    <div className="absolute bottom-full left-0 right-0 z-50 mb-3 rounded-2xl border border-violet-400/20 bg-[#151D2E] p-3 shadow-xl">

      <button
        onClick={() => {
          setProfileMenuOpen(false)
          navigate('/settings')
        }}
        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/10"
      >
        <Settings size={19} />
        Settings
      </button>

    </div>
  )}

  <button
    type="button"
    onClick={() => setProfileMenuOpen(prev => !prev)}
    className="flex w-full cursor-pointer items-center gap-3 border-t border-white/[0.07] pt-5 text-left"
  >
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 font-bold">
      V
    </div>

    <div>
  <p className="text-sm font-semibold">{businessName}</p>
  <p className="text-xs text-slate-500">Free Workspace</p>
</div>

    <MoreHorizontal className="ml-auto text-slate-500" size={20} />
  </button>

</div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-[260px]">

        {/* Navbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#080D19]/90 px-5 backdrop-blur-xl md:px-8">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-300 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu />
            </button>

            <div>
              <h2 className="text-lg font-bold">{activePage}</h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Welcome to your business workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 md:flex">
              <Search size={16} className="text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                aria-label="Search dashboard"
                className="w-28 bg-transparent text-sm outline-none placeholder:text-slate-600"
              />
            </div>

            <button
              aria-label="Notifications"
              className="relative rounded-xl border border-white/10 p-2.5 text-slate-400 hover:bg-white/5"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-500" />
            </button>

            <div className="hidden items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300 sm:flex">
              This Week <ChevronDown size={14} />
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Welcome */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex flex-col justify-between gap-5 rounded-2xl border border-violet-400/15 bg-gradient-to-r from-violet-600/15 via-[#17152D] to-cyan-600/10 p-6 md:flex-row md:items-center md:p-8"
          >
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-medium text-violet-300">
                <Sparkles size={15} />
                YOUR BUSINESS COMMAND CENTER
              </div>

              <h2 className="text-2xl font-bold md:text-3xl">
               Good Morning, {businessName}!
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                Monitor your business performance, discover insights
                and make smarter decisions with VYAPAR OS AI.
              </p>
            </div>

            <button
              onClick={() => navigate('/ai-assistant')}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
            >
              <Sparkles size={17} />
              Explore AI
              <ArrowUpRight size={16} />
            </button>
          </motion.section>
        {/* AI Business Health Score */}
<section className="mb-8 rounded-2xl border border-violet-400/20 bg-gradient-to-br from-[#17142B] to-[#0D1422] p-6">

  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

    <div>
      <div className="mb-2 flex items-center gap-2 text-violet-400">
        <Sparkles size={20} />
        <span className="text-sm font-semibold">
          AI BUSINESS HEALTH SCORE
        </span>
      </div>

      <h3 className="text-xl font-bold text-white">
        Your Business Health
      </h3>

      <p className="mt-2 text-sm text-slate-400">
        Get an AI-powered analysis of your sales, profit and inventory.
      </p>
    </div>

    <button
      onClick={analyzeBusinessHealth}
      disabled={healthLoading}
      className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Sparkles size={17} />
      {healthLoading ? 'Analyzing...' : 'Analyze Business Health'}
    </button>

  </div>

  {healthError && (
    <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
      {healthError}
    </p>
  )}

  {healthData && (
    <div className="mt-6 border-t border-white/10 pt-6">

      <div className="flex flex-wrap items-center gap-5">

        <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-violet-400">
          <span className="text-3xl font-bold text-white">
            {healthData.score}
          </span>
          <span className="text-xs text-slate-400">/ 100</span>
        </div>

        <div>
          <h4 className="text-xl font-bold text-white">
            {healthData.status}
          </h4>
          <p className="mt-1 text-sm text-slate-400">
            AI-generated indicative estimate
          </p>
        </div>

      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">

        {[
          ['Revenue Health', healthData.revenueHealth],
          ['Profitability', healthData.profitabilityHealth],
          ['Inventory Health', healthData.inventoryHealth],
          ['Sales Performance', healthData.salesPerformance],
        ].map(([title, description]) => (
          <div key={title} className="rounded-xl bg-white/[0.04] p-4">
            <h5 className="mb-2 text-sm font-semibold text-violet-300">
              {title}
            </h5>
            <p className="text-sm leading-6 text-slate-300">
              {description}
            </p>
          </div>
        ))}

      </div>

      <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
        <h5 className="mb-2 text-sm font-semibold text-amber-400">
          Top Business Risk
        </h5>
        <p className="text-sm text-slate-300">
          {healthData.topRisk}
        </p>
      </div>

      <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4">
        <h5 className="mb-2 text-sm font-semibold text-emerald-400">
          AI Recommendation
        </h5>
        <p className="text-sm text-slate-300">
          {healthData.recommendation}
        </p>
      </div>

    </div>
  )}

</section>
{/* Out of Stock Alert */}
{outOfStockProducts.length > 0 && (
  <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
    <div className="flex items-center gap-3">
      <Package className="text-red-400" size={22} />
      <div>
        <h3 className="font-semibold text-red-400">
          Out of Stock Alert
        </h3>
        <p className="text-sm text-slate-300">
          {outOfStockProducts.length} product(s) are completely out of stock.
        </p>
      </div>
    </div>

    <div className="mt-3 flex flex-wrap gap-2">
      {outOfStockProducts.map((product: any) => (
        <span
          key={product.id}
          className="rounded-lg bg-red-500/10 px-3 py-1 text-sm text-red-300"
        >
          {product.name}
        </span>
      ))}
    </div>
  </div>
)}
{/* Low Stock Alert */}
{lowStockProducts.length > 0 && (
  <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
    <div className="flex items-center gap-3">
      <Package className="text-amber-400" size={22} />
      <div>
        <h3 className="font-semibold text-amber-400">
          Low Stock Alert
        </h3>
        <p className="text-sm text-slate-300">
          {lowStockProducts.length} product(s) have less than 10 units in stock.
        </p>
      </div>
    </div>

    <div className="mt-3 flex flex-wrap gap-2">
      {lowStockProducts.map((product: any) => (
        <span
          key={product.id}
          className="rounded-lg bg-amber-500/10 px-3 py-1 text-sm text-amber-300"
        >
          {product.name} — {product.quantity} units
        </span>
      ))}
    </div>
  </div>
)}
          {/* Stats */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon ?? Wallet

              return (
                <motion.article
                  key={stat.title}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5 transition hover:border-violet-400/30"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm text-slate-400">{stat.title}</span>
                    <div className={`rounded-xl p-2.5 ${stat.bg} ${stat.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold tracking-tight">
                    {stat.value}
                  </h3>

                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <TrendingUp size={14} />
                      {stat.change}
                    </span>
                    <span className="text-slate-500">vs last period</span>
                  </div>
                </motion.article>
              )
            })}
          </section>

          {/* Charts and AI Insights */}
          <section className="mb-8 grid gap-5 xl:grid-cols-3">

            <div className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5 xl:col-span-2 md:p-6">
              <div className="mb-7 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Sales Overview</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Weekly sales performance
                  </p>
                </div>
                <button
                  aria-label="More chart options"
                  className="text-slate-500 hover:text-white"
                >
                  <MoreHorizontal />
                </button>
              </div>

              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
             <AreaChart data={salesData}>
  <defs>
    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.35} />
      <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
    </linearGradient>
  </defs>

  <CartesianGrid stroke="#ffffff0d" vertical={false} />

  <XAxis
    dataKey="day"
    stroke="#64748b"
    tickLine={false}
    axisLine={false}
    fontSize={12}
  />

  <YAxis
    stroke="#64748b"
    tickLine={false}
    axisLine={false}
    fontSize={11}
    tickFormatter={(value) => `${value / 1000}k`}
  />

 <Tooltip
  contentStyle={{
    background: '#151E30',
    border: '1px solid #334155',
    borderRadius: '12px',
    color: '#fff',
  }}
  formatter={(value) => [
    `₹${Number(value).toLocaleString('en-IN')}`,
    'Sales',
  ]}
/>

  <Area
    type="monotone"
    dataKey="sales"
    stroke="#8B5CF6"
    strokeWidth={2.5}
    fill="url(#salesGradient)"
  />
</AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 flex gap-5 text-xs text-slate-400">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-violet-400" />
                  Sales
                </span>
              </div>
            </div>

            {/* AI Insights */}
            <div className="rounded-2xl border border-violet-400/15 bg-gradient-to-br from-[#17142B] to-[#0D1422] p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/15 p-3 text-violet-400">
                  <Sparkles size={22} />
                </div>
                <div>
                  <h3 className="font-semibold">AI Insights</h3>
                  <p className="text-xs text-slate-500">Live AI Business Analysis</p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <span className="mb-2 inline-block rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold text-emerald-400">
                    SALES TREND
                  </span>
                  <p className="text-sm leading-6 text-slate-300">
                    {healthData
  ? healthData.salesPerformance
  : 'Click Analyze Business Health to get AI-powered sales insights.'}
                  </p>
                </div>

                <div className="border-t border-white/[0.07] pt-4">
                  <span className="mb-2 inline-block rounded-md bg-amber-500/10 px-2 py-1 text-[10px] font-semibold text-amber-400">
                    INVENTORY TIP
                  </span>
                  <p className="text-sm leading-6 text-slate-300">
                    {healthData
  ? healthData.inventoryHealth
  : 'AI will analyze your actual inventory and identify stock risks.'}
                  </p>
                </div>

                <button
                  onClick={() => navigate('/ai-assistant')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/10 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20"
                >
                  Ask AI Assistant <ArrowUpRight size={16} />
                </button>
              </div>
            </div>
          </section>

          {/* Transactions */}
          <section className="rounded-2xl border border-amber-500/20 bg-[#0D1422] p-5 md:p-6">
  <div className="mb-4 flex items-center justify-between">
    <div>
      <h3 className="font-semibold text-white">
        Low Stock Alerts
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Products that need restocking
      </p>
    </div>

    <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400">
      {lowStockProducts.length} Alerts
    </span>
  </div>

  {lowStockProducts.length === 0 ? (
    <p className="text-sm text-slate-400">
      All products have sufficient stock.
    </p>
  ) : (
    <div className="space-y-3">
      {lowStockProducts.map((product: {
        id: number
        name: string
        quantity: number
      }) => (
        <div
          key={product.id}
          className="flex items-center justify-between rounded-xl bg-white/[0.03] p-3"
        >
          <div>
            <p className="text-sm font-medium text-white">
              {product.name}
            </p>
            <p className="mt-1 text-xs text-amber-400">
              Only {product.quantity} units left
            </p>
          </div>

          <span className="text-xs font-semibold text-amber-400">
            Low Stock
          </span>
        </div>
      ))}
    </div>
  )}
</section>
          <section className="rounded-2xl border border-white/[0.07] bg-[#0D1422] p-5 md:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Recent Transactions</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Sample business transactions
                </p>
              </div>
              <button
                onClick={() => navigate('/ai-assistant')}
                className="text-xs font-semibold text-violet-400 hover:text-violet-300"
              >
                View Analytics →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] text-xs text-slate-500">
                    <th className="pb-4 font-medium">Customer</th>
                    <th className="pb-4 font-medium">Product</th>
                    <th className="pb-4 font-medium">Amount</th>
                    <th className="pb-4 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions
                    .filter((item) =>
  `${item.customer} ${item.product} ${item.amount}`
    .toLowerCase()
    .includes(search.toLowerCase())
)
                    .map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-white/[0.04] last:border-0"
                      >
                        <td className="py-5 font-medium">{item.customer}</td>
                        <td className="py-5 text-slate-400">{item.product}</td>
                        <td className="py-5 font-semibold">{item.amount}</td>
                        <td className="py-5">
                          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
  Recorded
</span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="py-8 text-center text-xs text-slate-600">
            © 2026 VYAPAR OS AI · Intelligent Business Platform
          </footer>

        </div>
      </main>
    </div>
  )
}

export default App