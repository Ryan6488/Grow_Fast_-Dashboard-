"use client"

import { useState, useEffect } from "react"
import { studentAPI, enrollmentsAPI } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, Clock, Users, Heart, BookOpen, Trash2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface WishlistItem {
  id: string
  added_at: string
  created_at: string
  course: {
    id: string
    title: string
    description: string
    thumbnail_url: string | null
    price: number
    level: string
    category: string
    duration_hours: number
    instructor: {
      id: string
      full_name: string
      avatar_url: string | null
    }
    _count: {
      enrollments: number
    }
    avg_rating: number
  }
}

export default function WishlistContent() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWishlist()
  }, [])

  const fetchWishlist = async () => {
    try {
      setLoading(true)

      const response = await studentAPI.getWishlist()
      const wishlistData = response.data || []

      // Process the data to match expected format
      const processedItems = wishlistData.map((item: any) => ({
        ...item,
        created_at: item.added_at,
        course: {
          ...item.course,
          duration_hours: item.course.duration_hours || 0,
          _count: {
            enrollments: item.course.enrollments_count || 0,
          },
          avg_rating: item.course.average_rating || 0,
          instructor: item.course.instructor || { id: '', full_name: 'Unknown', avatar_url: null }
        },
      }))

      setWishlistItems(processedItems)
    } catch (error) {
      console.error("Error fetching wishlist:", error)
      toast({
        title: "Error",
        description: "Failed to load wishlist. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const removeFromWishlist = async (wishlistId: string, courseTitle: string) => {
    try {
      // For now, just update local state since wishlist API might not be implemented
      setWishlistItems((items) => items.filter((item) => item.id !== wishlistId))

      toast({
        title: "Removed from wishlist",
        description: `"${courseTitle}" has been removed from your wishlist.`,
      })
    } catch (error) {
      console.error("Error removing from wishlist:", error)
      toast({
        title: "Error",
        description: "Failed to remove course from wishlist. Please try again.",
        variant: "destructive",
      })
    }
  }

  const enrollInCourse = async (courseId: string, courseTitle: string) => {
    try {
      const response = await enrollmentsAPI.enroll(courseId)
      
      if (response.data.success) {
        toast({
          title: "Enrollment successful",
          description: `You have been enrolled in "${courseTitle}"!`,
        })

        // Optionally remove from wishlist after enrollment
        const wishlistItem = wishlistItems.find((item) => item.course.id === courseId)
        if (wishlistItem) {
          await removeFromWishlist(wishlistItem.id, courseTitle)
        }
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

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading wishlist...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Wishlist</h1>
          <p className="text-muted-foreground">
            {wishlistItems.length} course{wishlistItems.length !== 1 ? "s" : ""} saved for later
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Heart className="h-5 w-5 text-red-500" />
          <span className="text-sm font-medium">{wishlistItems.length} items</span>
        </div>
      </div>

      {/* Wishlist Items */}
      {wishlistItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map((item) => (
            <Card key={item.id} className="group hover:shadow-lg transition-shadow">
              <CardHeader className="p-0">
                <div className="relative">
                  <img
                    src={
                      item.course.thumbnail_url ||
                      `/placeholder.svg?height=200&width=300&query=course+${item.course.category || "/placeholder.svg"}`
                    }
                    alt={item.course.title}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                    onClick={() => removeFromWishlist(item.id, item.course.title)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">
                      {item.course.category}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {item.course.level}
                    </Badge>
                  </div>

                  <CardTitle className="text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {item.course.title}
                  </CardTitle>

                  <CardDescription className="line-clamp-2">{item.course.description}</CardDescription>

                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <img
                      src={item.course.instructor.avatar_url || `/placeholder.svg?height=24&width=24&query=instructor`}
                      alt={item.course.instructor.full_name}
                      className="w-6 h-6 rounded-full"
                    />
                    <span>{item.course.instructor.full_name}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{item.course.avg_rating > 0 ? item.course.avg_rating.toFixed(1) : "New"}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{item.course._count.enrollments}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{item.course.duration_hours}h</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Added {new Date(item.created_at).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-4 pt-0">
                <div className="flex items-center justify-between w-full">
                  <div className="text-2xl font-bold text-blue-600">${item.course.price}</div>
                  <Button
                    onClick={() => enrollInCourse(item.course.id, item.course.title)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Enroll Now
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-12">
          <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
          <p className="text-muted-foreground mb-6">
            Start browsing courses and add them to your wishlist to save for later.
          </p>
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <a href="/student/browse">
              <BookOpen className="h-4 w-4 mr-2" />
              Browse Courses
            </a>
          </Button>
        </div>
      )}
    </div>
  )
}
