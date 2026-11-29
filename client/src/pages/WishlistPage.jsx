import { useState } from 'react'
import { Heart, LoaderCircle, ShoppingCart, Trash2 } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { addToCart } from '../features/cart/cartSlice'
import { toggleWishlistItem } from '../features/wishlist/wishlistSlice'
import formatCurrency from '../utils/formatCurrency'
import { getEffectiveProductPrice } from '../utils/productPricing'

const fallbackImage = 'https://placehold.co/240x240/f1f5f9/64748b?text=Product'

function WishlistPage() {
  const dispatch = useDispatch()
  const { items, loading, togglingIds, error } = useSelector((state) => state.wishlist)
  const { updating: cartUpdating } = useSelector((state) => state.cart)
  const [moveError, setMoveError] = useState('')

  const handleMoveToCart = async (productId) => {
    setMoveError('')
    try {
      await dispatch(addToCart({ productId })).unwrap()
      await dispatch(toggleWishlistItem(productId)).unwrap()
    } catch (actionError) {
      setMoveError(typeof actionError === 'string' ? actionError : 'Unable to move this item to your cart')
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Saved for later</p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-extrabold tracking-tight text-slate-950">
          <Heart size={27} className="fill-rose-500 text-rose-500" aria-hidden="true" />
          My Wishlist
        </h1>
      </div>

      {(error || moveError) && (
        <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {moveError || error}
        </p>
      )}

      {loading ? (
        <div className="space-y-3" role="status">
          {[0, 1, 2].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-slate-200" />)}
          <span className="sr-only">Loading your wishlist</span>
        </div>
      ) : items.length ? (
        <div className="space-y-3">
          {items.map((product) => {
            const price = getEffectiveProductPrice(product)
            const toggling = togglingIds.includes(product._id)
            return (
              <article key={product._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                <Link to={`/products/${product.slug || product._id}`} className="size-24 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                  <img src={product.images?.[0]?.url || fallbackImage} alt={product.name} className="size-full object-contain p-1" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/products/${product.slug || product._id}`} className="font-bold text-slate-900 hover:text-blue-700">
                    {product.name}
                  </Link>
                  {product.category?.name && <p className="mt-1 text-sm text-slate-500">{product.category.name}</p>}
                  <p className="mt-2 font-extrabold text-slate-900">{formatCurrency(price)}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleMoveToCart(product._id)}
                    disabled={cartUpdating || toggling || Number(product.stock || 0) <= 0}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {cartUpdating ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <ShoppingCart size={16} aria-hidden="true" />}
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(toggleWishlistItem(product._id))}
                    disabled={toggling}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                  >
                    {toggling ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Trash2 size={16} aria-hidden="true" />}
                    Remove
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Heart size={30} className="mx-auto text-slate-300" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-slate-600">Save products you love and find them here later.</p>
          <Link to="/products" className="mt-5 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700">
            Browse products
          </Link>
        </div>
      )}
    </div>
  )
}

export default WishlistPage
