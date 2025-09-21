'use client';

import { useState } from 'react';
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

// Sample data for programs based on database schema
const programs = [
  {
    programId: '1',
    title: 'Google VRP',
    companyName: 'Google',
    description: 'Google\'s Vulnerability Reward Program focuses on web applications, mobile apps, and infrastructure security.',
    minRewardPoints: 100,
    maxRewardPoints: 31337,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 24
  },
  {
    programId: '2',
    title: 'Microsoft Bug Bounty',
    companyName: 'Microsoft',
    description: 'Microsoft\'s comprehensive bug bounty program covering Azure, Office 365, and Windows security.',
    minRewardPoints: 500,
    maxRewardPoints: 250000,
    status: 'active',
    focusAreas: ['Web', 'API', 'Cloud'],
    avgResponseTime: 48
  },
  {
    programId: '3',
    title: 'Netflix Security Program',
    companyName: 'Netflix',
    description: 'Netflix\'s security program focuses on streaming platform vulnerabilities and content protection.',
    minRewardPoints: 200,
    maxRewardPoints: 15000,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 72
  },
  {
    programId: '4',
    title: 'Apple Security Research',
    companyName: 'Apple',
    description: 'Apple\'s security research program covering iOS, macOS, and iCloud security vulnerabilities.',
    minRewardPoints: 1000,
    maxRewardPoints: 1000000,
    status: 'active',
    focusAreas: ['Mobile', 'Network', 'Cloud'],
    avgResponseTime: 96
  },
  {
    programId: '5',
    title: 'Amazon Bug Bounty',
    companyName: 'Amazon',
    description: 'Amazon\'s bug bounty program covering AWS, retail platform, and Prime services security.',
    minRewardPoints: 100,
    maxRewardPoints: 40000,
    status: 'active',
    focusAreas: ['Web', 'API', 'Cloud'],
    avgResponseTime: 36
  },
  {
    programId: '6',
    title: 'Meta Security Program',
    companyName: 'Meta',
    description: 'Meta\'s security program covering Facebook, Instagram, WhatsApp, and Oculus platforms.',
    minRewardPoints: 500,
    maxRewardPoints: 50000,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 24
  },
  {
    programId: '7',
    title: 'Tesla Security Research',
    companyName: 'Tesla',
    description: 'Tesla\'s security research program focusing on vehicle systems and energy infrastructure.',
    minRewardPoints: 1000,
    maxRewardPoints: 15000,
    status: 'active',
    focusAreas: ['Network', 'Mobile', 'API'],
    avgResponseTime: 120
  },
  {
    programId: '8',
    title: 'Spotify Security Program',
    companyName: 'Spotify',
    description: 'Spotify\'s security program covering music streaming platform and user data protection.',
    minRewardPoints: 200,
    maxRewardPoints: 10000,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 48
  },
  {
    programId: '9',
    title: 'Intel Security Research',
    companyName: 'Intel',
    description: 'Intel\'s security research program focusing on hardware and firmware vulnerabilities.',
    minRewardPoints: 500,
    maxRewardPoints: 100000,
    status: 'active',
    focusAreas: ['Network', 'Cloud'],
    avgResponseTime: 72
  }
];

// Number of programs to display per page
const ITEMS_PER_PAGE = 9;

export default function ProgramsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  // Filter programs based on search term
  const filteredPrograms = programs.filter((program) =>
    program.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    program.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate total pages and the slice of data for the current page
  const totalPages = Math.ceil(filteredPrograms.length / ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentPrograms = filteredPrograms.slice(startIndex, endIndex);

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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentPrograms.length > 0 ? (
          currentPrograms.map((program) => (
            <Link href={`program/${program.programId}`} key={program.programId}>
              <Card className="bg-card hover:text-primary text-card-foreground border-border transition-all cursor-pointer">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl font-semibold">{program.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">by {program.companyName}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground mb-4 line-clamp-2">
                    {program.description}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {program.focusAreas.map((area, index) => (
                      <span
                        key={index}
                        className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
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