"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, Search, MessageCircle, Award, TrendingUp, Clock } from "lucide-react"

const studentsData = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    avatar: "/placeholder.svg?height=40&width=40",
    enrolledCourses: 3,
    totalProgress: 78,
    lastActive: "2 hours ago",
    joinDate: "2024-01-15",
    courses: [
      { name: "React Fundamentals", progress: 85, status: "active" },
      { name: "Advanced JavaScript", progress: 92, status: "completed" },
      { name: "Node.js Backend", progress: 45, status: "active" },
    ],
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "michael.c@email.com",
    avatar: "/placeholder.svg?height=40&width=40",
    enrolledCourses: 2,
    totalProgress: 65,
    lastActive: "1 day ago",
    joinDate: "2024-02-03",
    courses: [
      { name: "TypeScript Mastery", progress: 78, status: "active" },
      { name: "React Fundamentals", progress: 52, status: "active" },
    ],
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    avatar: "/placeholder.svg?height=40&width=40",
    enrolledCourses: 4,
    totalProgress: 92,
    lastActive: "3 hours ago",
    joinDate: "2023-11-20",
    courses: [
      { name: "React Fundamentals", progress: 100, status: "completed" },
      { name: "Advanced JavaScript", progress: 100, status: "completed" },
      { name: "Node.js Backend", progress: 88, status: "active" },
      { name: "TypeScript Mastery", progress: 76, status: "active" },
    ],
  },
  {
    id: 4,
    name: "David Kim",
    email: "david.k@email.com",
    avatar: "/placeholder.svg?height=40&width=40",
    enrolledCourses: 1,
    totalProgress: 34,
    lastActive: "5 days ago",
    joinDate: "2024-03-10",
    courses: [{ name: "React Fundamentals", progress: 34, status: "active" }],
  },
]

const courseStats = [
  { course: "React Fundamentals", students: 234, avgProgress: 73, completionRate: 68 },
  { course: "Advanced JavaScript", students: 189, avgProgress: 81, completionRate: 75 },
  { course: "Node.js Backend", students: 156, avgProgress: 69, completionRate: 62 },
  { course: "TypeScript Mastery", students: 98, avgProgress: 77, completionRate: 71 },
]

export function InstructorStudentsContent() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCourse, setSelectedCourse] = useState("all")
  const [sortBy, setSortBy] = useState("recent")

  const filteredStudents = studentsData.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Students</h1>
          <p className="text-muted-foreground">Manage and track your students' progress</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <MessageCircle className="h-4 w-4 mr-2" />
            Message All
          </Button>
        </div>
      </div>

      {/* Student Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">677</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12</span> new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Students</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">523</div>
            <p className="text-xs text-muted-foreground">77% of total students</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Progress</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">74%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+3%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">69%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+5%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="students" className="space-y-4">
        <TabsList>
          <TabsTrigger value="students">All Students</TabsTrigger>
          <TabsTrigger value="courses">By Course</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Courses</SelectItem>
                <SelectItem value="react">React Fundamentals</SelectItem>
                <SelectItem value="javascript">Advanced JavaScript</SelectItem>
                <SelectItem value="nodejs">Node.js Backend</SelectItem>
                <SelectItem value="typescript">TypeScript Mastery</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recent</SelectItem>
                <SelectItem value="progress">Progress</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Students List */}
          <Card>
            <CardContent className="p-0">
              <div className="space-y-0">
                {filteredStudents.map((student, index) => (
                  <div key={student.id} className={`p-6 ${index !== filteredStudents.length - 1 ? "border-b" : ""}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={student.avatar || "/placeholder.svg"} alt={student.name} />
                          <AvatarFallback>
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-medium">{student.name}</h3>
                          <p className="text-sm text-muted-foreground">{student.email}</p>
                          <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                            <span>{student.enrolledCourses} courses</span>
                            <span>Joined {student.joinDate}</span>
                            <span>Active {student.lastActive}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">{student.totalProgress}%</div>
                        <div className="text-sm text-muted-foreground">Overall progress</div>
                        <Button variant="ghost" size="sm" className="mt-2">
                          View Details
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2">
                      {student.courses.map((course, courseIndex) => (
                        <div key={courseIndex} className="flex items-center justify-between p-2 bg-muted rounded">
                          <span className="text-sm">{course.name}</span>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={course.status === "completed" ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {course.progress}%
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Course Statistics</CardTitle>
              <CardDescription>Student performance across your courses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {courseStats.map((course, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <h3 className="font-medium">{course.course}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>{course.students} students</span>
                        <span>{course.avgProgress}% avg. progress</span>
                        <span>{course.completionRate}% completion rate</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      View Students
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
