import { PackageCheck, UserRound } from 'lucide-react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import OrderHistory from '../components/OrderHistory'

function ProfilePage() {
  const { user } = useSelector((state) => state.auth)
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') === 'orders' ? 'orders' : 'profile'

  const createdAt = user?.createdAt
    ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(user.createdAt))
    : 'Not available'

  const selectTab = (tab) => {
    if (tab === 'orders') {
      setSearchParams({ tab: 'orders' })
    } else {
      setSearchParams({})
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Your account</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">My Account</h1>

      <div className="mt-6 flex gap-2 border-b border-slate-200" role="tablist" aria-label="Account sections">
        <button
          type="button"
          role="tab"
          id="profile-tab"
          aria-selected={activeTab === 'profile'}
          aria-controls="profile-panel"
          onClick={() => selectTab('profile')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'profile' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-blue-700'
          }`}
        >
          <UserRound size={17} aria-hidden="true" />
          Profile Details
        </button>
        <button
          type="button"
          role="tab"
          id="orders-tab"
          aria-selected={activeTab === 'orders'}
          aria-controls="orders-panel"
          onClick={() => selectTab('orders')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'orders' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-blue-700'
          }`}
        >
          <PackageCheck size={17} aria-hidden="true" />
          My Orders
        </button>
      </div>

      {activeTab === 'profile' ? (
        <section id="profile-panel" role="tabpanel" aria-labelledby="profile-tab" className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <dl className="grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-slate-500">Name</dt>
              <dd className="mt-1 text-lg font-semibold text-slate-900">{user?.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Email</dt>
              <dd className="mt-1 text-slate-900">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Role</dt>
              <dd className="mt-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold capitalize text-blue-800">
                  {user?.role}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-500">Account created</dt>
              <dd className="mt-1 text-slate-900">{createdAt}</dd>
            </div>
          </dl>
        </section>
      ) : (
        <div id="orders-panel" role="tabpanel" aria-labelledby="orders-tab" className="mt-6">
          <OrderHistory showHeading={false} />
        </div>
      )}
    </div>
  )
}

export default ProfilePage
