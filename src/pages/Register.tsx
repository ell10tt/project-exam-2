import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { authService } from '../services/authService'

type RegisterForm = {
  email: string
  name: string
  password: string
  confirmPassword: string
  venueManager: boolean
  acceptsTerms: boolean
}

type FormErrors = Partial<Record<keyof RegisterForm, string>>

const initialForm: RegisterForm = {
  email: '',
  name: '',
  password: '',
  confirmPassword: '',
  venueManager: false,
  acceptsTerms: false,
}

function validateForm(values: RegisterForm): FormErrors {
  const errors: FormErrors = {}

  if (!values.name.trim()) errors.name = 'Enter your name.'
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!/^[^\s@]+@stud\.noroff\.no$/i.test(values.email)) {
    errors.email = 'Use your @stud.noroff.no email address.'
  }
  if (!values.password) {
    errors.password = 'Enter a password.'
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.'
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  if (!values.acceptsTerms) {
    errors.acceptsTerms = 'Please accept the terms before continuing.'
  }

  return errors
}

function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState<RegisterForm>(initialForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateForm<Key extends keyof RegisterForm>(
    key: Key,
    value: RegisterForm[Key],
  ) {
    setForm((currentForm) => ({ ...currentForm, [key]: value }))
    setErrors((currentErrors) => ({ ...currentErrors, [key]: undefined }))
    setApiError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateForm(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length) return

    setIsSubmitting(true)
    setApiError('')

    try {
      await authService.register({
        email: form.email.trim(),
        name: form.name.trim(),
        password: form.password,
        venueManager: form.venueManager,
      })
      navigate('/login', {
        state: { message: 'Account created. You can now sign in.' },
      })
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'Unable to create your account.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const accountType = form.venueManager ? 'venue manager' : 'customer'

  return (
    <div className="py-8 sm:py-14">
      <section>
        <h1 className="font-display text-5xl text-text-primary sm:text-6xl">
          Create your account
        </h1>
        <p className="mt-3 text-base text-text-secondary sm:mt-4 sm:text-lg">
          Choose the account that fits how you want to use Holidaze.
        </p>
      </section>

      <div className="mt-8 rounded-xl border border-border-default bg-surface-card p-3 sm:mt-12 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            aria-pressed={!form.venueManager}
            className={`rounded-lg px-5 py-5 text-left text-base font-medium transition-colors ${!form.venueManager ? 'bg-action-primary text-white' : 'text-text-secondary hover:bg-[#edf4ef]'}`}
            onClick={() => updateForm('venueManager', false)}
            type="button"
          >
            Customer <span aria-hidden="true">·</span> Find and book unique
            stays
          </button>
          <button
            aria-pressed={form.venueManager}
            className={`rounded-lg px-5 py-5 text-left text-base font-medium transition-colors ${form.venueManager ? 'bg-action-primary text-white' : 'text-text-secondary hover:bg-[#edf4ef]'}`}
            onClick={() => updateForm('venueManager', true)}
            type="button"
          >
            Venue manager <span aria-hidden="true">·</span> List and manage your
            venues
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 sm:mt-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.7fr)]">
        <form
          className="rounded-xl border border-border-default bg-surface-card p-7 sm:p-12"
          noValidate
          onSubmit={handleSubmit}
        >
          <h2 className="font-display text-display-h2 text-text-primary">
            Your details
          </h2>

          {apiError ? (
            <p
              className="mt-5 rounded-md bg-[#fff1f1] px-4 py-3 text-sm text-feedback-error"
              role="alert"
            >
              {apiError}
            </p>
          ) : null}

          <div className="mt-7 grid gap-5 sm:mt-8 sm:gap-6 sm:grid-cols-2">
            <Input
              autoComplete="name"
              error={errors.name}
              label="Full name"
              name="name"
              onChange={(event) => updateForm('name', event.target.value)}
              placeholder="Your name"
              value={form.name}
            />
            <Input
              autoComplete="email"
              error={errors.email}
              label="Email"
              name="email"
              onChange={(event) => updateForm('email', event.target.value)}
              placeholder="you@stud.noroff.no"
              type="email"
              value={form.email}
            />
            <Input
              autoComplete="new-password"
              error={errors.password}
              label="Password"
              name="password"
              onChange={(event) => updateForm('password', event.target.value)}
              placeholder="At least 8 characters"
              type="password"
              value={form.password}
            />
            <Input
              autoComplete="new-password"
              error={errors.confirmPassword}
              label="Confirm password"
              name="confirmPassword"
              onChange={(event) =>
                updateForm('confirmPassword', event.target.value)
              }
              placeholder="Repeat password"
              type="password"
              value={form.confirmPassword}
            />
          </div>

          <label className="mt-7 flex items-start gap-3 text-sm text-text-secondary sm:mt-8">
            <input
              aria-describedby={errors.acceptsTerms ? 'terms-error' : undefined}
              aria-invalid={errors.acceptsTerms ? true : undefined}
              checked={form.acceptsTerms}
              className="mt-0.5 size-4 accent-action-primary"
              onChange={(event) =>
                updateForm('acceptsTerms', event.target.checked)
              }
              type="checkbox"
            />
            <span>I agree to the Terms and Privacy Policy</span>
          </label>
          {errors.acceptsTerms ? (
            <p className="mt-2 text-xs text-feedback-error" id="terms-error">
              {errors.acceptsTerms}
            </p>
          ) : null}

          <Button className="mt-8 w-full sm:mt-10" loading={isSubmitting} type="submit">
            Create {accountType} account
          </Button>
        </form>

        <aside className="flex min-h-80 flex-col rounded-xl bg-action-primary p-7 text-white sm:p-10">
          <p className="text-sm font-medium uppercase">For venue managers</p>
          <h2 className="mt-10 font-display text-display-h2 leading-tight sm:mt-12">
            Turn your place into a destination.
          </h2>
          <p className="mt-7 text-lg leading-8 text-white/85">
            Create a manager profile to publish venues, set availability and
            keep bookings organised.
          </p>
          <Button
            className="mt-auto w-full border-transparent bg-surface-card text-action-primary hover:bg-[#edf4ef]"
            onClick={() => updateForm('venueManager', true)}
          >
            I’m a venue manager
          </Button>
        </aside>
      </div>

      <p className="mt-7 text-center text-sm text-text-secondary sm:mt-8">
        Already have an account?{' '}
        <Link
          className="font-semibold text-action-primary hover:underline"
          to="/login"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default Register
