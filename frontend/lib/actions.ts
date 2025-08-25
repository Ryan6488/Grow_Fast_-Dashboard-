"use server"

import { redirect } from "next/navigation"
import { authAPI } from "@/lib/api"

// Update the signIn function to handle redirects properly
export async function signIn(prevState: any, formData: FormData) {
  // Check if formData is valid
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const email = formData.get("email")
  const password = formData.get("password")

  // Validate required fields
  if (!email || !password) {
    return { error: "Email and password are required" }
  }

  try {
    const response = await authAPI.login({
      email: email.toString(),
      password: password.toString(),
    })

    if (response.data.success) {
      // Return the token and user data to be handled on client side
      return { 
        success: true, 
        token: response.data.token, 
        user: response.data.user 
      }
    }

    return { error: "Login failed" }
  } catch (error: any) {
    console.error("Login error:", error)
    return { error: error.response?.data?.message || "An unexpected error occurred. Please try again." }
  }
}

// Update the signUp function to handle potential null formData
export async function signUp(prevState: any, formData: FormData) {
  // Check if formData is valid
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const email = formData.get("email")
  const password = formData.get("password")

  // Validate required fields
  if (!email || !password) {
    return { error: "Email and password are required" }
  }

  try {
    const response = await authAPI.register({
      email: email.toString(),
      password: password.toString(),
      full_name: email.toString().split('@')[0], // Default name from email
      role: 'student' // Default role
    })

    if (response.data.success) {
      return { success: "Account created successfully. You can now log in." }
    }

    return { error: "Registration failed" }
  } catch (error: any) {
    console.error("Sign up error:", error)
    return { error: error.response?.data?.message || "An unexpected error occurred. Please try again." }
  }
}

export async function signOut() {
  try {
    await authAPI.logout()
  } catch (error) {
    console.error("Logout error:", error)
  }
  
  // Clear local storage
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
  
  redirect("/auth/login")
}

export async function signUpWithRole(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const email = formData.get("email")
  const password = formData.get("password")
  const role = formData.get("role")
  const fullName = formData.get("fullName")

  if (!email || !password || !role) {
    return { error: "Email, password, and role are required" }
  }

  try {
    const response = await authAPI.register({
      email: email.toString(),
      password: password.toString(),
      full_name: fullName?.toString() || email.toString().split('@')[0],
      role: role.toString() as 'student' | 'instructor'
    })

    if (response.data.success) {
      // Return the token and user data to be handled on client side
      return { 
        success: "Account created successfully!", 
        token: response.data.token, 
        user: response.data.user 
      }
    }

    return { error: "Registration failed" }
  } catch (error: any) {
    console.error("Sign up error:", error)
    return { error: error.response?.data?.message || "An unexpected error occurred. Please try again." }
  }
}

export async function updateUserRole(userId: string, role: "student" | "instructor") {
  try {
    // This would need to be implemented as an admin function
    // For now, return success
    return { success: true }
  } catch (error) {
    console.error("Role update error:", error)
    return { error: "Failed to update role" }
  }
}

export async function updateProfile(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const fullName = formData.get("fullName")
  const bio = formData.get("bio")
  const avatarUrl = formData.get("avatarUrl")

  try {
    const response = await authAPI.updateProfile({
      full_name: fullName?.toString() || "",
      bio: bio?.toString() || "",
      avatar_url: avatarUrl?.toString() || "",
    })

    if (response.data.success) {
      // Update local storage
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(response.data.user))
      }
      return { success: "Profile updated successfully" }
    }

    return { error: "Profile update failed" }
  } catch (error: any) {
    console.error("Profile update error:", error)
    return { error: error.response?.data?.message || "An unexpected error occurred. Please try again." }
  }
}

export async function updatePassword(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const currentPassword = formData.get("currentPassword")
  const newPassword = formData.get("newPassword")
  const confirmPassword = formData.get("confirmPassword")

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "All password fields are required" }
  }

  if (newPassword !== confirmPassword) {
    return { error: "New passwords do not match" }
  }

  if (newPassword.toString().length < 6) {
    return { error: "Password must be at least 6 characters long" }
  }

  try {
    const response = await authAPI.changePassword({
      currentPassword: currentPassword.toString(),
      newPassword: newPassword.toString(),
    })

    if (response.data.success) {
      return { success: "Password updated successfully" }
    }

    return { error: "Password update failed" }
  } catch (error: any) {
    console.error("Password update error:", error)
    return { error: error.response?.data?.message || "An unexpected error occurred. Please try again." }
  }
}
