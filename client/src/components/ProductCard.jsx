import { useEffect, useState } from 'react'
import { Heart, LoaderCircle, ShoppingCart, Star } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { addToCart } from '../features/cart/cartSlice'
import { toggleWishlistItem } from '../features/wishlist/wishlistSlice'
import formatCurrency from '../utils/formatCurrency'
import { getEffectiveProductPrice, isProductDiscounted } from '../utils/productPricing'

const fallbackImage = 'https://placehold.co/240x240/f1f5f9/64748b?text=Product'

function ProductCard({ product }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)
  const updating = useSelector((state) => state.cart.updating)
  const { items: wishlistItems, togglingIds } = useSelector((state) => state.wishlist)
  const [feedback, setFeedback] = useState('')
  const [wishlistFeedback, setWishlistFeedback] = useState('')
  const image = product.images?.[0]?.url || fallbackImage
  const productPath = `/products/${product.slug || product._id}`
  const isDiscounted = isProductDiscounted(product)
  const stock = Number(product.stock || 0)
  const price = getEffectiveProductPrice(product)
  const isSaved = wishlistItems.some((item) => item._id === product._id)
  const isTogglingWishlist = togglingIds.includes(product._id)

  useEffect(() => {
    if (!feedback) return undefined
    const timer = window.setTimeout(() => setFeedback(''), 3000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setFeedback('')
    try {
      await dispatch(addToCart({ productId: product._id })).unwrap()
      setFeedback('Added to cart')
    } catch (error) {
      setFeedback(typeof error === 'string' ? error : 'Unable to add product to cart')
    }
  }

  const useFallbackImage = (event) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = fallbackImage
  }

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setWishlistFeedback('')
    try {
      await dispatch(toggleWishlistItem(product._id)).unwrap()
    } catch (error) {
      setWishlistFeedback(typeof error === 'string' ? error : 'Unable to update wishlist')
    }
  }

  return (
    <article className="relative flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-blue-100 hover:shadow-md sm:gap-4 sm:p-3.5">
      <Link to={productPath} className="size-24 shrink-0 overflow-hidden rounded-lg bg-slate-50 sm:size-28">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={useFallbackImage}
          className="size-full object-contain p-1"
        />
      </Link>
      <button
        type="button"
        onClick={handleToggleWishlist}
        disabled={isTogglingWishlist}
        aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        aria-pressed={isSaved}
        className="absolute left-[4.75rem] top-3 inline-flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm transition hover:text-rose-600 disabled:opacity-50 sm:left-[5.75rem]"
      >
        {isTogglingWishlist
          ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
          : <Heart size={16} className={isSaved ? 'fill-rose-500 text-rose-500' : ''} aria-hidden="true" />}
      </button>

      <div className="min-w-0 flex-1 self-stretch pb-8">
        {product.brand && (
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {product.brand}
          </p>
        )}
        <Link
          to={productPath}
          className="mt-1 block line-clamp-2 text-sm font-semibold leading-5 text-slate-800 transition-colors hover:text-blue-700"
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-1 text-xs" aria-label={`${Number(product.ratingsAverage || 0).toFixed(1)} out of 5 stars, ${product.numReviews || 0} reviews`}>
          <Star size={13} className="fill-amber-400 text-amber-400" aria-hidden="true" />
          <span className="font-semibold text-slate-700">{Number(product.ratingsAverage || 0).toFixed(1)}</span>
          <span className="text-slate-400">({product.numReviews || 0})</span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-extrabold text-slate-900">{formatCurrency(price)}</span>
          {isDiscounted && (
            <span className="text-xs text-slate-400 line-through">{formatCurrency(product.price)}</span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={stock === 0 || updating}
        aria-label={`Add ${product.name} to cart`}
        title={stock === 0 ? 'Out of stock' : 'Add to cart'}
        className="absolute bottom-3 right-3 inline-flex size-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
      >
        {updating
          ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          : <ShoppingCart size={16} aria-hidden="true" />}
      </button>
      {feedback && (
        <p
          role={feedback === 'Added to cart' ? 'status' : 'alert'}
          className={`absolute bottom-3 left-[7.25rem] right-14 truncate text-[11px] ${feedback === 'Added to cart' ? 'text-emerald-700' : 'text-rose-700'}`}
        >
          {feedback}
        </p>
      )}
      {wishlistFeedback && (
        <p role="alert" className="absolute left-3 top-2 z-10 rounded bg-white/95 px-2 py-1 text-[10px] text-rose-700 shadow">
          {wishlistFeedback}
        </p>
      )}
    </article>
  )
}

export default ProductCard
