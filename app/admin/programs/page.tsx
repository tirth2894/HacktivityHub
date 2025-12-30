"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Gift,
  ChevronLeft,
  ChevronRight,
  Shield,
  ListChecks,
  MoreVertical,
  PauseCircle,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

type Status = "active" | "paused" | "closed";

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
type Program = {
  programId: string;
  title: string;
  visibility: string;
  status: Status;
  reports: number;
  minRewardPoint: number;
  maxRewardPoint: number;
  startDate: Date;
  updatedAt: Date;
  reportCount: number;
  rewardSummary: RewardSummary;

};

export default function AdminProgramsPage() {
  // const [programs, setPrograms] = useState<Program[]>([
  //   {
  //     id: "1",
  //     name: "Payment API Bug Bounty",
  //     type: "Public",
  //     status: "Active",
  //     reports: 120,
  //     minReward: 100,
  //     maxReward: 5000,
  //     startDate: new Date("2025-01-15"),
  //     lastUpdated: new Date("2025-08-20"),
  //   },
  //   {
  //     id: "2",
  //     name: "Mobile App VDP",
  //     type: "Private",
  //     status: "Paused",
  //     reports: 45,
  //     minReward: 50,
  //     maxReward: 2200,
  //     startDate: new Date("2025-02-10"),
  //     lastUpdated: new Date("2025-08-18"),
  //   },
  // ]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");
  const [programs, setPrograms] = useState<Program[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);


   const fetchPrograms = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/program/viewProgram");

        if (!res.ok) {
          const { message } = await res.json();
          throw new Error(message || "Failed to fetch programs");
        }

        const data = await res.json();

        // ✅ Convert Firestore timestamps → JS Date
        const toDate = (ts: any) => {
          if (!ts) return new Date();
          if (ts._seconds) return new Date(ts._seconds * 1000);
          return new Date(ts);
        };

        const parsedPrograms = data.map((program: any) => ({
          ...program,
          startDate: toDate(program.createdAt),
          updatedAt: toDate(program.updatedAt),
        }));

        setPrograms(parsedPrograms);
        console.log("Fetched programs:", parsedPrograms);
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };



  useEffect(() => {

   
    fetchPrograms();
  }, []);


  const pageSize = 6;

  const filteredPrograms = programs.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.visibility.toLowerCase().includes(search.toLowerCase()) ||
      p.status.toLowerCase().includes(search.toLowerCase())
  );

  const sortedPrograms = [...filteredPrograms].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.updatedAt.getTime() - a.updatedAt.getTime();
      case "oldest":
        return a.updatedAt.getTime() - b.updatedAt.getTime();
      case "reports":
        return b.reports - a.reports;
      case "rewards":
        return b.maxRewardPoint - a.maxRewardPoint;
      default:
        return 0;
    }
  });

  const totalPages = Math.ceil(sortedPrograms.length / pageSize);
  const paginatedPrograms = sortedPrograms.slice(
    (page - 1) * pageSize,
    page * pageSize
  );



 const handleTogglePause = async (programId: string) => {
    try {
      const res = await fetch("/api/admin/updateProgram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId }),
      });
      console.log("Toggling pause for program ID:", programId);

      const data = await res.json();

      if (res.ok) {
        fetchPrograms();
        // Optionally refresh program list here
      } else {
        console.error("Error:", data.error);
      }
    } catch (err) {
      console.error("Error:", err);
    }
  };

if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-muted-foreground">
        Loading program details...
      </div>
    );
  }
  return (
    <div className="container p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Programs</h1>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 space-y-4 sm:space-y-0">
          <Input
            placeholder="Search programs..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="h-9 w-64"
          />
          <div className="flex justify-end items-center gap-2 text-sm">
            <p className="text-muted-foreground">Sorted by:</p>
            <Select
              value={sortBy}
              onValueChange={(value: string) => {
                setSortBy(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-40">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="reports">Reports</SelectItem>
                <SelectItem value="rewards">Max Reward</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Program Cards */}
      <div className="space-y-2">
        {paginatedPrograms.map((program) => (
          <Link key={program.programId} href={`/admin/programs/${program.programId}`}>
            <Card className="relative mb-3 border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary">
              {/* Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="absolute top-4 right-3 p-1 rounded-md hover:bg-muted">
                    <MoreVertical className="h-5 w-5 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleTogglePause(program.programId);
                    }}
                  >
                    {program.status.toLowerCase() === "paused" ? (
                      <>
                        <PlayCircle className="mr-2 h-4 w-4" /> Resume
                      </>
                    ) : (
                      <>
                        <PauseCircle className="mr-2 h-4 w-4" /> Pause
                      </>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Name & Type */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center justify-center gap-2">
                  <h3 className="font-semibold text-lg hover:text-primary cursor-pointer truncate">
                    {program.title}
                  </h3>
                  <Badge variant={"outline"} className="bg-primary/10 text-primary border-primary">
                    {program.visibility}
                  </Badge>
                </div>
                <div className="mr-10">
                  <Badge variant={"outline"} className="bg-primary/10 text-primary border-primary">
                    {program.status}
                  </Badge>
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4" />
                  <span>{program.reportCount} Reports</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4" />
                  <span className="font-medium">
                    {program.rewardSummary?.low?.min} - {program.rewardSummary?.critical?.max}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Started:{" "}
                    {program.startDate.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span>
                    Updated:{" "}
                    {program.updatedAt.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </Card>
          </Link>
        ))}

        {paginatedPrograms.length === 0 && (
          <p className="text-center text-muted-foreground text-sm">
            No programs found.
          </p>
        )}

        {/* Pagination */}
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
          <span className="text-sm">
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
      </div>


    </div>
  );
}
