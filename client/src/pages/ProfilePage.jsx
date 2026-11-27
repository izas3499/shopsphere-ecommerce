import { useSelector } from 'react-redux'

function ProfilePage() {
  const { user } = useSelector((state) => state.auth)

  const createdAt = user?.createdAt
    ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(user.createdAt))
    : 'Not available'

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">Your account</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">My profile</h1>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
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
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold capitalize text-indigo-800">
                {user?.role}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Account created</dt>
            <dd className="mt-1 text-slate-900">{createdAt}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

export default ProfilePage
