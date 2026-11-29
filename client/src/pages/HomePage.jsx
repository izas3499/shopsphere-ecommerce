import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Heart,
  House,
  Laptop,
  RefreshCw,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Truck,
  Watch,
} from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { selectUniqueCategories } from '../features/categories/categoriesSlice'
import { fetchProducts } from '../features/products/productsSlice'
import axiosInstance from '../utils/axiosInstance'
import { isProductDiscounted } from '../utils/productPricing'

function ProductCardSkeleton() {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white p-3">
      <div className="size-24 shrink-0 animate-pulse rounded-lg bg-slate-100 sm:size-28" />
      <div className="min-w-0 flex-1 space-y-3">
        <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  )
}

function getCategoryIcon(categoryName = '') {
  const name = categoryName.toLowerCase()
  if (name.includes('electronic') || name.includes('tech')) return Laptop
  if (name.includes('fashion') || name.includes('cloth')) return Shirt
  if (name.includes('home') || name.includes('living') || name.includes('kitchen')) return House
  if (name.includes('book') || name.includes('stationery')) return BookOpen
  if (name.includes('health') || name.includes('beauty')) return Heart
  if (name.includes('watch')) return Watch
  return ShoppingBag
}

function HomePage() {
  const dispatch = useDispatch()
  const {
    items: bestSellingProducts,
    loading: productsLoading,
    error: productsError,
  } = useSelector((state) => state.products)
  const categories = useSelector(selectUniqueCategories)
  const categoriesStatus = useSelector((state) => state.categories.status)
  const categoriesError = useSelector((state) => state.categories.error)
  const [health, setHealth] = useState('checking')
  const [activeSlide, setActiveSlide] = useState(0)
  const [isCarouselPaused, setIsCarouselPaused] = useState(false)
  const [banners, setBanners] = useState([])
  const [bannerLoading, setBannerLoading] = useState(true)
  const [bannerLoadError, setBannerLoadError] = useState('')
  const [merchandisingProducts, setMerchandisingProducts] = useState([])
  const [merchandisingError, setMerchandisingError] = useState('')

  useEffect(() => {
    dispatch(fetchProducts({ sort: 'best-selling', limit: 4 }))
  }, [dispatch])

  useEffect(() => {
    let active = true

    axiosInstance.get('/products', { params: { sort: 'newest', limit: 12 } })
      .then((response) => {
        const products = response.data?.data?.products
        if (!Array.isArray(products)) {
          throw new Error('Invalid product response')
        }
        if (active) setMerchandisingProducts(products)
      })
      .catch((error) => {
        if (active) {
          setMerchandisingError(error.response?.data?.message || error.message || 'Unable to load current merchandising')
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    axiosInstance.get('/banners')
      .then((response) => {
        const bannerItems = response.data?.data?.banners
        if (!Array.isArray(bannerItems)) {
          throw new Error('Invalid banner response')
        }
        if (active) setBanners(bannerItems)
      })
      .catch(() => {
        if (active) setBannerLoadError('We couldn’t load current promotions. Showing our standard storefront highlights.')
      })
      .finally(() => {
        if (active) setBannerLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    axiosInstance.get('/health')
      .then(() => {
        if (active) setHealth('connected')
      })
      .catch(() => {
        if (active) setHealth('error')
      })

    return () => {
      active = false
    }
  }, [])

  const electronicsCategory = categories.find((category) => /electronic|tech/i.test(category.name))
  const fashionCategory = categories.find((category) => /fashion|cloth|lifestyle/i.test(category.name))
  const getCategoryProduct = (category, fallbackIndex) =>
    bestSellingProducts.find((product) =>
      (category?._id && product.category?._id === category._id)
      || (category?.name && product.category?.name === category.name))
      || bestSellingProducts[fallbackIndex]
      || bestSellingProducts[0]
  const categoryLink = (category) => category?._id
    ? `/products?category=${encodeURIComponent(category._id)}`
    : '/products'
  const defaultSlides = [
    {
      id: 'featured-tech',
      eyebrow: 'FEATURED TECH',
      title: 'Technology that moves with you.',
      description: 'Discover smart essentials and everyday electronics picked for you.',
      action: 'Shop Tech',
      to: categoryLink(electronicsCategory),
      product: getCategoryProduct(electronicsCategory, 0),
    },
    {
      id: 'fashion-lifestyle',
      eyebrow: 'FASHION & LIFESTYLE',
      title: 'Find your everyday favorites.',
      description: 'Refresh your wardrobe and make room for the little things you love.',
      action: 'Explore Fashion',
      to: categoryLink(fashionCategory),
      product: getCategoryProduct(fashionCategory, 1),
    },
    {
      id: 'best-deals',
      eyebrow: 'BEST DEALS',
      title: 'Great finds. Better prices.',
      description: 'Save on select favorites and get more of what you love for less.',
      action: 'Shop Deals',
      to: '/products?deals=true',
      product: bestSellingProducts.find((product) =>
        isProductDiscounted(product)) || bestSellingProducts[2] || bestSellingProducts[0],
    },
  ]
  const slides = !bannerLoading && banners.length
    ? banners.map((banner) => ({
      id: banner._id,
      eyebrow: banner.badge,
      title: banner.title,
      description: banner.subtitle,
      action: banner.ctaText || 'Shop Now',
      to: banner.ctaLink || '/products',
      imageUrl: banner.imageUrl,
    }))
    : defaultSlides
  const slideCount = slides.length
  const activeSlideIndex = activeSlide % slideCount
  const currentSlide = slides[activeSlideIndex]
  const showcaseProducts = [
    currentSlide.product,
    ...bestSellingProducts.filter((product) => product._id !== currentSlide.product?._id),
  ].filter(Boolean).slice(0, 3)
  const hotDeals = merchandisingProducts.filter((product) =>
    product.isDeal || isProductDiscounted(product))
  const newArrivals = merchandisingProducts.filter((product) => product.isNewArrival)
  const merchandisingStrip = hotDeals.length
    ? { title: 'Hot Deals', to: '/products?deals=true', products: hotDeals }
    : newArrivals.length
      ? { title: 'New Arrivals', to: '/products?sort=newest', products: newArrivals }
      : null

  useEffect(() => {
    if (isCarouselPaused) return undefined
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slideCount)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [isCarouselPaused, slideCount])

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <section className="grid gap-5 pt-5 lg:grid-cols-12">
        <aside className="hidden self-stretch rounded-2xl border border-slate-100 bg-white p-4 shadow-sm lg:col-span-3 lg:block">
          <h2 className="mb-3 px-2 text-base font-bold text-slate-900">Browse Categories</h2>
          <nav aria-label="Product categories">
            <ul className="space-y-1">
              {categories.slice(0, 9).map((category) => {
                const Icon = getCategoryIcon(category.name)
                return (
                  <li key={category._id}>
                    <Link
                      to={`/products?category=${encodeURIComponent(category._id)}`}
                      className="group flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
                    >
                      <Icon size={17} className="shrink-0 text-slate-400 transition group-hover:text-blue-600" aria-hidden="true" />
                      <span className="truncate">{category.name}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <Link to="/products" className="mt-3 flex items-center justify-between border-t border-slate-100 px-2 pt-3 text-sm font-semibold text-slate-600 hover:text-blue-700">
            View All Categories <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <div
            className="relative isolate grid min-h-[310px] overflow-hidden rounded-2xl bg-gradient-to-r from-slate-100 via-blue-50 to-indigo-100 px-6 py-8 sm:px-10 sm:py-10 lg:min-h-[342px] lg:grid-cols-[1.05fr_0.95fr] lg:items-center"
            onMouseEnter={() => setIsCarouselPaused(true)}
            onMouseLeave={() => setIsCarouselPaused(false)}
          >
            <span
              title="System status"
              aria-label={`System status: ${health === 'connected' ? 'online' : 'offline or waking'}`}
              className={`absolute right-4 top-4 z-40 size-2.5 rounded-full ring-4 ${
                health === 'connected'
                  ? 'bg-emerald-500 ring-emerald-500/20'
                  : 'bg-amber-400 ring-amber-400/20'
              }`}
            />
            <div key={currentSlide.id} className="hero-slide-enter relative z-10 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-blue-700">
                <Sparkles size={13} aria-hidden="true" />
                {currentSlide.eyebrow || 'WELCOME TO SHOPSPHERE'}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[42px]">
                {currentSlide.title}
              </h1>
              {currentSlide.description && (
                <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 sm:text-base">
                  {currentSlide.description}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link to={currentSlide.to || '/products'} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700">
                  {currentSlide.action} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="relative mt-8 flex h-44 items-center justify-center sm:h-56 lg:mt-0 lg:h-full">
              <div className="absolute right-8 top-2 size-40 rounded-full bg-white/60 blur-2xl sm:size-56" aria-hidden="true" />
              <div key={currentSlide.id} className="hero-slide-enter relative z-10 flex h-40 w-[72%] items-center justify-center overflow-hidden rounded-2xl border border-white/80 bg-white/75 p-3 shadow-xl shadow-blue-900/10 sm:h-52 sm:w-[68%]">
                {currentSlide.imageUrl ? (
                  <img src={currentSlide.imageUrl} alt={currentSlide.title} className="size-full object-cover" />
                ) : currentSlide.product?.images?.[0]?.url ? (
                  <img src={currentSlide.product.images[0].url} alt={currentSlide.product.name} className="size-full object-contain" />
                ) : (
                  <ShoppingBag size={68} strokeWidth={1.2} className="text-blue-300" aria-hidden="true" />
                )}
              </div>
              {!currentSlide.imageUrl && showcaseProducts.slice(1).map((product, index) => (
                product.images?.[0]?.url && (
                  <div
                    key={product._id}
                    className={`absolute z-20 size-[76px] overflow-hidden rounded-xl border-4 border-white bg-white shadow-lg sm:size-24 ${index === 0 ? 'bottom-1 left-0' : 'right-0 top-3'}`}
                  >
                    <img src={product.images[0].url} alt="" className="size-full object-contain" />
                  </div>
                )
              ))}
              <button
                type="button"
                onClick={() => setActiveSlide((activeSlideIndex + slides.length - 1) % slides.length)}
                aria-label="Previous hero slide"
                className="absolute left-0 top-1/2 z-30 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm transition hover:bg-white hover:text-blue-700"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((activeSlideIndex + 1) % slides.length)}
                aria-label="Next hero slide"
                className="absolute right-0 top-1/2 z-30 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm transition hover:bg-white hover:text-blue-700"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <div className="absolute bottom-1 left-1/2 z-30 flex -translate-x-1/2 gap-1.5 lg:bottom-0" aria-label="Hero slides">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Show ${slide.eyebrow || slide.title} slide`}
                    aria-current={activeSlideIndex === index ? 'true' : undefined}
                    className={`size-2 rounded-full transition ${activeSlideIndex === index ? 'bg-blue-600' : 'bg-slate-300 hover:bg-slate-400'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {bannerLoadError && (
        <p role="status" className="mt-3 text-xs text-slate-500">{bannerLoadError}</p>
      )}

      <section aria-label="Shop with confidence" className="mt-4 grid overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Truck, title: 'Free Shipping', detail: 'On orders over ₹499' },
          { icon: ShieldCheck, title: 'Secure Payments', detail: '100% protected' },
          { icon: RefreshCw, title: 'Easy Returns', detail: '30-day return policy' },
          { icon: Headphones, title: '24/7 Support', detail: 'Always here to help' },
        ].map(({ icon: Icon, title, detail }) => (
          <div key={title} className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 last:border-b-0 sm:border-r sm:px-5 lg:border-b-0 lg:last:border-r-0">
            <Icon size={22} className="shrink-0 text-blue-600" strokeWidth={1.7} aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-800">{title}</p>
              <p className="mt-0.5 text-xs text-slate-500">{detail}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="pt-8 sm:pt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Shop by Category</h2>
          <Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800">
            View All <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {categoriesStatus === 'idle' || categoriesStatus === 'loading' ? (
          <div className="mt-4 h-28 animate-pulse rounded-xl bg-slate-200" role="status">
            <span className="sr-only">Loading categories</span>
          </div>
        ) : categories.length ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.slice(0, 8).map((category) => {
              const Icon = getCategoryIcon(category.name)
              const categoryProduct = bestSellingProducts.find((product) =>
                product.category?._id === category._id || product.category?.name === category.name)
              const image = category.image?.url
                || (typeof category.image === 'string' ? category.image : undefined)
                || categoryProduct?.images?.[0]?.url
              return (
                <Link
                  key={category._id}
                  to={`/products?category=${encodeURIComponent(category._id)}`}
                  className="group rounded-xl border border-slate-100 bg-white p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-md"
                >
                  <span className="flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                    {image
                      ? <img src={image} alt="" loading="lazy" className="size-full object-contain p-2" />
                      : <Icon size={34} strokeWidth={1.4} className="text-slate-300 transition group-hover:text-blue-400" aria-hidden="true" />}
                  </span>
                  <span className="mt-2 block truncate text-sm font-semibold text-slate-700 group-hover:text-blue-700">{category.name}</span>
                </Link>
              )
            })}
          </div>
        ) : categoriesError ? (
          <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {categoriesError}
          </p>
        ) : (
          <p className="mt-4 text-sm text-slate-500">No categories are available right now.</p>
        )}
      </section>

      {merchandisingError && (
        <p role="alert" className="mt-8 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {merchandisingError}
        </p>
      )}
      {merchandisingStrip && (
        <section className="pt-8 sm:pt-10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{merchandisingStrip.title}</h2>
            <Link to={merchandisingStrip.to} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800">
              View All <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {merchandisingStrip.products.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="pb-12 pt-9 sm:pb-16 sm:pt-12">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Best Sellers</h2>
          <Link to="/products?sort=best-selling" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800">
            View All <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        {productsError && (
          <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {productsError}
          </p>
        )}
        {productsLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => <ProductCardSkeleton key={index} />)}
          </div>
        ) : bestSellingProducts.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {bestSellingProducts.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <p className="text-slate-600">Best sellers will appear here soon.</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default HomePage
