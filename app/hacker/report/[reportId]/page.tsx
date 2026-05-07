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
  X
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
  bugType: string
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

  const [summaryModal, setSummaryModal] = useState<{
    open: boolean;
    summary: string;
    loading: boolean;
  }>({ open: false, summary: "", loading: false });


  const fetchSummary = async (e: React.MouseEvent, report: Report) => {
    e.preventDefault();
    e.stopPropagation();
    setSummaryModal({ open: true, summary: "", loading: true });
    try {
      const res = await fetch("http://127.0.0.1:8000/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: report.title ?? "",
          bugType: report.bugType ?? "",
          description: report.description ?? "",
          stepsToReproduce: report.stepsToReproduce ?? "",
        }),
      });
      const data = await res.json();
      console.log(data)
      setSummaryModal({ open: true, summary: data.summary, loading: false });
    } catch {
      setSummaryModal({ open: true, summary: "Could not generate summary.", loading: false });
    }
  };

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

          <div className="flex flex-col gap-3 sm:gap-4 mt-3 sm:mt-4">
            {/* Title and badges */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <CardTitle className="text-xl sm:text-2xl lg:text-3xl font-bold break-words">
                  {report.title}
                </CardTitle>

                <Badge
                  className="text-xs sm:text-sm px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium w-fit"
                >
                  {report.isPublic ? "Public" : "Private"}
                </Badge>
                <Badge
                  className="text-xs sm:text-sm px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium"
                >
                  {report.status}
                </Badge>
                <Badge
                  className="text-xs sm:text-sm px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium"
                >
                  {report.severity}
                </Badge>
              </div>


            </div>
            <button
              onClick={(e) => fetchSummary(e, report)}
              className="flex items-center gap-1.5 w-fit text-xs text-primary bg-primary/10 hover:bg-primary/15 border border-primary/20 rounded-md px-2.5 py-1 transition-colors"
            >
              ✦ AI summary
            </button>
            {/* Meta information */}
            <div className="flex flex-wrap gap-3 sm:gap-4 text-muted-foreground text-xs sm:text-sm">
              <div className="flex items-center gap-1">
                <User className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate max-w-[150px] sm:max-w-none">{report.usernames.join(", ")}</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate max-w-[150px] sm:max-w-none">{report.companyName}</span>
              </div>
              <div className="flex items-center gap-1">
                <FileText className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="truncate max-w-[150px] sm:max-w-none">{report.programTitle}</span>
              </div>
              <div className="flex items-center gap-1">
                <CalendarDays className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{parseTimestamp(report.createdAt)}</span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 sm:space-y-8 p-4 sm:p-6 pt-4 sm:pt-6">
          {/* Reward and Reputation Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="flex items-center gap-2 text-base sm:text-lg font-semibold">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              <span className="break-words">Reward: {report.rewardPoints.toLocaleString()} Points</span>
            </div>
            <div className="flex items-center gap-2 text-base sm:text-lg font-semibold">
              <User className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
              <span>Reputation: {report.reputationChange > 0 ? '+' : ''}{report.reputationChange}</span>
            </div>
          </div>

          <Separator className="my-4 sm:my-6" />

          {/* Report Details */}
          <div className="space-y-6 sm:space-y-8">
            <section>
              <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" /> Description
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed break-words">
                {report.description}
              </p>
            </section>

            <section>
              <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 flex-shrink-0" /> Steps to Reproduce
              </h3>
              {report.stepsToReproduce && typeof report.stepsToReproduce === 'string' ? (
                <ol className="list-decimal list-inside space-y-1 sm:space-y-2 text-sm sm:text-base text-muted-foreground">
                  {report.stepsToReproduce
                    .split(/\d+\.\s*/)
                    .filter((stepsToReproduce: string) => stepsToReproduce.trim().length > 0)
                    .map((stepsToReproduce: string, index: number) => (
                      <li key={index} className="break-words">{stepsToReproduce.trim()}</li>
                    ))}
                </ol>
              ) : (
                <p className="text-sm sm:text-base text-muted-foreground">No steps available.</p>
              )}
            </section>

            <section>
              <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
                <Link className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 flex-shrink-0" /> Affected URL & Endpoints
              </h3>
              {report.affectedEndpoints && report.affectedEndpoints.length > 0 ? (
                <ul className="list-disc pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-sm sm:text-base text-muted-foreground">
                  {report.affectedEndpoints.map((endpoint, index) => (
                    <li key={index} className="break-all">{endpoint}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm sm:text-base text-muted-foreground">No affected endpoints available.</p>
              )}
            </section>

            {/* Evidence Section */}
            {report.evidence && report.evidence.length > 0 && (
              <section>
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
                  <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500 flex-shrink-0" /> Evidence
                </h3>
                <ul className="list-disc pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-sm sm:text-base text-muted-foreground">
                  {report.evidence.map((evidenceUrl, i) => (
                    <li key={i}>
                      <a
                        href={evidenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline break-all"
                      >
                        Evidence {i + 1}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <Separator className="my-4 sm:my-6" />

            {/* Disclosure Notes for Public Reports */}
            {report.isPublic && (
              <section>
                <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 flex-shrink-0" /> Disclosure Notes
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed break-words">
                  This report was publicly disclosed on {parseTimestamp(report.updatedAt)}, with the permission of {report.companyName}, to help educate the security community on common web vulnerabilities.
                </p>
              </section>
            )}

            {/* Report Timeline */}
            <section>
              <div className="space-y-2 sm:space-y-3 text-end">
                <span className="text-xs sm:text-sm text-muted-foreground">
                  <strong>Last Updated:</strong> {parseTimestamp(report.updatedAt)}
                </span>
              </div>
            </section>
          </div>
        </CardContent>
      </Card>
      {/* Summary Modal */}
      {summaryModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40">
          <div className="bg-card rounded-2xl shadow-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-primary">AI Summary</h2>
              <button onClick={() => setSummaryModal({ open: false, summary: "", loading: false })}>
                <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
            {summaryModal.loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <p className="text-sm text-foreground leading-relaxed">{summaryModal.summary}</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}