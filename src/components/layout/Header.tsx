import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/authContext'

const navigationItems = [
  { label: 'Explore', to: '/' },
  { label: 'My bookings', to: '/bookings' },
]

function Header() {
  const { isAuthenticated, logout, profile } = useAuth()
  const navigate = useNavigate()
  const mobileNavigationColumns = profile?.venueManager
    ? 'grid-cols-4'
    : 'grid-cols-3'

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="border-b border-border-default bg-surface-background">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-5 sm:px-6">
        <NavLink className="font-display text-3xl text-action-primary" to="/">
          Holidaze
        </NavLink>

        <nav
          aria-label="Main navigation"
          className="order-3 w-full sm:order-none sm:w-auto"
        >
          <ul
            className={`grid ${mobileNavigationColumns} gap-1 text-sm text-text-secondary sm:flex sm:items-center sm:justify-start sm:gap-10 sm:text-base`}
          >
            {navigationItems.map(({ label, to }) => (
              <li key={label}>
                <NavLink
                  className={({ isActive }) =>
                    `relative flex min-h-16 items-center justify-center rounded-xl px-2 py-3 text-center leading-5 transition-colors hover:text-action-primary sm:block sm:min-h-0 sm:px-0 sm:py-1 sm:text-left ${isActive ? 'bg-surface-card font-medium text-action-primary sm:bg-transparent sm:after:absolute sm:after:-bottom-6 sm:after:left-0 sm:after:h-0.5 sm:after:w-full sm:after:bg-action-primary' : ''}`
                  }
                  end
                  to={to}
                >
                  {label}
                </NavLink>
              </li>
            ))}
            {profile?.venueManager ? (
              <li>
                <NavLink
                  className={({ isActive }) =>
                    `relative flex min-h-16 items-center justify-center rounded-xl px-2 py-3 text-center leading-5 transition-colors hover:text-action-primary sm:block sm:min-h-0 sm:px-0 sm:py-1 sm:text-left ${isActive ? 'bg-surface-card font-medium text-action-primary sm:bg-transparent sm:after:absolute sm:after:-bottom-6 sm:after:left-0 sm:after:h-0.5 sm:after:w-full sm:after:bg-action-primary' : ''}`
                  }
                  to="/manager/venues"
                >
                  My venues
                </NavLink>
              </li>
            ) : null}
            <li>
              <a
                className="flex min-h-16 items-center justify-center rounded-xl px-2 py-3 text-center leading-5 transition-colors hover:text-action-primary sm:block sm:min-h-0 sm:px-0 sm:py-1 sm:text-left"
                href="#about"
              >
                About
              </a>
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <NavLink
                className="rounded-lg border border-action-primary px-5 py-2 text-sm font-semibold text-action-primary transition-colors hover:bg-[#edf4ef]"
                to="/profile"
              >
                Profile
              </NavLink>
              <button
                className="text-sm font-semibold text-action-primary hover:underline"
                onClick={handleLogout}
                type="button"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink
                className="text-sm font-semibold text-action-primary hover:underline"
                to="/login"
              >
                Log in
              </NavLink>
              <NavLink
                className="rounded-lg bg-action-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1c3d36]"
                to="/register"
              >
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
