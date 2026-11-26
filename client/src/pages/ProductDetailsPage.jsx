import { useEffect, useState } from 'react'
import { ArrowLeft, ChevronRight, LoaderCircle, Minus, Plus, ShoppingBag, Star } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addToCart } from '../features/cart/cartSlice'
import { fetchProductByIdOrSlug } from '../features/products/productsSlice'
import formatCurrency from '../utils/formatCurrency'

const fallbackImage = 'https://placehold.co/900x900/f1f5f9/64748b?text=Image+unavailable'

function ProductDetailsPage() {
  const { idOrSlug } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { selectedProduct: product, detailsLoading, error } = useSelector((state) => state.products)
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)
  const { updating: cartUpdating, error: cartError } = useSelector((state) => state.cart)
  const [selection, setSelection] = useState({ identifier: idOrSlug, activeImage: 0, quantity: 1 })
  const [cartFeedback, setCartFeedback] = useState('')
  const activeImage = selection.identifier === idOrSlug ? selection.activeImage : 0
  const quantity = selection.identifier === idOrSlug ? selection.quantity : 1

  useEffect(() => {
    dispatch(fetchProductByIdOrSlug(idOrSlug))
  }, [dispatch, idOrSlug])

  useEffect(() => {
    if (!cartFeedback) return undefined
    const timer = window.setTimeout(() => setCartFeedback(''), 3000)
    return () => window.clearTimeout(timer)
  }, [cartFeedback])

  if (detailsLoading) {
    return (
      <div className="mx-auto grid max-w-7xl animate-pulse gap-8 px-5 py-12 md:grid-cols-2 sm:px-8">
        <div className="aspect-square rounded-2xl bg-slate-200" />
        <div className="space-y-5 py-6">
          <div className="h-4 w-1/3 rounded bg-slate-200" />
          <div className="h-9 w-4/5 rounded bg-slate-200" />
          <div className="h-5 w-1/2 rounded bg-slate-200" />
          <div className="h-24 rounded bg-slate-200" />
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product unavailable</h1>
        <p role="alert" className="mt-3 text-slate-600">{error || 'Product not found.'}</p>
        <Link to="/products" className="mt-6 inline-flex items-center gap-2 font-semibold text-emerald-700 hover:text-emerald-800">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to products
        </Link>
      </div>
    )
  }

  const images = product.images?.length ? product.images : [{ url: fallbackImage }]
  const currentImage = images[activeImage]?.url || fallbackImage
  const isDiscounted = product.discountPrice != null && product.discountPrice < product.price
  const discountPercent = isDiscounted
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0
  const inStock = product.stock > 0

  const useFallbackImage = (event) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = fallbackImage
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setCartFeedback('')
    try {
      await dispatch(addToCart({ productId: product._id, quantity })).unwrap()
      setCartFeedback('Added to Cart')
    } catch {
      setCartFeedback('')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link to="/" className="hover:text-emerald-700">Home</Link>
        <ChevronRight size={15} aria-hidden="true" />
        <Link to="/products" className="hover:text-emerald-700">Products</Link>
        {product.category?.name && (
          <>
            <ChevronRight size={15} aria-hidden="true" />
            <span>{product.category.name}</span>
          </>
        )}
      </nav>

      <div className="grid gap-9 lg:grid-cols-2 lg:gap-14">
        <div>
          <div className="overflow-hidden rounded-2xl bg-white">
            <img
              src={currentImage}
              alt={product.name}
              onError={useFallbackImage}
              className="aspect-square w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={image._id || image.public_id || image.url || index}
                  onClick={() => setSelection({ identifier: idOrSlug, activeImage: index, quantity })}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={activeImage === index}
                  className={`size-20 shrink-0 overflow-hidden rounded-xl border-2 ${activeImage === index ? 'border-emerald-700' : 'border-transparent'}`}
                >
                  <img
                    src={image.url || fallbackImage}
                    alt=""
                    onError={useFallbackImage}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <section className="py-2">
          {product.category?.name && (
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
              {product.category.name}
            </p>
          )}
          {product.brand && (
            <p className="mt-3 text-sm font-medium uppercase tracking-wide text-slate-500">
              {product.brand}
            </p>
          )}
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
            <Star size={17} className="fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="font-semibold text-slate-900">
              {Number(product.ratingsAverage || 0).toFixed(1)}
            </span>
            <span>({product.numReviews || 0} reviews)</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className={`text-3xl font-bold ${isDiscounted ? 'text-emerald-700' : 'text-slate-900'}`}>
              {formatCurrency(isDiscounted ? product.discountPrice : product.price)}
            </span>
            {isDiscounted && (
              <>
                <span className="text-lg text-slate-500 line-through">{formatCurrency(product.price)}</span>
                <span className="rounded-full bg-rose-100 px-3 py-1 text-sm font-bold text-rose-700">
                  {discountPercent}% off
                </span>
              </>
            )}
          </div>

          <p className="mt-6 whitespace-pre-line leading-7 text-slate-600">{product.description}</p>

          <div className={`mt-6 flex items-center gap-2 text-sm font-semibold ${inStock ? 'text-emerald-700' : 'text-rose-700'}`}>
            <span className={`size-2.5 rounded-full ${inStock ? 'bg-emerald-500' : 'bg-rose-500'}`} aria-hidden="true" />
            {inStock ? `${product.stock} in stock` : 'Out of stock'}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-lg border border-slate-300 bg-white">
              <button
                type="button"
                onClick={() => setSelection({ identifier: idOrSlug, activeImage, quantity: Math.max(1, quantity - 1) })}
                disabled={!inStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="p-3 text-slate-700 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <span className="min-w-9 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => setSelection({ identifier: idOrSlug, activeImage, quantity: Math.min(product.stock, quantity + 1) })}
                disabled={!inStock || quantity >= product.stock}
                aria-label="Increase quantity"
                className="p-3 text-slate-700 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              disabled={!inStock || cartUpdating}
              onClick={handleAddToCart}
              className="inline-flex min-w-48 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {cartUpdating
                ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                : <ShoppingBag size={18} aria-hidden="true" />}
              {cartUpdating ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
          {cartError && (
            <p role="alert" className="mt-3 text-sm text-rose-700">{cartError}</p>
          )}
        </section>
      </div>

      {cartFeedback && (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl">
          {cartFeedback}
        </div>
      )}
    </div>
  )
}

export default ProductDetailsPage
