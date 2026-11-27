import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { LogOut, Menu, Search, ShieldCheck, ShoppingCart, UserRound, X } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { logoutUser } from '../features/auth/authSlice'

const navigationLinks = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
]

function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useSelector((state) => state.auth)
  const totalItems = useSelector((state) => state.cart.totalItems)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const search = searchQuery.trim()
    navigate(search ? `/products?search=${encodeURIComponent(search)}` : '/products')
    setIsMenuOpen(false)
  }

  const handleLogout = () => {
    dispatch(logoutUser())
    setIsMenuOpen(false)
  }

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
    }`

  const searchForm = (mobile = false) => (
    <form
      role="search"
      onSubmit={handleSearchSubmit}
      className={`relative ${mobile ? 'w-full' : 'hidden w-64 xl:block 2xl:w-72'}`}
    >
      <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <label htmlFor={mobile ? 'mobile-product-search' : 'product-search'} className="sr-only">
        Search products
      </label>
      <input
        id={mobile ? 'mobile-product-search' : 'product-search'}
        type="search"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder="Search products..."
        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-12 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-700"
      >
        <Search size={16} aria-hidden="true" />
      </button>
    </form>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-16 items-center justify-between gap-3 py-2.5">
          <div className="flex shrink-0 items-center gap-5">
            <NavLink to="/" className="flex items-center gap-2.5" aria-label="ShopSphere home">
              <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-extrabold text-white shadow-sm shadow-indigo-600/20">
                S
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-950 sm:text-xl">ShopSphere</span>
            </NavLink>

            <nav aria-label="Main navigation" className="hidden xl:block">
              <ul className="flex items-center gap-1">
                {navigationLinks.map(({ label, to }) => (
                  <li key={to}><NavLink to={to} onClick={() => setIsMenuOpen(false)} className={navLinkClass}>{label}</NavLink></li>
                ))}
              </ul>
            </nav>
          </div>

          {searchForm()}

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {isAuthenticated && (
              <NavLink to="/orders" className={`${navLinkClass} hidden lg:inline-flex`}>
                My Orders
              </NavLink>
            )}
            {isAuthenticated && user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className="hidden items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 transition hover:border-indigo-300 hover:bg-indigo-100 sm:inline-flex"
              >
                <ShieldCheck size={14} aria-hidden="true" />
                Admin
              </NavLink>
            )}
            <NavLink
              to="/cart"
              aria-label={`Shopping cart${totalItems > 0 ? `, ${totalItems} items` : ''}`}
              className={({ isActive }) =>
                `relative inline-flex size-10 items-center justify-center rounded-xl transition ${
                  isActive ? 'bg-indigo-50 text-indigo-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`
              }
            >
              <ShoppingCart size={20} aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </NavLink>

            {!isAuthenticated ? (
              <div className="hidden items-center gap-1 sm:flex">
                <NavLink to="/login" className={navLinkClass}>Log in</NavLink>
                <NavLink to="/register" className="rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700">
                  Sign up
                </NavLink>
              </div>
            ) : (
              <div className="hidden items-center gap-1 sm:flex">
                <NavLink to="/profile" className="inline-flex max-w-36 items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
                  <UserRound size={17} aria-hidden="true" />
                  <span className="truncate">{user?.name || 'Account'}</span>
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <LogOut size={18} aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              className="inline-flex size-10 items-center justify-center rounded-xl text-slate-700 transition hover:bg-slate-100 xl:hidden"
            >
              {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div id="mobile-navigation" className="border-t border-slate-100 py-4 xl:hidden">
            {searchForm(true)}
            <nav aria-label="Mobile navigation" className="mt-4">
              <ul className="grid gap-1">
                {navigationLinks.map(({ label, to }) => (
                  <li key={to}><NavLink to={to} onClick={() => setIsMenuOpen(false)} className={navLinkClass}>{label}</NavLink></li>
                ))}
                {isAuthenticated ? (
                  <>
                    <li><NavLink to="/orders" onClick={() => setIsMenuOpen(false)} className={navLinkClass}>My Orders</NavLink></li>
                    <li><NavLink to="/profile" onClick={() => setIsMenuOpen(false)} className={navLinkClass}>My Account</NavLink></li>
                    {user?.role === 'admin' && (
                      <li>
                        <NavLink to="/admin" onClick={() => setIsMenuOpen(false)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-indigo-800 hover:bg-indigo-50">
                          <ShieldCheck size={16} aria-hidden="true" />
                          Admin Dashboard
                        </NavLink>
                      </li>
                    )}
                    <li>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                      >
                        <LogOut size={16} aria-hidden="true" />
                        Log out
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li><NavLink to="/login" onClick={() => setIsMenuOpen(false)} className={navLinkClass}>Log in</NavLink></li>
                    <li><NavLink to="/register" onClick={() => setIsMenuOpen(false)} className="inline-flex rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700">Create account</NavLink></li>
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
