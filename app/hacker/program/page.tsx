'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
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
const [loading, setLoading] = useState(true);
useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setLoading(true);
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
      }finally {
      setLoading(false); 
    }
    };

    fetchPrograms();
  }, []);


  // Filter programs based on search term
   const filteredPrograms = programs.filter(
    (program) =>
      program.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      program.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredPrograms.length / ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentPrograms = filteredPrograms.slice(startIndex, endIndex);
if (loading) {
  return (
    <div className="container mx-auto p-6 text-center">
      <p className="text-muted-foreground text-lg">Loading programs...</p>
      {/* Optional: Add spinner here */}
    </div>
  );
}

  return (
    <div className="container mx-auto max-w-7xl p-6">
      {/* Header and Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Programs</h1>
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
     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
  {currentPrograms.length > 0 ? (
    currentPrograms.map((program) => (
      <Link
        href={`program/${program.programId}`}
        key={program.programId}
        className="h-full"
      >
        <Card className="h-full flex flex-col bg-card hover:text-primary text-card-foreground border-border transition-all cursor-pointer">

          <CardHeader className="pb-2">
            <CardTitle className="text-xl font-semibold line-clamp-1">
              {program.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              by {program.companyName}
            </p>
          </CardHeader>

          <CardContent className="flex flex-col justify-between flex-grow">

            {/* Description */}
            <p className="text-foreground mb-4 line-clamp-2">
              {program.description}
            </p>

            {/* Focus Areas */}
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
      No programs found matching your search.
    </div>
  )}
</div>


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