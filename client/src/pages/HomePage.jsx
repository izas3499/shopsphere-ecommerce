import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { fetchProducts } from '../features/products/productsSlice'
import axiosInstance from '../utils/axiosInstance'

function HomePage() {
  const dispatch = useDispatch()
  const { items: featuredProducts, loading: featuredLoading, error: featuredError } = useSelector((state) => state.products)
  const [health, setHealth] = useState({ status: 'checking', message: 'Checking backend connection…' })

  useEffect(() => {
    dispatch(fetchProducts({ featured: 'true', limit: 4 }))
  }, [dispatch])

  useEffect(() => {
    let active = true

    axiosInstance.get('/health')
      .then(() => {
        if (active) {
          setHealth({ status: 'connected', message: 'Backend Connected' })
        }
      })
      .catch(() => {
        if (active) {
          setHealth({ status: 'error', message: 'Backend connection unavailable' })
        }
      })

    return () => {
      active = false
    }
  }, [])

  const healthStyles = {
    checking: 'bg-slate-100 text-slate-700',
    connected: 'bg-emerald-100 text-emerald-800',
    error: 'bg-rose-100 text-rose-800',
  }

  return (
    <div>
      <section className="overflow-hidden bg-emerald-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-2 md:items-center md:py-28">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">
              Welcome to ShopSphere
            </p>
            <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Find your next everyday favorite.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-emerald-100">
              A thoughtful shopping experience for the things you use, love, and share.
            </p>
            <Link
              to="/products"
              className="mt-9 inline-flex rounded-lg bg-white px-6 py-3 font-semibold text-emerald-950 transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Shop All Products
            </Link>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-sm sm:p-10">
            <p className="text-sm font-medium text-emerald-200">ShopSphere system status</p>
            <div className="mt-5 flex items-center gap-3">
              <span
                className={`inline-flex size-3 rounded-full ${
                  health.status === 'connected'
                    ? 'bg-emerald-400'
                    : health.status === 'error'
                      ? 'bg-rose-400'
                      : 'animate-pulse bg-amber-300'
                }`}
                aria-hidden="true"
              />
              <p
                role="status"
                className={`rounded-full px-3 py-1 text-sm font-semibold ${healthStyles[health.status]}`}
              >
                {health.message}
              </p>
            </div>
            <p className="mt-5 text-sm leading-6 text-emerald-100/80">
              Discover carefully selected essentials and everyday favorites.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
              Curated for you
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Featured Products
            </h2>
          </div>
          <Link to="/products" className="font-semibold text-emerald-700 hover:text-emerald-800">
            View all products
          </Link>
        </div>

        {featuredError && (
          <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {featuredError}
          </p>
        )}

        {featuredLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="aspect-[4/3] animate-pulse bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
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
