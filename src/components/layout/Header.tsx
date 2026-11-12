import { NavLink } from 'react-router-dom'

const navigationItems = [
  { label: 'Home', to: '/' },
  { label: 'Log in', to: '/login' },
  { label: 'Register', to: '/register' },
  { label: 'My bookings', to: '/bookings' },
  { label: 'Profile', to: '/profile' },
  { label: 'My venues', to: '/manager/venues' },
]

function Header() {
  return (
    <header className="border-b border-slate-200">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <NavLink className="text-xl font-semibold text-slate-900" to="/">
          Holidaze
        </NavLink>
        <nav aria-label="Main navigation">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {navigationItems.map(({ label, to }) => (
              <li key={to}>
                <NavLink
                  className={({ isActive }) =>
                    isActive
                      ? 'font-semibold text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                  }
                  to={to}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Header
