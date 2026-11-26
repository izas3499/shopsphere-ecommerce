function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">Administration</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Welcome, Admin</h1>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ['Catalog', 'Manage products and categories', 'Coming soon'],
          ['Orders', 'Review and update customer orders', 'Coming soon'],
          ['Customers', 'View account activity', 'Coming soon'],
        ].map(([title, description, status]) => (
          <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            <span className="mt-5 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AdminDashboardPage
