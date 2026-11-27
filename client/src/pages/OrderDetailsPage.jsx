import { useEffect } from 'react'
import { ArrowLeft, BadgeCheck, PackageCheck } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { fetchOrderById } from '../features/orders/ordersSlice'
import formatCurrency from '../utils/formatCurrency'

const orderStatusStyles = {
  PROCESSING: 'bg-amber-100 text-amber-800',
  SHIPPED: 'bg-sky-100 text-sky-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
}

const paymentStatusStyles = {
  PENDING: 'bg-amber-100 text-amber-800',
  PAID: 'bg-emerald-100 text-emerald-800',
  FAILED: 'bg-rose-100 text-rose-800',
}

function OrderDetailsPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { currentOrder: order, loading, error } = useSelector((state) => state.orders)

  useEffect(() => {
    dispatch(fetchOrderById(id))
  }, [dispatch, id])

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-5 px-5 py-12 sm:px-8" role="status">
        <div className="h-24 rounded-2xl bg-slate-200" />
        <div className="h-40 rounded-2xl bg-slate-200" />
        <div className="h-64 rounded-2xl bg-slate-200" />
        <span className="sr-only">Loading order details</span>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Order unavailable</h1>
        <p role="alert" className="mt-3 text-slate-600">{error || 'Order not found.'}</p>
        <Link to="/orders" className="mt-6 inline-flex items-center gap-2 font-semibold text-indigo-700 hover:text-indigo-900">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to my orders
        </Link>
      </div>
    )
  }

  const orderStatusClass = orderStatusStyles[order.orderStatus] || 'bg-slate-100 text-slate-700'
  const paymentStatusClass = paymentStatusStyles[order.paymentStatus] || 'bg-slate-100 text-slate-700'

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">
          <ArrowLeft size={16} aria-hidden="true" />
          My Orders
        </Link>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${orderStatusClass}`}>
          {order.orderStatus}
        </span>
      </div>

      <section className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-indigo-700 shadow-sm">
            <BadgeCheck size={25} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-950 sm:text-2xl">Your order has been received</h1>
            <p className="mt-1 text-sm text-slate-600">Thank you for shopping with ShopSphere.</p>
            <p className="mt-3 text-sm font-semibold text-indigo-900">
              Order number: {order.orderNumber}
            </p>
          </div>
        </div>
      </section>

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">Order Items</h2>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${paymentStatusClass}`}>
                Payment {order.paymentStatus}
              </span>
            </div>
            <ul className="mt-5 divide-y divide-slate-100">
              {order.orderItems?.map((item, index) => (
                <li key={`${item.product?._id || item.product || item.name}-${index}`} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-center gap-3">
                    {item.image ? (
                      <img src={item.image} alt="" className="size-14 shrink-0 rounded-lg bg-slate-100 object-cover" />
                    ) : (
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                        <PackageCheck size={20} aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-semibold text-slate-900">{item.name}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Shipping Address</h2>
            <address className="mt-4 not-italic leading-6 text-slate-600">
              <span className="block font-semibold text-slate-900">{order.shippingAddress?.fullName}</span>
              <span className="block">{order.shippingAddress?.phone}</span>
              <span className="block">{order.shippingAddress?.street}</span>
              <span className="block">
                {[order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.pincode]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </address>
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:sticky sm:top-24 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Price Details</h2>
          <p className="mt-1 text-sm text-slate-500">Payment method: {order.paymentMethod}</p>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-4 text-slate-600">
              <dt>Items subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatCurrency(order.itemsPrice)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-slate-600">
              <dt>Shipping</dt>
              <dd className="font-semibold text-slate-900">
                {order.shippingPrice === 0 ? 'Free' : formatCurrency(order.shippingPrice)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-200 pt-4 text-base font-bold text-slate-900">
              <dt>Order total</dt>
              <dd>{formatCurrency(order.totalPrice)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}

export default OrderDetailsPage
