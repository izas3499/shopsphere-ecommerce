import { ArrowLeft, LoaderCircle, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { clearCart, removeCartItem, updateCartItem } from '../features/cart/cartSlice'
import formatCurrency from '../utils/formatCurrency'
import { getEffectiveProductPrice, isProductDiscounted } from '../utils/productPricing'

const fallbackImage = 'https://placehold.co/240x240/f1f5f9/64748b?text=Image+unavailable'

function CartPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, totalItems, subtotal, loading, updating, error } = useSelector((state) => state.cart)

  const handleImageError = (event) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = fallbackImage
  }

  const shipping = subtotal >= 499 ? 0 : 49
  const grandTotal = subtotal + shipping
  const shippingProgress = Math.min(100, (subtotal / 499) * 100)
  const remainingForFreeShipping = Math.max(0, 499 - subtotal)

  if (loading && items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8" role="status">
        <div className="mb-8 h-9 w-48 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        </div>
        <span className="sr-only">Loading cart</span>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:py-24">
        {error && (
          <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <ShoppingBag size={28} aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-slate-600">Browse the collection and add something you love.</p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Your selections</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">Shopping Cart</h1>
          <p className="mt-2 text-sm text-slate-600">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          disabled={updating}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trash2 size={16} aria-hidden="true" />
          Clear Cart
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="Cart items" className="space-y-4">
          {items.map((item) => {
            const product = item.product
            const price = item.price ?? getEffectiveProductPrice(product)
            const lineTotal = item.lineTotal ?? price * item.quantity
            const stock = Number(product.stock || 0)
            const discounted = isProductDiscounted(product)

            return (
              <article
                key={product._id}
                className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[128px_minmax(0,1fr)] sm:items-center sm:p-5"
              >
                <Link
                  to={`/products/${product.slug || product._id}`}
                  className="block aspect-square overflow-hidden rounded-xl bg-slate-100 sm:size-32"
                >
                  <img
                    src={product.images?.[0]?.url || fallbackImage}
                    alt={product.name}
                    onError={handleImageError}
                    className="size-full object-cover"
                  />
                </Link>

                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {product.brand && (
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {product.brand}
                        </p>
                      )}
                      <Link
                        to={`/products/${product.slug || product._id}`}
                        className="mt-1 block text-lg font-bold text-slate-900 transition-colors hover:text-blue-700"
                      >
                        {product.name}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => dispatch(removeCartItem(product._id))}
                      disabled={updating}
                      aria-label={`Remove ${product.name} from cart`}
                      className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-bold text-slate-900">{formatCurrency(price)}</p>
                      {discounted && (
                        <p className="text-sm text-slate-500 line-through">{formatCurrency(product.price)}</p>
                      )}
                    </div>

                    <div className="flex items-center rounded-lg border border-slate-300">
                      <button
                        type="button"
                        onClick={() => dispatch(updateCartItem({
                          productId: product._id,
                          quantity: item.quantity - 1,
                        }))}
                        disabled={updating || item.quantity <= 1}
                        aria-label={`Decrease ${product.name} quantity`}
                        className="p-2.5 text-slate-700 transition hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus size={16} aria-hidden="true" />
                      </button>
                      <span className="min-w-9 text-center text-sm font-semibold" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => dispatch(updateCartItem({
                          productId: product._id,
                          quantity: item.quantity + 1,
                        }))}
                        disabled={updating || item.quantity >= stock}
                        aria-label={`Increase ${product.name} quantity`}
                        className="p-2.5 text-slate-700 transition hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus size={16} aria-hidden="true" />
                      </button>
                    </div>

                    <p className="w-full text-right text-sm font-semibold text-slate-700 sm:w-auto">
                      {formatCurrency(lineTotal)}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700 shadow-sm">
                <Truck size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">
                  {shipping === 0
                    ? 'You unlocked FREE shipping!'
                    : <>Add {formatCurrency(remainingForFreeShipping)} more for FREE shipping</>}
                </p>
                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-blue-100"
                  role="progressbar"
                  aria-label="Progress toward free shipping"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={Math.round(shippingProgress)}
                >
                  <div
                    className="h-full rounded-full bg-blue-600 transition-[width] duration-500"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">Free delivery on orders of ₹499 or more.</p>
              </div>
            </div>
          </div>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-4 text-slate-600">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatCurrency(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-slate-600">
              <dt>Shipping</dt>
              <dd className="font-semibold text-blue-700">
                {shipping === 0 ? 'Free' : formatCurrency(shipping)}
              </dd>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <div className="flex justify-between gap-4 text-base font-bold text-slate-900">
                <dt>Grand Total</dt>
                <dd>{formatCurrency(grandTotal)}</dd>
              </div>
            </div>
          </dl>
          <button
            type="button"
            disabled={updating}
            onClick={() => navigate('/checkout')}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updating
              ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              : <ShoppingBag size={18} aria-hidden="true" />}
            Proceed to Checkout
          </button>
          <Link to="/products" className="mt-4 block text-center text-sm font-bold text-blue-700 hover:text-blue-900">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  )
}

export default CartPage
