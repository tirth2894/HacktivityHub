"use client"

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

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
  Shield,
  CalendarDays,
  FileText,
  Award,
  Share2,
  ChevronLeft,
  Users,
  AlertTriangle,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { useState, useEffect } from "react"


// Utility function for consistent date formatting
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

type RewardRange = {
  min: number;
  max: number;
};

// 2. Define the summary object (the key/value map for severity levels)
// Keys must match what is stored in the Firestore document (critical, high, etc.)
type RewardSummary = {
  critical: RewardRange;
  high: RewardRange;
  medium: RewardRange;
  low: RewardRange;
};

// Program type
type Program = {
  id: string
  title: string
  visibility: "Public" | "Private" | "VDP"
  status: "Active" | "Paused" | "Closed"
  reports: number
  rewardsPaid: number
  createdAt: string
  updatedAt: string
  description: string
  scope: string
  rules: string
  focusAreas: string
  rewardSummary: RewardSummary;
}

// // Dummy data
// const programs: Program[] = [
//   {
//     id: "1",
//     name: "Payment API Bug Bounty",
//     type: "Public",
//     status: "Active",
//     reports: 120,
//     rewards: 5000,
//     startDate: "2025-01-01",
//     lastUpdated: "2025-08-20",
//     description:
//       "This program focuses on securing our payment APIs. Researchers are encouraged to test authentication, authorization, and data validation vulnerabilities.",
//     scope: [
//       "api.company.com/v1/payments",
//       "api.company.com/v1/users",
//       "app.company.com",
//     ],
//     rules: "1. Only test on in-scope domains\n2. Do not access or modify user data\n3. Do not perform social engineering attacks\n4. Report vulnerabilities within 90 days of discovery\n5. Follow responsible disclosure practices",
//   },
//   {
//     id: "2",
//     name: "Mobile App VDP",
//     type: "Private",
//     status: "Paused",
//     reports: 60,
//     rewards: 2000,
//     startDate: "2025-03-01",
//     lastUpdated: "2025-08-18",
//     description:
//       "VDP program for Android and iOS apps, covering user authentication and transaction flows.",
//     scope: [
//       "iOS App (v2.0+)",
//       "Android App (v2.0+)",
//     ],
//     rules: "1. Test only on latest app versions\n2. No jailbroken/rooted devices\n3. Report must include step-by-step reproduction\n4. Respect user privacy",
//   },
// ]

export default function ProgramDetailPage() {
  const params = useParams()
  const router = useRouter()
  const programId = params?.programId as string
  // const program = programs.find((p) => p.id === programId)
  const [program, setPrograms] = useState<Program>(null as any)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // 🔹 Convert Firestore timestamps safely
  const toDate = (ts: any) => {
    if (!ts) return ""
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString()
    return new Date(ts).toISOString()
  }

  // 🔹 Fetch function
 

 useEffect(() => {
  const fetchPrograms = async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/program/viewProgram/viewSingleProgram/${programId}`)
      if (!res.ok) throw new Error("Failed to fetch programs")
      const data = await res.json()
      const parsed = {
        ...data,
        createdAt: toDate(data.createdAt),
        updatedAt: toDate(data.updatedAt),
      }
      setPrograms(parsed)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  fetchPrograms()
}, [programId]) 




  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: program.title,
        text: `Check out this program: ${program.title} (${program.visibility})`,
        url: window.location.href,
      })
    } else {
      alert("Sharing is not supported in this browser.")
    }
  }
const Loader = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
    <p className="mt-4 text-muted-foreground text-lg">Loading program...</p>
  </div>
)
if (loading) return <Loader />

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

          <div className="flex items-center gap-4 mt-4">
            <CardTitle className="text-3xl font-bold">{program.title}</CardTitle>
            <Badge
              variant={"outline"}
              className="px-3 py-1 bg-primary text-white text-sm font-semibold rounded-full"
            >
              {program.status}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-4 mt-3 text-muted-foreground text-sm">
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4" /> {program.visibility} Program
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              Started: {formatDate(program.createdAt)}
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              Updated: {formatDate(program.updatedAt)}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 pt-6">
          <div className="flex items-center gap-2 text-xl font-bold text-green-700">
            <Award className="w-6 h-6" /> Rewards Paid: {program?.rewardsPaid?.toLocaleString()}
          </div>

          <Separator className="my-6" />

          <section>
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-primary" /> Description
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {program.description}
            </p>
          </section>


           <section>
                      <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                        <Award className="w-5 h-5 text-primary" /> Reward Summary
                      </h3>
          
                      {/* 💡 Key Change: Remove ml-6 from UL and wrap in a new div 
               that handles the left padding to align with surrounding text blocks. */}
                      <div className="pl-6">
                        <ul className="list-disc text-sm text-muted-foreground space-y-1">
                          <li>
                            <span className="font-medium ">Critical:</span> {program.rewardSummary.critical.min} - {program.rewardSummary.critical.max}
                          </li>
                          <li>
                            <span className="font-medium ">High:</span> {program.rewardSummary.high.min} - {program.rewardSummary.high.max}
                          </li>
                          <li>
                            <span className="font-medium ">Medium:</span> {program.rewardSummary.medium.min} - {program.rewardSummary.medium.max}
                          </li>
                          <li>
                            <span className="font-medium ">Low:</span> {program.rewardSummary.low.min} - {program.rewardSummary.low.max}
                          </li>
                        </ul>
                      </div>
                    </section>

          <section>
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-blue-500" /> Scope
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
             {program.scope
                ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g) // split by "1.", commas, semicolons, newlines, or 2+ spaces
                .filter(Boolean)
                .map((item, i) => (
                  <li key={i}>{item.trim()}</li>
                ))}
            </ul>
          </section>
<section>
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-purple-500" /> Focus Areas
            </h3>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              {program.focusAreas
                ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                .filter(Boolean)
                .map((item, i) => (
                  <li key={i}>{item.trim()}</li>
                ))}
            </ul>
          </section>
          <section>
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-500" /> Rules
            </h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-sans">
                 {program.rules && typeof program.rules === 'string' ? (
               <ul className="list-decimal list-inside space-y-1">
  {program.rules
    ?.split(/(?:\d+\.\s*)/g)
    .filter(Boolean)
    .map((item: string, i: number) => (
      <li key={i}>{item.trim()}</li>
    ))}
</ul>
              ) : (
                <p>No rules available.</p>
              )}
              </pre>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
