
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'
import { connectDB, getDB } from './db.js'

dotenv.config()


const app = express()
const PORT = 5000

app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'VYAPAR AI Backend is running!'
  })
})

app.post('/api/business-health', async (req, res) => {
  try {
    const { businessData } = req.body

    if (!businessData || typeof businessData !== 'object') {
      return res.status(400).json({
        error: 'Valid business data is required.'
      })
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Gemini API key is not configured.'
      })
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })

    const prompt = `
You are VYAPAR AI Business Health Analyst.

Analyze this actual business data:
${JSON.stringify(businessData)}

Return ONLY valid JSON in this exact format:
{
  "score": 0,
  "status": "Needs Attention",
  "revenueHealth": "Short explanation",
  "profitabilityHealth": "Short explanation",
  "inventoryHealth": "Short explanation",
  "salesPerformance": "Short explanation",
  "topRisk": "Main business risk",
  "recommendation": "One practical recommendation"
}

Rules:
- Score must be an integer from 0 to 100.
- Use only the supplied data.
- Do not invent missing numbers.
- Treat profit as estimated, not audited.
- If data is insufficient, clearly mention it.
- Do not guarantee future business results.
- Keep explanations short and simple.
`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt
    })

    const rawText = (response.text || '').trim()
    const cleanText = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/, '')
      .replace(/\s*```$/, '')

    const healthData = JSON.parse(cleanText)

    if (
      !Number.isInteger(healthData.score) ||
      healthData.score < 0 ||
      healthData.score > 100
    ) {
      throw new Error('Invalid business health score.')
    }

    res.json(healthData)

  } catch (error) {
    console.error('Business Health Error:', error)

    res.status(500).json({
      error: 'Could not generate business health analysis.'
    })
  }
})
app.post('/api/chat', async (req, res) => {
  try {
    const { message, businessData } = req.body

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Please enter a message.'
      })
    }

    if (message.length > 4000) {
      return res.status(400).json({
        error: 'Message is too long.'
      })
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Gemini API key is not configured.'
      })
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })

    const safeBusinessData = JSON.stringify(
      businessData || {},
      null,
      2
    )

    const prompt = `
You are VYAPAR AI, a helpful business intelligence assistant
for small businesses in India.

Use the business data below when answering questions.
Give practical suggestions based on the actual numbers.
If data is missing, clearly say so.
Never invent sales, expenses, profits or inventory figures.
Treat all financial calculations as estimates, not audited accounts.
Use simple language and Indian Rupees (₹).
For inventory intelligence:
- Identify products with stock below 10 units.
- Identify products that are completely out of stock.
- Prioritize out-of-stock products first.
- Recommend which products need restocking.
- Identify products with higher available stock.
- Highlight products with low stock and explain the business risk.
- Use actual product names, prices and quantities from business data.
- Never invent inventory records or quantities.
- Give practical restocking suggestions.
- Clearly explain when sales history is insufficient to identify fast-moving products.
For product-wise sales analysis:
- Use productSalesAnalysis to analyze each product's sales.
- Compare products using totalQuantity, totalRevenue and totalOrders.
- Never confuse revenue with units sold.
- Do not call a product the best-selling product based only on one high-value sale.
- Clearly mention the number of sales records used.
- If sales data is insufficient, clearly say that a reliable ranking cannot be determined.
- Never invent product sales or quantities.
For product-wise sales analysis:
- Use productSalesAnalysis to analyze each product's sales.
- Compare products using totalQuantity, totalRevenue and totalOrders.
- Never confuse revenue with units sold.
- Do not call a product the best-selling product based only on one high-value sale.
- Clearly mention the number of sales records used.
- If sales data is insufficient, clearly say that a reliable ranking cannot be determined.
- Never invent product sales or quantities.
For smart restock recommendations:
- Analyze the restockAnalysis data.
- Create a prioritized restocking list.
- Explain why each product needs attention.
- Suggest a tentative restock quantity only when sufficient sales history is available.
- If sales history is insufficient, ask the business owner to review demand before deciding quantity.
- Never claim a suggested quantity is guaranteed.
- Do not invent supplier details, purchase prices or demand figures.
- Use simple language and Indian Rupees.
For sales forecasting:
- Analyze the complete salesHistory data.
- Group sales by date to identify daily revenue.
- Identify increasing, decreasing, or stable sales trends only when sufficient historical data exists.
- Estimate possible future sales only when sufficient historical data exists.
- Provide a tentative next-month revenue estimate only when the data supports it.
- Explain the assumptions behind every prediction.
- Mention the number of sales records and date range analyzed.
- Clearly state when historical data is insufficient.
- Never invent sales records or guarantee future revenue.
- Label every prediction as an estimate, not a guaranteed result.
For business health analysis:
- Evaluate revenue, expenses and estimated profit.
- Calculate estimated profit margin when valid data is available.
- Evaluate inventory health using actual stock quantities.
- Identify business risks and operational weaknesses.
- Give an overall business health score from 0 to 100.
- Explain the reasons behind the score.
- Do not invent missing financial or business data.
- Clearly label the score as an indicative estimate, not a certified rating.

BUSINESS DATA:
${safeBusinessData}

USER QUESTION:
${message}
`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt
    })

    res.json({
      reply: response.text || 'Sorry, I could not generate a response.'
    })

  } catch (error) {
    console.error('Gemini API Error:', error)

    res.status(500).json({
      error: 'AI response failed. Please try again.'
    })
  }
})



// GET: Fetch all products
app.get('/api/products', async (req, res) => {
  try {
    const db = getDB()
    const products = await db.collection('products')
      .find({})
      .toArray()

    res.json(products)
  } catch (error) {
    console.error('Fetch Products Error:', error)
    res.status(500).json({ error: 'Could not fetch products.' })
  }
})

// POST: Add a new product
app.post('/api/products', async (req, res) => {
  try {
    const { name, price, quantity } = req.body

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      return res.status(400).json({
        error: 'Please enter valid product details.'
      })
    }

    const db = getDB()

    const newProduct = {
      id: Date.now(),
      name: name.trim(),
      price,
      quantity
    }

    await db.collection('products').insertOne(newProduct)

    res.status(201).json(newProduct)
  } catch (error) {
    console.error('Add Product Error:', error)
    res.status(500).json({ error: 'Could not add product.' })
  }
})

// PUT: Update a product
app.put('/api/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { name, price, quantity } = req.body

    if (
      !Number.isSafeInteger(id) ||
      typeof name !== 'string' ||
      !name.trim() ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      return res.status(400).json({
        error: 'Please enter valid product details.'
      })
    }

    const db = getDB()

    const result = await db.collection('products').updateOne(
      { id },
      {
        $set: {
          name: name.trim(),
          price,
          quantity
        }
      }
    )

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Product not found.' })
    }

    res.json({ message: 'Product updated successfully.' })
  } catch (error) {
    console.error('Update Product Error:', error)
    res.status(500).json({ error: 'Could not update product.' })
  }
})

// DELETE: Delete a product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isSafeInteger(id)) {
      return res.status(400).json({ error: 'Invalid product ID.' })
    }

    const db = getDB()
    const result = await db.collection('products').deleteOne({ id })

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Product not found.' })
    }

    res.json({ message: 'Product deleted successfully.' })
  } catch (error) {
    console.error('Delete Product Error:', error)
    res.status(500).json({ error: 'Could not delete product.' })
  }
})



// GET: Fetch all sales
app.get('/api/sales', async (req, res) => {
  try {
    const db = getDB()
    const sales = await db.collection('sales')
      .find({})
      .toArray()

    res.json(sales)
  } catch (error) {
    console.error('Fetch Sales Error:', error)
    res.status(500).json({ error: 'Could not fetch sales.' })
  }
})

// POST: Add a sale and reduce product stock
app.post('/api/sales', async (req, res) => {
  try {
    const { customer, product, quantity, amount } = req.body

    if (
      typeof customer !== 'string' ||
      !customer.trim() ||
      typeof product !== 'string' ||
      !product.trim() ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        error: 'Please enter valid sale details.'
      })
    }

    const db = getDB()

    const products = await db.collection('products')
      .find({})
      .toArray()

    const matchedProduct = products.find(
      item =>
        item.name.trim().toLowerCase() ===
        product.trim().toLowerCase()
    )

    if (!matchedProduct) {
      return res.status(404).json({
        error: 'Product not found in inventory.'
      })
    }

    const stockUpdate = await db.collection('products').updateOne(
      {
        id: matchedProduct.id,
        quantity: { $gte: quantity }
      },
      {
        $inc: { quantity: -quantity }
      }
    )

    if (stockUpdate.modifiedCount === 0) {
      return res.status(400).json({
        error: `Insufficient stock. Available: ${matchedProduct.quantity}`
      })
    }

    const newSale = {
      id: Date.now(),
      productId: matchedProduct.id,
      customer: customer.trim(),
      product: matchedProduct.name,
      quantity,
      amount,
      date: new Date().toLocaleDateString('en-IN')
    }

    try {
      await db.collection('sales').insertOne(newSale)
    } catch (error) {
      // Restore stock if saving the sale fails
      await db.collection('products').updateOne(
        { id: matchedProduct.id },
        { $inc: { quantity } }
      )
      throw error
    }

    res.status(201).json(newSale)
  } catch (error) {
    console.error('Add Sale Error:', error)
    res.status(500).json({ error: 'Could not save sale.' })
  }
})

// DELETE: Delete a sale and restore product stock
app.delete('/api/sales/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isSafeInteger(id)) {
      return res.status(400).json({ error: 'Invalid sale ID.' })
    }

    const db = getDB()

    const sale = await db.collection('sales').findOne({ id })

    if (!sale) {
      return res.status(404).json({ error: 'Sale not found.' })
    }

    const deleteResult = await db.collection('sales').deleteOne({ id })

    if (deleteResult.deletedCount === 0) {
      return res.status(404).json({ error: 'Sale not found.' })
    }

    if (sale.productId !== undefined) {
      await db.collection('products').updateOne(
        { id: sale.productId },
        { $inc: { quantity: sale.quantity || 1 } }
      )
    }

    res.json({ message: 'Sale deleted and stock restored.' })
  } catch (error) {
    console.error('Delete Sale Error:', error)
    res.status(500).json({ error: 'Could not delete sale.' })
  }
})


// GET all expenses
app.get('/api/expenses', async (req, res) => {
  try {
    const db = getDB()
    const expenses = await db.collection('expenses')
      .find({})
      .sort({ id: 1 })
      .toArray()

    res.json(expenses)
  } catch (error) {
    console.error('Fetch Expenses Error:', error)
    res.status(500).json({ error: 'Failed to fetch expenses' })
  }
})

// POST new expense
app.post('/api/expenses', async (req, res) => {
  try {
    const { title, category, amount, date } = req.body

    if (
      !title?.trim() ||
      !category?.trim() ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({ error: 'Invalid expense details' })
    }

    const db = getDB()

    const newExpense = {
      id: Date.now(),
      title: title.trim(),
      category: category.trim(),
      amount: Number(amount),
      date: date || new Date().toLocaleDateString('en-IN')
    }

    await db.collection('expenses').insertOne(newExpense)

    res.status(201).json(newExpense)
  } catch (error) {
    console.error('Save Expense Error:', error)
    res.status(500).json({ error: 'Failed to save expense' })
  }
})

// DELETE expense
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const db = getDB()
    const id = Number(req.params.id)

    const result = await db.collection('expenses').deleteOne({ id })

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    res.json({ message: 'Expense deleted successfully' })
  } catch (error) {
    console.error('Delete Expense Error:', error)
    res.status(500).json({ error: 'Failed to delete expense' })
  }
})



// GET all suppliers
app.get('/api/suppliers', async (req, res) => {
  try {
    const db = getDB()
    const suppliers = await db.collection('suppliers')
      .find({})
      .sort({ id: 1 })
      .toArray()

    res.json(suppliers)
  } catch (error) {
    console.error('Fetch Suppliers Error:', error)
    res.status(500).json({ error: 'Failed to fetch suppliers' })
  }
})

// POST new supplier
app.post('/api/suppliers', async (req, res) => {
  try {
    const { name, mobile, email, address } = req.body

    if (!name?.trim() || !mobile?.trim()) {
      return res.status(400).json({
        error: 'Supplier name and mobile are required'
      })
    }

    const db = getDB()

    const newSupplier = {
      id: Date.now(),
      name: name.trim(),
      mobile: mobile.trim(),
      email: email?.trim() || '',
      address: address?.trim() || ''
    }

    await db.collection('suppliers').insertOne(newSupplier)

    res.status(201).json(newSupplier)
  } catch (error) {
    console.error('Save Supplier Error:', error)
    res.status(500).json({ error: 'Failed to save supplier' })
  }
})

// PUT update supplier
app.put('/api/suppliers/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { name, mobile, email, address } = req.body

    if (!name?.trim() || !mobile?.trim()) {
      return res.status(400).json({
        error: 'Supplier name and mobile are required'
      })
    }

    const db = getDB()

    const updatedSupplier = {
      name: name.trim(),
      mobile: mobile.trim(),
      email: email?.trim() || '',
      address: address?.trim() || ''
    }

    const result = await db.collection('suppliers').updateOne(
      { id },
      { $set: updatedSupplier }
    )

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Supplier not found' })
    }

    res.json({ id, ...updatedSupplier })
  } catch (error) {
    console.error('Update Supplier Error:', error)
    res.status(500).json({ error: 'Failed to update supplier' })
  }
})

// DELETE supplier
app.delete('/api/suppliers/:id', async (req, res) => {
  try {
    const db = getDB()
    const id = Number(req.params.id)

    const result = await db.collection('suppliers').deleteOne({ id })

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Supplier not found' })
    }

    res.json({ message: 'Supplier deleted successfully' })
  } catch (error) {
    console.error('Delete Supplier Error:', error)
    res.status(500).json({ error: 'Failed to delete supplier' })
  }
})


// GET all purchases
app.get('/api/purchases', async (req, res) => {
  try {
    const db = getDB()

    const purchases = await db.collection('purchases')
      .find({})
      .sort({ id: -1 })
      .toArray()

    res.json(purchases)
  } catch (error) {
    console.error('Fetch Purchases Error:', error)
    res.status(500).json({ error: 'Failed to fetch purchases' })
  }
})

// POST new purchase
app.post('/api/purchases', async (req, res) => {
  try {
    const {
      supplierId,
      product,
      quantity,
      purchasePrice
    } = req.body

    if (
      !supplierId ||
      !product?.trim() ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0 ||
      !Number.isFinite(Number(purchasePrice)) ||
      Number(purchasePrice) <= 0
    ) {
      return res.status(400).json({
        error: 'Invalid purchase details'
      })
    }

    const db = getDB()

    const supplier = await db.collection('suppliers')
      .findOne({ id: Number(supplierId) })

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' })
    }

    const existingProduct = await db.collection('products')
      .findOne({
        name: { $regex: `^${product.trim()}$`, $options: 'i' }
      })

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' })
    }

    const qty = Number(quantity)
    const price = Number(purchasePrice)

    const stockUpdate = await db.collection('products').updateOne(
      { id: existingProduct.id },
      { $inc: { quantity: qty } }
    )

    if (stockUpdate.matchedCount === 0) {
      return res.status(404).json({ error: 'Product not found' })
    }

    const newPurchase = {
      id: Date.now(),
      supplierId: supplier.id,
      supplierName: supplier.name,
      product: existingProduct.name,
      productId: existingProduct.id,
      quantity: qty,
      purchasePrice: price,
      total: qty * price,
      date: new Date().toISOString()
    }

    try {
      await db.collection('purchases').insertOne(newPurchase)
    } catch (error) {
      await db.collection('products').updateOne(
        { id: existingProduct.id },
        { $inc: { quantity: -qty } }
      )
      throw error
    }

    res.status(201).json(newPurchase)
  } catch (error) {
    console.error('Save Purchase Error:', error)
    res.status(500).json({ error: 'Failed to save purchase' })
  }
})


// GET all invoices
app.get('/api/invoices', async (req, res) => {
  try {
    const db = getDB()

    const invoices = await db.collection('invoices')
      .find({})
      .sort({ id: -1 })
      .toArray()

    res.json(invoices)
  } catch (error) {
    console.error('Fetch Invoices Error:', error)
    res.status(500).json({ error: 'Failed to fetch invoices' })
  }
})


// POST new invoice
app.post('/api/invoices', async (req, res) => {
  try {
    const {
      invoiceNumber,
      invoiceDate,
      businessName,
      businessAddress,
      gstin,
      customer,
      mobile,
      items,
      gst,
      subtotal,
      gstAmount,
      grandTotal
    } = req.body

    if (
      typeof invoiceNumber !== 'string' ||
      !invoiceNumber.trim() ||
      typeof customer !== 'string' ||
      !customer.trim() ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.some(item =>
        !item ||
        typeof item.product !== 'string' ||
        !item.product.trim() ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.price) ||
        item.price < 0
      ) ||
      !Number.isFinite(gst) || gst < 0 ||
      !Number.isFinite(subtotal) || subtotal < 0 ||
      !Number.isFinite(gstAmount) || gstAmount < 0 ||
      !Number.isFinite(grandTotal) || grandTotal < 0
    ) {
      return res.status(400).json({
        error: 'Please enter valid invoice details.'
      })
    }

    const db = getDB()

    const newInvoice = {
      id: Date.now(),
      invoiceNumber: invoiceNumber.trim(),
      invoiceDate,
      businessName,
      businessAddress,
      gstin,
      customer: customer.trim(),
      mobile,
      items,
      gst,
      subtotal,
      gstAmount,
      grandTotal
    }

    await db.collection('invoices').insertOne(newInvoice)

    res.status(201).json(newInvoice)
  } catch (error) {
    console.error('Save Invoice Error:', error)
    res.status(500).json({
      error: 'Failed to save invoice'
    })
  }
})


// DELETE invoice
app.delete('/api/invoices/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isSafeInteger(id)) {
      return res.status(400).json({ error: 'Invalid invoice ID' })
    }

    const db = getDB()

    const result = await db.collection('invoices').deleteOne({ id })

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Invoice not found' })
    }

    res.json({ message: 'Invoice deleted successfully' })
  } catch (error) {
    console.error('Delete Invoice Error:', error)
    res.status(500).json({ error: 'Failed to delete invoice' })
  }
})

app.post('/api/migrate/legacy-data', async (req, res) => {
  try {
    const { sales = [], expenses = [] } = req.body

    if (!Array.isArray(sales) || !Array.isArray(expenses)) {
      return res.status(400).json({
        message: 'Invalid migration data'
      })
    }

    const db = getDB()

    // पुराने Sales रिकॉर्ड
    const salesCollection = db.collection('sales')
    const existingSales = await salesCollection
      .find({}, { projection: { id: 1 } })
      .toArray()

    const existingSaleIds = new Set(
      existingSales.map(item => item.id)
    )

    const newSales = sales
      .filter(item =>
        Number.isFinite(Number(item.id)) &&
        !existingSaleIds.has(Number(item.id)) &&
        typeof item.customer === 'string' &&
        typeof item.product === 'string' &&
        Number.isFinite(Number(item.amount))
      )
      .map(item => ({
        id: Number(item.id),
        customer: item.customer,
        product: item.product,
        quantity: 1,
        amount: Number(item.amount),
        date: item.date,
        migrated: true
      }))

    if (newSales.length > 0) {
      await salesCollection.insertMany(newSales)
    }

    // पुराने Expenses रिकॉर्ड
    const expensesCollection = db.collection('expenses')
    const existingExpenses = await expensesCollection
      .find({}, { projection: { id: 1 } })
      .toArray()

    const existingExpenseIds = new Set(
      existingExpenses.map(item => item.id)
    )

    const newExpenses = expenses
      .filter(item =>
        Number.isFinite(Number(item.id)) &&
        !existingExpenseIds.has(Number(item.id)) &&
        typeof item.title === 'string' &&
        Number.isFinite(Number(item.amount))
      )
      .map(item => ({
        id: Number(item.id),
        title: item.title,
        category: item.category || 'Other',
        amount: Number(item.amount),
        date: item.date,
        migrated: true
      }))

    if (newExpenses.length > 0) {
      await expensesCollection.insertMany(newExpenses)
    }

    res.json({
      message: 'Legacy data migration completed',
      salesAdded: newSales.length,
      expensesAdded: newExpenses.length
    })
  } catch (error) {
    console.error('Migration Error:', error)
    res.status(500).json({
      message: 'Migration failed'
    })
  }
})




async function startServer() {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(`VYAPAR AI Backend running at http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error)
    process.exit(1)
  }
}

startServer()