import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, ArrowLeft, Home } from "lucide-react"
import Link from "next/link"
import { requireAuth } from "@/lib/auth-utils"

export default async function UnauthorizedPage() {
  let userRole = null
  let dashboardUrl = "/auth/login"
  
  try {
    const { user } = await requireAuth()
    userRole = user.role
    dashboardUrl = userRole === "student" ? "/student/dashboard" : userRole === "instructor" ? "/instructor/dashboard" : "/auth/login"
  } catch (error) {
    // User not authenticated, keep defaults
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-destructive/10 rounded-full">
              <Shield className="h-8 w-8 text-destructive" />
            </div>
          </div>
          <CardTitle className="text-2xl">Access Denied</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            You don't have permission to access this page. This area is restricted to{" "}
            {userRole === "student" ? "instructors" : "students"} only.
          </p>

          <div className="space-y-2">
            <Button asChild className="w-full">
              <Link href={dashboardUrl}>
                <Home className="h-4 w-4 mr-2" />
                Go to Dashboard
              </Link>
            </Button>

            <Button variant="outline" asChild className="w-full bg-transparent">
              <Link href="javascript:history.back()">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Link>
            </Button>
          </div>

          {userRole && (
            <div className="mt-6 p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                You are currently signed in as a <span className="font-medium capitalize">{userRole}</span>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
