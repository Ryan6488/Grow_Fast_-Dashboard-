export interface User {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  bio?: string
  role: "student" | "instructor"
  created_at: string
  updated_at: string
}

export interface Course {
  id: string
  title: string
  description?: string
  thumbnail_url?: string
  price: number
  level: "beginner" | "intermediate" | "advanced"
  category?: string
  instructor_id: string
  is_published: boolean
  created_at: string
  updated_at: string
  instructor?: User
  sections?: CourseSection[]
  enrollments_count?: number
  average_rating?: number
}

export interface CourseSection {
  id: string
  course_id: string
  title: string
  description?: string
  order_index: number
  created_at: string
  lessons?: CourseLesson[]
}

export interface CourseLesson {
  id: string
  section_id: string
  title: string
  content?: string
  video_url?: string
  duration_minutes: number
  order_index: number
  is_free: boolean
  created_at: string
}

export interface Enrollment {
  id: string
  student_id: string
  course_id: string
  enrolled_at: string
  progress: number
  completed_at?: string
  course?: Course
  student?: User
}

export interface LessonProgress {
  id: string
  enrollment_id: string
  lesson_id: string
  completed: boolean
  completed_at?: string
}

export interface Certificate {
  id: string
  enrollment_id: string
  certificate_url?: string
  issued_at: string
}

export interface Review {
  id: string
  course_id: string
  student_id: string
  rating: number
  comment?: string
  created_at: string
  student?: User
}

export interface InstructorEarning {
  id: string
  instructor_id: string
  course_id: string
  enrollment_id: string
  amount: number
  earned_at: string
}
