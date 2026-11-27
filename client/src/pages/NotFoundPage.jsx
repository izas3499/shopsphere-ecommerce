import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <div className="max-w-lg text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-700">404 error</p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-5 leading-7 text-slate-600">
          The page you are looking for may have moved or is not available yet.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
        >
          Back to home
        </Link>
      </div>
    </main>
  )
}

export default NotFoundPage
