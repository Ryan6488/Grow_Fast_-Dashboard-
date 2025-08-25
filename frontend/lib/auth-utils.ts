import { redirect } from "next/navigation"
import type { User } from "@/lib/types"
import { authAPI } from "@/lib/api"

export async function requireAuth(): Promise<{ user: User }> {
  try {
    const response = await authAPI.getMe()
    const user = response.data.user

    if (!user) {
      redirect("/auth/login")
    }

    if (!user.role) {
      redirect("/auth/role-selection")
    }

    return { user }
  } catch (error) {
    redirect("/auth/login")
  }
}

export async function requireStudent(): Promise<{ user: User }> {
  const { user } = await requireAuth()

  if (user.role !== "student") {
    redirect("/unauthorized")
  }

  return { user }
}

export async function requireInstructor(): Promise<{ user: User }> {
  const { user } = await requireAuth()

  if (user.role !== "instructor") {
    redirect("/unauthorized")
  }

  return { user }
}

export function hasRole(user: User | null, role: "student" | "instructor"): boolean {
  return user?.role === role
}

export function canAccessStudentFeatures(user: User | null): boolean {
  return hasRole(user, "student")
}

export function canAccessInstructorFeatures(user: User | null): boolean {
  return hasRole(user, "instructor")
}
