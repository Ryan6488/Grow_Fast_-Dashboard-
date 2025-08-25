"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, GraduationCap, Users } from "lucide-react"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"

interface AuthFormClientProps {
  mode: "login" | "signup"
}

export default function AuthFormClient({ mode }: AuthFormClientProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [selectedRole, setSelectedRole] = useState<string>("")

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    console.log('Form submission - email:', email)
    const result = await authClient.login(email, password)
    console.log('Auth result:', result)

    if (result.success) {
      // Redirect based on user role
      const dashboardUrl = result.user?.role === 'student' ? '/student/dashboard' : '/instructor/dashboard'
      console.log('Redirecting to:', dashboardUrl, 'for role:', result.user?.role)
      
      // Force immediate navigation using window.location
      console.log('About to navigate to:', dashboardUrl)
      window.location.href = dashboardUrl
    } else {
      console.log('Login failed with error:', result.error)
      setError(result.error || "Login failed")
    }

    setLoading(false)
  }

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const fullName = formData.get("fullName") as string
    const role = formData.get("role") as 'student' | 'instructor'

    if (!role) {
      setError("Please select a role")
      setLoading(false)
      return
    }

    const result = await authClient.register(email, password, fullName, role)

    if (result.success) {
      setSuccess("Account created successfully!")
      // Redirect based on user role
      const dashboardUrl = result.user?.role === 'student' ? '/student/dashboard' : '/instructor/dashboard'
      router.push(dashboardUrl)
    } else {
      setError(result.error || "Registration failed")
    }

    setLoading(false)
  }

  return (
    <div className="w-full max-w-md space-y-8">
      <div className="space-y-2 text-center">
        <div className="flex items-center justify-center mb-4">
          <GraduationCap className="h-12 w-12 text-blue-600" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">EduPlatform</h1>
        <p className="text-lg text-muted-foreground">
          {mode === "login" ? "Welcome back to your learning journey" : "Start your learning journey today"}
        </p>
      </div>

      <Tabs defaultValue={mode} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Sign In</TabsTrigger>
          <TabsTrigger value="signup">Sign Up</TabsTrigger>
        </TabsList>

        <TabsContent value="login">
          <Card>
            <CardHeader>
              <CardTitle>Sign In</CardTitle>
              <CardDescription>Enter your credentials to access your account</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input id="login-email" name="email" type="email" placeholder="you@example.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input id="login-password" name="password" type="password" required />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-medium rounded-lg h-[60px]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signup">
          <Card>
            <CardHeader>
              <CardTitle>Create Account</CardTitle>
              <CardDescription>Choose your role and create your account</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSignup} className="space-y-4">
                {error && (
                  <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="bg-green-500/10 border border-green-500/50 text-green-700 px-4 py-3 rounded">
                    {success}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <Input id="signup-name" name="fullName" type="text" placeholder="Your full name" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input id="signup-email" name="email" type="email" placeholder="you@example.com" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input id="signup-password" name="password" type="password" required />
                </div>

                <div className="space-y-3">
                  <Label>I want to:</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <label 
                      className={`flex items-center space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-accent transition-all ${
                        selectedRole === "student" 
                          ? "bg-blue-50 border-blue-500 ring-2 ring-blue-200" 
                          : "border-gray-200"
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="role" 
                        value="student" 
                        required 
                        className="sr-only" 
                        onChange={(e) => setSelectedRole(e.target.value)}
                      />
                      <div className="flex flex-col items-center space-y-2 w-full">
                        <GraduationCap className="h-6 w-6 text-blue-600" />
                        <span className="font-medium">Learn</span>
                        <span className="text-sm text-muted-foreground text-center">
                          Take courses and earn certificates
                        </span>
                      </div>
                    </label>
                    <label 
                      className={`flex items-center space-x-2 p-4 border rounded-lg cursor-pointer hover:bg-accent transition-all ${
                        selectedRole === "instructor" 
                          ? "bg-green-50 border-green-500 ring-2 ring-green-200" 
                          : "border-gray-200"
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="role" 
                        value="instructor" 
                        required 
                        className="sr-only"
                        onChange={(e) => setSelectedRole(e.target.value)}
                      />
                      <div className="flex flex-col items-center space-y-2 w-full">
                        <Users className="h-6 w-6 text-green-600" />
                        <span className="font-medium">Teach</span>
                        <span className="text-sm text-muted-foreground text-center">Create and sell courses</span>
                      </div>
                    </label>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-medium rounded-lg h-[60px]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="text-center text-muted-foreground">
        {mode === "login" ? (
          <>
            Don't have an account?{" "}
            <Link href="/auth/sign-up" className="text-primary hover:underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/auth/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
