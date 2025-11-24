"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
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
  FileText,
  Share2,
  ChevronLeft,
  Users,
  AlertTriangle,
} from "lucide-react"
import Link from "next/link"
import { Award } from "lucide-react"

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
  startDate: string
  lastUpdated: string
  description: string
  scope: string
  focusAreas: string
  rules: string
  rewardSummary: RewardSummary;
}



export default function ProgramDetailPage() {
  const params = useParams()
  const router = useRouter()
  const programId = params?.programId as string
  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!programId) return;

    const fetchProgram = async () => {
      try {
        const res = await fetch(`/api/program/viewProgram/viewSingleProgram/${programId}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch program (${res.status})`);
        }
        const data = await res.json();
        const programData = {
          ...data,
          startDate: data.startDate?._seconds
            ? new Date(data.startDate._seconds * 1000).toISOString()
            : new Date().toISOString(),
          lastUpdated: data.lastUpdated?._seconds
            ? new Date(data.lastUpdated._seconds * 1000).toISOString()
            : new Date().toISOString(),
        };

        setProgram(programData);
        console.log("Loaded program:", programData);
      } catch (error) {
        console.error("Error loading program:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProgram();
  }, [programId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-muted-foreground">
        Loading program details...
      </div>
    );
  }

  if (!program) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground">Program not found</p>
        <Link href="/company/programs" className="mt-4">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
      </div>
    )
  }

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
              <Shield className="w-4 h-4" />  {program.visibility.charAt(0).toUpperCase() + program.visibility.slice(1)} Program
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              Started: {formatDate(program.startDate)}
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              Updated: {formatDate(program.lastUpdated)}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 pt-6">

          <div className="mb-4">
            <Link href={`/company/programs/${programId}/report`}>
              <Button className="text-white">Report</Button>
            </Link>
          </div>

           <div className="flex items-center gap-2 text-xl font-bold text-green-700">
            <Award className="w-6 h-6" /> Rewards Paid: {program?.rewardsPaid?.toLocaleString()}
          </div>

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
            <ul className="list-disc pl-6 space-y-0 text-muted-foreground">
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
            <ul className="list-disc pl-6 space-y-0 text-muted-foreground">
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
                <ul className="list-decimal list-inside space-y-1 font-medium">
                  {program.rules
                    ?.split(/(?:\d+\.\s*)/g)
                    .filter(Boolean)
                    .map((item: string, i: number) => (
                      <li key={i}>{item.trim()}</li>
                    ))}
                </ul>


              </pre>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  )
}
