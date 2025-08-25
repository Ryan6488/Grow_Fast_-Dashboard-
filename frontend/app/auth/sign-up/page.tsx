import AuthFormClient from "@/components/auth-form-client"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <AuthFormClient mode="signup" />
    </div>
  )
}
