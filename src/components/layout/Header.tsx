import { NavLink } from 'react-router-dom'

const navigationItems = [
  { label: 'Explore', to: '/' },
  { label: 'My bookings', to: '/bookings' },
]

function Header() {
  return (
    <header className="border-b border-border-default bg-surface-background">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-5 sm:px-6">
        <NavLink className="font-display text-3xl text-action-primary" to="/">
          Holidaze
        </NavLink>

        <nav
          aria-label="Main navigation"
          className="order-3 w-full sm:order-none sm:w-auto"
        >
          <ul className="flex items-center justify-between gap-7 text-sm text-text-secondary sm:justify-start sm:gap-10 sm:text-base">
            {navigationItems.map(({ label, to }) => (
              <li key={label}>
                <NavLink
                  className={({ isActive }) =>
                    `relative block py-1 transition-colors hover:text-action-primary ${isActive ? 'font-medium text-action-primary after:absolute after:-bottom-3 after:left-0 after:h-0.5 after:w-full after:bg-action-primary sm:after:-bottom-6' : ''}`
                  }
                  end
                  to={to}
                >
                  {label}
                </NavLink>
              </li>
            ))}
            <li>
              <a
                className="block py-1 transition-colors hover:text-action-primary"
                href="#about"
              >
                About
              </a>
            </li>
          </ul>
        </nav>

        <NavLink
          className="rounded-lg border border-action-primary px-5 py-2 text-sm font-semibold text-action-primary transition-colors hover:bg-[#edf4ef]"
          to="/profile"
        >
          Profile
        </NavLink>
      </div>
    </header>
  )
}

export default Header
