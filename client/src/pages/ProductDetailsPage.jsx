import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, Heart, LoaderCircle, Minus, Plus, ShoppingBag, Star, Trash2 } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addToCart } from '../features/cart/cartSlice'
import { toggleWishlistItem } from '../features/wishlist/wishlistSlice'
import {
  deleteProductReview,
  fetchProductByIdOrSlug,
  fetchProductReviews,
  submitProductReview,
} from '../features/products/productsSlice'
import formatCurrency from '../utils/formatCurrency'
import {
  getEffectiveProductPrice,
  getProductDiscountPercentage,
  isProductDiscounted,
} from '../utils/productPricing'

const fallbackImage = 'https://placehold.co/900x900/f1f5f9/64748b?text=Image+unavailable'
const reviewDateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })

function formatReviewDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : reviewDateFormatter.format(date)
}

function ProductDetailsPage() {
  const { idOrSlug } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const {
    selectedProduct: product,
    detailsLoading,
    error,
    reviews,
    reviewsLoading,
    reviewsError,
    reviewSubmitting,
    reviewDeletingIds,
    reviewActionError,
  } = useSelector((state) => state.products)
  const { user, isAuthenticated } = useSelector((state) => state.auth)
  const { updating: cartUpdating, error: cartError } = useSelector((state) => state.cart)
  const { items: wishlistItems, togglingIds } = useSelector((state) => state.wishlist)
  const [selection, setSelection] = useState({ identifier: idOrSlug, activeImage: 0, quantity: 1 })
  const [cartFeedback, setCartFeedback] = useState('')
  const [wishlistError, setWishlistError] = useState('')
  const [reviewRating, setReviewRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const reviewsProductId = useRef(null)
  const activeImage = selection.identifier === idOrSlug ? selection.activeImage : 0
  const quantity = selection.identifier === idOrSlug ? selection.quantity : 1
  const productId = product?._id
  const isSaved = wishlistItems.some((item) => item._id === productId)
  const isTogglingWishlist = togglingIds.includes(productId)

  useEffect(() => {
    dispatch(fetchProductByIdOrSlug(idOrSlug))
  }, [dispatch, idOrSlug])

  useEffect(() => {
    if (productId && reviewsProductId.current !== productId) {
      reviewsProductId.current = productId
      dispatch(fetchProductReviews(productId))
      setReviewRating(0)
      setHoveredRating(0)
      setReviewComment('')
    }
  }, [dispatch, productId])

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
        <Link to="/products" className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-800">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to products
        </Link>
      </div>
    )
  }

  const images = product.images?.length ? product.images : [{ url: fallbackImage }]
  const currentImage = images[activeImage]?.url || fallbackImage
  const isDiscounted = isProductDiscounted(product)
  const discountPercent = getProductDiscountPercentage(product)
  const effectivePrice = getEffectiveProductPrice(product)
  const inStock = product.stock > 0
  const stockMessage = !inStock
    ? 'Out of stock'
    : product.stock <= 5
      ? `Only ${product.stock} left in stock`
      : `${product.stock} available`
  const displayedRating = Number(product.ratingsAverage || 0)
  const displayedReviewCount = Number(product.numReviews || 0)
  const ratingCountForSummary = displayedReviewCount || reviews.length
  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => Number(review.rating) === rating).length,
  }))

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

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setWishlistError('')
    try {
      await dispatch(toggleWishlistItem(product._id)).unwrap()
    } catch (actionError) {
      setWishlistError(typeof actionError === 'string' ? actionError : 'Unable to update wishlist')
    }
  }

  const refreshProductReviewData = () => {
    dispatch(fetchProductByIdOrSlug(idOrSlug))
    dispatch(fetchProductReviews(product._id))
  }

  const handleReviewSubmit = async (event) => {
    event.preventDefault()
    if (!reviewRating || !reviewComment.trim()) return

    const result = await dispatch(submitProductReview({
      productId: product._id,
      rating: reviewRating,
      comment: reviewComment.trim(),
    }))
    if (submitProductReview.fulfilled.match(result)) {
      setReviewRating(0)
      setHoveredRating(0)
      setReviewComment('')
      refreshProductReviewData()
    }
  }

  const handleReviewDelete = async (reviewId) => {
    const result = await dispatch(deleteProductReview(reviewId))
    if (deleteProductReview.fulfilled.match(result)) {
      refreshProductReviewData()
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link to="/" className="transition-colors hover:text-blue-700">Home</Link>
        <ChevronRight size={15} aria-hidden="true" />
        <Link to="/products" className="transition-colors hover:text-blue-700">Products</Link>
        {product.category?.name && (
          <>
            <ChevronRight size={15} aria-hidden="true" />
            <span>{product.category.name}</span>
          </>
        )}
      </nav>

      <div className="grid gap-9 lg:grid-cols-2 lg:gap-14">
        <div className="self-start lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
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
                  className={`size-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${activeImage === index ? 'border-blue-600 ring-2 ring-blue-100' : 'border-transparent'}`}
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
            <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
              {product.category.name}
            </p>
          )}
          {product.brand && (
            <p className="mt-3 text-sm font-medium uppercase tracking-wide text-slate-500">
              {product.brand}
            </p>
          )}
          <div className="mt-2 flex items-start justify-between gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {product.name}
            </h1>
            <button
              type="button"
              onClick={handleToggleWishlist}
              disabled={isTogglingWishlist}
              aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              aria-pressed={isSaved}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
            >
              {isTogglingWishlist
                ? <LoaderCircle size={19} className="animate-spin" aria-hidden="true" />
                : <Heart size={20} className={isSaved ? 'fill-rose-500 text-rose-500' : ''} aria-hidden="true" />}
            </button>
          </div>
          {wishlistError && <p role="alert" className="mt-2 text-sm text-rose-700">{wishlistError}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <Star size={17} className="fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="font-semibold text-slate-900">
              {displayedRating.toFixed(1)}
            </span>
            <span>({displayedReviewCount} reviews)</span>
            <a href="#customer-reviews-heading" className="ml-1 font-semibold text-blue-700 underline decoration-blue-200 underline-offset-4 hover:text-blue-900">
              Read reviews
            </a>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className={`text-3xl font-extrabold ${isDiscounted ? 'text-blue-700' : 'text-slate-950'}`}>
                {formatCurrency(effectivePrice)}
              </span>
              {isDiscounted && (
                <>
                  <span className="text-base text-slate-400 line-through">{formatCurrency(product.price)}</span>
                  <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-rose-700">
                    {discountPercent}% OFF
                  </span>
                </>
              )}
            </div>
            {isDiscounted && (
              <p className="mt-2 text-sm font-medium text-slate-600">
                You save <span className="font-bold text-blue-700">{formatCurrency(product.price - product.discountPrice)}</span> on this item.
              </p>
            )}
          </div>

          <p className="mt-6 whitespace-pre-line leading-7 text-slate-600">{product.description}</p>

          <div className={`mt-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold ${
            !inStock ? 'bg-rose-50 text-rose-700' : product.stock <= 5 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'
          }`}>
            <span className={`size-2 rounded-full ${!inStock ? 'bg-rose-500' : product.stock <= 5 ? 'bg-amber-500' : 'bg-emerald-500'}`} aria-hidden="true" />
            {stockMessage}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:flex-nowrap">
            <div className="flex h-12 items-center rounded-xl border border-slate-300 bg-white shadow-sm">
              <button
                type="button"
                onClick={() => setSelection({ identifier: idOrSlug, activeImage, quantity: Math.max(1, quantity - 1) })}
                disabled={!inStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="p-3 text-slate-700 transition hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <span className="min-w-9 text-center text-sm font-semibold" aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => setSelection({ identifier: idOrSlug, activeImage, quantity: Math.min(product.stock, quantity + 1) })}
                disabled={!inStock || quantity >= product.stock}
                aria-label="Increase quantity"
                className="p-3 text-slate-700 transition hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              disabled={!inStock || cartUpdating}
              onClick={handleAddToCart}
              className="inline-flex min-h-12 min-w-48 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white shadow-lg shadow-blue-600/15 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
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

      <section aria-labelledby="customer-reviews-heading" className="mt-14 border-t border-slate-200 pt-10">
        <div className="mb-7">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">What customers think</p>
          <h2 id="customer-reviews-heading" className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Customer Reviews &amp; Ratings
          </h2>
        </div>

        {!reviewsLoading && (
          <div className="mb-7 grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-[200px_minmax(0,1fr)] sm:items-center sm:p-6">
            <div className="text-center sm:border-r sm:border-slate-100 sm:pr-6">
              <p className="text-4xl font-extrabold tracking-tight text-slate-950">{displayedRating.toFixed(1)}</p>
              <div className="mt-2 flex justify-center gap-0.5" aria-label={`${displayedRating.toFixed(1)} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <Star key={rating} size={16} className={displayedRating >= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} aria-hidden="true" />
                ))}
              </div>
              <p className="mt-2 text-xs font-medium text-slate-500">
                Based on {ratingCountForSummary} {ratingCountForSummary === 1 ? 'review' : 'reviews'}
              </p>
            </div>
            <div className="space-y-2.5">
              {ratingDistribution.map(({ rating, count }) => {
                const percentage = reviews.length ? (count / reviews.length) * 100 : 0
                return (
                  <div key={rating} className="grid grid-cols-[32px_minmax(0,1fr)_28px] items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">{rating}<Star size={12} className="fill-amber-400 text-amber-400" aria-hidden="true" /></span>
                    <span className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <span className="block h-full rounded-full bg-amber-400 transition-[width]" style={{ width: `${percentage}%` }} />
                    </span>
                    <span className="text-right tabular-nums">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            {isAuthenticated ? (
              <>
                <h3 className="text-lg font-bold text-slate-900">Write a review</h3>
                <p className="mt-1 text-sm text-slate-500">Share your experience with this product.</p>
                <form onSubmit={handleReviewSubmit} className="mt-5">
                  <fieldset>
                    <legend className="text-sm font-semibold text-slate-700">Your rating</legend>
                    <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHoveredRating(0)}>
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onMouseEnter={() => setHoveredRating(rating)}
                          onFocus={() => setHoveredRating(rating)}
                          onBlur={() => setHoveredRating(0)}
                          onClick={() => setReviewRating(rating)}
                          aria-label={`${rating} ${rating === 1 ? 'star' : 'stars'}`}
                          aria-pressed={reviewRating === rating}
                          className="rounded p-1 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-300"
                        >
                          <Star
                            size={25}
                            aria-hidden="true"
                            className={(hoveredRating || reviewRating) >= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'}
                          />
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <label htmlFor="review-comment" className="mt-5 block text-sm font-semibold text-slate-700">
                    Your review
                  </label>
                  <textarea
                    id="review-comment"
                    value={reviewComment}
                    onChange={(event) => setReviewComment(event.target.value)}
                    maxLength={500}
                    rows={5}
                    placeholder="What did you like or dislike?"
                    className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  />
                  <p className="mt-1 text-right text-xs text-slate-500">{reviewComment.length}/500</p>

                  {reviewActionError && (
                    <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                      {reviewActionError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={reviewSubmitting || !reviewRating || !reviewComment.trim()}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewSubmitting && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
                    {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </>
            ) : (
              <div>
                <h3 className="text-lg font-bold text-slate-900">Have you tried this product?</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  <Link to="/login" className="font-semibold text-blue-700 hover:text-blue-900">
                    Log in to write a review
                  </Link>
                </p>
              </div>
            )}
          </aside>

          <div className="min-w-0">
            {reviewsError && (
              <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {reviewsError}
              </p>
            )}
            {reviewActionError && !isAuthenticated && (
              <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {reviewActionError}
              </p>
            )}
            {reviewsLoading ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-12 text-sm text-slate-500" role="status">
                <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                Loading reviews...
              </div>
            ) : reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => {
                  const canDelete = user?._id === review.user?._id || user?.role === 'admin'
                  const isDeleting = reviewDeletingIds.includes(review._id)
                  const reviewAuthor = review.user?.name || 'Customer'
                  return (
                    <article key={review._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-100 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700" aria-hidden="true">
                            {reviewAuthor.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">{reviewAuthor}</p>
                            <p className="mt-1 text-xs text-slate-500">{formatReviewDate(review.createdAt)}</p>
                          </div>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleReviewDelete(review._id)}
                            disabled={isDeleting}
                            aria-label={`Delete review by ${reviewAuthor}`}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isDeleting
                              ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                              : <Trash2 size={15} aria-hidden="true" />}
                            Delete
                          </button>
                        )}
                      </div>
                      <div className="mt-3 flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <Star
                            key={rating}
                            size={17}
                            aria-hidden="true"
                            className={Number(review.rating) >= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'}
                          />
                        ))}
                      </div>
                      <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
                        {review.comment}
                      </p>
                    </article>
                  )
                })}
              </div>
            ) : reviewsError ? null : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <Star size={30} className="mx-auto text-amber-400" aria-hidden="true" />
                <p className="mt-3 font-semibold text-slate-900">No reviews yet.</p>
                <p className="mt-1 text-sm text-slate-600">Be the first to review this product!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {cartFeedback && (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl">
          {cartFeedback}
        </div>
      )}
    </div>
  )
}

export default ProductDetailsPage
