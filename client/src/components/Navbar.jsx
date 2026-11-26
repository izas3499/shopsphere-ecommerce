import { useDispatch, useSelector } from 'react-redux'
import { ShoppingCart } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { logoutUser } from '../features/auth/authSlice'

const navigationLinks = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
]

function Navbar() {
  const dispatch = useDispatch()
  const { user, isAuthenticated } = useSelector((state) => state.auth)
  const totalItems = useSelector((state) => state.cart.totalItems)

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <NavLink to="/" className="flex items-center gap-3" aria-label="ShopSphere home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-700 text-lg font-bold text-white">
            S
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">ShopSphere</span>
        </NavLink>

        <nav aria-label="Main navigation">
          <ul className="flex flex-wrap items-center gap-1 sm:gap-2">
            {navigationLinks.map(({ label, to }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink
                to="/cart"
                aria-label={`Shopping cart${totalItems > 0 ? `, ${totalItems} items` : ''}`}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <ShoppingCart size={19} aria-hidden="true" />
                <span className="sr-only">Cart</span>
                {totalItems > 0 && (
                  <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold leading-5 text-white">
                    {totalItems}
                  </span>
                )}
              </NavLink>
            </li>
            {!isAuthenticated ? (
              <>
                <li>
                  <NavLink
                    to="/login"
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`
                    }
                  >
                    Login
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/register"
                    className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                  >
                    Register
                  </NavLink>
                </li>
              </>
            ) : (
              <>
                <li>
                  <NavLink
                    to="/orders"
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    My Orders
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/profile"
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {user?.name}
                  </NavLink>
                </li>
                {user?.role === 'admin' && (
                  <li>
                    <NavLink
                      to="/admin"
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      Admin
                    </NavLink>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => dispatch(logoutUser())}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
