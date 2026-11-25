import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <div className="max-w-lg text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">404 error</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-5 leading-7 text-slate-600">
          The page you are looking for may have moved or is not available yet.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Back to home
        </Link>
      </div>
    </main>
  )
}

export default NotFoundPage
