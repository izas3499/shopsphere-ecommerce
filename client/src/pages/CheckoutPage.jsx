import { useState } from 'react'
import { ArrowLeft, LoaderCircle, LockKeyhole, ShoppingBag } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { resetCartState } from '../features/cart/cartSlice'
import { placeOrder } from '../features/orders/ordersSlice'
import formatCurrency from '../utils/formatCurrency'
import { getEffectiveProductPrice } from '../utils/productPricing'

const addressFields = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name' },
  { name: 'phone', label: 'Phone number', autoComplete: 'tel', type: 'tel' },
  { name: 'street', label: 'Street address', autoComplete: 'street-address' },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'state', label: 'State', autoComplete: 'address-level1' },
  { name: 'pincode', label: 'PIN code', autoComplete: 'postal-code' },
]

function CheckoutPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, subtotal, loading: cartLoading } = useSelector((state) => state.cart)
  const { placingOrder, error } = useSelector((state) => state.orders)
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [orderPlaced, setOrderPlaced] = useState(false)

  if (cartLoading && items.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status">
        <LoaderCircle size={32} className="animate-spin text-indigo-600" aria-hidden="true" />
        <span className="sr-only">Loading your cart</span>
      </div>
    )
  }

  if (items.length === 0 && !placingOrder && !orderPlaced) {
    return <Navigate to="/cart" replace />
  }

  const shipping = subtotal >= 499 ? 0 : 49
  const grandTotal = subtotal + shipping

  const handleAddressChange = (event) => {
    setShippingAddress((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const createdOrder = await dispatch(placeOrder({
        shippingAddress,
        paymentMethod,
      })).unwrap()

      setOrderPlaced(true)
      dispatch(resetCartState())
      navigate(`/orders/${createdOrder._id}`, { replace: true })
    } catch {
      // The rejected thunk stores the API message in orders.error for display below.
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8">
        <Link to="/cart" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to cart
        </Link>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Almost yours</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-bold text-slate-900">Shipping Address</h2>
            <p className="mt-1 text-sm text-slate-600">Where should we deliver your order?</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {addressFields.map(({ name, label, autoComplete, type = 'text' }) => (
                <label key={name} className={`block ${name === 'street' ? 'sm:col-span-2' : ''}`}>
                  <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
                  <input
                    type={type}
                    name={name}
                    value={shippingAddress[name]}
                    onChange={handleAddressChange}
                    autoComplete={autoComplete}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-bold text-slate-900">Payment Method</h2>
            <label className="mt-4 block">
              <span className="sr-only">Choose a payment method</span>
              <select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="COD">Cash on Delivery (COD)</option>
                <option value="RAZORPAY" disabled>Online Payment (Coming Next)</option>
              </select>
            </label>
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <ul className="mt-4 max-h-72 space-y-4 overflow-y-auto border-b border-slate-200 pb-4">
            {items.map((item) => {
              const product = item.product
              const price = item.price ?? getEffectiveProductPrice(product)
              const lineTotal = item.lineTotal ?? price * item.quantity

              return (
                <li key={product._id} className="flex justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-medium text-slate-800">{product.name}</p>
                    <p className="mt-1 text-slate-500">Qty {item.quantity} × {formatCurrency(price)}</p>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-900">{formatCurrency(lineTotal)}</span>
                </li>
              )
            })}
          </ul>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 text-slate-600">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatCurrency(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-slate-600">
              <dt>Shipping</dt>
              <dd className="font-semibold text-slate-900">{shipping === 0 ? 'Free' : formatCurrency(shipping)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-200 pt-4 text-base font-bold text-slate-900">
              <dt>Grand Total</dt>
              <dd>{formatCurrency(grandTotal)}</dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={placingOrder || items.length === 0}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white shadow-lg shadow-indigo-600/15 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
          >
            {placingOrder
              ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              : <ShoppingBag size={18} aria-hidden="true" />}
            {placingOrder ? 'Placing Order...' : 'Place Order'}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <LockKeyhole size={13} aria-hidden="true" />
            Your information is kept secure.
          </p>
        </aside>
      </form>
    </div>
  )
}

export default CheckoutPage
