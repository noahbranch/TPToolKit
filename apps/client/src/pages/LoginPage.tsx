import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { LoginSchema, type LoginInput } from '@tptoolkit/shared'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) })

  const onSubmit = async (data: LoginInput) => {
    try {
      await login(data.username, data.password)
      navigate('/dashboard')
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? 'Login failed'
      setError('root', { message: msg })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-950 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-5xl">⚔️</div>
          <h1 className="mt-2 text-3xl font-bold text-amber-400">TPToolKit</h1>
          <p className="mt-1 text-sm text-gray-400">Sign in to your account</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 rounded-xl border border-gray-700 bg-gray-900 p-6"
        >
          <Input label="Username" autoComplete="username" {...register('username')} error={errors.username?.message} />
          <Input label="Password" type="password" autoComplete="current-password" {...register('password')} error={errors.password?.message} />

          {errors.root && (
            <p className="rounded-md bg-red-950 px-3 py-2 text-sm text-red-400">{errors.root.message}</p>
          )}

          <Button type="submit" loading={isSubmitting} size="lg" className="mt-2 w-full">
            Sign In
          </Button>

          <p className="text-center text-sm text-gray-500">
            No account?{' '}
            <Link to="/register" className="text-amber-400 hover:underline">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
