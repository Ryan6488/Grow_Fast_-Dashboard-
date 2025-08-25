"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authAPI } from "@/lib/api"
import type { User } from "@/lib/types"

interface RoleGuardProps {
  children: React.ReactNode
  allowedRoles: ("student" | "instructor")[]
  fallbackUrl?: string
}

export default function RoleGuard({ children, allowedRoles, fallbackUrl = "/unauthorized" }: RoleGuardProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      try {
        console.log('RoleGuard - Starting authentication check...')
        
        // Check if user is logged in via token
        const token = localStorage.getItem('token')
        const storedUser = localStorage.getItem('user')
        console.log('RoleGuard - Token exists:', !!token)
        console.log('RoleGuard - Stored user exists:', !!storedUser)
        
        if (!token) {
          console.log('RoleGuard - No token found, redirecting to login')
          router.push("/auth/login")
          return
        }

        // First try to use stored user data to avoid unnecessary API call
        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser)
            console.log('RoleGuard - Using stored user data:', userData)
            
            if (userData.role) {
              console.log('RoleGuard - User role:', userData.role, 'Allowed roles:', allowedRoles)
              if (allowedRoles.includes(userData.role)) {
                console.log('RoleGuard - Access granted using stored data')
                setUser(userData)
                setLoading(false)
                return
              } else {
                console.log('RoleGuard - Role not allowed, redirecting to:', fallbackUrl)
                router.push(fallbackUrl)
                return
              }
            }
          } catch (parseError) {
            console.log('RoleGuard - Error parsing stored user, will fetch from API')
          }
        }

        // Fallback: Get user data from backend API
        console.log('RoleGuard - Fetching user data from API')
        const response = await authAPI.getMe()
        const userData = response.data.user
        console.log('RoleGuard - API user data:', userData)

        if (!userData) {
          console.log('RoleGuard - No user data from API, redirecting to login')
          router.push("/auth/login")
          return
        }

        if (!userData.role) {
          console.log('RoleGuard - No user role, redirecting to role selection')
          router.push("/auth/role-selection")
          return
        }

        console.log('RoleGuard - User role:', userData.role, 'Allowed roles:', allowedRoles)
        if (!allowedRoles.includes(userData.role)) {
          console.log('RoleGuard - Role not allowed, redirecting to:', fallbackUrl)
          router.push(fallbackUrl)
          return
        }

        console.log('RoleGuard - Access granted via API')
        setUser(userData)
      } catch (error: any) {
        console.error("RoleGuard - Error checking user role:", error)
        console.error("RoleGuard - Error details:", error.response?.data)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push("/auth/login")
      } finally {
        setLoading(false)
      }
    }

    checkUser()
  }, [allowedRoles, fallbackUrl, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}
