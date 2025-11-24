"use client";

import { useState } from "react";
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

type Program = {
    programId: string;
    title: string;
    description: string;
    scope: string;
    rules: string;
    focusAreas: string;
    website?: string;
    visibility: Type;
    status: Status;
    reportCount: number;
    minRewardPoint: number;
    maxRewardPoint: number;
    createdAt: Date;
    lastUpdated: Date;
};

// Static Mock Data
const mockPrograms: Program[] = [
    {
        programId: "1",
        title: "Web Application Security Program",
        description: "Responsible disclosure program for our web properties and APIs.",
        scope: "*.example.com\napi.example.com\nadmin.example.com",
        rules: "No DDoS, no social engineering, no spam.",
        focusAreas: "XSS, SQLi, IDOR, Authentication Bypass",
        website: "https://www.example.com",
        visibility: "Public",
        status: "Active",
        reportCount: 142,
        minRewardPoint: 100,
        maxRewardPoint: 10000,
        createdAt: new Date("2024-03-15"),
        lastUpdated: new Date("2025-11-10"),
    },
    {
        programId: "2",
        title: "Mobile App Bug Bounty",
        description: "Security testing for iOS and Android applications.",
        scope: "com.example.app (Android)\ncom.example.ios (iOS)",
        rules: "Do not harm users or leak personal data.",
        focusAreas: "Insecure storage, weak encryption, deep link hijacking",
        visibility: "Private",
        status: "Active",
        reportCount: 89,
        minRewardPoint: 200,
        maxRewardPoint: 15000,
        createdAt: new Date("2024-06-20"),
        lastUpdated: new Date("2025-10-28"),
    },
    {
        programId: "3",
        title: "Infrastructure Penetration Testing",
        description: "Cloud infrastructure and internal services.",
        scope: "AWS assets in eu-west-1",
        rules: "No production impact allowed.",
        focusAreas: "Misconfigurations, IAM issues, SSRF",
        visibility: "Private",
        status: "Paused",
        reportCount: 34,
        minRewardPoint: 500,
        maxRewardPoint: 25000,
        createdAt: new Date("2023-11-01"),
        lastUpdated: new Date("2025-09-05"),
    },
    {
        programId: "4",
        title: "Open Source Libraries",
        description: "Security review of our open-source projects.",
        scope: "github.com/example/*",
        rules: "Follow responsible disclosure.",
        focusAreas: "Supply chain, dependency vulnerabilities",
        visibility: "Public",
        status: "Active",
        reportCount: 27,
        minRewardPoint: 50,
        maxRewardPoint: 5000,
        createdAt: new Date("2024-08-10"),
        lastUpdated: new Date("2025-11-20"),
    },
    {
        programId: "5",
        title: "Legacy Systems Audit",
        description: "Old internal tools and legacy platforms.",
        scope: "legacy.example.com",
        rules: "Read-only access preferred.",
        focusAreas: "Outdated software, insecure defaults",
        visibility: "Private",
        status: "Closed",
        reportCount: 105,
        minRewardPoint: 300,
        maxRewardPoint: 8000,
        createdAt: new Date("2022-01-12"),
        lastUpdated: new Date("2024-12-31"),
    },
    {
        programId: "6",
        title: "API Security Initiative",
        description: "Comprehensive testing of all public APIs.",
        scope: "api.example.com/v*",
        rules: "Rate limiting must be respected.",
        focusAreas: "Broken auth, mass assignment, rate limit bypass",
        visibility: "Public",
        status: "Active",
        reportCount: 201,
        minRewardPoint: 150,
        maxRewardPoint: 20000,
        createdAt: new Date("2025-01-05"),
        lastUpdated: new Date("2025-11-22"),
    },
];

export default function ProgramsPage() {
    const [programs] = useState<Program[]>(mockPrograms);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [sortBy, setSortBy] = useState("newest");

    const pageSize = 6;

    const filteredPrograms = programs.filter(
        (p) =>
            p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.status.toLowerCase().includes(search.toLowerCase()) ||
            p.visibility.toLowerCase().includes(search.toLowerCase())
    );

    const sortedPrograms = [...filteredPrograms].sort((a, b) => {
        switch (sortBy) {
            case "newest":
                return b.lastUpdated.getTime() - a.lastUpdated.getTime();
            case "oldest":
                return a.lastUpdated.getTime() - b.lastUpdated.getTime();
            case "reports":
                return b.reportCount - a.reportCount;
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
                                <SelectItem value="rewards">Max Reward</SelectItem>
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
                                            ${program.minRewardPoint} - ${program.maxRewardPoint}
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