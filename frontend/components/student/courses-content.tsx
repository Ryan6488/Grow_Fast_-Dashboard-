"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Search, Filter, Play, Clock, Award } from "lucide-react"
import { studentAPI } from "@/lib/api"

interface Enrollment {
  id: string
  progress: number
  enrolled_at: string
  course: {
    id: string
    title: string
    description: string
    level: string
    thumbnail_url?: string
    instructor: {
      full_name: string
      avatar_url?: string
    }
  }
}

export default function StudentCoursesContent() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const response = await studentAPI.getCourses()
        setEnrollments(response.data || [])
      } catch (error) {
        console.error('Error fetching courses:', error)
        setEnrollments([])
      } finally {
        setLoading(false)
      }
    }

    fetchEnrollments()
  }, [])

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">My Courses</h1>
          <p className="text-muted-foreground">Loading your courses...</p>
        </div>
      </div>
    )
  }

  const safeEnrollments = Array.isArray(enrollments) ? enrollments : []
  
  const filteredEnrollments = safeEnrollments.filter((enrollment) => {
    const title = enrollment?.course?.title || ''
    const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase())

    if (activeTab === "all") return matchesSearch
    if (activeTab === "in-progress") return matchesSearch && (enrollment?.progress || 0) > 0 && (enrollment?.progress || 0) < 100
    if (activeTab === "completed") return matchesSearch && (enrollment?.progress || 0) === 100
    if (activeTab === "not-started") return matchesSearch && (enrollment?.progress || 0) === 0

    return matchesSearch
  })

  const stats = {
    all: safeEnrollments.length,
    inProgress: safeEnrollments.filter((e) => (e?.progress || 0) > 0 && (e?.progress || 0) < 100).length,
    completed: safeEnrollments.filter((e) => (e?.progress || 0) === 100).length,
    notStarted: safeEnrollments.filter((e) => (e?.progress || 0) === 0).length,
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">My Courses</h1>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search your courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" className="flex items-center gap-2 bg-transparent">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All ({stats.all})</TabsTrigger>
          <TabsTrigger value="in-progress">In Progress ({stats.inProgress})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({stats.completed})</TabsTrigger>
          <TabsTrigger value="not-started">Not Started ({stats.notStarted})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredEnrollments.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No courses found</h3>
              <p className="text-muted-foreground">
                {searchQuery ? "Try adjusting your search terms" : "Start learning by enrolling in a course"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEnrollments.map((enrollment) => (
                <Card key={enrollment.id} className="overflow-hidden">
                  <div className="aspect-video bg-muted relative">
                    {enrollment.course.thumbnail_url ? (
                      <img
                        src={enrollment.course.thumbnail_url || "/placeholder.svg"}
                        alt={enrollment.course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <BookOpen className="h-12 w-12 text-white" />
                      </div>
                    )}

                    {/* Status Badge */}
                    <div className="absolute top-2 left-2">
                      {enrollment.progress === 100 ? (
                        <Badge className="bg-green-600 text-white">
                          <Award className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      ) : enrollment.progress > 0 ? (
                        <Badge className="bg-blue-600 text-white">
                          <Play className="h-3 w-3 mr-1" />
                          In Progress
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Not Started</Badge>
                      )}
                    </div>

                    {/* Play Button Overlay */}
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <Button size="sm" className="bg-white/90 text-black hover:bg-white">
                        <Play className="h-4 w-4 mr-2" />
                        {enrollment.progress > 0 ? "Continue" : "Start"}
                      </Button>
                    </div>
                  </div>

                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2 line-clamp-2">{enrollment.course.title}</h3>

                    {/* Instructor */}
                    <div className="flex items-center gap-2 mb-3">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={enrollment.course.instructor.avatar_url || ""} />
                        <AvatarFallback>{enrollment.course.instructor.full_name?.[0] || "I"}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm text-muted-foreground">{enrollment.course.instructor.full_name}</span>
                    </div>

                    {/* Progress */}
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{Math.round(enrollment.progress)}%</span>
                      </div>
                      <Progress value={enrollment.progress} className="h-2" />
                    </div>

                    {/* Course Info */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>40h total</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {enrollment.course.level}
                      </Badge>
                    </div>

                    {/* Enrolled Date */}
                    <p className="text-xs text-muted-foreground mt-2">
                      Enrolled {new Date(enrollment.enrolled_at).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
