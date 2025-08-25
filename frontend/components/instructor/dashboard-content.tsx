"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { BookOpen, Users, DollarSign, TrendingUp, Plus, Edit, Eye, MoreHorizontal, Star } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { instructorAPI } from "@/lib/api"
import type { User, Course, InstructorEarning } from "@/lib/types"

export default function InstructorDashboardContent() {
  const [user, setUser] = useState<User | null>(null)
  const [courses, setCourses] = useState<any[]>([])
  const [recentEnrollments, setRecentEnrollments] = useState<any[]>([])
  const [earnings, setEarnings] = useState<InstructorEarning[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user from localStorage
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
          setUser(JSON.parse(storedUser))
        }

        // Fetch instructor dashboard data from backend API
        const dashboardResponse = await instructorAPI.getDashboard()
        const dashboardData = dashboardResponse.data || {}
        
        setCourses(dashboardData.courses || [])
        setRecentEnrollments(dashboardData.recentEnrollments || [])
        setEarnings(dashboardData.earnings || [])
      } catch (error) {
        console.error('Error fetching instructor dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }
  if (!user) {
    return <div>Loading user data...</div>
  }

  const totalStudents = courses.reduce((acc: number, course: any) => acc + (course.enrollments?.[0]?.count || 0), 0)
  const totalRevenue = earnings.reduce((acc: number, earning: any) => acc + earning.amount, 0)
  const publishedCourses = courses.filter((c: any) => c.is_published).length
  const averageRating =
    courses.reduce((acc: number, course: any) => {
      const ratings = course.reviews?.map((r: any) => r.rating) || []
      const avgRating = ratings.length > 0 ? ratings.reduce((sum: number, r: number) => sum + r, 0) / ratings.length : 0
      return acc + avgRating
    }, 0) / (courses.length || 1)

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Instructor Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.full_name || "Instructor"}!</p>
        </div>
        <Button asChild className="bg-green-600 hover:bg-green-700">
          <Link href="/instructor/courses/create">
            <Plus className="h-4 w-4 mr-2" />
            Create Course
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
            <p className="text-xs text-muted-foreground">{publishedCourses} published</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across all courses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Across all courses</p>
          </CardContent>
        </Card>
      </div>

      {/* My Courses */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">My Courses</h2>
          <Button variant="outline" asChild>
            <Link href="/instructor/courses">View All</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0, 3).map((course) => (
            <Card key={course.id} className="overflow-hidden">
              <div className="aspect-video bg-muted relative">
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url || "/placeholder.svg"}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center">
                    <BookOpen className="h-12 w-12 text-white" />
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-2 left-2">
                  <Badge className={course.is_published ? "bg-green-600 text-white" : "bg-yellow-600 text-white"}>
                    {course.is_published ? "Published" : "Draft"}
                  </Badge>
                </div>

                {/* Actions Menu */}
                <div className="absolute top-2 right-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm" variant="secondary" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/instructor/courses/${course.id}/edit`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/instructor/courses/${course.id}/preview`}>
                          <Eye className="h-4 w-4 mr-2" />
                          Preview
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <CardContent className="p-4">
                <h3 className="font-semibold mb-2 line-clamp-2">{course.title}</h3>

                {/* Course Stats */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Students</span>
                    <span>{course.enrollments?.[0]?.count || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Price</span>
                    <span>${course.price}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span>
                        {course.reviews && course.reviews.length > 0
                          ? (course.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / course.reviews.length).toFixed(1)
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Course Level */}
                <Badge variant="outline" className="text-xs">
                  {course.level}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Enrollments */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Recent Enrollments</h2>
          <Button variant="outline" asChild>
            <Link href="/instructor/students">View All</Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {recentEnrollments.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">No recent enrollments</div>
            ) : (
              <div className="divide-y">
                {recentEnrollments.slice(0, 5).map((enrollment) => (
                  <div key={enrollment.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={enrollment.student.avatar_url || ""} />
                        <AvatarFallback>{enrollment.student.full_name?.[0] || "S"}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{enrollment.student.full_name || "Student"}</p>
                        <p className="text-sm text-muted-foreground">enrolled in {enrollment.course.title}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        {new Date(enrollment.enrolled_at).toLocaleDateString()}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(enrollment.progress)}% complete
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
            <Link href="/instructor/courses/create">
              <Plus className="h-6 w-6" />
              <span>Create New Course</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
            <Link href="/instructor/analytics">
              <TrendingUp className="h-6 w-6" />
              <span>View Analytics</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
            <Link href="/instructor/revenue">
              <DollarSign className="h-6 w-6" />
              <span>Check Revenue</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
            <Link href="/instructor/students">
              <Users className="h-6 w-6" />
              <span>Manage Students</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
