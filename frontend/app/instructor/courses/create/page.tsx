"use client"

import CreateCourseForm from "@/components/instructor/create-course-form"

export default function CreateCoursePage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Create New Course</h1>
      <CreateCourseForm />
    </div>
  )
}
