import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import { User } from '../types'
import { STORAGE_KEYS } from '../constants'

// Authentication state interface
interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

// Authentication actions
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'RESTORE_SESSION'; payload: User }

// Authentication context interface
interface AuthContextType {
  state: AuthState
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  clearError: () => void
}

// Initial state
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null
}

// Authentication reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
        error: null
      }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null
      }
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      }
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }
    case 'RESTORE_SESSION':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null
      }
    default:
      return state
  }
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Demo users for authentication (in a real app, this would be handled by a backend)
const DEMO_USERS = [
  {
    id: '1',
    email: 'demo@example.com',
    name: 'Demo User',
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    email: 'user@test.com',
    name: 'Test User',
    createdAt: new Date('2024-01-01')
  }
]

// Auth provider component
interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Restore session from localStorage on app start
  useEffect(() => {
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER)
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser)
        // Convert date strings back to Date objects
        user.createdAt = new Date(user.createdAt)
        dispatch({ type: 'RESTORE_SESSION', payload: user })
      } catch (error) {
        console.error('Failed to restore user session:', error)
        localStorage.removeItem(STORAGE_KEYS.USER)
      }
    }
  }, [])

  // Login function
  const login = async (email: string, password: string): Promise<void> => {
    dispatch({ type: 'LOGIN_START' })

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Find user by email (demo authentication)
      const user = DEMO_USERS.find(u => u.email === email)
      
      if (!user) {
        throw new Error('Invalid email or password')
      }

      // In a real app, password would be verified against a hash
      if (password.length < 6) {
        throw new Error('Invalid email or password')
      }

      // Store user in localStorage for session persistence
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))

      dispatch({ type: 'LOGIN_SUCCESS', payload: user })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed'
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage })
    }
  }

  // Logout function
  const logout = (): void => {
    // Remove user from localStorage
    localStorage.removeItem(STORAGE_KEYS.USER)
    
    // Clear all other stored data on logout for security
    Object.values(STORAGE_KEYS).forEach(key => {
      if (key !== STORAGE_KEYS.USER) {
        localStorage.removeItem(key)
      }
    })

    dispatch({ type: 'LOGOUT' })
  }

  // Clear error function
  const clearError = (): void => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  const contextValue: AuthContextType = {
    state,
    login,
    logout,
    clearError
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext