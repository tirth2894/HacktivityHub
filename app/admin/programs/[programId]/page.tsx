"use client";

import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Calendar,
  Gift,
  Shield,
  ListChecks,
  ChevronLeft,
  Edit,
} from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

// Type definitions
type Status = "Active" | "Paused" | "Closed";
type Type = "Public" | "Private";

type Program = {
  id: string;
  name: string;
  type: Type;
  status: Status;
  reports: number;
  minReward: number;
  maxReward: number;
  startDate: string;
  lastUpdated: string;
  description: string;
  scope: string;
  rules: string;
};

// Dummy Data
const programs: Program[] = [
  {
    id: "1",
    name: "Payment API Bug Bounty",
    type: "Public",
    status: "Active",
    reports: 120,
    minReward: 100,
    maxReward: 5000,
    startDate: "2025-01-15",
    lastUpdated: "2025-08-20",
    description: "This program covers the Payment API endpoints.",
    scope: "In-scope: api.payment.example.com\nOut-of-scope: staging servers",
    rules: "Do not perform DDoS attacks. Respect user privacy.",
  },
  {
    id: "2",
    name: "Mobile App VDP",
    type: "Private",
    status: "Paused",
    reports: 45,
    minReward: 50,
    maxReward: 2200,
    startDate: "2025-02-10",
    lastUpdated: "2025-08-18",
    description: "This program covers Android & iOS applications.",
    scope: "In-scope: mobile app\nOut-of-scope: third-party SDKs",
    rules: "Testing accounts will be provided upon request.",
  },
];

export default function AdminProgramDetailPage() {
  const params = useParams();
  const router = useRouter();

  // ✅ Get programId from dynamic route
  const programId = params.programId as string;
  const program = programs.find((p) => p.id === programId);

  if (!program) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-lg text-muted-foreground">Program not found</p>
        <Link href="/admin/programs" className="mt-4">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      <Card className="shadow-xl rounded-2xl border border-border/40 bg-card/95 backdrop-blur">
        <CardHeader className="pb-4 border-b border-border/40">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="h-10 w-10 p-0"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="sm">
              <Edit className="w-4 h-4 mr-1" /> Edit
            </Button>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <CardTitle className="text-3xl font-bold">{program.name}</CardTitle>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
              {program.type}
            </Badge>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary">
              {program.status}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-4 mt-3 text-muted-foreground text-sm">
            <div className="flex items-center gap-1">
              <ListChecks className="w-4 h-4" /> {program.reports} Reports
            </div>
            <div className="flex items-center gap-1">
              <Gift className="w-4 h-4" /> ${program.minReward} - ${program.maxReward}
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" /> Started:{" "}
              {new Date(program.startDate).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4" /> Updated:{" "}
              {new Date(program.lastUpdated).toLocaleDateString()}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-8 pt-6">
          <section>
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground whitespace-pre-line">
              {program.description}
            </p>
          </section>

          <Separator className="my-6" />

          <section>
            <h3 className="text-lg font-semibold mb-2">Scope</h3>
            <p className="text-muted-foreground whitespace-pre-line">
              {program.scope}
            </p>
          </section>

          <Separator className="my-6" />

          <section>
            <h3 className="text-lg font-semibold mb-2">Rules</h3>
            <p className="text-muted-foreground whitespace-pre-line">
              {program.rules}
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
