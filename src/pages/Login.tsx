import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import LoginForm from '../components/LoginForm'

const Login = () => {
  const { state } = useAuth()
  const location = useLocation()
  const { isAuthenticated } = state

  // Get the intended destination from location state, default to dashboard
  const from = (location.state as any)?.from?.pathname || '/'

  // Redirect to intended destination if already authenticated
  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  const handleLoginSuccess = () => {
    // Navigation will be handled by the redirect above
    // when isAuthenticated becomes true
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <LoginForm onSuccess={handleLoginSuccess} />
      </div>
    </div>
  )
}

export default Login