import { useEffect, useState } from 'react'
import {
  Boxes,
  ImagePlus,
  LayoutDashboard,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import {
  createProduct,
  deleteProduct,
  fetchCategories,
  fetchAdminProducts,
  updateProduct,
} from '../features/products/productsSlice'
import { fetchAllOrders, updateOrderStatus } from '../features/orders/ordersSlice'
import axiosInstance from '../utils/axiosInstance'
import formatCurrency from '../utils/formatCurrency'

const orderStatuses = ['PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
const supportedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

const orderStatusStyles = {
  PROCESSING: 'bg-amber-100 text-amber-800',
  SHIPPED: 'bg-sky-100 text-sky-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
}

const stockStyles = {
  low: 'bg-rose-100 text-rose-800',
  available: 'bg-emerald-100 text-emerald-800',
}

const emptyProductForm = {
  name: '',
  description: '',
  price: '',
  discountPrice: '',
  category: '',
  brand: '',
  stock: '',
  imageUrl: '',
  isFeatured: false,
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

function getCustomer(order) {
  const customer = order.user
  return {
    name: customer && typeof customer === 'object'
      ? customer.name || order.shippingAddress?.fullName || 'Guest'
      : order.shippingAddress?.fullName || 'Guest',
    email: customer && typeof customer === 'object' ? customer.email || '—' : '—',
  }
}

function getItemCount(order) {
  return order.orderItems?.reduce((total, item) => total + Number(item.quantity || 0), 0) || 0
}

function OrderStatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${orderStatusStyles[status] || 'bg-slate-100 text-slate-700'}`}>
      {status || 'Unknown'}
    </span>
  )
}

function RecentOrdersTable({ orders }) {
  if (orders.length === 0) {
    return <p className="px-5 py-10 text-center text-sm text-slate-500">No orders to show yet.</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold">Order</th>
            <th className="px-5 py-3 font-semibold">Customer</th>
            <th className="px-5 py-3 font-semibold">Date</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 text-right font-semibold">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order) => {
            const customer = getCustomer(order)
            return (
              <tr key={order._id} className="transition-colors hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">{order.orderNumber}</td>
                <td className="px-5 py-4">
                  <p className="font-medium text-slate-800">{customer.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{customer.email}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-600">{formatDate(order.createdAt)}</td>
                <td className="px-5 py-4"><OrderStatusBadge status={order.orderStatus} /></td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-slate-900">
                  {formatCurrency(Number(order.totalPrice) || 0)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ProductFormModal({ product, categories, saving, onClose, onSubmit }) {
  const [imageUploading, setImageUploading] = useState(false)
  const [imageUploadError, setImageUploadError] = useState('')
  const [uploadPreview, setUploadPreview] = useState('')
  const [form, setForm] = useState(() => {
    if (!product) return emptyProductForm
    return {
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      discountPrice: product.discountPrice ?? '',
      category: product.category?._id || product.category || '',
      brand: product.brand || '',
      stock: product.stock ?? '',
      imageUrl: product.images?.[0]?.url || '',
      isFeatured: Boolean(product.isFeatured),
    }
  })

  useEffect(() => {
    if (!uploadPreview) return undefined
    return () => URL.revokeObjectURL(uploadPreview)
  }, [uploadPreview])

  const setField = (event) => {
    const { name, value, type, checked } = event.target
    if (name === 'imageUrl') {
      setUploadPreview('')
      setImageUploadError('')
    }
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleImageUpload = async (event) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setImageUploadError('')
    if (!supportedImageTypes.has(file.type)) {
      setImageUploadError('Choose a JPEG, PNG, or WebP image.')
      input.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageUploadError('Image must be 5 MB or smaller.')
      input.value = ''
      return
    }

    setUploadPreview(URL.createObjectURL(file))
    setImageUploading(true)
    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await axiosInstance.post('/products/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const imageUrl = response.data?.data?.url
      if (!imageUrl) {
        throw new Error(response.data?.message || 'Image upload response did not contain a URL.')
      }

      setForm((current) => ({ ...current, imageUrl }))
      setUploadPreview('')
    } catch (error) {
      setImageUploadError(error.response?.data?.message || error.message || 'Image upload failed. Please try again.')
    } finally {
      setImageUploading(false)
      input.value = ''
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (imageUploading) return
    onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
      category: form.category,
      brand: form.brand.trim(),
      stock: Number(form.stock),
      images: form.imageUrl.trim() ? [{ url: form.imageUrl.trim() }] : [],
      isFeatured: form.isFeatured,
    })
  }

  const inputClassName = 'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100'
  const labelClassName = 'block text-sm font-medium text-slate-700'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving && !imageUploading) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
          <div>
            <h2 id="product-form-title" className="text-xl font-bold text-slate-900">
              {product ? 'Edit product' : 'Add new product'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">Enter the product details for your catalog.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving || imageUploading}
            aria-label="Close product form"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={`${labelClassName} sm:col-span-2`}>
              Name
              <input name="name" value={form.name} onChange={setField} required className={inputClassName} />
            </label>
            <label className={`${labelClassName} sm:col-span-2`}>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={setField}
                required
                rows="3"
                className={`${inputClassName} resize-y`}
              />
            </label>
            <label className={labelClassName}>
              Price (INR)
              <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={setField} required className={inputClassName} />
            </label>
            <label className={labelClassName}>
              Discount price (INR)
              <input name="discountPrice" type="number" min="0" step="0.01" value={form.discountPrice} onChange={setField} className={inputClassName} />
            </label>
            <label className={labelClassName}>
              Category
              <select name="category" value={form.category} onChange={setField} required className={inputClassName}>
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className={labelClassName}>
              Brand
              <input name="brand" value={form.brand} onChange={setField} className={inputClassName} />
            </label>
            <label className={labelClassName}>
              Stock
              <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={setField} required className={inputClassName} />
            </label>
            <label className={labelClassName}>
              Image URL
              <input name="imageUrl" type="url" value={form.imageUrl} onChange={setField} className={inputClassName} />
            </label>
            <label className={labelClassName}>
              Upload Product Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={saving || imageUploading}
                className={`${inputClassName} cursor-pointer px-2 py-2 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-indigo-700 hover:file:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60`}
              />
            </label>
            <div className="flex items-center gap-3 sm:col-span-2">
              {uploadPreview || form.imageUrl ? (
                <img
                  src={uploadPreview || form.imageUrl}
                  alt="Product image preview"
                  className="size-20 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                />
              ) : (
                <div className="flex size-20 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                  <ImagePlus size={24} aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs text-slate-500">JPEG, PNG, or WebP · Max 5 MB. You can also paste an image URL.</p>
                {imageUploading && (
                  <p role="status" className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700">
                    <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                    Uploading image...
                  </p>
                )}
                {imageUploadError && <p role="alert" className="mt-1.5 text-sm font-medium text-rose-700">{imageUploadError}</p>}
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
              <input
                name="isFeatured"
                type="checkbox"
                checked={form.isFeatured}
                onChange={setField}
                className="size-4 accent-indigo-600"
              />
              Featured product
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving || imageUploading}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || imageUploading || categories.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
              {saving ? 'Saving...' : product ? 'Save changes' : 'Create product'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

function AdminDashboardPage() {
  const dispatch = useDispatch()
  const {
    items,
    categories,
    loading: productsLoading,
    error: productsError,
    adminActionLoading,
    adminActionError,
  } = useSelector((state) => state.products)
  const {
    allOrders,
    adminLoading: ordersLoading,
    adminError: ordersError,
    updatingOrderIds,
  } = useSelector((state) => state.orders)

  const [activeTab, setActiveTab] = useState('Overview')
  const [editingProduct, setEditingProduct] = useState(null)
  const [showProductForm, setShowProductForm] = useState(false)

  useEffect(() => {
    dispatch(fetchAllOrders())
    dispatch(fetchAdminProducts())
    dispatch(fetchCategories())
  }, [dispatch])

  const nonCancelledOrders = allOrders.filter((order) => order.orderStatus !== 'CANCELLED')
  const totalRevenue = nonCancelledOrders.reduce((total, order) => total + (Number(order.totalPrice) || 0), 0)
  const lowStockCount = items.filter((product) => Number(product.stock) <= 5).length
  const recentOrders = [...allOrders]
    .sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0))
    .slice(0, 5)
  const dashboardError = adminActionError || productsError || ordersError

  const openNewProductForm = () => {
    setEditingProduct(null)
    setShowProductForm(true)
  }

  const openEditProductForm = (product) => {
    setEditingProduct(product)
    setShowProductForm(true)
  }

  const closeProductForm = () => {
    setShowProductForm(false)
    setEditingProduct(null)
  }

  const handleProductSubmit = async (productData) => {
    try {
      if (editingProduct) {
        await dispatch(updateProduct({ id: editingProduct._id, productData })).unwrap()
      } else {
        await dispatch(createProduct(productData)).unwrap()
      }
      closeProductForm()
    } catch {
      // The Redux error is displayed above the selected dashboard tab.
    }
  }

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) return
    try {
      await dispatch(deleteProduct(product._id)).unwrap()
    } catch {
      // The Redux error is displayed above the selected dashboard tab.
    }
  }

  const handleOrderStatusChange = (orderId, status) => {
    dispatch(updateOrderStatus({ orderId, status }))
  }

  const tabs = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Products', icon: Package },
    { name: 'Orders', icon: ShoppingBag },
  ]

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Administration</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Admin Dashboard</h1>
            <p className="mt-2 text-slate-600">Manage your catalog and customer orders.</p>
          </div>
          {activeTab === 'Products' && (
            <button
              type="button"
              onClick={openNewProductForm}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <Plus size={17} aria-hidden="true" />
              Add New Product
            </button>
          )}
        </div>
      </header>

      <nav aria-label="Admin dashboard sections" className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-200">
        {tabs.map(({ name, icon: Icon }) => (
          <button
            key={name}
            type="button"
            onClick={() => setActiveTab(name)}
            aria-current={activeTab === name ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === name
                ? 'border-indigo-600 text-indigo-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon size={17} aria-hidden="true" />
            {name}
          </button>
        ))}
      </nav>

      {dashboardError && (
        <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {dashboardError}
        </p>
      )}

      {activeTab === 'Overview' && (
        <section aria-label="Dashboard overview">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: '₹', detail: 'Excluding cancelled orders' },
              { label: 'Total Orders', value: allOrders.length.toLocaleString('en-IN'), icon: ShoppingBag, detail: 'All customer orders' },
              { label: 'Total Products', value: items.length.toLocaleString('en-IN'), icon: Package, detail: 'Active catalog products' },
              { label: 'Low Stock', value: lowStockCount.toLocaleString('en-IN'), icon: Boxes, detail: 'Products with 5 or fewer units' },
            ].map(({ label, value, icon: Icon, detail }) => (
              <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
                  </div>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-700">
                    {typeof Icon === 'string' ? Icon : <Icon size={20} aria-hidden="true" />}
                  </span>
                </div>
                <p className="mt-4 text-xs text-slate-500">{detail}</p>
              </article>
            ))}
          </div>

          <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-bold text-slate-900">Recent Orders</h2>
                <p className="mt-1 text-sm text-slate-500">The latest activity across your store.</p>
              </div>
              {ordersLoading && <LoaderCircle size={18} className="animate-spin text-indigo-700" aria-label="Loading orders" />}
            </div>
            <RecentOrdersTable orders={recentOrders} />
          </section>
        </section>
      )}

      {activeTab === 'Products' && (
        <section aria-label="Product management" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">Products</h2>
              <p className="mt-1 text-sm text-slate-500">Update product details, pricing, and stock levels.</p>
            </div>
            {productsLoading && <LoaderCircle size={18} className="animate-spin text-indigo-700" aria-label="Loading products" />}
          </div>
          {productsLoading && items.length === 0 ? (
            <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-slate-500" role="status">
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              Loading products...
            </div>
          ) : items.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Product</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Price</th>
                    <th className="px-5 py-3 font-semibold">Stock</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((product) => {
                    const stock = Number(product.stock) || 0
                    return (
                      <tr key={product._id} className="transition-colors hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <div className="flex min-w-56 items-center gap-3">
                            {product.images?.[0]?.url ? (
                              <img src={product.images[0].url} alt="" className="size-12 shrink-0 rounded-lg bg-slate-100 object-cover" />
                            ) : (
                              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                <Package size={19} aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="line-clamp-2 font-semibold text-slate-900">{product.name}</p>
                              {product.brand && <p className="mt-0.5 text-xs text-slate-500">{product.brand}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {product.category?.name || 'Uncategorized'}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                          {formatCurrency(Number(product.discountPrice ?? product.price) || 0)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${stock <= 5 ? stockStyles.low : stockStyles.available}`}>
                            {stock === 0 ? 'Out of stock' : `${stock} in stock`}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProductForm(product)}
                              disabled={adminActionLoading}
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                              <Pencil size={14} aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product)}
                              disabled={adminActionLoading}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              <Trash2 size={14} aria-hidden="true" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-16 text-center">
              <Package size={30} className="mx-auto text-slate-400" aria-hidden="true" />
              <p className="mt-3 font-semibold text-slate-800">No products found</p>
              <p className="mt-1 text-sm text-slate-500">Add a product to get your catalog started.</p>
            </div>
          )}
        </section>
      )}

      {activeTab === 'Orders' && (
        <section aria-label="Order management" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">All Orders</h2>
              <p className="mt-1 text-sm text-slate-500">Review customer details and update fulfillment status.</p>
            </div>
            {ordersLoading && <LoaderCircle size={18} className="animate-spin text-indigo-700" aria-label="Loading orders" />}
          </div>
          {ordersLoading && allOrders.length === 0 ? (
            <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-slate-500" role="status">
              <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              Loading orders...
            </div>
          ) : allOrders.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1250px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Items</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Order status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allOrders.map((order) => {
                    const customer = getCustomer(order)
                    return (
                      <tr key={order._id} className="transition-colors hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">{order.orderNumber}</td>
                        <td className="px-4 py-4">
                          <p className="whitespace-nowrap font-medium text-slate-800">{customer.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{customer.email}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">{formatDate(order.createdAt)}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">{getItemCount(order)}</td>
                        <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">
                          {formatCurrency(Number(order.totalPrice) || 0)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <p className="font-medium text-slate-800">{order.paymentMethod || '—'}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{order.paymentStatus || '—'}</p>
                        </td>
                        <td className="px-4 py-4">
                          <label className="sr-only" htmlFor={`order-status-${order._id}`}>
                            Status for {order.orderNumber}
                          </label>
                          <select
                            id={`order-status-${order._id}`}
                            value={order.orderStatus || 'PROCESSING'}
                            disabled={updatingOrderIds.includes(order._id)}
                            onChange={(event) => handleOrderStatusChange(order._id, event.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
                          >
                            {orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                          </select>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-16 text-center text-sm text-slate-500">No orders have been placed yet.</p>
          )}
        </section>
      )}

      {showProductForm && (
        <ProductFormModal
          key={editingProduct?._id || 'new-product'}
          product={editingProduct}
          categories={categories}
          saving={adminActionLoading}
          onClose={closeProductForm}
          onSubmit={handleProductSubmit}
        />
      )}
    </div>
  )
}

export default AdminDashboardPage
