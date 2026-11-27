import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { fetchCategories, fetchProducts } from '../features/products/productsSlice'
import axiosInstance from '../utils/axiosInstance'

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-slate-200" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
        <div className="h-6 w-1/3 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  )
}

function HomePage() {
  const dispatch = useDispatch()
  const {
    items: featuredProducts,
    categories,
    loading: featuredLoading,
    error: featuredError,
  } = useSelector((state) => state.products)
  const [health, setHealth] = useState({ status: 'checking', message: 'Checking store connection' })

  useEffect(() => {
    dispatch(fetchProducts({ featured: 'true', limit: 4 }))
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    let active = true

    axiosInstance.get('/health')
      .then(() => {
        if (active) setHealth({ status: 'connected', message: 'Store systems online' })
      })
      .catch(() => {
        if (active) setHealth({ status: 'error', message: 'Store connection unavailable' })
      })

    return () => {
      active = false
    }
  }, [])

  const healthStyles = {
    checking: 'bg-amber-100 text-amber-900',
    connected: 'bg-emerald-100 text-emerald-800',
    error: 'bg-rose-100 text-rose-800',
  }

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-900 text-white">
        <div className="pointer-events-none absolute -right-36 -top-40 size-[30rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-[22rem] rounded-full border border-white/10" />
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16 lg:py-24">
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-indigo-100 backdrop-blur">
              <Sparkles size={14} className="text-amber-300" aria-hidden="true" />
              The everyday, a little more considered
            </div>
            <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Good finds.
              <span className="block text-indigo-200">Better everyday.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-indigo-100/85 sm:text-lg sm:leading-8">
              Shop thoughtful essentials for your home, wardrobe, work, and everything in between—all in one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-950 shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                Explore the collection
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${healthStyles[health.status]}`}>
                <span className={`size-2 rounded-full ${health.status === 'checking' ? 'animate-pulse bg-amber-500' : health.status === 'connected' ? 'bg-emerald-500' : 'bg-rose-500'}`} aria-hidden="true" />
                <span role="status">{health.message}</span>
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-indigo-400/10 blur-2xl" aria-hidden="true" />
            <div className="relative rounded-[1.75rem] border border-white/15 bg-white/[0.08] p-5 shadow-2xl shadow-slate-950/30 backdrop-blur-xl sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">The ShopSphere promise</p>
                  <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">Shop with confidence</h2>
                </div>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-indigo-100">
                  <ShieldCheck size={23} aria-hidden="true" />
                </span>
              </div>
              <div className="mt-6 divide-y divide-white/10">
                {[
                  { icon: Truck, title: 'Free shipping above ₹499', description: 'A little extra value in every order.' },
                  { icon: ShieldCheck, title: 'Secure checkout', description: 'Your account and checkout are protected.' },
                  { icon: RefreshCw, title: 'Easy returns', description: 'A simpler experience from start to finish.' },
                ].map(({ icon: Icon, title, description }) => (
                  <div key={title} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-indigo-100">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">{title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-indigo-100/70">{description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Browse by interest</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Find your kind of good</h2>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700 transition hover:text-indigo-900">
            All categories
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {categories.length > 0 ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 4).map((category, index) => (
              <Link
                key={category._id}
                to={`/products?category=${encodeURIComponent(category._id)}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${index % 2 === 0 ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                    <Sparkles size={18} aria-hidden="true" />
                  </span>
                  <span className="truncate text-sm font-bold text-slate-800 group-hover:text-indigo-800">{category.name}</span>
                </span>
                <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-700" aria-hidden="true" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-5 h-16 animate-pulse rounded-2xl bg-slate-200" role="status">
            <span className="sr-only">Loading categories</span>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Curated for you</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Featured products</h2>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700 transition hover:text-indigo-900">
            View all products
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {featuredError && (
          <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {featuredError}
          </p>
        )}

        {featuredLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => <ProductCardSkeleton key={index} />)}
          </div>
        ) : featuredProducts.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="text-slate-600">Featured products will appear here soon.</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default HomePage
