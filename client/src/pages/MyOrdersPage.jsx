import { useEffect } from 'react'
import { ArrowRight, PackageCheck } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchMyOrders } from '../features/orders/ordersSlice'
import formatCurrency from '../utils/formatCurrency'

const statusStyles = {
  PROCESSING: 'bg-amber-100 text-amber-800',
  SHIPPED: 'bg-sky-100 text-sky-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
}

function MyOrdersPage() {
  const dispatch = useDispatch()
  const { myOrders, loading, error } = useSelector((state) => state.orders)

  useEffect(() => {
    dispatch(fetchMyOrders())
  }, [dispatch])

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Your ShopSphere account</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">My Orders</h1>
      </div>

      {error && (
        <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-4" role="status">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
          <span className="sr-only">Loading your orders</span>
        </div>
      ) : myOrders.length ? (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const itemCount = order.orderItems?.reduce((total, item) => total + item.quantity, 0) || 0
            const statusClass = statusStyles[order.orderStatus] || 'bg-slate-100 text-slate-700'
            const orderDate = order.createdAt
              ? new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(order.createdAt))
              : 'Date unavailable'

            return (
              <article key={order._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Order placed {orderDate}</p>
                    <h2 className="mt-1 font-bold text-slate-900">{order.orderNumber}</h2>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass}`}>
                    {order.orderStatus}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Items</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Payment</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{order.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total</p>
                    <p className="mt-1 text-sm font-bold text-slate-900">{formatCurrency(order.totalPrice)}</p>
                  </div>
                </div>

                <Link
                  to={`/orders/${order._id}`}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900"
                >
                  View order details
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <PackageCheck size={27} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No orders yet</h2>
          <p className="mt-2 text-sm text-slate-600">Your order history will show up here.</p>
          <Link to="/products" className="mt-5 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700">
            Browse products
          </Link>
        </div>
      )}
    </div>
  )
}

export default MyOrdersPage
