import { redirect } from "next/navigation"
import RoleSelectionForm from "@/components/role-selection-form"
import { requireAuth } from "@/lib/auth-utils"

export default async function RoleSelectionPage() {
  try {
    const { user } = await requireAuth()
    
    // If user already has a role, redirect to dashboard
    if (user.role) {
      redirect(user.role === "student" ? "/student/dashboard" : "/instructor/dashboard")
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
        <RoleSelectionForm userId={user.id} />
      </div>
    )
  } catch (error) {
    // User not authenticated, redirect to login
    redirect("/auth/login")
  }
}
