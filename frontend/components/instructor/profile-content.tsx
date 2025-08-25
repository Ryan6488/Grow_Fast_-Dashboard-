"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Users, DollarSign, Calendar, User, Lock, Loader2, Globe, Award } from "lucide-react"
import { instructorAPI } from "@/lib/api"

interface UserType {
  id: string
  full_name: string
  email: string
  avatar_url?: string
  bio?: string
  created_at?: string
}

interface Stats {
  totalCourses: number
  publishedCourses: number
  totalStudents: number
  totalRevenue: number
}

function SubmitButton({ children, ...props }: { children: React.ReactNode }) {
  return (
    <Button {...props}>
      {children}
    </Button>
  )
}

export default function InstructorProfileContent() {
  const [user, setUser] = useState<UserType | null>(null)
  const [stats, setStats] = useState<Stats>({ totalCourses: 0, publishedCourses: 0, totalStudents: 0, totalRevenue: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get user from localStorage first
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
          setUser(JSON.parse(storedUser))
        }

        // Fetch stats from API
        const [coursesResponse, dashboardResponse] = await Promise.all([
          instructorAPI.getCourses(),
          instructorAPI.getDashboard()
        ])

        const courses = coursesResponse.data || []
        const dashboard = dashboardResponse.data || {}

        setStats({
          totalCourses: courses.length,
          publishedCourses: courses.filter((c: any) => c.is_published).length,
          totalStudents: dashboard.totalStudents || 0,
          totalRevenue: dashboard.totalRevenue || 0
        })
      } catch (error) {
        console.error('Error fetching user data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [])

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground">Unable to load profile data</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Profile Settings</h1>
        <p className="text-muted-foreground">Manage your instructor profile and account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Overview */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="text-center">
              <Avatar className="h-24 w-24 mx-auto mb-4">
                <AvatarImage src={user.avatar_url || ""} alt={user.full_name || ""} />
                <AvatarFallback className="text-2xl">
                  {user.full_name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("") || user.email[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <CardTitle>{user.full_name || "Instructor"}</CardTitle>
              <p className="text-muted-foreground">{user.email}</p>
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Instructor</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Total Courses</span>
                </div>
                <span className="font-semibold">{stats.totalCourses}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Published</span>
                </div>
                <span className="font-semibold">{stats.publishedCourses}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Total Students</span>
                </div>
                <span className="font-semibold">{stats.totalStudents}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Total Revenue</span>
                </div>
                <span className="font-semibold">${stats.totalRevenue.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Teaching Since</span>
                </div>
                <span className="text-sm">{user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Settings */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="profile">Profile Information</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Instructor Profile
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">

                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        defaultValue={user.full_name || ""}
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" value={user.email} disabled className="bg-muted" />
                      <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Instructor Bio</Label>
                      <Textarea
                        id="bio"
                        name="bio"
                        defaultValue={user.bio || ""}
                        placeholder="Share your expertise, experience, and what makes you a great instructor..."
                        rows={6}
                      />
                      <p className="text-xs text-muted-foreground">
                        This will be displayed on your instructor profile and course pages
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="avatarUrl">Profile Picture URL</Label>
                      <Input
                        id="avatarUrl"
                        name="avatarUrl"
                        defaultValue={user.avatar_url || ""}
                        placeholder="https://example.com/avatar.jpg"
                      />
                      <span className="text-sm text-muted-foreground">
                        Member since {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>

                    <Separator />

                    <div className="bg-muted/50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Award className="h-4 w-4" />
                        Instructor Tips
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Use a clear, professional profile photo</li>
                        <li>• Write a compelling bio that highlights your expertise</li>
                        <li>• Keep your profile updated with recent achievements</li>
                        <li>• Engage with students to build your reputation</li>
                      </ul>
                    </div>

                    <Button disabled>Update Profile (Coming Soon)</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Security Settings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">

                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input id="currentPassword" name="currentPassword" type="password" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input id="newPassword" name="newPassword" type="password" />
                      <p className="text-xs text-muted-foreground">Password must be at least 6 characters long</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input id="confirmPassword" name="confirmPassword" type="password" />
                    </div>

                    <Separator />

                    <div className="bg-muted/50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        Security Best Practices
                      </h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Use a strong, unique password</li>
                        <li>• Don't share your account credentials</li>
                        <li>• Log out from shared devices</li>
                        <li>• Update your password regularly</li>
                      </ul>
                    </div>

                    <Button disabled>Update Password (Coming Soon)</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
