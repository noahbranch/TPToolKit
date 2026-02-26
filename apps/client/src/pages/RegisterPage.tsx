import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuthStore } from '@/stores/authStore'
import { RegisterSchema } from '@tptoolkit/shared'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

// Extend to include role selection and password confirmation
const RegisterFormSchema = RegisterSchema.extend({
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})
type RegisterFormInput = z.infer<typeof RegisterFormSchema>

export function RegisterPage() {
  const navigate = useNavigate()
  const registerUser = useAuthStore((s) => s.register)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({ resolver: zodResolver(RegisterFormSchema) })

  const onSubmit = async (data: RegisterFormInput) => {
    try {
      await registerUser({
        username: data.username,
        password: data.password,
        displayName: data.displayName,
        role: data.role,
      })
      navigate('/dashboard')
    } catch (err: any) {
      const msg = err?.response?.data?.error ?? 'Registration failed'
      setError('root', { message: msg })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-950 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-5xl">⚔️</div>
          <h1 className="mt-2 text-3xl font-bold text-amber-400">TPToolKit</h1>
          <p className="mt-1 text-sm text-gray-400">Create your account</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 rounded-xl border border-gray-700 bg-gray-900 p-6"
        >
          <Input label="Username" autoComplete="username" {...register('username')} error={errors.username?.message} />
          <Input label="Display Name (optional)" autoComplete="nickname" {...register('displayName')} error={errors.displayName?.message} />
          <Input label="Password" type="password" autoComplete="new-password" {...register('password')} error={errors.password?.message} />
          <Input label="Confirm Password" type="password" autoComplete="new-password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-300">I am a…</label>
            <div className="flex gap-3">
              {(['PLAYER', 'DM'] as const).map((r) => (
                <label key={r} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-600 bg-gray-800 p-3 text-sm has-[:checked]:border-amber-500 has-[:checked]:bg-amber-950">
                  <input type="radio" value={r} {...register('role')} className="accent-amber-500" />
                  {r === 'PLAYER' ? '🧙 Player' : '📖 Dungeon Master'}
                </label>
              ))}
            </div>
            {errors.role && <p className="text-xs text-red-400">{errors.role.message}</p>}
          </div>

          {errors.root && (
            <p className="rounded-md bg-red-950 px-3 py-2 text-sm text-red-400">{errors.root.message}</p>
          )}

          <Button type="submit" loading={isSubmitting} size="lg" className="mt-2 w-full">
            Create Account
          </Button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-amber-400 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
