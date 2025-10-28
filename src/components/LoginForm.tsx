import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { LoginSchema, LoginInput } from '../types/schemas'
import { useAuth } from '../contexts/AuthContext'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Card, CardHeader, CardContent } from './ui/Card'

interface LoginFormProps {
  onSuccess?: () => void
}

const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const { state, login, clearError } = useAuth()
  const { isLoading, error } = state

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  })

  // Watch form values to clear errors on change
  const watchedValues = watch()

  // Clear errors when component mounts or when user starts typing
  useEffect(() => {
    return () => {
      clearError()
    }
  }, [clearError])

  // Clear errors when form values change
  useEffect(() => {
    if (error && (watchedValues.email || watchedValues.password)) {
      clearError()
    }
  }, [watchedValues, error, clearError])

  const onSubmit = async (data: LoginInput) => {
    try {
      await login(data.email, data.password)
      reset()
      onSuccess?.()
    } catch (error) {
      // Error is handled by the AuthContext
      console.error('Login error:', error)
    }
  }

  const EmailIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
    </svg>
  )

  const PasswordIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-success-50 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4zM18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" />
            </svg>
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            Personal Finance Tracker
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to manage your finances across Israel and Malawi
          </p>
        </div>

        {/* Login Form */}
        <Card className="shadow-xl border-0">
          <CardHeader padding="lg">
            <h2 className="text-xl font-semibold text-gray-900 text-center">
              Welcome Back
            </h2>
            <p className="text-sm text-gray-600 text-center">
              Please sign in to your account
            </p>
          </CardHeader>
          
          <CardContent padding="lg">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Email Field */}
              <Input
                {...register('email')}
                type="email"
                label="Email Address"
                placeholder="Enter your email"
                leftIcon={<EmailIcon />}
                error={errors.email?.message}
                disabled={isLoading || isSubmitting}
                required
                autoComplete="email"
                size="lg"
              />

              {/* Password Field */}
              <Input
                {...register('password')}
                type="password"
                label="Password"
                placeholder="Enter your password"
                leftIcon={<PasswordIcon />}
                error={errors.password?.message}
                disabled={isLoading || isSubmitting}
                required
                autoComplete="current-password"
                size="lg"
              />

              {/* Error Message */}
              {error && (
                <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 animate-slide-down">
                  <div className="flex items-center">
                    <svg className="w-5 h-5 text-danger-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-danger-700">{error}</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading || isSubmitting}
                disabled={isLoading || isSubmitting}
              >
                Sign In
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center mb-3">
                <svg className="w-4 h-4 text-primary-500 mr-2" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <p className="text-sm font-medium text-gray-700">Demo Credentials</p>
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                <p><strong>Email:</strong> khumbo@example.com</p>
                <p><strong>Email:</strong> user@test.com</p>
                <p><strong>Password:</strong> Any password (6+ characters)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Secure financial management for your multi-country lifestyle
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginForm