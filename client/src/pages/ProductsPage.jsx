import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { fetchCategories, fetchProducts } from '../features/products/productsSlice'

const initialFilters = {
  search: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  sort: 'newest',
}

function ProductsPage() {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') || ''
  const categoryQuery = searchParams.get('category') || ''
  const { items, pagination, categories, loading, error } = useSelector((state) => state.products)
  const filterContext = JSON.stringify([searchQuery, categoryQuery])
  const [catalogState, setCatalogState] = useState(() => ({
    context: filterContext,
    filters: { ...initialFilters, search: searchQuery, category: categoryQuery },
    page: 1,
  }))
  const currentCatalogState = useMemo(
    () => (catalogState.context === filterContext
      ? catalogState
      : {
        context: filterContext,
        filters: { ...initialFilters, search: searchQuery, category: categoryQuery },
        page: 1,
      }),
    [catalogState, filterContext, searchQuery, categoryQuery],
  )
  const { filters, page } = currentCatalogState

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const queryParams = { page, limit: 12, sort: filters.sort }
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && key !== 'sort') {
          queryParams[key] = value
        }
      })
      dispatch(fetchProducts(queryParams))
    }, filters.search ? 300 : 0)

    return () => window.clearTimeout(timer)
  }, [dispatch, filters, page])

  const updateFilter = (key, value) => {
    setCatalogState((current) => {
      const base = current.context === filterContext ? current : currentCatalogState
      return {
        ...base,
        filters: { ...base.filters, [key]: value },
        page: 1,
      }
    })
  }

  const updatePage = (valueOrUpdater) => {
    setCatalogState((current) => {
      const base = current.context === filterContext ? current : currentCatalogState
      return {
        ...base,
        page: typeof valueOrUpdater === 'function'
          ? valueOrUpdater(base.page)
          : valueOrUpdater,
      }
    })
  }

  const clearFilters = () => {
    setCatalogState({
      context: filterContext,
      filters: { ...initialFilters },
      page: 1,
    })
    if (searchQuery || categoryQuery) setSearchParams({})
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">
          The ShopSphere collection
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          Shop all products
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Find thoughtful picks for your home, wardrobe, work, and everyday life.
        </p>
        {(searchQuery || categoryQuery) && (
          <Link to="/products" className="mt-3 inline-flex text-sm font-semibold text-indigo-700 hover:text-indigo-900">
            Clear search and category
          </Link>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-indigo-700" aria-hidden="true" />
            <h2 className="font-bold text-slate-900">Filters</h2>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-800">Categories</h3>
            <div className="mt-3 space-y-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="radio"
                  name="category"
                  value=""
                  checked={!filters.category}
                  onChange={() => updateFilter('category', '')}
                  className="accent-indigo-600"
                />
                All categories
              </label>
              {categories.map((category) => (
                <label key={category._id} className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="radio"
                    name="category"
                    value={category._id}
                    checked={filters.category === category._id}
                    onChange={() => updateFilter('category', category._id)}
                    className="accent-indigo-600"
                  />
                  {category.name}
                </label>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-800">Price range</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label>
                <span className="sr-only">Minimum price</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(event) => updateFilter('minPrice', event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
              <label>
                <span className="sr-only">Maximum price</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(event) => updateFilter('maxPrice', event.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          >
            <X size={15} aria-hidden="true" />
            Clear filters
          </button>
        </aside>

        <section aria-label="Product results">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block flex-1 sm:max-w-md">
              <span className="sr-only">Search products</span>
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search products..."
                value={filters.search}
                onChange={(event) => updateFilter('search', event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <span className="shrink-0">Sort by</span>
              <select
                value={filters.sort}
                onChange={(event) => updateFilter('sort', event.target.value)}
                className="min-w-40 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to high</option>
                <option value="price_desc">Price: High to low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>

          {error && (
            <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="aspect-[4/3] animate-pulse bg-slate-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                    <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
                    <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length ? (
            <>
              <p className="mb-4 text-sm text-slate-500">
                {pagination.total} {pagination.total === 1 ? 'product' : 'products'}
              </p>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((product) => <ProductCard key={product._id} product={product} />)}
              </div>
              <div className="mt-8 flex items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Page {pagination.page} of {Math.max(pagination.pages, 1)}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => updatePage((current) => Math.max(1, current - 1))}
                    disabled={page <= 1}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePage((current) => Math.min(pagination.pages, current + 1))}
                    disabled={page >= pagination.pages}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <h2 className="text-lg font-bold text-slate-900">No products found</h2>
              <p className="mt-2 text-sm text-slate-600">Try adjusting your search or clearing the filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ProductsPage
