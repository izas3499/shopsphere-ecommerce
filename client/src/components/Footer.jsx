function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="font-semibold text-slate-700">ShopSphere</span>
        <span>&copy; {new Date().getFullYear()} ShopSphere. Made for easier everyday shopping.</span>
      </div>
    </footer>
  )
}

export default Footer
