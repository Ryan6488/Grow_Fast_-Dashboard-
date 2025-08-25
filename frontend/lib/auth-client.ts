"use client"

import { authAPI } from './api'

export const authClient = {
  async login(email: string, password: string) {
    try {
      console.log('Attempting login with:', { email, password: '***' })
      const response = await authAPI.login({ email, password })
      console.log('Login response:', response.data)
      
      if (response.data.success) {
        // Store token and user data
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('user', JSON.stringify(response.data.user))
        console.log('Login successful, user:', response.data.user)
        return { success: true, user: response.data.user }
      }
      
      console.log('Login failed - no success flag')
      return { error: 'Login failed' }
    } catch (error: any) {
      console.error('Login error:', error)
      console.error('Error response:', error.response?.data)
      return { 
        error: error.response?.data?.message || 'An unexpected error occurred. Please try again.' 
      }
    }
  },

  async register(email: string, password: string, fullName: string, role: 'student' | 'instructor') {
    try {
      const response = await authAPI.register({
        email,
        password,
        full_name: fullName,
        role
      })
      
      if (response.data.success) {
        // Store token and user data
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('user', JSON.stringify(response.data.user))
        return { success: true, user: response.data.user }
      }
      
      return { error: 'Registration failed' }
    } catch (error: any) {
      console.error('Registration error:', error)
      return { 
        error: error.response?.data?.message || 'An unexpected error occurred. Please try again.' 
      }
    }
  },

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getStoredUser() {
    try {
      const userStr = localStorage.getItem('user')
      return userStr ? JSON.parse(userStr) : null
    } catch {
      return null
    }
  },

  getStoredToken() {
    return localStorage.getItem('token')
  },

  isAuthenticated() {
    return !!this.getStoredToken()
  }
}
