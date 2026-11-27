import { useEffect, useState } from 'react'
import { LoaderCircle, ShoppingCart, Star } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { addToCart } from '../features/cart/cartSlice'
import formatCurrency from '../utils/formatCurrency'

const fallbackImage = 'https://placehold.co/640x480/f1f5f9/64748b?text=Image+unavailable'

function ProductCard({ product }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)
  const updating = useSelector((state) => state.cart.updating)
  const [feedback, setFeedback] = useState('')
  const image = product.images?.[0]?.url || fallbackImage
  const productPath = `/products/${product.slug || product._id}`
  const isDiscounted = product.discountPrice != null && product.discountPrice < product.price
  const discountPercent = isDiscounted
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0
  const stock = Number(product.stock || 0)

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
      setFeedback('Added to Cart')
    } catch (error) {
      setFeedback(typeof error === 'string' ? error : 'Unable to add product to cart')
    }
  }

  const useFallbackImage = (event) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = fallbackImage
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-900/[0.06]">
      <Link to={productPath} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={useFallbackImage}
          className="size-full object-cover transition duration-500 ease-out group-hover:scale-105"
        />
        {product.category?.name && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
            {product.category.name}
          </span>
        )}
        {isDiscounted && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        {stock <= 5 && (
          <span className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
            stock === 0 ? 'bg-slate-900/90 text-white' : 'bg-amber-100 text-amber-900'
          }`}>
            {stock === 0 ? 'Out of stock' : `Only ${stock} left`}
          </span>
        )}
      </Link>

      <div className="p-4 sm:p-5">
        {product.brand && (
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
            {product.brand}
          </p>
        )}
        <Link
          to={productPath}
          className="mt-1 block line-clamp-2 min-h-12 text-base font-bold leading-6 text-slate-900 transition-colors hover:text-indigo-700"
        >
          {product.name}
        </Link>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600" aria-label={`${Number(product.ratingsAverage || 0).toFixed(1)} out of 5 stars, ${product.numReviews || 0} reviews`}>
          <Star size={15} className="fill-amber-400 text-amber-400" aria-hidden="true" />
          <span className="font-bold text-slate-800">{Number(product.ratingsAverage || 0).toFixed(1)}</span>
          <span className="text-slate-400" aria-hidden="true">·</span>
          <span>{product.numReviews || 0} reviews</span>
        </div>

        <div className="mt-4 flex min-h-8 flex-wrap items-baseline gap-x-2 gap-y-1">
          {isDiscounted ? (
            <>
              <span className="text-lg font-extrabold text-indigo-700">
                {formatCurrency(product.discountPrice)}
              </span>
              <span className="text-sm font-medium text-slate-400 line-through">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-lg font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={stock === 0 || updating}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {updating
            ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
            : <ShoppingCart size={17} aria-hidden="true" />}
          {updating ? 'Adding...' : 'Add to Cart'}
        </button>
        {feedback && (
          <p
            role={feedback === 'Added to Cart' ? 'status' : 'alert'}
            className={`mt-2 text-center text-xs ${feedback === 'Added to Cart' ? 'text-emerald-700' : 'text-rose-700'}`}
          >
            {feedback}
          </p>
        )}
      </div>
    </article>
  )
}

export default ProductCard
