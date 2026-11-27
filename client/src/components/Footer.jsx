function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="inline-flex items-center gap-2 font-bold tracking-tight text-slate-800">
          <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-extrabold text-white">S</span>
          ShopSphere
        </span>
        <span>&copy; {new Date().getFullYear()} ShopSphere. Thoughtful finds for everyday life.</span>
      </div>
    </footer>
  )
}

export default Footer
