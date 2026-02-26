"use client";

import { useParams, useRouter } from "next/navigation"
import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, ChevronLeft, ChevronRight, Ghost } from "lucide-react";
import { Timestamp } from "firebase/firestore";

interface Report {
    id: string;

    programId: string;
    programName: string;
    companyName: string;

    title: string;
    description: string;

    bugType: string;
    severity: "Low" | "Medium" | "High" | "Critical";
    status: "Open" | "In Review" | "Resolved" | "Rejected" | string;

    affectedEndpoints: string[];
    stepsToReproduce: string;

    evidence: string[]; // Cloudinary URLs

    hackerIds: string[];
    hackerNames: string[];

    handledBy: string[];

    rewardPoints: number;
    reputationChange: number;

    isPublic: boolean;

    createdAt: {
        _seconds: number;
        _nanoseconds: number;
    };
    updatedAt: Date;  // ISO string

}

export default function ProgramReportPage() {

    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    const [page, setPage] = useState(1);
    const [reports, setReports] = useState<Report[]>([]);

    const [loading, setLoading] = useState(true);
    const params = useParams()
    const router = useRouter()
    const programId = params?.programId as string
    console.log(programId)

    useEffect(() => {
        if (!programId) return;
        setLoading(true);
        const fetchProgram = async () => {
            try {
                const res = await fetch(`/api/report/viewReport/viewProgramReports/${programId}`);
                if (!res.ok) {
                    throw new Error(`Failed to fetch program (${res.status})`);
                }
                const data = await res.json();
                console.log(data)

                setReports(data.reports || []);
                console.log("Loaded program:", data);
            } catch (error) {
                console.error("Error loading program:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProgram();
    }, [programId]);
    const itemsPerPage = 5;


const handleSort = (field: string) => {
    setPage(1);

    if (sortField === field) {
        setSortOrder(prev =>
            prev === "asc" ? "desc" : "asc"
        );
    } else {
        setSortField(field);
        setSortOrder("asc");
    }
};

   const filteredData = useMemo(() => {
    return reports.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase())
    );
}, [reports, search]);

const sortedData = useMemo(() => {
    if (!sortField) return filteredData;

    return [...filteredData].sort((a, b) => {
        if (sortField === "createdAt") {
            const dateA = a.createdAt?._seconds * 1000 || 0;
            const dateB = b.createdAt?._seconds * 1000 || 0;

            return sortOrder === "asc"
                ? dateA - dateB
                : dateB - dateA;
        }

        const x = a[sortField as keyof Report];
        const y = b[sortField as keyof Report];

        if (typeof x === "number" && typeof y === "number") {
            return sortOrder === "asc" ? x - y : y - x;
        }

        return sortOrder === "asc"
            ? String(x).localeCompare(String(y))
            : String(y).localeCompare(String(x));
    });
}, [filteredData, sortField, sortOrder]);

const totalPages = Math.ceil(sortedData.length / itemsPerPage);

const paginatedData = useMemo(() => {
    return sortedData.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );
}, [sortedData, page]);

    

    const goToPage = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64 text-muted-foreground">
                Loading details...
            </div>
        );
    }


    if (reports.length === 0 && !loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center space-y-3">
                    <Ghost className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h2 className="text-xl font-semibold">No Reports Found</h2>
                    <p className="text-muted-foreground">
                        There are no reports available for this program.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 max-w-6xl mx-auto w-full">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-3 sm:mb-4">Program Report Summary</h1>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-3 sm:mb-4 w-full">
                <Input
                    placeholder="Search by program or report name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:max-w-sm text-sm"
                />
            </div>

            <Card className="py-0 px-2 sm:p-2 lg:p-4 overflow-x-auto">
                <div className="overflow-x-auto -mx-3 sm:mx-0">
                    <Table className="min-w-[800px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead onClick={() => handleSort("title")} className="cursor-pointer">
                                    <div className="flex justify-center items-center text-xs sm:text-sm">
                                        Report Title <ArrowUpDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                                    </div>
                                </TableHead>
                                <TableHead onClick={() => handleSort("rewardPoints")} className="cursor-pointer">
                                    <div className="flex justify-center items-center text-xs sm:text-sm">
                                        Rewards Paid <ArrowUpDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex justify-center items-center text-xs sm:text-sm">
                                        Severity
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex justify-center items-center text-xs sm:text-sm">
                                        Hackers
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex justify-center items-center text-xs sm:text-sm">
                                        Reputation Change
                                    </div>
                                </TableHead>
                                <TableHead>
                                    <div className="flex justify-center items-center text-xs sm:text-sm">
                                        Bug Type
                                    </div>
                                </TableHead>
                                <TableHead onClick={() => handleSort("createdAt")} className="cursor-pointer">
                                    <div className="flex justify-center items-center text-xs sm:text-sm">
                                        Submitted At <ArrowUpDown className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                                    </div>
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {paginatedData?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-xs sm:text-sm text-muted-foreground py-8">
                                        No reports found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedData?.map((row, index) => (
                                    <TableRow key={row.id} className="hover:bg-muted/50">
                                        <TableCell className="font-semibold whitespace-nowrap text-xs sm:text-sm">
                                            <div className="max-w-[200px] truncate">
                                                {row.title}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs sm:text-sm whitespace-nowrap text-center">
                                            {row.rewardPoints}
                                        </TableCell>
                                        <TableCell className="whitespace-nowrap text-center">
                                            <Badge className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-primary/10 text-primary text-xs">
                                                {row.severity}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs sm:text-sm text-center">
                                            <div className="max-w-[150px] truncate">
                                                {row.hackerNames.join(", ")}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs sm:text-sm whitespace-nowrap text-center">
                                            {row.reputationChange}
                                        </TableCell>
                                        <TableCell className="text-xs sm:text-sm text-center">
                                            <div className="max-w-[150px] truncate">
                                                {row.bugType}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs sm:text-sm whitespace-nowrap text-center">
                                            {new Date(row.createdAt._seconds * 1000).toLocaleDateString()}
                                        </TableCell>

                                        <TableCell>
                                            {/* Empty cell for future actions */}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </Card>

            <div className="flex justify-center gap-3 sm:gap-4 items-center mt-4">
                <Button
                    variant="ghost"
                    size="icon"
                    disabled={page === 1}
                    onClick={() => goToPage(page - 1)}
                    className="h-8 w-8"
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs sm:text-sm">
                    Page {page} of {totalPages}
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    disabled={page === totalPages}
                    onClick={() => goToPage(page + 1)}
                    className="h-8 w-8"
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}