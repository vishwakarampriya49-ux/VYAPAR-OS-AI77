
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'
import Invoice from './pages/Invoice'

import Suppliers from './pages/Suppliers'
import CustomerIntelligence from './pages/CustomerIntelligence'
import Dashboard from './pages/Dashboard'
import About from './pages/About'
import Settings from './pages/Settings'
import Products from './pages/Products'
import Sales from './pages/Sales'
import SalesPrediction from './pages/SalesPrediction'
import AIAssistant from './pages/AIAssistant'
import Expenses from './pages/Expenses'
import ProfitLoss from './pages/ProfitLoss'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/about" element={<About />} />
        <Route path="/products" element={<Products />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/sales-prediction" element={<SalesPrediction />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/profit-loss" element={<ProfitLoss />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/suppliers" element={<Suppliers />} />
        <Route path="/customer-intelligence" element={<CustomerIntelligence />}/>
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
