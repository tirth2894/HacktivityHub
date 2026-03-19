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
  Globe,
  Target,
  Zap,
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
interface Program {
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
  privateHackers?: {
    userId: string
    username: string
  }[]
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
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-3 sm:p-4 lg:p-6 space-y-6 sm:space-y-8">
      <Card className="shadow-xl rounded-2xl border border-border/40 bg-card/95 backdrop-blur">
        <CardHeader className="px-4 sm:px-6 pb-3 sm:pb-4 border-b border-border/40">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()} className="h-9 w-9 sm:h-10 sm:w-10 p-0">
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleShare} className="text-xs sm:text-sm">
              <Share2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> Share
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-3 sm:mt-4">
            <CardTitle className="text-xl sm:text-2xl lg:text-3xl font-bold break-words">
              {program.title}
            </CardTitle>
            <Badge
              className="text-xs sm:text-sm px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium w-fit"
            >
              {program.status}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-3 sm:gap-4 mt-2 sm:mt-3 text-muted-foreground text-xs sm:text-sm">
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">
                {program.visibility.charAt(0).toUpperCase() + program.visibility.slice(1)} Program
              </span>
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">
                Started: {formatDate(program.startDate)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="whitespace-nowrap">
                Updated: {formatDate(program.lastUpdated)}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 sm:space-y-8 p-4 sm:p-6 pt-4 sm:pt-6">

          <div className="mb-3 sm:mb-4">
            <Link href={`/company/programs/${programId}/report`}>
              <Button className="text-white w-full sm:w-auto text-sm">Report</Button>
            </Link>
          </div>

          <div className="flex items-center gap-2 text-lg sm:text-xl font-bold text-green-700">
            <Award className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
            <span className="break-words">Rewards Paid: {program?.rewardsPaid?.toLocaleString()}</span>
          </div>

          <section>
            <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" /> Description
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed break-words">
              {program.description}
            </p>
          </section>

          <section>
            <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2 sm:mb-3">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" /> Reward Summary
            </h3>

            <div className="pl-4 sm:pl-6">
              <ul className="list-disc text-xs sm:text-sm text-muted-foreground space-y-1">
                <li>
                  <span className="font-medium">Critical:</span> {program.rewardSummary.critical.min} - {program.rewardSummary.critical.max}
                </li>
                <li>
                  <span className="font-medium">High:</span> {program.rewardSummary.high.min} - {program.rewardSummary.high.max}
                </li>
                <li>
                  <span className="font-medium">Medium:</span> {program.rewardSummary.medium.min} - {program.rewardSummary.medium.max}
                </li>
                <li>
                  <span className="font-medium">Low:</span> {program.rewardSummary.low.min} - {program.rewardSummary.low.max}
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 flex-shrink-0" />Scope
            </h3>
            <ul className="list-disc pl-4 sm:pl-6 space-y-1 text-xs sm:text-sm text-muted-foreground">
              {program.scope
                ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                .filter(Boolean)
                .map((item, i) => (
                  <li key={i} className="break-words">{item.trim()}</li>
                ))}
            </ul>
          </section>

          <section>
            <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500 flex-shrink-0" />Focus Areas
            </h3>
            <ul className="list-disc pl-4 sm:pl-6 space-y-1 text-xs sm:text-sm text-muted-foreground">
              {program.focusAreas
                ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                .filter(Boolean)
                .map((item, i) => (
                  <li key={i} className="break-words">{item.trim()}</li>
                ))}
            </ul>
          </section>

          <section>
            <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 flex-shrink-0" /> Rules
            </h3>
            <div className="bg-muted/50 p-3 sm:p-4 rounded-lg">
              <pre className="text-xs sm:text-sm text-muted-foreground whitespace-pre-wrap font-sans">
                <ul className="list-decimal list-inside space-y-1 font-medium">
                  {program.rules
                    ?.split(/(?:\d+\.\s*)/g)
                    .filter(Boolean)
                    .map((item: string, i: number) => (
                      <li key={i} className="break-words">{item.trim()}</li>
                    ))}
                </ul>
              </pre>
            </div>
          </section>
          {program.visibility.toLocaleLowerCase() === "private" && (program.privateHackers?.length ?? 0) > 0 && (
            <section>
              <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-green-700 flex-shrink-0" />
                Hackers
              </h3>

              <ul className="list-disc pl-4 sm:pl-6 space-y-1 text-xs sm:text-sm text-muted-foreground">
                {program?.privateHackers?.map((hacker, i) => (
                  <li key={i}>
                    <Link
                      href={`/hacker/profile/${hacker.userId}`}
                      className="inline-block px-3 py-1  text-green-700 text-xs sm:text-sm font-medium hover:text-green-900 rounded-md transition-colors duration-200"
                    >
                      {hacker.username}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
