
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, Send, Sparkles, User, Loader2 } from 'lucide-react'

type Message = {
  id: number
  role: 'user' | 'assistant'
  text: string
}


type BusinessRecord = {
  name?: string
  product?: string
  amount?: number | string

  price?: number | string
  quantity?: number | string
  category?: string
  date?: string
}
export function getBusinessData(
  sales: BusinessRecord[],
  expenses: BusinessRecord[],
  products: BusinessRecord[]
) {




  // Products with less than 10 units
  const lowStockProducts = products.filter(
    item => Number(item.quantity || 0) < 10
  )

  const totalRevenue = sales.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  )

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  )

  return {
    summary: {
      totalRevenue,
      totalExpenses,
      estimatedProfit: totalRevenue - totalExpenses,
      totalOrders: sales.length,
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length
    },

   
sales: sales.map(item => ({
  product: item.product || '',
  quantity: Number(item.quantity || 1),
  amount: Number(item.amount || 0),
  date: item.date || ''
})),

productSalesAnalysis: Object.values(
  sales.reduce<Record<string, {
    product: string
    totalQuantity: number
    totalRevenue: number
    totalOrders: number
  }>>((acc, item) => {
    const productName = (item.product || 'Unknown').trim()

    if (!acc[productName]) {
      acc[productName] = {
        product: productName,
        totalQuantity: 0,
        totalRevenue: 0,
        totalOrders: 0
      }
    }

    acc[productName].totalQuantity += Number(item.quantity || 1)
    acc[productName].totalRevenue += Number(item.amount || 0)
    acc[productName].totalOrders += 1

    return acc
  }, {})
),

salesForecastData: {
  totalSalesRecords: sales.length,

  averageSaleAmount:
    sales.length > 0
      ? totalRevenue / sales.length
      : 0,

  totalRevenue,

  salesHistory: sales.map(item => ({
    product: item.product || '',
    quantity: Number(item.quantity || 1),
    amount: Number(item.amount || 0),
    date: item.date || ''
  })),

  recentSales: sales.slice(-10).map(item => ({
    product: item.product || '',
    amount: Number(item.amount || 0),
    date: item.date || ''
  }))
},


    expenses: expenses.map(item => ({
      category: item.category || '',
      amount: Number(item.amount || 0),
      date: item.date || ''
    })),

    products: products.map(item => ({
      name: item.name || '',
      price: Number(item.price || 0),
      quantity: Number(item.quantity || 0)
    })),

    lowStockProducts: lowStockProducts.map(item => ({
  name: item.name || '',
  quantity: Number(item.quantity || 0),
  status:
    Number(item.quantity || 0) === 0
      ? 'Out of Stock'
      : 'Low Stock'
})),

restockAnalysis: products.map(item => ({
  productName: item.name || '',
  currentStock: Number(item.quantity || 0),
  productPrice: Number(item.price || 0),
  stockStatus:
    Number(item.quantity || 0) === 0
      ? 'Out of Stock'
      : Number(item.quantity || 0) < 10
        ? 'Low Stock'
        : 'In Stock',
  suggestedAction:
    Number(item.quantity || 0) === 0
      ? 'Restock urgently'
      : Number(item.quantity || 0) < 10
        ? 'Consider restocking'
        : 'Monitor stock'
}))
  }
}



export default function AIAssistant() {


      const [sales, setSales] = useState<BusinessRecord[]>([])
  const [expenses, setExpenses] = useState<BusinessRecord[]>([])
  const [products, setProducts] = useState<BusinessRecord[]>([])

  useEffect(() => {
    const fetchBusinessData = async () => {
      try {
        const [salesResponse, expensesResponse, productsResponse] =
          await Promise.all([
            fetch('http://https://vyapar-os-ai-backend.onrender.com/api/sales'),
            fetch('http://https://vyapar-os-ai-backend.onrender.com/api/expenses'),
            fetch('http://https://vyapar-os-ai-backend.onrender.com/api/products')
          ])

        if (
          !salesResponse.ok ||
          !expensesResponse.ok ||
          !productsResponse.ok
        ) {
          throw new Error('Failed to load business data.')
        }

        const [salesData, expensesData, productsData] =
          await Promise.all([
            salesResponse.json(),
            expensesResponse.json(),
            productsResponse.json()
          ])

        setSales(salesData)
        setExpenses(expensesData)
        setProducts(productsData)
      } catch (error) {
        console.error('AI Assistant Data Error:', error)
      }
    }

    fetchBusinessData()
  }, [])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const [prediction, setPrediction] = useState('')
const [predictionLoading, setPredictionLoading] = useState(false)
const [predictionError, setPredictionError] = useState('')

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      text: 'Namaste! I am your VYAPAR AI Assistant. Ask me about sales, inventory, expenses or business growth.'
    }
  ])

  const sendMessage = async () => {
    const userInput = input.trim()

    if (!userInput || isLoading) return

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      text: userInput
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userInput,
          businessData: getBusinessData(sales, expenses, products)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'AI request failed.')
      }

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: data.reply || 'Sorry, I could not generate a response.'
        }
      ])
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: `Sorry! ${errorMessage}`
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }
  const generateSalesPrediction = async () => {
  setPredictionLoading(true)
  setPredictionError('')
  setPrediction('')

  try {
    const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: 'Analyze my complete sales history. Provide a sales trend, a next-month revenue estimate only if sufficient historical data exists, the number of records analyzed, and practical recommendations. If data is insufficient, clearly explain why.',
        businessData: getBusinessData(sales, expenses, products)
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Prediction failed.')
    }

    setPrediction(data.reply || 'No prediction available.')

  } catch (error) {
    setPredictionError(
      error instanceof Error
        ? error.message
        : 'Something went wrong.'
    )
  } finally {
    setPredictionLoading(false)
  }
}

  return (
    <div className="min-h-screen bg-[#080d19] p-5 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-5xl"
      >

        {/* AI Sales Prediction */}
<section className="mb-8 rounded-2xl border border-violet-500/30 bg-[#111827] p-6">
  <div className="mb-4 flex items-center gap-3">
    <Sparkles className="text-violet-400" size={24} />
    <div>
      <h2 className="text-xl font-bold">AI Sales Prediction</h2>
      <p className="text-sm text-slate-400">
        Analyze your business sales history with AI.
      </p>
    </div>
  </div>

  <button
    onClick={generateSalesPrediction}
    disabled={predictionLoading}
    className="rounded-xl bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-500 disabled:opacity-50"
  >
    {predictionLoading ? 'Analyzing Sales...' : 'Generate Sales Prediction'}
  </button>

  {predictionError && (
    <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
      {predictionError}
    </p>
  )}

  {prediction && (
    <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-5">
      <h3 className="mb-3 font-semibold text-violet-300">
        AI Sales Analysis
      </h3>
      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
        {prediction}
      </p>
    </div>
  )}
</section>  
        <div className="mb-8 flex items-center gap-4">
          <div className="rounded-2xl bg-violet-500/20 p-4">
            <Bot size={32} className="text-violet-400" />
          </div>

          <div>
            <h1 className="text-3xl font-bold">
              AI Business Assistant
            </h1>
            <p className="mt-2 text-slate-400">
              Your smart business companion
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="flex items-center gap-3 border-b border-white/10 p-5">
            <Sparkles className="text-violet-400" />

            <div>
              <h2 className="font-semibold">VYAPAR AI</h2>
              <p className="text-xs text-emerald-400">
                Gemini AI Assistant
              </p>
            </div>
          </div>

          <div className="flex min-h-[400px] flex-col gap-5 p-5">
            {messages.map(message => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.role === 'user'
                    ? 'justify-end'
                    : 'justify-start'
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="h-fit rounded-xl bg-violet-500/20 p-2">
                    <Bot size={20} className="text-violet-400" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl p-4 ${
                    message.role === 'user'
                      ? 'bg-violet-600'
                      : 'bg-[#111827]'
                  }`}
                >
                  <p className="whitespace-pre-wrap leading-7">
                    {message.text}
                  </p>
                </div>

                {message.role === 'user' && (
                  <div className="h-fit rounded-xl bg-blue-500/20 p-2">
                    <User size={20} className="text-blue-400" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/20 p-2">
                  <Bot size={20} className="text-violet-400" />
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-[#111827] p-4 text-sm text-slate-400">
                  <Loader2 size={16} className="animate-spin" />
                  VYAPAR AI is thinking...
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 border-t border-white/10 p-4">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendMessage()
                }
              }}
              placeholder="Ask about your business..."
              disabled={isLoading}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#111827] p-4 outline-none focus:border-violet-500 disabled:opacity-50"
            />

            <button
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="rounded-xl bg-violet-600 px-5 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
