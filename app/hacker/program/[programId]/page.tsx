'use client';
/* eslint-disable @typescript-eslint/no-unused-vars */

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Search, ChevronLeft, Link } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';


/* eslint-disable @typescript-eslint/no-explicit-any */

export interface RewardRange {
  min: number
  max: number
}

export interface RewardSummary {
  critical: RewardRange
  high: RewardRange
  medium: RewardRange
  low: RewardRange
}

export interface FirestoreTimestamp {
  _seconds: number
  _nanoseconds: number
}

export interface Program {
  programId: string
  title: string
  description: string
  companyId: string
  companyName: string
  website: string
  status: 'Active' | 'Paused' | 'Closed'
  visibility: 'Public' | 'Private'

  focusAreas: string
  scope: string
  rules: string

  avgResponseTime: string
  rewardsPaid: number

  rewardSummary: RewardSummary

  createdAt: FirestoreTimestamp
  updatedAt: FirestoreTimestamp
}


export default function ProgramPage() {
  const router = useRouter();
  const params = useParams();
  const programId = params?.programId as string;
  console.log(programId)
  const [program, setProgram] = useState<Program | null>(null)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    async function fetchProgram() {
      try {
        setLoading(true);
        const res = await fetch(`/api/program/viewProgram/viewSingleProgram/${programId}`);
        if (!res.ok) {
          throw new Error('Program not found');
        }
        const data: Program = await res.json();
        setProgram(data);
        console.log('Fetched program data:', data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch program');
      } finally {
        setLoading(false);
      }
    }

    if (programId) {
      fetchProgram();
    }
  }, [programId]);
 const { data: session, status } = useSession()

  const id = session?.user?.id as string
 const handleSubmitBug = async () => {
  try {
   let plan: "silver" | "gold" | "platinum" = "silver";

// 🔹 1. Try fetching subscription
try {
  const subRes = await fetch("/api/subscription/viewSubscription");

  if (subRes.ok) {
    const subData = await subRes.json();

    // ONLY override if active subscription exists
    if (subData?.active && subData?.plan) {
      plan = subData.plan.toLowerCase();
    }
  }
} catch (err) {
  console.log("Subscription fetch failed, defaulting to silver");
}

    // 🔹 2. Fetch hacker reports
    const repRes = await fetch(`/api/report/viewReport/viewHackerReports/${id}`);
    const reports = await repRes.json();

    if (!repRes.ok) {
      return alert("Failed to fetch reports");
    }

    // 🔹 3. Filter THIS program + THIS month
    const now = new Date();

    const filteredReports = reports.filter((r: any) => {
      const created = new Date(r.createdAt._seconds * 1000);

      return (
        r.programId === programId &&
        created.getMonth() === now.getMonth() &&
        created.getFullYear() === now.getFullYear()
      );
    });

    console.log("Reports this month (program):", filteredReports.length);

    // 🔹 4. Plan limits (UPDATED)
    const limits: Record<string, number> = {
      silver: 10,
      gold: 25,
      platinum: Infinity,
    };

    const limit = limits[plan] ?? limits.silver;

    if (filteredReports.length >= limit) {
  if (plan === "silver") {
    return alert("Free (Silver) plan limit reached: 10 reports per month");
  }

  if (plan === "gold") {
    return alert("Gold plan limit reached: 25 reports per month");
  }

  return alert("Plan limit reached for this month");
}

    // ✅ Allowed → redirect
    router.push(
      `/hacker/program/${programId}/reportform?companyId=${program?.companyId}&companyName=${encodeURIComponent(program?.companyName || "")}`
    );

  } catch (err) {
    console.log(err);
    alert("Something went wrong");
  }
};
  if (loading) {
    return (
      <div className="container mx-auto p-6 text-center">
        <p>Loading program details...</p>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-4xl font-bold">Program Not Found</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {error || 'The program you are looking for does not exist.'}
        </p>

        <Button onClick={() => router.back()} className="mt-3 p-0">
          <ChevronLeft className="h-6 w-6" /> Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-3 sm:p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6 sm:mb-8">

        <div className="flex flex-col sm:flex-row w-full items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <Button variant="ghost" onClick={() => router.back()} className="h-9 w-9 sm:h-10 sm:w-10 p-0 flex-shrink-0">
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </Button>
            <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full bg-primary/30 border-2 border-primary flex items-center justify-center text-lg sm:text-xl lg:text-2xl font-bold text-primary flex-shrink-0">
              {program.title.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold truncate">{program.title}</h1>
              <p className="text-sm sm:text-md text-muted-foreground truncate">
                by {program.companyName}
              </p>
            </div>
          </div>

          {/* Redirect to dedicated bug report form page */}
          <Button
  size="lg"
  disabled={program.status.toLowerCase() === "paused"}
  onClick={handleSubmitBug}
>
  Submit Bug
            <PlusCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />

</Button>
        </div>
      </div>

      {/* Program Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* About Card */}
        <Card className="bg-card text-card-foreground border-border lg:col-span-2">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className='text-lg sm:text-xl'>About Program</CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pt-2">
            <p className="text-sm sm:text-base text-foreground mb-4">{program.description}</p>
            <div className="space-y-2">
              <p className="text-muted-foreground font-medium">Focus Areas:</p>
              <div className="flex flex-wrap gap-2">
                <ul className="list-disc pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-muted-foreground text-sm sm:text-base">
                  {program.focusAreas
                    ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                    .filter(Boolean)
                    .map((item, i) => (
                      <li key={i}>{item.trim()}</li>
                    ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bug Bounty Summary */}
        <Card className="bg-card text-card-foreground border-border">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className='text-lg sm:text-xl'>Bug Bounty Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6 pt-2">
            <div className="flex items-start sm:items-center gap-3">
              <Link className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 sm:mt-0 flex-shrink-0 text-chart-3" />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Website</p>
                <a
                  href={program.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm sm:text-base text-foreground hover:text-primary hover:underline font-semibold break-all"
                >
                  {program.website}
                </a>
              </div>
            </div>
            <div className="flex items-start sm:items-center gap-3">
              <Search className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 sm:mt-0 flex-shrink-0 text-chart-2" />
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Avg Response Time</p>
                <p className="text-sm sm:text-base text-foreground font-semibold">{program.avgResponseTime} hours</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scope Card */}
        <Card className="bg-card text-card-foreground border-border lg:col-span-3">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex text-lg sm:text-xl items-center">
              Scope
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pt-2">
            <ul className="list-disc list-inside space-y-1 sm:space-y-2 text-foreground text-sm sm:text-base">
              {program.scope
                ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                .filter(Boolean)
                .map((item: string, i: number) => (
                  <li key={i} className="break-words">{item.trim()}</li>
                ))}
            </ul>
          </CardContent>
        </Card>

        {/* Reward Summary Card */}
        <Card className="bg-card text-card-foreground border-border lg:col-span-3">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex text-lg sm:text-xl items-center">
              Reward Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pt-2">
            <ul className="list-disc list-inside space-y-1 sm:space-y-2 text-foreground text-sm sm:text-base">
              <li>
                <span className="font-medium">Critical:</span> {" "}
                {program?.rewardSummary?.critical
                  ? `${program.rewardSummary.critical.min} - ${program.rewardSummary.critical.max}`
                  : 'Not specified'}
              </li>
              <li>
                <span className="font-medium">High:</span> {" "}
                {program?.rewardSummary?.high
                  ? `${program.rewardSummary.high.min} - ${program.rewardSummary.high.max}`
                  : 'Not specified'}
              </li>
              <li>
                <span className="font-medium">Medium:</span>{" "}
                {program?.rewardSummary?.medium
                  ? `${program.rewardSummary.medium.min} - ${program.rewardSummary.medium.max}`
                  : 'Not specified'}
              </li>
              <li>
                <span className="font-medium">Low:</span> {" "}
                {program?.rewardSummary?.low
                  ? `${program.rewardSummary.low.min} - ${program.rewardSummary.low.max}`
                  : 'Not specified'}
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Rules Card */}
        <Card className="bg-card text-card-foreground border-border lg:col-span-3">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex text-lg sm:text-xl items-center">
              Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pt-2">
            {program.rules && typeof program.rules === 'string' ? (
              <ul className="list-disc list-inside space-y-1 sm:space-y-2 text-foreground text-sm sm:text-base">
                {program.rules
                  ?.split(/(?:\d+\.\s*)/g)
                  .filter(Boolean)
                  .map((item: string, i: number) => (
                    <li key={i} className="break-words">{item.trim()}</li>
                  ))}
              </ul>
            ) : (
              <p className="text-sm sm:text-base text-muted-foreground">No rules available.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
