import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useAuth } from '../context/authContext'

type LoginForm = {
  email: string
  password: string
}

type LoginErrors = Partial<Record<keyof LoginForm, string>>

function validateForm(values: LoginForm): LoginErrors {
  const errors: LoginErrors = {}

  if (!values.email.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!/^[^\s@]+@stud\.noroff\.no$/i.test(values.email)) {
    errors.email = 'Use your @stud.noroff.no email address.'
  }
  if (!values.password) errors.password = 'Enter your password.'

  return errors
}

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form, setForm] = useState<LoginForm>({ email: '', password: '' })
  const [errors, setErrors] = useState<LoginErrors>({})
  const [apiError, setApiError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const registrationMessage = location.state?.message as string | undefined

  function updateForm<Key extends keyof LoginForm>(
    key: Key,
    value: LoginForm[Key],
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
      await login({ email: form.email.trim(), password: form.password })
      navigate('/')
    } catch (error) {
      setApiError(
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-190px)] items-stretch gap-8 py-4 sm:gap-10 lg:grid-cols-2 lg:gap-16 lg:py-12">
      <aside className="order-2 flex min-h-[450px] flex-col rounded-[2rem] bg-action-primary p-8 text-white sm:p-10 lg:order-none lg:min-h-0 lg:p-16">
        <span className="text-5xl">✦</span>
        <h1 className="mt-16 max-w-md font-display text-5xl leading-[1.02] sm:mt-20 sm:text-7xl">
          A good trip starts with a great stay.
        </h1>
        <p className="mt-10 max-w-md text-lg leading-8 text-white/85 sm:mt-12 sm:text-xl">
          Sign in to save places, manage bookings and make your next escape feel
          effortless.
        </p>
        <p className="mt-auto pt-12 text-sm text-white/85 sm:pt-16">
          Holidaze <span aria-hidden="true">/</span> Explore with intention
        </p>
      </aside>

      <section className="flex items-center rounded-[2rem] border border-border-default bg-surface-card p-7 sm:p-12 lg:p-16">
        <div className="w-full max-w-xl">
          <h2 className="font-display text-5xl text-text-primary sm:text-6xl">
            Welcome back
          </h2>
          <p className="mt-3 text-base text-text-secondary sm:mt-4 sm:text-lg">
            Sign in to your Holidaze account.
          </p>

          {registrationMessage ? (
            <p
              className="mt-6 rounded-md bg-[#edf4ef] px-4 py-3 text-sm text-action-primary"
              role="status"
            >
              {registrationMessage}
            </p>
          ) : null}
          {apiError ? (
            <p
              className="mt-6 rounded-md bg-[#fff1f1] px-4 py-3 text-sm text-feedback-error"
              role="alert"
            >
              {apiError}
            </p>
          ) : null}

          <form className="mt-8 space-y-6 sm:mt-10" noValidate onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              error={errors.password}
              label="Password"
              name="password"
              onChange={(event) => updateForm('password', event.target.value)}
              placeholder="Your password"
              type="password"
              value={form.password}
            />
            <p className="text-right text-sm font-medium text-action-primary">
              Forgot password?
            </p>
            <Button className="w-full" loading={isSubmitting} type="submit">
              Sign in
            </Button>
          </form>

          <div className="mt-8 flex flex-col gap-4 border-t border-border-default pt-6 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:pt-8">
            <p className="text-text-secondary">New to Holidaze?</p>
            <Link to="/register">
              <Button variant="outline">Create an account</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Login
