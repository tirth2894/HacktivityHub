"use client"

import { useParams, useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ArrowLeft,
  Shield,
  CalendarDays,
  User,
  FileText,
  Award,
  Link,
  Share2,
  ChevronLeft,
  ExternalLink,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import Image from "next/image"

// Type definitions based on database schema
type Report = {
  reportId: string
  programId: string
  hackerIds: string[]
  title: string
  description: string
  evidence: string[]
  status: "Submitted" | "Triaged" | "Duplicate" | "Informative" | "Resolved" | "Closed" | "N/A"
  rewardPoints: number
  reputationChange: number
  severity: "Low" | "Medium" | "High" | "Critical"
  handledBy: string[]
  isPublic: boolean
  affectedUrls: string
  duplicateOf?: string
  createdAt: string
  updatedAt: string
  closedAt?: string
  // Additional fields for display
  hacker: string
  company: string
  programName: string
  impact: string
  steps: string[]
  disclosureDate?: string
}

// Sample data based on database schema
const reports: Report[] = [
  {
    reportId: "1",
    programId: "1",
    hackerIds: ["hacker1"],
    title: "Stored XSS in user profile",
    description: "The vulnerability allowed persistent XSS in user profile bios, affecting all users visiting the profile page. This was discovered during routine security testing of the profile management system.",
    evidence: [
      "https://cloudinary.com/evidence1.png",
      "https://cloudinary.com/evidence2.png"
    ],
    status: "Resolved",
    rewardPoints: 1500,
    reputationChange: 100,
    severity: "High",
    handledBy: ["company1"],
    isPublic: true,
    createdAt: "2025-08-15T10:30:00Z",
    updatedAt: "2025-08-20T14:45:00Z",
    closedAt: "2025-08-20T14:45:00Z",
    hacker: "Alice",
    company: "Google",
    affectedUrls: "https://example.com/user/profile",
    programName: "Google VRP",
    impact: "Attackers could steal session cookies, impersonate users, or deliver malicious payloads to thousands of customers. This could lead to account takeover and data breaches.",
    steps: [
      "Log in to the application with valid credentials",
      "Navigate to the profile settings page",
      "Insert `<script>alert('XSS')</script>` in the bio field",
      "Save the profile and reload the page",
      "The script executes automatically, demonstrating the vulnerability"
    ],
    disclosureDate: "2025-08-20"
  },
  {
    reportId: "2",
    programId: "2",
    hackerIds: ["hacker2"],
    title: "SQL Injection in Login Form",
    description: "A SQL injection vulnerability was found in the login form that allows attackers to bypass authentication and access user accounts.",
    evidence: [
      "https://cloudinary.com/sql_evidence1.png"
    ],
    affectedUrls: "https://example.com/user/profile",

    status: "Triaged",
    rewardPoints: 2500,
    reputationChange: 150,
    severity: "Critical",
    handledBy: ["company2"],
    isPublic: false,
    createdAt: "2025-08-18T09:15:00Z",
    updatedAt: "2025-08-19T11:20:00Z",
    hacker: "Bob",
    company: "Microsoft",
    programName: "Microsoft Bug Bounty",
    impact: "Complete authentication bypass, potential for data exfiltration, and unauthorized access to user accounts.",
    steps: [
      "Navigate to the login page",
      "Enter malicious SQL payload in username field: admin' OR '1'='1' --",
      "Submit the form",
      "Authentication is bypassed and access is granted"
    ]
  },
  {
    reportId: "3",
    programId: "3",
    hackerIds: ["hacker3"],
    affectedUrls: "https://example.com/user/profile",

    title: "CSRF on Payment Processing",
    description: "Cross-Site Request Forgery vulnerability in the payment processing system allows unauthorized transactions.",
    evidence: [
      "https://cloudinary.com/csrf_evidence1.png",
      "https://cloudinary.com/csrf_evidence2.png"
    ],
    status: "Submitted",
    rewardPoints: 800,
    reputationChange: 50,
    severity: "Medium",
    handledBy: [],
    isPublic: false,
    createdAt: "2025-08-22T16:45:00Z",
    updatedAt: "2025-08-22T16:45:00Z",
    hacker: "Charlie",
    company: "Netflix",
    programName: "Netflix Security Program",
    impact: "Unauthorized payment processing, potential financial loss for users, and trust issues with the platform.",
    steps: [
      "Create a malicious HTML page with a form targeting the payment endpoint",
      "Trick an authenticated user into visiting the malicious page",
      "The form automatically submits, processing an unauthorized payment",
      "Payment is processed without user consent"
    ]
  }
]

export default function ReportDetailPage() {
  const params = useParams()
  const router = useRouter();

  const reportId = params?.reportId as string
  const report = reports.find((r) => r.reportId === reportId)

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg mb-2 text-muted-foreground">Report not found</p>
          <Button 
          variant="outline" 
          size="sm"
          onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
      </div>
    )
  }


  const handleShare = () => {
    // Implement share functionality (e.g., using Web Share API or a custom pop-up)
    if (navigator.share) {
      navigator.share({
        title: report.title,
        text: `Check out this bug bounty report: ${report.title} by ${report.hacker} on ${report.company}.`,
        url: window.location.href,
      })
    } else {
      // Fallback for browsers that don't support the Web Share API
      alert("Sharing is not supported in this browser.")
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <Card className="shadow-xl rounded-2xl border border-border/40 bg-card/95 backdrop-blur">
        <CardHeader className="pb-4 border-b border-border/40">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()} className="h-10 w-10 p-0">
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4 mr-1" /> Share
            </Button>
          </div>

          <div className="flex items-center justify-between mt-4">
            {/* Left side: title + status */}
            <div className="flex items-center gap-4">
              <CardTitle className="text-3xl font-bold">{report.title}</CardTitle>
              <Badge
                variant={"outline"}
                className="px-3 text-primary border-primary py-1 text-sm font-semibold rounded-full"
              >
                {report.isPublic ? "Public" : "Private"}
              </Badge>
            </div>

            {/* Right side: severity */}
            <div className="flex items-center gap-2">

              <Badge
                variant={"outline"}
                className="px-3 text-primary border-primary py-1 text-sm font-semibold rounded-full border"
              >
                {report.status}
              </Badge>
              <Badge
                variant={"outline"}
                className="px-3 text-primary border-primary py-1 text-sm font-semibold rounded-full"
              >
                {report.severity}
              </Badge>
            </div>

          </div>


          <div className="flex flex-wrap gap-4 mt-3 text-muted-foreground text-sm">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" /> {report.hacker}
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4" /> {report.company}
            </div>
            <div className="flex items-center gap-1">
              <FileText className="w-4 h-4" /> {report.programName}
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              {new Date(report.createdAt).toLocaleDateString()}
            </div>

          </div>
        </CardHeader>

        <CardContent className="space-y-8 pt-6">
          {/* Reward and Reputation Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Award className="w-5 h-5" /> Reward: {report.rewardPoints.toLocaleString()} Points
            </div>
            <div className="flex items-center gap-2 text-lg font-semibold">
              <User className="w-5 h-5" /> Reputation: {report.reputationChange > 0 ? '+' : ''}{report.reputationChange}
            </div>
          </div>

          <Separator className="my-6" />

          {/* Report Details */}
          <div className="space-y-8">
            <section>
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-primary" /> Description
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {report.description}
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-yellow-500" /> Steps to Reproduce
              </h3>
              <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                {report.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </section>

            <section>
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <Link className="w-5 h-5 text-blue-500" /> Affected URL & Endpoints
              </h3>
              {report.affectedUrls}
            </section>

            {/* Evidence Section */}
            {report.evidence && report.evidence.length > 0 && (
              <section>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                  <ExternalLink className="w-5 h-5 text-purple-500" /> Evidence
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.evidence.map((evidence, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <Image
                        src={evidence}
                        alt={`Evidence ${i + 1}`}
                        className="w-full h-48 object-cover rounded"
                        width={320}
                        height={240}
                      // onError={(e) => {
                      //   e.currentTarget.src = '/placeholder-image.png'
                      // }}
                      />
                      <p className="text-sm text-muted-foreground mt-2">Evidence {i + 1}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <Separator className="my-6" />


            {/* Disclosure Notes for Public Reports */}
            {report.isPublic && report.disclosureDate && (
              <section>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-blue-500" /> Disclosure Notes
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  This report was publicly disclosed on {report.disclosureDate}, with the permission of {report.company}, to help educate the security community on common web vulnerabilities.
                </p>
              </section>
            )}

            {/* Report Timeline */}
            <section>
              <div className="space-y-3 text-end">

                <span className="text-sm text-muted-foreground">
                  <strong>Last Updated:</strong> {new Date(report.updatedAt).toLocaleString()}
                </span>

              </div>
            </section>

          </div>
        </CardContent>
      </Card>
    </div>
  )
}