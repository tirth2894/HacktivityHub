"use client";
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback } from "react";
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
    Award,
    ChevronLeft,
    ChevronRight,
    Shield,
    ListChecks,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

type Status = "Active" | "Paused" | "Closed";
type Type = "Public" | "Private";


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
    description: string;
    title: string;
    scope: string;
    rules: string;
    focusAreas: string;
    website?: string;
    visibility: string;
    status: string;
    reports: number;
    rewardsPaid: number;
    createdAt: Date;
    lastUpdated: Date;
    reportCount?: number;
    rewardSummary: RewardSummary;

};

export default function ProgramsPage() {

    const [programs, setPrograms] = useState<Program[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [sortBy, setSortBy] = useState("newest");


    const fetchPrograms = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const res = await fetch("/api/program/viewProgram/", {
                method: "GET",
                credentials: "same-origin",
                headers: { Accept: "application/json" },
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to fetch programs");
            }

            const data = await res.json();
            console.log("Fetched company programs:", data);

            const parsedPrograms = data.map((program: any) => ({
                ...program,
                createdAt: toDate(program.createdAt),
                lastUpdated: toDate(program.updatedAt || program.lastUpdated || program.createdAt),
            }));

            setPrograms(parsedPrograms);
        } catch (err: any) {
            console.error("Error fetching programs:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []); // add dependencies if using variables from outer scope

    useEffect(() => {
        fetchPrograms();
    }, [fetchPrograms]); // ✅ include in deps



    const pageSize = 6;

    const filteredPrograms = programs.filter(
        (p) =>
            p?.title?.toLowerCase().includes(search.toLowerCase()) ||
            // p.type.toLowerCase().includes(search.toLowerCase()) ||
            p?.status?.toLowerCase().includes(search.toLowerCase())
    );

    // Sorting
    const sortedPrograms = [...filteredPrograms].sort((a, b) => {
        switch (sortBy) {
            case "newest":
                return b.lastUpdated.getTime() - a.lastUpdated.getTime();
            case "oldest":
                return a.lastUpdated.getTime() - b.lastUpdated.getTime();
            case "reports":
                return (b?.reportCount ?? 0) - (a?.reportCount ?? 0);
            // case "rewards":
            //     return (b.rewardsPaid ?? 0) - (a.rewardsPaid ?? 0);
            default:
                return 0;
        }
    });
    const toDate = (val: any): Date => {
        if (!val) return new Date();
        if (val instanceof Date) return val;
        if (val._seconds) return new Date(val._seconds * 1000);
        if (typeof val === "string" || typeof val === "number") return new Date(val);
        return new Date();
    };


    const totalPages = Math.ceil(sortedPrograms.length / pageSize);
    const paginatedPrograms = sortedPrograms.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    if (loading) return <p className="text-center">Loading programs...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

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
                    <div className="flex items-center gap-2 text-sm">
                        <p className="text-muted-foreground">Sorted by:</p>
                        <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
                            <SelectTrigger className="h-9 w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="newest">Newest</SelectItem>
                                <SelectItem value="oldest">Oldest</SelectItem>
                                <SelectItem value="reports">Reports</SelectItem>
                                {/* <SelectItem value="rewards">Max Reward</SelectItem> */}
                            </SelectContent>
                        </Select>
                    </div>


                </div>
            </div>

            {/* Program Cards */}
            {paginatedPrograms.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm">
                    No programs found.
                </p>
            ) : (
                paginatedPrograms.map((program) => (
                    <div className="space-y-2" key={program.programId}>
                        <Link href={`/evaluator/programs/${program.programId}`}>
                            <Card className="relative mb-3 border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary cursor-pointer">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <h3 className="font-semibold text-lg hover:text-primary truncate max-w-md">
                                            {program.title}
                                        </h3>
                                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
                                            {program.visibility}
                                        </Badge>
                                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
                                            {program.status}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <ListChecks className="h-4 w-4" />
                                        <span>{program.reportCount} Reports</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Award className="h-4 w-4" />
                                        <span className="font-medium">
                                            {program.rewardSummary?.low?.min} - {program.rewardSummary?.critical?.max}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        <span>Started {program.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-4 w-4" />
                                        <span>Updated {program.lastUpdated.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    </div>
                ))
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm">Page {page} of {totalPages}</span>
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={page === totalPages}
                        onClick={() => setPage(p => p + 1)}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            )}


        </div>
    );
}