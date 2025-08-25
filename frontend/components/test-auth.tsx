"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { authAPI } from "@/lib/api"

export default function TestAuth() {
  const [result, setResult] = useState<string>("")

  const testConnection = async () => {
    try {
      setResult("Testing connection...")
      const response = await authAPI.login({ 
        email: "test@example.com", 
        password: "test123" 
      })
      setResult(`Success: ${JSON.stringify(response.data)}`)
    } catch (error: any) {
      setResult(`Error: ${error.message} - ${JSON.stringify(error.response?.data)}`)
    }
  }

  const testRegister = async () => {
    try {
      setResult("Testing registration...")
      const response = await authAPI.register({
        email: "testuser@example.com",
        password: "test123",
        full_name: "Test User",
        role: "instructor"
      })
      setResult(`Registration Success: ${JSON.stringify(response.data)}`)
    } catch (error: any) {
      setResult(`Registration Error: ${error.message} - ${JSON.stringify(error.response?.data)}`)
    }
  }

  return (
    <div className="p-4 border rounded">
      <h3 className="font-bold mb-4">Authentication Test</h3>
      <div className="space-x-2 mb-4">
        <Button onClick={testConnection}>Test Login</Button>
        <Button onClick={testRegister}>Test Register</Button>
      </div>
      <div className="bg-gray-100 p-2 rounded">
        <pre className="text-sm">{result}</pre>
      </div>
    </div>
  )
}
