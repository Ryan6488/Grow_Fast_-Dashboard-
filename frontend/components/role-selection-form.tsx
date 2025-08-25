"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, Users, BookOpen, DollarSign } from "lucide-react"
import { useRouter } from "next/navigation"
import { updateUserRole } from "@/lib/actions"

interface RoleSelectionFormProps {
  userId: string
}

export default function RoleSelectionForm({ userId }: RoleSelectionFormProps) {
  const [selectedRole, setSelectedRole] = useState<"student" | "instructor" | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleRoleSelection = async () => {
    if (!selectedRole) return

    setIsLoading(true)
    try {
      const result = await updateUserRole(userId, selectedRole)
      if (result.success) {
        router.push(selectedRole === "student" ? "/student/dashboard" : "/instructor/dashboard")
      } else {
        console.error("Failed to update role:", result.error)
      }
    } catch (error) {
      console.error("Error updating role:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-2xl space-y-8">
      <div className="space-y-2 text-center">
        <div className="flex items-center justify-center mb-4">
          <GraduationCap className="h-12 w-12 text-blue-600" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Choose Your Path</h1>
        <p className="text-lg text-muted-foreground">Select how you'd like to use EduPlatform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          className={`cursor-pointer transition-all hover:shadow-lg ${
            selectedRole === "student" ? "ring-2 ring-blue-600 bg-blue-50 dark:bg-blue-950" : ""
          }`}
          onClick={() => setSelectedRole("student")}
        >
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <GraduationCap className="h-16 w-16 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">I'm a Student</CardTitle>
            <CardDescription className="text-base">I want to learn new skills and advance my career</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <BookOpen className="h-5 w-5 text-blue-600" />
                <span>Access thousands of courses</span>
              </div>
              <div className="flex items-center space-x-3">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                <span>Earn certificates</span>
              </div>
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-blue-600" />
                <span>Join learning communities</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-all hover:shadow-lg ${
            selectedRole === "instructor" ? "ring-2 ring-green-600 bg-green-50 dark:bg-green-950" : ""
          }`}
          onClick={() => setSelectedRole("instructor")}
        >
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Users className="h-16 w-16 text-green-600" />
            </div>
            <CardTitle className="text-2xl">I'm an Instructor</CardTitle>
            <CardDescription className="text-base">I want to teach others and share my expertise</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <BookOpen className="h-5 w-5 text-green-600" />
                <span>Create and publish courses</span>
              </div>
              <div className="flex items-center space-x-3">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span>Earn money from teaching</span>
              </div>
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-green-600" />
                <span>Build your teaching brand</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center">
        <Button
          onClick={handleRoleSelection}
          disabled={!selectedRole || isLoading}
          className="px-8 py-6 text-lg font-medium h-auto"
          size="lg"
        >
          {isLoading ? "Setting up your account..." : "Continue"}
        </Button>
      </div>
    </div>
  )
}
