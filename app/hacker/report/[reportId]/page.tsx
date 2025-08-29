"use client"

import { useParams } from "next/navigation"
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
  Share2,
} from "lucide-react"
import Link from "next/link"
import { Separator } from "@/components/ui/separator"

// Type definitions remain the same
type Report = {
  id: string
  title: string
  hacker: string
  company: string
  reward: number
  severity: "Low" | "Medium" | "High" | "Critical"
  date: string
  summary: string
  impact: string
  steps: string[]
  disclosureDate: string // New field for public reports
}

// Dummy Data
const reports: Report[] = [
  {
    id: "1",
    title: "Stored XSS in user profile",
    hacker: "Alice",
    company: "BugCorp",
    reward: 1500,
    severity: "High",
    date: "2025-08-15",
    summary:
      "The vulnerability allowed persistent XSS in user profile bios, affecting all users visiting the profile page.",
    impact:
      "Attackers could steal session cookies, impersonate users, or deliver malicious payloads to thousands of customers.",
    steps: [
      "Log in and go to your profile settings.",
      "Insert `<script>alert('XSS')</script>` in the bio field.",
      "Save and reload the profile page — the script executes.",
    ],

    disclosureDate: "2025-08-15",
  },
]

// const getSeverityColor = (severity: Report["severity"]) => {
//   switch (severity) {
//     case "Critical":
//       return "bg-red-600 text-white"
//     case "High":
//       return "bg-orange-500 text-white"
//     case "Medium":
//       return "bg-yellow-400 text-black"
//     case "Low":
//       return "bg-green-500 text-white"
//     default:
//       return "bg-gray-500 text-white"
//   }
// }

export default function ReportDetailPage() {
  const params = useParams()
  const reportId = params?.reportId as string
  const report = reports.find((r) => r.id === reportId)

  if (!report) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground">Report not found</p>
        <Link href="/hacker/report" className="mt-4">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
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
            <Link href="/hacker/report">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4 mr-1" /> Share
            </Button>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <CardTitle className="text-3xl font-bold">
              {report.title}
            </CardTitle>
            <Badge
              variant={"outline"}
              className="px-3 py-1 bg-primary text-white text-sm font-semibold rounded-full"
            >
              {report.severity}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-4 mt-3 text-muted-foreground text-sm">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" /> {report.hacker}
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4" /> {report.company}
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              {new Date(report.date).toLocaleDateString()}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 pt-6">
          <div className="flex items-center gap-2 text-xl font-bold text-green-600">
            <Award className="w-6 h-6" /> Reward: ${report.reward.toLocaleString()}
          </div>

          <Separator className="my-6" />

          <div className="space-y-8">
            <section>
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-primary" /> Description
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {report.summary}
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-red-500" /> Impact
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {report.impact}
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

            <Separator className="my-6" />

            <section>
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-blue-500" /> Disclosure Notes
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                This report was publicly disclosed on {report.disclosureDate}, with the permission of {report.company}, to help educate the security community on common web vulnerabilities.
              </p>
            </section>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}