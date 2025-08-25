"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Award, Download, Share, Calendar, User } from "lucide-react"
import { studentAPI } from "@/lib/api"

interface Certificate {
  id: string
  issued_at: string
  enrollment: {
    course: {
      title: string
      level: string
      instructor: {
        full_name: string
        avatar_url?: string
      }
    }
  }
}

export default function StudentCertificatesContent() {
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const response = await studentAPI.getCertificates()
        setCertificates(Array.isArray(response?.data) ? response.data : [])
      } catch (error) {
        console.error('Error fetching certificates:', error)
        setCertificates([])
      } finally {
        setLoading(false)
      }
    }

    fetchCertificates()
  }, [])

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">My Certificates</h1>
          <p className="text-muted-foreground">Loading your certificates...</p>
        </div>
      </div>
    )
  }
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">My Certificates</h1>
        <p className="text-muted-foreground">Your achievements and completed course certificates</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Certificates</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{certificates.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {certificates.filter((c) => new Date(c.issued_at).getMonth() === new Date().getMonth()).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Latest</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-sm">
              {certificates.length > 0
                ? new Date(certificates[0].issued_at).toLocaleDateString()
                : "No certificates yet"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Certificates Grid */}
      {certificates.length === 0 ? (
        <div className="text-center py-12">
          <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No certificates yet</h3>
          <p className="text-muted-foreground">Complete courses to earn certificates and showcase your achievements</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((certificate) => (
            <Card key={certificate.id} className="overflow-hidden">
              <div className="bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <Award className="h-8 w-8" />
                  <Badge className="bg-white/20 text-white border-white/30">Certificate</Badge>
                </div>
                <h3 className="font-bold text-lg mb-2 line-clamp-2">{certificate.enrollment.course.title}</h3>
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={certificate.enrollment.course.instructor.avatar_url || ""} />
                    <AvatarFallback className="text-black text-xs">
                      {certificate.enrollment.course.instructor.full_name?.[0] || "I"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm opacity-90">{certificate.enrollment.course.instructor.full_name}</span>
                </div>
              </div>

              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Issued on</span>
                    <span>{new Date(certificate.issued_at).toLocaleDateString()}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Course Level</span>
                    <Badge variant="outline" className="text-xs">
                      {certificate.enrollment.course.level}
                    </Badge>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button size="sm" className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button size="sm" variant="outline">
                      <Share className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
