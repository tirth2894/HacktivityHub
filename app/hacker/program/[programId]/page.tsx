'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Search, ChevronLeft, Link } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';


/* eslint-disable @typescript-eslint/no-explicit-any */

export default function ProgramPage() {
  const router = useRouter();
  const params = useParams();
  const programId = params?.programId as string;
  console.log(programId)
  const [program, setProgram] = useState<any>(null);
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
        const data = await res.json();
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
    <div className="container mx-auto p-6">
      <div className="flex items-center space-x-4 mb-8">
        <Button variant="ghost" onClick={() => router.back()} className="h-10 w-10 p-0">
          <ChevronLeft className="h-6 w-6" />
        </Button>

        <div className="flex w-full items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-primary/30 border-2 border-primary flex items-center justify-center text-2xl font-bold text-primary">
              {program.title.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-4xl font-bold">{program.title}</h1>
              <p className="text-md text-muted-foreground">
                by {program.companyName}
              </p>
            </div>
          </div>

          {/* Redirect to dedicated bug report form page */}
          <Button
            size="lg"
            className={`bg-primary text-primary-foreground hover:bg-primary/90
    ${program.status.toLowerCase() === "paused" ? "opacity-50 cursor-not-allowed" : ""}
  `}
            disabled={program.status.toLowerCase() === "paused"}
            onClick={() =>
              router.push(
                `/hacker/program/${programId}/reportform?companyId=${program.companyId}&companyName=${encodeURIComponent(program.companyName)}`
              )
            }
          >
            <PlusCircle className="mr-2 h-5 w-5" />
            Submit Bug
          </Button>
        </div>
      </div>

      {/* Program Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* About Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-2">
          <CardHeader>
            <CardTitle className='text-xl'>About Program</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground mb-4">{program.description}</p>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Focus Areas:</p>
              <div className="flex flex-wrap gap-2">
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  {program.focusAreas
                    ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                    .filter(Boolean)
                    .map((item: string, i: string) => (
                      <li key={i}>{item.trim()}</li>
                    ))}
                </ul>

              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bug Bounty Summary */}
        <Card className="bg-card text-card-foreground border-border">
          <CardHeader>
            <CardTitle className='text-xl'>Bug Bounty Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center">
              <Link className="h-5 w-5 mr-3 text-chart-3" />
              <div>
                <p className="text-sm text-muted-foreground">Website</p>
                <a href={program.website} target="_blank"
                  rel="noopener noreferrer" className="text-foreground hover:text-primary hover:underline font-semibold ">{program.website}</a>
              </div>
            </div>
            {/* <div className="flex items-center">
              <Award className="h-5 w-5 mr-3 text-chart-4" />
              <div>
                <p className="text-sm text-muted-foreground">Reward Range </p>
                <p className="text-foreground font-semibold">
                  {program.minRewardPoint.toLocaleString()} - {program.maxRewardPoint.toLocaleString()} Points
                </p>
              </div>
            </div> */}
            <div className="flex items-center">
              <Search className="h-5 w-5 mr-3 text-chart-2" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Response Time</p>
                <p className="text-foreground font-semibold">{program.avgResponseTime} hours</p>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Scope Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-3">
          <CardHeader>
            <CardTitle className="flex text-xl items-center">
              Scope
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-foreground">
              {program.scope
                ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g) // split by "1.", commas, semicolons, newlines, or 2+ spaces
                .filter(Boolean)
                .map((item: string, i: number) => (
                  <li key={i}>{item.trim()}</li>
                ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-card text-card-foreground border-border md:col-span-3">
          <CardHeader>
            <CardTitle className="flex text-xl items-center">
              Reward Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="pl-6">
              <ul className="list-disc text-sm text-foreground space-y-1">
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
          </CardContent>
        </Card>

        {/* Rules Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-3">
          <CardHeader>
            <CardTitle className="flex text-xl items-center">
              Rules
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardContent>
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
            </CardContent>

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
