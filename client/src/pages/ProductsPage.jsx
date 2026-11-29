import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { selectUniqueCategories } from '../features/categories/categoriesSlice'
import { fetchProducts } from '../features/products/productsSlice'

const initialFilters = {
  search: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  deals: false,
  sort: 'newest',
}

function ProductsPage() {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') || ''
  const categoryQuery = searchParams.get('category') || ''
  const sortQuery = searchParams.get('sort') || ''
  const dealsQuery = searchParams.get('deals') === 'true' || searchParams.get('onSale') === 'true'
  const { items, pagination, loading, error } = useSelector((state) => state.products)
  const categories = useSelector(selectUniqueCategories)
  const categoriesError = useSelector((state) => state.categories.error)
  const filterContext = JSON.stringify([searchQuery, categoryQuery, dealsQuery, sortQuery])
  const [catalogState, setCatalogState] = useState(() => ({
    context: filterContext,
    filters: {
      ...initialFilters,
      search: searchQuery,
      category: categoryQuery,
      deals: dealsQuery,
      sort: sortQuery || initialFilters.sort,
    },
    page: 1,
  }))
  const currentCatalogState = useMemo(
    () => (catalogState.context === filterContext
      ? catalogState
      : {
        context: filterContext,
        filters: {
          ...initialFilters,
          search: searchQuery,
          category: categoryQuery,
          deals: dealsQuery,
          sort: sortQuery || initialFilters.sort,
        },
        page: 1,
      }),
    [catalogState, filterContext, searchQuery, categoryQuery, dealsQuery, sortQuery],
  )
  const { filters, page } = currentCatalogState

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const queryParams = { page, limit: 12, sort: filters.sort }
      if (filters.deals) queryParams.deals = 'true'
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && key !== 'sort' && key !== 'deals') {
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
    if (searchParams.toString()) setSearchParams({})
  }

  const listingMode = dealsQuery
    ? 'Hot Deals'
    : sortQuery === 'newest'
      ? 'New Arrivals'
      : ['best-selling', 'popular'].includes(sortQuery)
        ? 'Best Sellers'
        : ''

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
          The ShopSphere collection
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
          {listingMode || 'Shop all products'}
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          {listingMode === 'Hot Deals'
            ? 'Explore products currently available at special prices.'
            : listingMode === 'New Arrivals'
              ? 'Discover the latest additions to the ShopSphere collection.'
              : listingMode === 'Best Sellers'
                ? 'Browse customer favorites, ordered by popularity.'
                : 'Find thoughtful picks for your home, wardrobe, work, and everyday life.'}
        </p>
        {listingMode && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            {listingMode} <X size={13} aria-hidden="true" /> Clear filters
          </button>
        )}
        {(searchQuery || categoryQuery) && !listingMode && (
          <button type="button" onClick={clearFilters} className="mt-3 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-900">
            Clear search and category
          </button>
        )}
      </header>

      <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-blue-700" aria-hidden="true" />
            <h2 className="font-bold text-slate-900">Filters</h2>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-800">Categories</h3>
            <div className="mt-3 space-y-2">
              {categoriesError && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {categoriesError}
                </p>
              )}
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="radio"
                  name="category"
                  value=""
                  checked={!filters.category}
                  onChange={() => updateFilter('category', '')}
                  className="accent-blue-600"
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
                    className="accent-blue-600"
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
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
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
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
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
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <span className="shrink-0">Sort by</span>
              <select
                value={filters.sort}
                onChange={(event) => updateFilter('sort', event.target.value)}
                className="min-w-40 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to high</option>
                <option value="price-desc">Price: High to low</option>
                <option value="rating">Top rated</option>
                <option value="best-selling">Best selling</option>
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
                <div key={index} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3">
                  <div className="size-24 shrink-0 animate-pulse rounded-lg bg-slate-100 sm:size-28" />
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                    <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
                    <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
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
                className="mt-5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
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
