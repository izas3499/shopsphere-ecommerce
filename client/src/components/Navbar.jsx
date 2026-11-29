import { useEffect, useState } from 'react'
import { Heart, LogOut, Menu, Search, ShieldCheck, ShoppingCart, UserRound, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logoutUser } from '../features/auth/authSlice'
import axiosInstance from '../utils/axiosInstance'
import formatCurrency from '../utils/formatCurrency'
import { getEffectiveProductPrice } from '../utils/productPricing'

const navigationLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/products' },
  { label: 'Deals', to: '/products?deals=true' },
  { label: 'New Arrivals', to: '/products?sort=newest' },
  { label: 'Best Sellers', to: '/products?sort=best-selling' },
  { label: 'My Orders', to: '/profile?tab=orders', authenticated: true },
]

function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated } = useSelector((state) => state.auth)
  const totalItems = useSelector((state) => state.cart.totalItems)
  const wishlistCount = useSelector((state) => state.wishlist.items.length)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  useEffect(() => {
    const query = searchQuery.trim()
    if (query.length < 2) return undefined

    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setIsSearching(true)
      setSearchError('')
      try {
        const response = await axiosInstance.get('/products', {
          params: { search: query, limit: 6 },
          signal: controller.signal,
        })
        setSuggestions(response.data?.data?.products || [])
      } catch (error) {
        if (!controller.signal.aborted) {
          setSuggestions([])
          setSearchError(error.response?.data?.message || 'Unable to load suggestions')
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false)
      }
    }, 250)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [searchQuery])

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const search = searchQuery.trim()
    navigate(search ? `/products?search=${encodeURIComponent(search)}` : '/products')
    setIsSearchFocused(false)
    setIsMenuOpen(false)
  }

  const handleLogout = () => {
    dispatch(logoutUser())
    setIsMenuOpen(false)
  }

  const handleSearchChange = (event) => {
    const value = event.target.value
    setSearchQuery(value)
    setSuggestions([])
    setSearchError('')
    setIsSearching(value.trim().length >= 2)
  }

  const closeSearch = () => setIsSearchFocused(false)
  const isNavigationLinkActive = (label) => {
    const params = new URLSearchParams(location.search)
    const hasDeals = params.get('deals') === 'true' || params.get('onSale') === 'true'
    const sort = params.get('sort')

    if (label === 'Home') return location.pathname === '/'
    if (label === 'Shop') {
      return location.pathname === '/products' && !hasDeals && !['newest', 'best-selling', 'popular'].includes(sort)
    }
    if (label === 'Deals') return location.pathname === '/products' && hasDeals
    if (label === 'New Arrivals') return location.pathname === '/products' && !hasDeals && sort === 'newest'
    if (label === 'Best Sellers') return location.pathname === '/products' && !hasDeals && ['best-selling', 'popular'].includes(sort)
    if (label === 'My Orders') {
      return location.pathname === '/orders'
        || (location.pathname === '/profile' && params.get('tab') === 'orders')
    }
    return false
  }
  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
      isActive
        ? 'border-blue-600 text-blue-700'
        : 'border-transparent text-slate-600 hover:border-blue-200 hover:text-blue-700'
    }`

  const searchForm = (mobile = false) => (
    <form
      role="search"
      onSubmit={handleSearchSubmit}
      className={`relative ${mobile ? 'w-full' : 'min-w-0 flex-1'}`}
    >
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <label htmlFor={mobile ? 'mobile-product-search' : 'product-search'} className="sr-only">
        Search products
      </label>
      <input
        id={mobile ? 'mobile-product-search' : 'product-search'}
        type="search"
        value={searchQuery}
        onFocus={() => setIsSearchFocused(true)}
        onBlur={() => window.setTimeout(closeSearch, 150)}
        onChange={handleSearchChange}
        placeholder="Search for products..."
        autoComplete="off"
        className="w-full rounded-full border border-transparent bg-slate-100 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-100"
        aria-expanded={isSearchFocused && searchQuery.trim().length >= 2}
        aria-controls={mobile ? 'mobile-search-suggestions' : 'search-suggestions'}
      />
      {isSearchFocused && searchQuery.trim().length >= 2 && (
        <div
          id={mobile ? 'mobile-search-suggestions' : 'search-suggestions'}
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10"
          role="listbox"
        >
          {isSearching ? (
            <p className="px-4 py-4 text-sm text-slate-500" role="status">Searching products...</p>
          ) : searchError ? (
            <p className="px-4 py-4 text-sm text-rose-700" role="alert">{searchError}</p>
          ) : suggestions.length ? (
            <>
              {suggestions.map((product) => (
                <button
                  type="button"
                  key={product._id}
                  role="option"
                  aria-selected="false"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    navigate(`/products/${product.slug || product._id}`)
                    setIsSearchFocused(false)
                    setIsMenuOpen(false)
                  }}
                  className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-0 hover:bg-blue-50"
                >
                  <img
                    src={product.images?.[0]?.url || 'https://placehold.co/96x96/f1f5f9/64748b?text=Product'}
                    alt=""
                    className="size-12 shrink-0 rounded-lg bg-slate-50 object-contain"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-800">{product.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{product.category?.name || 'ShopSphere'}</span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-slate-900">
                    {formatCurrency(getEffectiveProductPrice(product))}
                  </span>
                </button>
              ))}
              <button
                type="submit"
                className="w-full bg-slate-50 px-4 py-2.5 text-center text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                View all results
              </button>
            </>
          ) : (
            <p className="px-4 py-4 text-sm text-slate-500">No matching products found.</p>
          )}
        </div>
      )}
    </form>
  )

  const accountLink = (
    <NavLink
      to={isAuthenticated && user?.role === 'admin' ? '/admin' : isAuthenticated ? '/profile' : '/login'}
      onClick={() => setIsMenuOpen(false)}
      className="relative flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1 text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
      aria-label={isAuthenticated ? 'Account' : 'Log in'}
    >
      {isAuthenticated && user?.role === 'admin'
        ? <ShieldCheck size={19} aria-hidden="true" />
        : <UserRound size={19} aria-hidden="true" />}
      <span className="max-w-20 truncate text-[11px] font-medium">
        {isAuthenticated && user?.role === 'admin' ? 'Admin' : isAuthenticated ? 'Account' : 'Account'}
      </span>
    </NavLink>
  )

  const wishlistLink = (
    <NavLink
      to="/wishlist"
      onClick={() => setIsMenuOpen(false)}
      aria-label={`Wishlist${wishlistCount > 0 ? `, ${wishlistCount} saved products` : ''}`}
      className="relative flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1 text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
    >
      <Heart size={19} aria-hidden="true" />
      <span className="text-[11px] font-medium">Wishlist</span>
      <span className="absolute right-1 top-0 flex min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold leading-4 text-white">
        {wishlistCount}
      </span>
    </NavLink>
  )

  const cartLink = (
    <NavLink
      to="/cart"
      onClick={() => setIsMenuOpen(false)}
      aria-label={`Cart${totalItems > 0 ? `, ${totalItems} items` : ''}`}
      className="relative flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1 text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
    >
      <ShoppingCart size={19} aria-hidden="true" />
      <span className="text-[11px] font-medium">Cart</span>
      <span className="absolute right-1 top-0 flex min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold leading-4 text-white">
        {totalItems}
      </span>
    </NavLink>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[76px] items-center gap-3 py-3">
          <NavLink to="/" className="shrink-0 text-xl font-extrabold tracking-tight text-blue-700 sm:text-2xl" aria-label="ShopSphere home">
            ShopSphere
          </NavLink>
          <div className="hidden min-w-0 flex-1 sm:block">{searchForm()}</div>
          <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:ml-0 sm:gap-1">
            {accountLink}
            {wishlistLink}
            {cartLink}
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                className="hidden rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
              >
                <LogOut size={17} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex size-10 items-center justify-center rounded-xl text-slate-700 transition hover:bg-slate-100 lg:hidden"
            >
              {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="hidden min-h-12 items-center gap-6 lg:flex">
          <nav aria-label="Main navigation" className="min-w-0 flex-1">
            <ul className="flex items-center gap-1">
              {navigationLinks.filter(({ authenticated }) => !authenticated || isAuthenticated).map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    aria-current={isNavigationLinkActive(label) ? 'page' : undefined}
                    className={navLinkClass({ isActive: isNavigationLinkActive(label) })}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {isAuthenticated && user?.role === 'admin' && (
            <NavLink to="/admin" className="shrink-0 text-sm font-semibold text-blue-700 hover:text-blue-800">Admin</NavLink>
          )}
        </div>

        {isMenuOpen && (
          <div id="mobile-navigation" className="border-t border-slate-100 py-4 lg:hidden">
            <div className="sm:hidden">{searchForm(true)}</div>
            <nav aria-label="Mobile navigation" className="mt-3">
              <ul className="grid gap-1">
                {navigationLinks.filter(({ authenticated }) => !authenticated || isAuthenticated).map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={isNavigationLinkActive(label) ? 'page' : undefined}
                      className={`block rounded-lg px-3 py-2.5 text-sm font-semibold transition ${isNavigationLinkActive(label) ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
                {isAuthenticated && (
                  <>
                    {user?.role === 'admin' && <li><NavLink to="/admin" onClick={() => setIsMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50">Admin Dashboard</NavLink></li>}
                    <li><NavLink to="/profile" onClick={() => setIsMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">My Account</NavLink></li>
                    <li><button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-600 hover:bg-slate-50"><LogOut size={16} aria-hidden="true" />Log out</button></li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar
