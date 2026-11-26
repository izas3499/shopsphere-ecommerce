import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import formatCurrency from '../utils/formatCurrency'

const fallbackImage = 'https://placehold.co/640x480/f1f5f9/64748b?text=Image+unavailable'

function ProductCard({ product }) {
  const image = product.images?.[0]?.url || fallbackImage
  const productPath = `/products/${product.slug || product._id}`
  const isDiscounted = product.discountPrice != null && product.discountPrice < product.price

  const useFallbackImage = (event) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = fallbackImage
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link to={productPath} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={useFallbackImage}
          className="size-full object-cover transition duration-300 group-hover:scale-105"
        />
        {product.category?.name && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
            {product.category.name}
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="p-4 sm:p-5">
        {product.brand && (
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {product.brand}
          </p>
        )}
        <Link
          to={productPath}
          className="mt-1 line-clamp-2 min-h-12 text-base font-semibold leading-6 text-slate-900 hover:text-emerald-700"
        >
          {product.name}
        </Link>

        <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
          <Star size={16} className="fill-amber-400 text-amber-400" aria-hidden="true" />
          <span className="font-semibold text-slate-800">
            {Number(product.ratingsAverage || 0).toFixed(1)}
          </span>
          <span>({product.numReviews || 0} reviews)</span>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          {isDiscounted ? (
            <>
              <span className="text-lg font-bold text-emerald-700">
                {formatCurrency(product.discountPrice)}
              </span>
              <span className="text-sm text-slate-500 line-through">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProductCard
