import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useAuth } from '../context/authContext'

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function Profile() {
  const { isAuthenticated, profile, updateProfile } = useAuth()
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar?.url || '')
  const [avatarAlt, setAvatarAlt] = useState(profile?.avatar?.alt || '')
  const [error, setError] = useState('')
  const [roleError, setRoleError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isChangingRole, setIsChangingRole] = useState(false)
  const [success, setSuccess] = useState('')

  if (!isAuthenticated || !profile) {
    return (
      <section className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center text-center">
        <p className="text-sm font-semibold tracking-wide text-sage uppercase">
          Your account
        </p>
        <h1 className="mt-3 font-display text-display-h2 text-text-primary">
          Sign in to view your profile.
        </h1>
        <p className="mt-4 text-text-secondary">
          You can manage your personal details after logging in.
        </p>
        <Link className="mt-7" to="/login">
          <Button>Log in</Button>
        </Link>
      </section>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!avatarUrl.trim()) {
      setError('Add a direct link to an image before saving.')
      return
    }

    try {
      const avatar = new URL(avatarUrl.trim())

      if (!['http:', 'https:'].includes(avatar.protocol)) {
        throw new Error()
      }
    } catch {
      setError('Use a valid http or https image URL.')
      return
    }

    setIsSaving(true)

    try {
      await updateProfile({
        avatar: {
          alt: avatarAlt.trim() || 'Profile avatar',
          url: avatarUrl.trim(),
        },
      })
      setSuccess('Your avatar has been updated.')
    } catch {
      setError('We could not update your avatar. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  async function becomeVenueManager() {
    setRoleError('')
    setSuccess('')
    setIsChangingRole(true)

    try {
      await updateProfile({ venueManager: true })
      setSuccess(
        'Your profile is now a venue manager. You can manage venues from the navigation.',
      )
    } catch {
      setRoleError('We could not switch your account type. Please try again.')
    } finally {
      setIsChangingRole(false)
    }
  }

  return (
    <div className="py-10 sm:py-14">
      <section>
        <h1 className="font-display text-display-h1 text-text-primary">
          Your profile
        </h1>
        <p className="mt-3 text-lg text-text-secondary">
          The details that travel with you.
        </p>
      </section>

      <div className="mt-10 grid gap-7 lg:grid-cols-[minmax(280px,0.62fr)_minmax(0,1.5fr)]">
        <aside className="flex min-h-[360px] flex-col items-center rounded-xl bg-action-primary px-6 py-8 text-center text-white sm:min-h-[440px] sm:py-12">
          {profile.avatar?.url ? (
            <img
              alt={profile.avatar.alt || `${profile.name}'s avatar`}
              className="h-24 w-24 rounded-full object-cover sm:h-52 sm:w-52"
              src={profile.avatar.url}
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-sage font-display text-4xl sm:h-52 sm:w-52 sm:text-6xl">
              {getInitials(profile.name)}
            </div>
          )}
          <h2 className="mt-6 font-display text-display-h2 sm:mt-10">
            {profile.name}
          </h2>
          <p className="mt-2 text-sm text-white/85">{profile.email}</p>
          <span className="mt-5 rounded-full bg-surface-card px-4 py-1.5 text-xs font-semibold tracking-wide text-action-primary uppercase sm:mt-9">
            {profile.venueManager ? 'Venue manager' : 'Customer'}
          </span>
          <a className="mt-6 w-full sm:mt-auto" href="#avatar-settings">
            <Button className="w-full" variant="secondary">
              Change avatar
            </Button>
          </a>
        </aside>

        <form
          className="rounded-xl border border-border-default bg-surface-card p-6 sm:p-9"
          id="avatar-settings"
          onSubmit={handleSubmit}
        >
          <h2 className="font-display text-display-h3 text-text-primary">
            Personal information
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <Input disabled label="Full name" value={profile.name} />
            <Input disabled label="Email" type="email" value={profile.email} />
          </div>
          <label className="mt-6 block text-sm font-medium text-text-primary">
            Bio
            <textarea
              className="mt-1 min-h-20 w-full resize-none rounded-md border border-border-default bg-[#f0f1f0] px-3 py-3 text-sm text-text-secondary"
              disabled
              value={profile.bio || 'A little about you (optional)'}
            />
          </label>

          <div className="mt-8 border-t border-border-default pt-7">
            <Input
              error={error}
              helperText="Paste a direct link to an image."
              label="Avatar URL"
              name="avatar-url"
              onChange={(event) => setAvatarUrl(event.target.value)}
              placeholder="https://example.com/avatar.jpg"
              type="url"
              value={avatarUrl}
            />
            <div className="mt-5">
              <Input
                label="Image description"
                name="avatar-alt"
                onChange={(event) => setAvatarAlt(event.target.value)}
                placeholder="A photo of you"
                value={avatarAlt}
              />
            </div>
          </div>

          {success ? (
            <p className="mt-5 text-sm font-medium text-action-primary">
              {success}
            </p>
          ) : null}
          {!profile.venueManager ? (
            <section className="mt-8 flex flex-col gap-4 rounded-lg bg-sand/70 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-text-primary">
                  List your own venues
                </h3>
                <p className="mt-1 text-sm text-text-secondary">
                  Switch to a venue manager account to create and manage stays.
                </p>
                {roleError ? (
                  <p className="mt-2 text-sm text-feedback-error">
                    {roleError}
                  </p>
                ) : null}
              </div>
              <Button
                className="shrink-0"
                loading={isChangingRole}
                onClick={() => void becomeVenueManager()}
                type="button"
                variant="outline"
              >
                Become a venue manager
              </Button>
            </section>
          ) : null}
          <div className="mt-9 flex justify-stretch sm:justify-end">
            <Button className="w-full sm:w-auto" loading={isSaving} type="submit">
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Profile
