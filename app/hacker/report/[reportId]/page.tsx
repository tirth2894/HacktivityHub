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
import { useState, useEffect } from "react"
/* eslint-disable @typescript-eslint/no-explicit-any */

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
  affectedEndpoints: string[]
  duplicateOf?: string //-----------
  createdAt: string
  updatedAt: string
  closedAt?: string //updated
  // Additional fields for display
  usernames: string[]
  companyName: string
  programTitle: string
  impact: string
  stepsToReproduce: string[] | string
  disclosureDate?: string
}


export default function ReportDetailPage() {
  function parseTimestamp(timestamp: any): string {
    if (
      typeof timestamp === 'object' &&
      timestamp !== null &&
      '_seconds' in timestamp
    ) {
      const date = new Date(timestamp._seconds * 1000); // Convert to JS Date
      return date.toLocaleString(); // Or .toDateString(), etc.
    }

    return 'Not resolved yet';
  }
  const router = useRouter();

  // const reportId = params?.reportId as string
  // const report = reports.find((r) => r.reportId === reportId)
  const { reportId } = useParams();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch(`/api/report/viewReport/${reportId}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch report: ${res.status}`);
        }
        const data = await res.json();
        setReport(data);
        console.log(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (reportId) {
      fetchReport();
    }
  }, [reportId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">Error: {error}</div>;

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
        text: `Check out this bug bounty report: ${report.title} by ${report.usernames.join(", ")} on ${report.companyName}.`,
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
            <div className="flex items-center justify-center gap-4">
              <CardTitle className="text-3xl font-bold">{report.title}</CardTitle>
              <Badge
                className="text-sm px-2 py-1 bg-primary/10 text-primary font-medium"
              >
                {report.isPublic ? "Public" : "Private"}
              </Badge>
            </div>

            {/* Right side: severity */}
            <div className="flex items-center gap-2">
              <Badge
                className="text-sm px-2 py-1 bg-primary/10 text-primary font-medium"
              >
                {report.status}
              </Badge>
              <Badge
                className="text-sm px-2 py-1 bg-primary/10 text-primary font-medium"
              >
                {report.severity}
              </Badge>
            </div>

          </div>


          <div className="flex flex-wrap gap-4 mt-3 text-muted-foreground text-sm">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" /> {report.usernames.join(", ")}
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4" /> {report.companyName}
            </div>
            <div className="flex items-center gap-1">
              <FileText className="w-4 h-4" /> {report.programTitle}
            </div>
            <div className="flex items-center gap-1">
              <CalendarDays className="w-4 h-4" />
              {parseTimestamp(report.createdAt)}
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
                {report.stepsToReproduce && typeof report.stepsToReproduce === 'string' ? (
                  <ol className="list-decimal list-inside space-y-1">
                    {report.stepsToReproduce
                      // Split on number + dot + space (e.g., "1. ", "2. ")
                      .split(/\d+\.\s*/)
                      // Remove empty entries
                      .filter((stepsToReproduce: string) => stepsToReproduce.trim().length > 0)
                      // Map rules to list items
                      .map((stepsToReproduce: string, index: number) => (
                        <li key={index}>{stepsToReproduce.trim()}</li>
                      ))}
                  </ol>
                ) : (
                  <p>No rules available.</p>
                )}
              </ol>
            </section>

            <section>
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <Link className="w-5 h-5 text-blue-500" /> Affected URL & Endpoints
              </h3>
              {report.affectedEndpoints && report.affectedEndpoints.length > 0 ? (
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  {report.affectedEndpoints.map((endpoint, index) => (
                    <li key={index}>{endpoint}</li>
                  ))}
                </ul>
              ) : (
                <p>No affected endpoints available.</p>
              )}
            </section>

            {/* Evidence Section */}
            {report.evidence && report.evidence.length > 0 && (
              <section>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                  <ExternalLink className="w-5 h-5 text-purple-500" /> Evidence
                </h3>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  {report.evidence.map((evidenceUrl, i) => (
                    <li key={i}>
                      <a
                        href={evidenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Evidence {i + 1}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>

            )}

            <Separator className="my-6" />


            {/* Disclosure Notes for Public Reports */}
            {report.isPublic && (
              <section>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-blue-500" /> Disclosure Notes
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  This report was publicly disclosed on  {parseTimestamp(report.updatedAt)}, with the permission of {report.companyName}, to help educate the security community on common web vulnerabilities.
                </p>
              </section>
            )}

            {/* Report Timeline */}
            <section>
              <div className="space-y-3 text-end">

                <span className="text-sm text-muted-foreground">
                  <strong>Last Updated:</strong> {parseTimestamp(report.updatedAt)}
                </span>

              </div>
            </section>

          </div>
        </CardContent>
      </Card>
    </div>
  )
}