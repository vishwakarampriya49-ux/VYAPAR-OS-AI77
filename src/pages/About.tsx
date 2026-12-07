
import { motion } from 'framer-motion'
import {
  Building2,
  Target,
  Sparkles,
  Package,
  ShoppingCart,
  Wallet,
  BrainCircuit,
  Database,
  Server,
  Code2,
} from 'lucide-react'

export default function About() {
  return (
    <div className="min-h-screen bg-[#080d19] p-6 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-5xl"
      >
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/20 p-3">
            <Building2 className="text-violet-400" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">About VYAPAR OS AI</h1>
            <p className="mt-1 text-slate-400">
              India's Small Businesses, Powered by AI.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Sparkles className="mb-4 text-violet-400" size={30} />
            <h2 className="mb-3 text-xl font-semibold">Our Mission</h2>
            <p className="leading-7 text-slate-400">
              To help small businesses understand their sales,
              manage inventory and make smarter business decisions
              with the support of AI.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Target className="mb-4 text-emerald-400" size={30} />
            <h2 className="mb-3 text-xl font-semibold">Our Vision</h2>
            <p className="leading-7 text-slate-400">
              Making powerful business insights accessible
              to every small business owner through simple,
              useful and easy-to-understand technology.
            </p>
          </div>
        </div>

<div className="mt-8">
  <h2 className="mb-5 text-2xl font-bold">Core Features</h2>

  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {[
      {
        icon: Package,
        title: 'Inventory Management',
        description: 'Manage products, stock and purchases.',
      },
      {
        icon: ShoppingCart,
        title: 'Sales Management',
        description: 'Track sales and generate invoices.',
      },
      {
        icon: Wallet,
        title: 'Expense Tracking',
        description: 'Monitor business expenses and profit.',
      },
      {
        icon: BrainCircuit,
        title: 'AI Business Insights',
        description: 'Get AI-powered predictions and recommendations.',
      },
      {
        icon: Database,
        title: 'Business Data',
        description: 'Store and manage business records.',
      },
      {
        icon: Sparkles,
        title: 'Smart Assistant',
        description: 'Ask questions about your business data.',
      },
    ].map((feature) => {
      const Icon = feature.icon

      return (
        <div
          key={feature.title}
          className="rounded-2xl border border-white/10 bg-white/5 p-5"
        >
          <Icon className="mb-3 text-violet-400" size={26} />
          <h3 className="mb-2 font-semibold">{feature.title}</h3>
          <p className="text-sm leading-6 text-slate-400">
            {feature.description}
          </p>
        </div>
      )
    })}
  </div>
</div>



<div className="mt-10">
  <h2 className="mb-5 text-2xl font-bold">Technology Stack</h2>

  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {[
      { icon: Code2, name: 'React + TypeScript', type: 'Frontend' },
      { icon: Server, name: 'Node.js + Express', type: 'Backend' },
      { icon: Database, name: 'MongoDB', type: 'Database' },
      { icon: BrainCircuit, name: 'Google Gemini AI', type: 'AI Integration' },
    ].map((tech) => {
      const Icon = tech.icon

      return (
        <div
          key={tech.name}
          className="rounded-2xl border border-white/10 bg-white/5 p-5"
        >
          <Icon className="mb-3 text-violet-400" size={26} />
          <p className="font-semibold">{tech.name}</p>
          <p className="mt-1 text-sm text-slate-400">{tech.type}</p>
        </div>
      )
    })}
  </div>
</div>
 
<div className="mt-12 border-t border-white/10 pt-6 text-center">
  <div className="mb-2 flex items-center justify-center gap-2">
    <Sparkles className="text-violet-400" size={18} />
    <span className="font-semibold">VYAPAR OS AI</span>
  </div>

  <p className="text-sm text-slate-500">
    Empowering India's Small Businesses with AI.
  </p>

  <p className="mt-3 text-xs text-slate-600">
    © {new Date().getFullYear()} VYAPAR OS AI. All rights reserved.
  </p>
</div>

      </motion.div>
    </div>
  )
}
