import { useEffect, useState, FormEvent } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { invitationService } from '../../services/misc.service'
import Spinner from '../../components/Spinner'

type Stage = 'loading' | 'setup' | 'submitting' | 'success' | 'error'

interface InviteInfo {
  email: string
  project_name: string
  role: string
}

export default function InviteAcceptPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''

  const [stage, setStage] = useState<Stage>('loading')
  const [inviteInfo, setInviteInfo] = useState<InviteInfo | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!token) {
      setErrorMsg('Invalid or missing invitation link.')
      setStage('error')
      return
    }

    invitationService
      .validate(token)
      .then((res) => {
        setInviteInfo(res.data.data)
        setStage('setup')
      })
      .catch((err: unknown) => {
        const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        setErrorMsg(msg || 'This invitation link is invalid or has expired.')
        setStage('error')
      })
  }, [token])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (password !== confirmPassword) {
      setFormError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setFormError('Password must be at least 8 characters.')
      return
    }

    setStage('submitting')
    try {
      await invitationService.setup({ token, name, password })
      setStage('success')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setFormError(msg || 'Failed to create account. Please try again.')
      setStage('setup')
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
      {/* Loading */}
      {stage === 'loading' && (
        <div className="flex flex-col items-center gap-4 py-4">
          <Spinner size="lg" />
          <p className="text-sm text-gray-500">Verifying invitation…</p>
        </div>
      )}

      {/* Setup form */}
      {(stage === 'setup' || stage === 'submitting') && inviteInfo && (
        <div>
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xl font-bold mx-auto mb-3">
              ✉
            </div>
            <h2 className="text-2xl font-bold text-gray-900">You're invited!</h2>
            <p className="text-sm text-gray-500 mt-1">
              Join <span className="font-semibold text-gray-700">{inviteInfo.project_name}</span> as{' '}
              <span className="font-semibold capitalize text-gray-700">{inviteInfo.role}</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">Account will be created for: {inviteInfo.email}</p>
          </div>

          {formError && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={stage === 'submitting'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-60"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={stage === 'submitting'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-60"
                placeholder="Min. 8 characters"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={stage === 'submitting'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-60"
                placeholder="Re-enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={stage === 'submitting'}
              className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white font-medium rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
            >
              {stage === 'submitting' && <Spinner size="sm" />}
              {stage === 'submitting' ? 'Creating account…' : 'Set up account'}
            </button>
          </form>
        </div>
      )}

      {/* Success */}
      {stage === 'success' && (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-2xl">✓</div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Account created!</h2>
            <p className="text-sm text-gray-500 mt-1">
              You've been added to <span className="font-medium">{inviteInfo?.project_name}</span>.<br />
              Sign in to get started.
            </p>
          </div>
          <button
            onClick={() => navigate('/auth/login')}
            className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Go to Login
          </button>
        </div>
      )}

      {/* Error */}
      {stage === 'error' && (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-2xl">✕</div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Invalid invitation</h2>
            <p className="text-sm text-red-600 mt-1">{errorMsg}</p>
          </div>
          <Link to="/auth/login" className="text-sm text-primary-600 hover:underline">Go to Login</Link>
        </div>
      )}
    </div>
  )
}
