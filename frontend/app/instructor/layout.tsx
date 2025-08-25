"use client"

import type React from "react"
import { useState, useEffect } from "react"
import InstructorSidebar from "@/components/instructor/sidebar"
import RoleGuard from "@/components/role-guard"
import type { User } from "@/lib/types"

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <RoleGuard allowedRoles={["instructor"]}>
      <div className="flex h-screen bg-background">
        <InstructorSidebar user={user} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </RoleGuard>
  )
}
