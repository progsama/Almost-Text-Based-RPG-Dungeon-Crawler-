import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../utils/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token'))
  const isLoading = ref(false)

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isModerator = computed(() => user.value?.role === 'moderator')

  // Initialize user from token on store creation
  const initUser = async () => {
    if (token.value) {
      try {
        const response = await api.get('/auth/verify')
        if (response.data.success) {
          user.value = response.data.user
        } else {
          // Invalid token, clear it
          token.value = null
          localStorage.removeItem('token')
        }
      } catch (error) {
        // Token invalid, clear it
        token.value = null
        localStorage.removeItem('token')
      }
    }
  }

  const login = async (email, password) => {
    isLoading.value = true
    try {
      const response = await api.post('/auth/login', { email, password })
      
      if (response.data.success) {
        user.value = response.data.user
        token.value = response.data.token
        localStorage.setItem('token', response.data.token)
        return { success: true }
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Login failed' 
        }
      }
    } catch (error) {
      // Log error for debugging
      console.error('Login error:', error)
      
      // Get detailed error message
      let errorMessage = 'Login failed. Please try again.'
      
      if (error.response) {
        // Server responded with error
        errorMessage = error.response.data?.error || `Server error: ${error.response.status}`
      } else if (error.request) {
        // Request made but no response (backend not running or network issue)
        errorMessage = 'Cannot connect to server. Is the backend running on port 3000?'
      } else {
        // Error setting up request
        errorMessage = error.message || 'Login failed. Please try again.'
      }
      
      return { 
        success: false, 
        error: errorMessage
      }
    } finally {
      isLoading.value = false
    }
  }

  const register = async (username, email, password) => {
    isLoading.value = true
    try {
      const response = await api.post('/auth/register', { username, email, password })
      
      if (response.data.success) {
        user.value = response.data.user
        token.value = response.data.token
        localStorage.setItem('token', response.data.token)
        return { success: true }
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Registration failed' 
        }
      }
    } catch (error) {
      // Log error for debugging
      console.error('Registration error:', error)
      
      // Get detailed error message
      let errorMessage = 'Registration failed. Please try again.'
      
      if (error.response) {
        // Server responded with error
        errorMessage = error.response.data?.error || `Server error: ${error.response.status}`
      } else if (error.request) {
        // Request made but no response (backend not running or network issue)
        errorMessage = 'Cannot connect to server. Is the backend running on port 3000?'
      } else {
        // Error setting up request
        errorMessage = error.message || 'Registration failed. Please try again.'
      }
      
      return { 
        success: false, 
        error: errorMessage
      }
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  const fetchUser = async () => {
    if (!token.value) return null

    try {
      const response = await api.get('/auth/verify')
      if (response.data.success) {
        user.value = response.data.user
        return user.value
      }
    } catch (error) {
      // Token invalid, clear it
      token.value = null
      localStorage.removeItem('token')
      user.value = null
    }
    return null
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/users/profile', profileData)
      
      if (response.data.success) {
        user.value = { ...user.value, ...response.data.user }
        return { success: true }
      } else {
        return { 
          success: false, 
          error: response.data.error || 'Update failed' 
        }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Update failed. Please try again.' 
      }
    }
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    isModerator,
    login,
    register,
    logout,
    fetchUser,
    updateProfile,
    initUser
  }
})

