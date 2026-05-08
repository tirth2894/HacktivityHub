'use client';
/* eslint-disable @typescript-eslint/no-unused-vars */

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
/* eslint-disable @typescript-eslint/no-explicit-any */




type Program = {
  programId: string
  companyName: string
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
}

// Number of programs to display per page
const ITEMS_PER_PAGE = 9;

export default function ProgramsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [programs, setPrograms] = useState<Program[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState("public");
 const [recommendedPrograms, setRecommendedPrograms] = useState<Program[]>([]);
  const [loadingRecommendation, setLoadingRecommendation] = useState(false);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const res = await fetch('/api/program/viewProgram');

        if (!res.ok) {
          const { message } = await res.json();
          throw new Error(message || 'Failed to fetch programs');
        }

        const data = await res.json();
        setPrograms(data);
        console.log('Fetched programs:', data);
      } catch (err: any) {
        setError(err.message || 'Something went wrong');
      }
    };

    fetchPrograms();
  }, []);

 useEffect(() => {
  const fetchRecommendation = async () => {
    try {
      setLoadingRecommendation(true);
      const res = await fetch('/api/program/viewProgram/recommendedPrograms');
      if (!res.ok) return;

      const data = await res.json();
      console.log(data);

    if (data?.recommendations?.length > 0) {
  const recommendedIds: string[] = data.recommendations.map(
    (r: { programId: string; score: number }) => r.programId
  );

  const matched = recommendedIds
    .map((id) => programs.find((p) => p.programId === id))
    .filter(Boolean) as Program[];

  setRecommendedPrograms(matched); // store all 3
}
    } catch (err) {
      console.log('Recommendation error:', err);
    } finally {
      setLoadingRecommendation(false);
    }
  };

  // Only run after programs are loaded
  if (programs.length > 0) {
    fetchRecommendation();
  }
}, [programs]); // depend on programs

  // Filter programs based on search term
  const filteredPrograms = programs.filter(
    (program) =>
      program.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      program.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const publicPrograms = filteredPrograms.filter(
    (p) => p.visibility === "Public"
  );

  const privatePrograms = filteredPrograms.filter(
    (p) => p.visibility === "Private"
  );
  let activePrograms: Program[] = [];

  if (activeTab === "public") {
    activePrograms = publicPrograms;
  } else if (activeTab === "private") {
    activePrograms = privatePrograms;
 } else if (activeTab === "recommended") {
  activePrograms = recommendedPrograms; // was: recommendedProgram ? [recommendedProgram] : []
}

  // const totalPages = Math.ceil(filteredPrograms.length / ITEMS_PER_PAGE);
  // const startIndex = (page - 1) * ITEMS_PER_PAGE;
  // const endIndex = startIndex + ITEMS_PER_PAGE;
  // const currentPrograms = filteredPrograms.slice(startIndex, endIndex);

  const totalPages = Math.ceil(activePrograms.length / ITEMS_PER_PAGE);

  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;

  const currentPrograms = activePrograms.slice(startIndex, endIndex);



  return (
    <div className="p-3 sm:p-4 lg:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Header and Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Programs</h1>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <Input
            placeholder="Search for a program..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1); // Reset to page 1 on new search
            }}
            className="h-9 w-64"
          />
        </div>
      </div>

      {/* Programs Grid */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          setActiveTab(val);
          setPage(1); // reset page
        }}
      >
        <TabsList className="mb-4 w-full grid grid-cols-3">
          <TabsTrigger value="public">Public Programs</TabsTrigger>
          <TabsTrigger value="private">Private Programs</TabsTrigger>
          <TabsTrigger value="recommended">Recommended Programs</TabsTrigger>
        </TabsList>

        {/* PUBLIC TAB */}
        <TabsContent value="public">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {currentPrograms.length > 0 ? (
              currentPrograms.map((program) => (
                <Link
                  href={`program/${program.programId}`}
                  key={program.programId}
                  className="h-full"
                >
                  <Card className="h-full flex flex-col bg-card hover:text-primary text-card-foreground border-border transition-all cursor-pointer hover:shadow-md">

                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl font-semibold line-clamp-1">
                        {program.title}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        by {program.companyName}
                      </p>
                    </CardHeader>

                    <CardContent className="flex flex-col justify-between flex-grow">
                      <p className="text-foreground mb-4 line-clamp-2">
                        {program.description}
                      </p>

                      <ul className="list-disc pl-6 text-muted-foreground space-y-1 line-clamp-3 overflow-hidden">
                        {program.focusAreas
                          ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                          .filter(Boolean)
                          .map((item, i) => (
                            <li key={i}>{item.trim()}</li>
                          ))}
                      </ul>
                    </CardContent>

                  </Card>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-muted-foreground">
                No public programs found.
              </div>
            )}
          </div>
        </TabsContent>

        {/* PRIVATE TAB */}
        <TabsContent value="private">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {currentPrograms.length > 0 ? (
              currentPrograms.map((program) => (
                <Link
                  href={`program/${program.programId}`}
                  key={program.programId}
                  className="h-full"
                >
                  <Card className="h-full flex flex-col bg-card hover:text-primary text-card-foreground border-border transition-all cursor-pointer hover:shadow-md">

                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl font-semibold line-clamp-1">
                        {program.title}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        by {program.companyName}
                      </p>
                    </CardHeader>

                    <CardContent className="flex flex-col justify-between flex-grow">
                      <p className="text-foreground mb-4 line-clamp-2">
                        {program.description}
                      </p>

                      <ul className="list-disc pl-6 text-muted-foreground space-y-1 line-clamp-3 overflow-hidden">
                        {program.focusAreas
                          ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                          .filter(Boolean)
                          .map((item, i) => (
                            <li key={i}>{item.trim()}</li>
                          ))}
                      </ul>
                    </CardContent>

                  </Card>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-10 text-muted-foreground">
                No private programs found.
              </div>
            )}
          </div>
        </TabsContent>

        {/* RECOMMENDED TAB */}
<TabsContent value="recommended">
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
    {recommendedPrograms.length > 0 ? (
      recommendedPrograms.map((program) => (
        <Link
          href={`program/${program.programId}`}
          key={program.programId}
          className="h-full"
        >
          <Card className="h-full flex flex-col bg-card hover:text-primary text-card-foreground  transition-all cursor-pointer hover:shadow-md">

            <CardHeader className="pb-2">
              <CardTitle className="text-xl font-semibold line-clamp-1">
                {program.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                by {program.companyName}
              </p>
            </CardHeader>

            <CardContent className="flex flex-col justify-between flex-grow">
              <p className="text-foreground mb-4 line-clamp-2">
                {program.description}
              </p>

              <ul className="list-disc pl-6 text-muted-foreground space-y-1 line-clamp-3 overflow-hidden">
                {program.focusAreas
                  ?.split(/(?:\d+\.\s*|[,;\n]\s*|\s{2,})/g)
                  .filter(Boolean)
                  .map((item, i) => (
                    <li key={i}>{item.trim()}</li>
                  ))}
              </ul>
            </CardContent>

          </Card>
        </Link>
      ))
    ) : (
      <div className="col-span-full text-center py-10 text-muted-foreground">
        No recommendation available.
      </div>
    )}
  </div>
</TabsContent>
      </Tabs>


      {/* Simple Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <Button
            variant="ghost"
            size="icon"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="ghost"
            size="icon"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}