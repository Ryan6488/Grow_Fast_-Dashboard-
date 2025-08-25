"use client"

import { useState, useEffect } from "react"
import { studentAPI, enrollmentsAPI } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Star, Clock, Users, Heart, BookOpen } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface Course {
  id: string
  title: string
  description: string
  thumbnail_url: string | null
  price: number
  level: string
  category: string
  duration_hours: number
  created_at: string
  instructor: {
    id: string
    full_name: string
    avatar_url: string | null
  }
  _count: {
    enrollments: number
  }
  avg_rating: number
  is_wishlisted: boolean
}

export default function BrowseCoursesContent() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedLevel, setSelectedLevel] = useState("all")
  const [sortBy, setSortBy] = useState("newest")

  useEffect(() => {
    fetchCourses()
  }, [searchQuery, selectedCategory, selectedLevel, sortBy])

  const fetchCourses = async () => {
    try {
      setLoading(true)

      // Build search parameters
      const params: any = {
        search: searchQuery || undefined,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        level: selectedLevel !== "all" ? selectedLevel : undefined,
        page: 1,
        limit: 50
      }

      const response = await studentAPI.browse(params)
      const coursesData = response.data?.courses || []

      // Process the data to match expected format
      const processedCourses = coursesData.map((course: any) => ({
        ...course,
        _count: {
          enrollments: course.enrollments_count || 0,
        },
        avg_rating: course.average_rating || 0,
        is_wishlisted: course.is_wishlisted || false,
        instructor: course.instructor || { id: '', full_name: 'Unknown', avatar_url: null }
      }))

      setCourses(processedCourses)
    } catch (error) {
      console.error("Error fetching courses:", error)
      toast({
        title: "Error",
        description: "Failed to load courses. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const toggleWishlist = async (courseId: string) => {
    try {
      const course = courses.find((c) => c.id === courseId)
      if (!course) return

      // For now, just update local state since wishlist API might not be implemented
      setCourses(courses.map((c) => (c.id === courseId ? { ...c, is_wishlisted: !c.is_wishlisted } : c)))

      toast({
        title: course.is_wishlisted ? "Removed from wishlist" : "Added to wishlist",
        description: course.is_wishlisted ? "Course removed from your wishlist." : "Course added to your wishlist.",
      })
    } catch (error) {
      console.error("Error toggling wishlist:", error)
      toast({
        title: "Error",
        description: "Failed to update wishlist. Please try again.",
        variant: "destructive",
      })
    }
  }

  const enrollInCourse = async (courseId: string) => {
    try {
      const response = await enrollmentsAPI.enroll(courseId)
      
      if (response.data.success) {
        toast({
          title: "Enrollment successful",
          description: "You have been enrolled in the course!",
        })
        
        // Refresh courses to update enrollment count
        fetchCourses()
      } else {
        toast({
          title: "Already enrolled",
          description: "You are already enrolled in this course.",
        })
      }
    } catch (error) {
      console.error("Error enrolling in course:", error)
      toast({
        title: "Error",
        description: "Failed to enroll in course. Please try again.",
        variant: "destructive",
      })
    }
  }

  const categories = [
    "all",
    "Programming",
    "Design",
    "Business",
    "Marketing",
    "Photography",
    "Music",
    "Health & Fitness",
    "Language",
  ]

  const levels = ["all", "Beginner", "Intermediate", "Advanced"]

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading courses...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Browse Courses</h1>
        <p className="text-muted-foreground">Discover new courses and expand your knowledge</p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category === "all" ? "All Categories" : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedLevel} onValueChange={setSelectedLevel}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              {levels.map((level) => (
                <SelectItem key={level} value={level}>
                  {level === "all" ? "All Levels" : level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
              <SelectItem value="price_low">Price: Low to High</SelectItem>
              <SelectItem value="price_high">Price: High to Low</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {courses.length} course{courses.length !== 1 ? "s" : ""} found
        </p>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {courses.map((course) => (
          <Card key={course.id} className="group hover:shadow-lg transition-shadow">
            <CardHeader className="p-0">
              <div className="relative">
                <img
                  src={course.thumbnail_url || `/placeholder.svg?height=200&width=300&query=course+${course.category}`}
                  alt={course.title}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                  onClick={() => toggleWishlist(course.id)}
                >
                  <Heart
                    className={`h-4 w-4 ${course.is_wishlisted ? "fill-red-500 text-red-500" : "text-gray-600"}`}
                  />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-xs">
                    {course.category}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {course.level}
                  </Badge>
                </div>

                <CardTitle className="text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {course.title}
                </CardTitle>

                <CardDescription className="line-clamp-2">{course.description}</CardDescription>

                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <img
                    src={course.instructor.avatar_url || `/placeholder.svg?height=24&width=24&query=instructor`}
                    alt={course.instructor.full_name}
                    className="w-6 h-6 rounded-full"
                  />
                  <span>{course.instructor.full_name}</span>
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{course.avg_rating > 0 ? course.avg_rating.toFixed(1) : "New"}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="h-4 w-4" />
                      <span>{course._count.enrollments}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration_hours}h</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>

            <CardFooter className="p-4 pt-0">
              <div className="flex items-center justify-between w-full">
                <div className="text-2xl font-bold text-blue-600">${course.price}</div>
                <Button onClick={() => enrollInCourse(course.id)} className="bg-blue-600 hover:bg-blue-700">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Enroll Now
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {courses.length === 0 && (
        <div className="text-center py-12">
          <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No courses found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria or browse different categories.</p>
        </div>
      )}
    </div>
  )
}
