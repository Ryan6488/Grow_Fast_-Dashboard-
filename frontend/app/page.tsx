
import { redirect } from "next/navigation"
import { requireAuth } from "@/lib/auth-utils"

export default async function Home() {
  try {
    const { user } = await requireAuth()
    
    // Redirect based on user role
    if (user.role === "student") {
      redirect("/student/dashboard")
    } else if (user.role === "instructor") {
      redirect("/instructor/dashboard")
    } else {
      redirect("/auth/role-selection")
    }
  } catch (error) {
    // User not authenticated, redirect to login
    redirect("/auth/login")
  }
}
