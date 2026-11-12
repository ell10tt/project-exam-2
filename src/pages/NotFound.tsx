import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">404 — Page Not Found</h1>
      <Link className="mt-4 inline-block text-slate-700 underline" to="/">
        Back to homepage
      </Link>
    </section>
  )
}

export default NotFound
