
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Package,
  Plus,
  Search,
  Boxes,
  Trash2,
  X,
  Pencil,
} from 'lucide-react'

type Product = {
  id: number
  name: string
  price: number
  quantity: number
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
const [editingProduct, setEditingProduct] = useState<any>(null)

useEffect(() => {
  const loadProducts = async () => {
    try {
      const response = await fetch('http://https://vyapar-os-ai-backend.onrender.com/api/products')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Products load failed')
      }

      setProducts(data)
    } catch (error) {
      console.error('Products Fetch Error:', error)
      alert('Products load nahi ho paaye. Backend check karo.')
    }
  }

  loadProducts()
}, [])
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')


const addProduct = async () => {
  if (!name.trim() || Number(price) <= 0 || quantity === '' || Number(quantity) < 0) {
    alert('Please enter valid product details')
    return
  }

  try {
    const productData = {
      name: name.trim(),
      price: Number(price),
      quantity: Number(quantity)
    }

    if (editingProduct) {
      const response = await fetch(
        `http://https://vyapar-os-ai-backend.onrender.com/api/products/${editingProduct.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Product update failed')
      }

      setProducts(prev =>
        prev.map(product =>
          product.id === editingProduct.id
            ? { ...product, ...productData }
            : product
        )
      )

      const savedSales = JSON.parse(
        localStorage.getItem('vyapar_sales') || '[]'
      )

      const updatedSales = savedSales.map((sale: any) =>
        sale.product?.toLowerCase() === editingProduct.name.toLowerCase()
          ? { ...sale, product: productData.name }
          : sale
      )

      localStorage.setItem('vyapar_sales', JSON.stringify(updatedSales))

      setEditingProduct(null)
    } else {
      const response = await fetch(
        'http://https://vyapar-os-ai-backend.onrender.com/api/products',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Product save failed')
      }

      setProducts(prev => [...prev, data])
    }

    setName('')
    setPrice('')
    setQuantity('')
    setShowForm(false)

  } catch (error) {
    console.error('Product Save Error:', error)
    alert(error instanceof Error ? error.message : 'Something went wrong')
  }
}



const deleteProduct = async (id: number) => {
  const confirmed = window.confirm('Are you sure you want to delete this product?')

  if (!confirmed) return

  try {
    const response = await fetch(
      `http://https://vyapar-os-ai-backend.onrender.com/api/products/${id}`,
      {
        method: 'DELETE'
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Product delete failed')
    }

    setProducts(prev => prev.filter(product => product.id !== id))

  } catch (error) {
    console.error('Product Delete Error:', error)
    alert(error instanceof Error ? error.message : 'Delete failed')
  }
}


const editProduct = (product: Product) => {
  setEditingProduct(product)
  setName(product.name)
  setPrice(String(product.price))
  setQuantity(String(product.quantity))
  setShowForm(true)
}


  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  )

  const lowStock = products.filter(
  product => product.quantity > 0 && product.quantity < 10
).length

const outOfStock = products.filter(
  product => product.quantity === 0
).length

  return (
    <div className="min-h-screen bg-[#080d19] p-6 text-white md:p-10">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-6xl"
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Products & Inventory</h1>
            <p className="mt-2 text-slate-400">
              Manage your business products and stock.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-medium hover:bg-violet-500"
          >
            <Plus size={19} />
            Add Product
          </button>
        </div>

        <div className="mb-6 grid gap-5 md:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Package className="mb-4 text-violet-400" size={30} />
            <p className="text-slate-400">Total Products</p>
            <h2 className="mt-2 text-3xl font-bold">{products.length}</h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Boxes className="mb-4 text-emerald-400" size={30} />
            <p className="text-slate-400">Total Stock</p>
            <h2 className="mt-2 text-3xl font-bold">
              {products.reduce((sum, product) => sum + product.quantity, 0)}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <Package className="mb-4 text-amber-400" size={30} />
            <p className="text-slate-400">Low Stock</p>
            <h2 className="mt-2 text-3xl font-bold">{lowStock}</h2>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
  <Package className="mb-4 text-red-400" size={30} />
  <p className="text-slate-400">Out of Stock</p>
  <h2 className="mt-2 text-3xl font-bold">{outOfStock}</h2>
</div>

        {showForm && (
          <div className="mb-6 rounded-2xl border border-violet-500/30 bg-white/5 p-6">
            <div className="mb-5 flex items-center justify-between">
  <h2 className="text-xl font-bold">
    {editingProduct ? 'Edit Product' : 'Add New Product'}
  </h2>

  <button
    onClick={() => {
      setShowForm(false)
      setEditingProduct(null)
      setName('')
      setPrice('')
      setQuantity('')
    }}
    className="text-slate-400 hover:text-white"
  >
    <X size={22} />
  </button>
</div>

            <div className="grid gap-4 md:grid-cols-3">
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Product Name"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-violet-500"
              />

              <input
                type="number"
                min="0.01"
                value={price}
                onChange={e => setPrice(e.target.value)}
                placeholder="Price (₹)"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-violet-500"
              />

              <input
                type="number"
                min="0"
                step="1"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                placeholder="Quantity"
                className="rounded-xl border border-white/10 bg-[#111827] p-3 outline-none focus:border-violet-500"
              />
            </div>

            <button
              onClick={addProduct}
              className="mt-5 rounded-xl bg-violet-600 px-6 py-3 font-medium hover:bg-violet-500"
            >
              {editingProduct ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        )}
       {lowStock > 0 && (
  <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
    <p className="font-semibold text-amber-400">
      ⚠️ Low Stock Alert
    </p>
    <p className="mt-1 text-sm text-slate-300">
      {lowStock} product(s) have less than 10 units remaining.
      Consider restocking soon.
    </p>
  </div>
)}

{outOfStock > 0 && (
  <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
    <p className="font-semibold text-red-400">
      Out of Stock Alert
    </p>
    <p className="mt-1 text-sm text-slate-300">
      {outOfStock} product(s) are currently out of stock.
    </p>
  </div>
)}
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <Search className="text-slate-400" size={20} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="border-b border-white/10 p-5">
            <h2 className="text-xl font-semibold">Inventory List</h2>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
             No products found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-sm text-slate-400">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product.id} className="border-t border-white/10">
                      <td className="p-4 font-medium">{product.name}</td>
                      <td className="p-4">₹{product.price.toLocaleString('en-IN')}</td>
                      <td className="p-4">{product.quantity}</td>
                      <td className="p-4">
                       <span className={`rounded-full px-3 py-1 text-xs ${
  product.quantity === 0
    ? 'bg-red-500/20 text-red-400'
    : product.quantity < 10
      ? 'bg-amber-500/20 text-amber-400'
      : 'bg-emerald-500/20 text-emerald-400'
}`}>
  {product.quantity === 0
    ? 'Out of Stock'
    : product.quantity < 10
      ? 'Low Stock'
      : 'In Stock'}
</span>
                      </td>
                      <td className="p-4">
  <div className="flex items-center gap-3">
    <button
      onClick={() => editProduct(product)}
      className="text-blue-400 hover:text-blue-300"
      title="Edit Product"
    >
      <Pencil size={18} />
    </button>

    <button
      onClick={() => deleteProduct(product.id)}
      className="text-red-400 hover:text-red-300"
      title="Delete Product"
    >
      <Trash2 size={18} />
    </button>
  </div>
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
