
import { useEffect, useState } from 'react'
import { FileText, Plus, Trash2, Printer, Eye, X } from 'lucide-react'

type InvoiceItem = {
  id: number
  product: string
  quantity: number
  price: number
}

function Invoice() {
    const [invoiceNumber] = useState(
  `VY-${Date.now().toString().slice(-6)}`
)

const invoiceDate = new Date().toLocaleDateString('en-IN')
  const [customer, setCustomer] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [businessName, setBusinessName] = useState('VYAPAR OS AI')
const [businessAddress, setBusinessAddress] = useState('')
const [gstin, setGstin] = useState('')
  const [mobile, setMobile] = useState('')
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: 1, product: '', quantity: 1, price: 0 }
  ])
  const [gst, setGst] = useState(18)
 const [savedInvoices, setSavedInvoices] = useState<any[]>([])

 useEffect(() => {
  fetch('http://https://vyapar-os-ai-backend.onrender.com/api/invoices')
    .then(res => {
      if (!res.ok) throw new Error('Failed to fetch invoices')
      return res.json()
    })
    .then(data => setSavedInvoices(data))
    .catch(error => {
      console.error('Fetch Invoices Error:', error)
      alert('Could not load invoices from server.')
    })
}, [])

  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  )

  const gstAmount = subtotal * gst / 100
  const grandTotal = subtotal + gstAmount

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now(),
        product: '',
        quantity: 1,
        price: 0
      }
    ])
  }

  const updateItem = (
    id: number,
    field: keyof InvoiceItem,
    value: string
  ) => {
    setItems(current =>
      current.map(item =>
        item.id === id
          ? {
              ...item,
              [field]:
                field === 'product' ? value : Number(value)
            }
          : item
      )
    )
  }

  const removeItem = (id: number) => {
    setItems(current => current.filter(item => item.id !== id))
  }
  const deleteInvoice = async (id: number) => {
  try {
    const response = await fetch(
      `http://https://vyapar-os-ai-backend.onrender.com/api/invoices/${id}`,
      {
        method: 'DELETE'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete invoice')
    }

    setSavedInvoices(current =>
      current.filter(invoice => invoice.id !== id)
    )

    alert('Invoice deleted successfully!')
  } catch (error) {
    console.error('Delete Invoice Error:', error)
    alert('Could not delete invoice.')
  }
}
  const saveInvoice = async () => {

  if (!customer.trim()) {
    alert('Please enter customer name.')
    return
  }
  

  if (items.length === 0 || items.some(
    item => !item.product.trim() || item.quantity <= 0 || item.price < 0
  )) {
    alert('Please enter valid product details.')
    return
  }

  const invoice = {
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
  }

    try {
    const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(invoice)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to save invoice')
    }

    setSavedInvoices(current => [...current, data])

    alert('Invoice saved successfully!')
  } catch (error) {
    console.error('Save Invoice Error:', error)
    alert('Could not save invoice. Please try again.')
  }
}

return (
    
    <div className="min-h-screen bg-[#080d19] p-6 text-white md:p-10">
        {selectedInvoice && (
  <div className="invoice-popup-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
    <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#111827] p-6 text-white shadow-2xl">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-violet-400">
          Invoice Details
        </h2>

        <button
          onClick={() => setSelectedInvoice(null)}
          className="rounded-lg bg-slate-700 p-2 hover:bg-slate-600"
        >
          <X size={20} />
        </button>
      </div>

      <p>Invoice No: {selectedInvoice.invoiceNumber}</p>
      <p>Date: {selectedInvoice.invoiceDate}</p>
      <p>Customer: {selectedInvoice.customer}</p>
      <p>Mobile: {selectedInvoice.mobile}</p>

      <div className="my-4 border-t border-slate-700 pt-4">
        <h3 className="mb-3 font-semibold">Products</h3>

        {selectedInvoice.items.map((item: InvoiceItem) => (
          <div key={item.id} className="flex justify-between py-2">
            <span>{item.product} × {item.quantity}</span>
            <span>
              ₹{(item.quantity * item.price).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <p>Subtotal: ₹{Number(selectedInvoice.subtotal).toFixed(2)}</p>
      <p>GST ({selectedInvoice.gst}%): ₹{Number(selectedInvoice.gstAmount).toFixed(2)}</p>

      <p className="mt-4 text-xl font-bold text-violet-400">
        Grand Total: ₹{Number(selectedInvoice.grandTotal).toFixed(2)}
      </p>
      <div className="mt-6 flex gap-3">
  <button
    onClick={() => window.print()}
    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 p-3 font-semibold hover:bg-violet-700"
  >
    <Printer size={18} />
    Print Invoice
  </button>

  <button
    onClick={() => setSelectedInvoice(null)}
    className="rounded-xl bg-slate-700 px-5 py-3 hover:bg-slate-600"
  >
    Close
  </button>
</div>
    </div>
  </div>
)}
      <div className="invoice-print mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between border-b border-slate-600 pb-5">
  <div>
    <h1 className="text-2xl font-bold text-violet-400">
  {businessName || 'VYAPAR OS AI'}
</h1>

<p className="text-sm text-slate-400">
  {businessAddress}
</p>

<p className="text-sm text-slate-400">
  GSTIN: {gstin || 'Not provided'}
</p>
    <p className="text-sm text-slate-400">
      Smart Business Management System
    </p>
  </div>

  <div className="rounded-xl bg-violet-600 p-3">
    <FileText size={30} />
  </div>
</div>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-violet-600 p-3">
            <FileText size={26} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Invoice Generator</h1>
            <p className="text-slate-400">
              Create professional business invoices
            </p>
          </div>
        </div>

        <div className="space-y-6 rounded-2xl border border-slate-700 bg-[#111827] p-6">

          <div>
            <div className="mb-5 space-y-3">
  <input
    value={businessName}
    onChange={e => setBusinessName(e.target.value)}
    placeholder="Business Name"
    className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3"
  />

  <input
    value={businessAddress}
    onChange={e => setBusinessAddress(e.target.value)}
    placeholder="Business Address"
    className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3"
  />

  <input
    value={gstin}
    onChange={e => setGstin(e.target.value)}
    placeholder="GSTIN (if applicable)"
    className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3"
  />
</div>
          <h2 className="mb-4 text-xl font-semibold">
  Customer Details
</h2>
<div className="mb-4 grid gap-3 md:grid-cols-2">
  <p className="text-slate-300">
    Invoice No: <span className="font-semibold text-white">{invoiceNumber}</span>
  </p>
  <p className="text-slate-300">
    Date: <span className="font-semibold text-white">{invoiceDate}</span>
  </p>
</div>
           <div className="grid gap-4 md:grid-cols-2">
  <input
    value={customer}
    onChange={e => setCustomer(e.target.value)}
    placeholder="Customer Name"
    className="rounded-xl border border-slate-600 bg-slate-900 p-3 outline-none"
  />

  <input
    value={mobile}
    onChange={e => setMobile(e.target.value)}
    placeholder="Mobile Number"
    inputMode="numeric"
    className="rounded-xl border border-slate-600 bg-slate-900 p-3 outline-none"
  />
</div>

<div className="hidden print:grid grid-cols-2 gap-4">
  <p>Customer Name: {customer || 'Not provided'}</p>
  <p>Mobile Number: {mobile || 'Not provided'}</p>
</div>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Products</h2>
              <button
                  onClick={addItem}
                className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2"
              >
                <Plus size={18} /> Add Item
              </button>
            </div>

            {items.map(item => (
              <div
                key={item.id}
                className="mb-3 grid gap-3 rounded-xl bg-slate-900 p-4 md:grid-cols-5"
              >
                <input
                  value={item.product}
                  onChange={e =>
                    updateItem(item.id, 'product', e.target.value)
                  }
                  placeholder="Product Name"
                  className="rounded-lg border border-slate-600 bg-[#111827] p-3 md:col-span-2"
                />

                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={e =>
                    updateItem(item.id, 'quantity', e.target.value)
                  }
                  placeholder="Quantity"
                  className="rounded-lg border border-slate-600 bg-[#111827] p-3"
                />

                <input
                  type="number"
                  min="0"
                  value={item.price}
                  onChange={e =>
                    updateItem(item.id, 'price', e.target.value)
                  }
                  placeholder="Price"
                  className="rounded-lg border border-slate-600 bg-[#111827] p-3"
                />

                <button
                  onClick={() => removeItem(item.id)}
                  className="flex items-center justify-center rounded-lg bg-red-500/20 text-red-400"
                  aria-label="Remove item"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className="mb-2 block text-slate-300">
              GST Rate
            </label>
            <select
              value={gst}
              onChange={e => setGst(Number(e.target.value))}
              className="rounded-xl border border-slate-600 bg-slate-900 p-3"
            >
              <option value={0}>0% GST</option>
              <option value={5}>5% GST</option>
              <option value={12}>12% GST</option>
              <option value={18}>18% GST</option>
              <option value={28}>28% GST</option>
            </select>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
            <h2 className="mb-4 text-xl font-semibold">
              Invoice Summary
            </h2>

            <div className="space-y-3 text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>GST ({gst}%)</span>
                <span>₹{gstAmount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between border-t border-slate-700 pt-4 text-xl font-bold text-white">
                <span>Grand Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
<button
  onClick={saveInvoice}
  className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500 p-4 font-semibold text-violet-300 hover:bg-violet-500/10"
>
  <FileText size={20} />
  Save Invoice
</button>

<div className="no-print mt-8 rounded-2xl border border-slate-700 bg-slate-900 p-5">
  <h2 className="mb-4 text-xl font-semibold">
    Invoice History
  </h2>

  {savedInvoices.length === 0 ? (
    <p className="text-slate-400">
      No invoices saved yet.
    </p>
  ) : (
    <div className="space-y-3">
      {savedInvoices.map((invoice, index) => (
        <div
          key={`${invoice.invoiceNumber}-${index}`}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 p-4"
        >
          <div>
            <p className="font-semibold text-white">
              {invoice.invoiceNumber}
            </p>
            <p className="text-sm text-slate-400">
              {invoice.customer} · {invoice.invoiceDate}
            </p>
          </div>
          <button
  onClick={() => setSelectedInvoice(invoice)}
  className="rounded-lg bg-blue-500/20 p-2 text-blue-400 hover:bg-blue-500/30"
  title="View Invoice"
>
  <Eye size={18} />
</button>
          <div className="flex items-center gap-3">
  <p className="font-bold text-violet-400">
    ₹{Number(invoice.grandTotal).toFixed(2)}
  </p>

  <button
    onClick={() => {
      if (window.confirm('Delete this invoice?')) {
        deleteInvoice(invoice.id)
      }
    }}
    className="rounded-lg bg-red-500/20 p-2 text-red-400 hover:bg-red-500/30"
    title="Delete Invoice"
  >
    <Trash2 size={18} />
  </button>
</div>
        </div>
      ))}
    </div>
  )}
</div>

          <button
          
            onClick={() => window.print()}
            disabled={!customer.trim() || items.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 p-4 font-semibold hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer size={20} />
            Print Invoice
          </button>

        </div>
      </div>
    </div>
  )
}

export default Invoice
