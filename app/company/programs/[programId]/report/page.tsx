"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ArrowUpDown, ChevronLeft, ChevronRight, Ghost } from "lucide-react";

export default function ProgramReportPage() {
    const sampleData = [
        {
            programTitle: "Program 1",
            rewardsPaid: 500,
            reportTitle: "Sample Report 1",
            severity: "High",
            hackers: ["hacker123", "hacker456"],
            reputationChange: "+10",
            bugType: "XSS",
            submittedAt: "12/02/2025, 4:30 PM",
        },
        {
            programTitle: "Program 2",
            rewardsPaid: 200,
            reportTitle: "Sample Report 2",
            severity: "Medium",
            hackers: ["hacker789"],
            reputationChange: "+5",
            bugType: "SQL Injection",
            submittedAt: "10/01/2025, 1:15 PM",
        },
        {
            programTitle: "Program 3",
            rewardsPaid: 800,
            reportTitle: "Sample Report 3",
            severity: "Critical",
            hackers: ["hacker999"],
            reputationChange: "+20",
            bugType: "RCE",
            submittedAt: "09/08/2025, 11:10 AM",
        },
    ];

    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    const [page, setPage] = useState(1);
    const itemsPerPage = 5;

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    const filteredData = sampleData
        .filter((item) =>
            item.reportTitle.toLowerCase().includes(search.toLowerCase()) ||
            item.programTitle.toLowerCase().includes(search.toLowerCase())
        )
        .sort((a: any, b: any) => {
            if (!sortField) return 0;
            const x = a[sortField];
            const y = b[sortField];

            if (typeof x === "number" && typeof y === "number") {
                return sortOrder === "asc" ? x - y : y - x;
            }

            return sortOrder === "asc"
                ? String(x).localeCompare(String(y))
                : String(y).localeCompare(String(x));
        });

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    const goToPage = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
    };

    return (
        <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto w-full">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4">Program Report Summary</h1>

            <div className="flex flex-col sm:flex-row items-center gap-4 mb-4 w-full">
                <Input
                    placeholder="Search by program or report name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:max-w-sm"
                />
            </div>

            <Card className="p-2 sm:p-4 overflow-x-auto">
                <Table className="min-w-[800px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead onClick={() => handleSort("programTitle")}>
                                <div className="flex justify-center items-center">
                                    Program Title <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort("rewardsPaid")}>
                                <div className="flex justify-center items-center">
                                    Rewards Paid <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort("reportTitle")}>
                                <div className="flex justify-center items-center">
                                    Report Title <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Severity
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Hackers
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Reputation Change
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Bug Type
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort("submittedAt")}>
                                <div className="flex justify-center items-center">
                                    Submitted At <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {paginatedData.map((row, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-semibold whitespace-nowrap">{row.programTitle}</TableCell>
                                <TableCell>{row.rewardsPaid}</TableCell>
                                <TableCell className="whitespace-nowrap">{row.reportTitle}</TableCell>
                                <TableCell><Badge>{row.severity}</Badge></TableCell>
                                <TableCell>
                                    <div className="flex gap-1 flex-wrap max-w-[140px]">
                                        {row.hackers.map((h) => (
                                            h + ", " 
                                        ))}
                                    </div>
                                </TableCell>
                                <TableCell>{row.reputationChange}</TableCell>
                                <TableCell>{row.bugType}</TableCell>
                                <TableCell className="whitespace-nowrap">{row.submittedAt}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>

            <div className="flex justify-center gap-4 items-center mt-4">
                
                <Button variant="ghost" size="icon" disabled={page === 1} onClick={() => goToPage(page - 1)} className="h-8 w-8">
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                    Page {page} of {totalPages}
                </span>
                <Button variant="ghost" size="icon" disabled={page === totalPages} onClick={() => goToPage(page + 1)} className="h-8 w-8">
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}