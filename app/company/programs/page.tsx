"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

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
  Award,
  ChevronLeft,
  ChevronRight,
  Shield,
  ListChecks,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  PauseCircle,
  PlayCircle,
  FileText
} from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCallback } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";


interface RewardRange {
  min: number;
  max: number;
}

interface RewardSummary {
  critical: RewardRange;
  high: RewardRange;
  medium: RewardRange;
  low: RewardRange;
}


interface Program {
  programId: string;
  companyId?: string;
  companyName?: string;

  title: string;
  description: string;
  scope: string;
  rules: string;
  focusAreas?: string;

  website?: string;
  visibility: string;
  status: string;

  reportCount?: number;
  avgResponseTime?: string;

  rewardSummary: RewardSummary;

  createdAt: Date;
  updatedAt?: Date;
  privateHackers?: {
    userId: string
    username: string
  }[]
}

interface Hacker {
  id: string
  username: string
  rewardPoints: number
  reportsCount: number
  isCurrentUser: boolean
  rank: number
}
const PLAN_RULES = {
  silver: {
    public: 5,
    private: 2,
  },
  gold: {
    public: 10,
    private: 5,
  },
  platinum: {
    public: Infinity,
    private: 25,
  },
};

export default function ProgramsPage() {

  const [programs, setPrograms] = useState<Program[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  // dialogs
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    scope: "",
    visibility: "",
    rules: "",
    website: "",
    focusAreas: "",
    status: "",
    criticalReward: "",
    highReward: "",
    mediumReward: "",
    lowReward: "",
  });

  const [addForm, setAddForm] = useState({
    name: "",
    description: "",
    scope: "",
    rules: "",
    website: "",
    focusAreas: "",
    visibility: "Public",
    status: "Active",
    criticalReward: "",
    highReward: "",
    mediumReward: "",
    lowReward: "",
  });
  const [addingProgram, setAddingProgram] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [hackers, setHackers] = useState<Hacker[]>([])
  const [isHackerDialogOpen, setIsHackerDialogOpen] = useState(false);
  const [selectedHackers, setSelectedHackers] = useState<Hacker[]>([]);
  const [plan, setPlan] = useState<string>("silver");
  

  const fetchSubscription = async () => {
    try {
      const res = await fetch("/api/subscription/viewSubscription", {
        method: "GET",
        credentials: "same-origin",
      });

      if (!res.ok) return "silver";

      const data = await res.json();
      console.log("Subscription data:", data);
      const plan = (data?.plan || "silver").toLowerCase();

      const validPlans = ["silver", "gold", "platinum"];

      if (!validPlans.includes(plan)) return "silver";

      // expiry safety
      const expiry = data?.expiresAt?._seconds
        ? new Date(data.expiresAt._seconds * 1000)
        : null;

      if (!expiry || expiry <= new Date()) return "silver";

      return plan;
    } catch (err) {
      console.log(err);
      return "silver";
    }
  };

  useEffect(() => {
    const load = async () => {
      const subPlan = await fetchSubscription();
      setPlan(subPlan as "silver" | "gold" | "platinum");
    };

    load();
  }, []);

  const fetchPrograms = useCallback(async () => {
    try {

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
      const parsedPrograms: Program[] = data.map((program: Program) => ({
        ...program,
        createdAt: toDate(program.createdAt),
        updatedAt: toDate(program.updatedAt ?? program.createdAt),
      }));


      setPrograms(parsedPrograms);
    } catch (err: any) {
      console.error("Error fetching programs:", err);
    }
  }, []); // add dependencies if needed

  // ✅ Use it in useEffect
  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);


  const handleOpenAddProgram = () => {
    const rules = PLAN_RULES[plan as keyof typeof PLAN_RULES];
    const publicCount = programs.filter((p) => p.visibility?.toLowerCase() === "public").length;
    const privateCount = programs.filter((p) => p.visibility?.toLowerCase() === "private").length;

    const publicFull = publicCount >= rules.public;
    const privateFull = privateCount >= rules.private;
    // console.log(`Plan: ${plan}, Public: ${publicCount}/${rules.public}, Private: ${privateCount}/${rules.private}`);
    console.log(publicFull, privateFull)
    // Both full — block entirely
    if (publicCount >= rules.public && privateCount >= rules.private) {
      alert(`Program limit reached for ${plan} plan. Please upgrade.`);
      return;
    }

    // Default visibility based on what's available
    if (!publicFull) {
      setAddForm((prev) => ({ ...prev, visibility: "Public" }));
    } else {
      setAddForm((prev) => ({ ...prev, visibility: "Private" }));
    }

    setIsAddDialogOpen(true);
  };
  const handleAddProgram = async () => {
    if (addingProgram) return;

    setAddingProgram(true);
    const hackerIds = selectedHackers?.map((h) => h.id) ?? [];
    console.log("Selected hackers to invite:", hackerIds);
    try {
      // Prepare payload
      const payload = {
        title: addForm.name,
        description: addForm.description,
        scope: addForm.scope,
        rules: addForm.rules,
        website: addForm.website,
        focusAreas: addForm.focusAreas,
        critical: addForm.criticalReward,
        high: addForm.highReward,
        medium: addForm.mediumReward,
        low: addForm.lowReward,
        visibility: addForm.visibility,
        status: addForm.status,
        invitedHackers: hackerIds
      };

      const res = await fetch("/api/program/createProgram", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        credentials: "same-origin", // include cookies if using NextAuth
      });

      if (!res.ok) {
        console.error("Failed to add program:", res.statusText);
        return;
      }

      const newProgram: Program = await res.json();
      console.log("New program created:", newProgram);
      // Update local state
      // setPrograms((prev) => [newProgram, ...prev]);
      await fetchPrograms();
      // Close dialog and reset form
      setIsAddDialogOpen(false);
      setAddForm({
        name: "",
        description: "",
        scope: "",
        rules: "",
        website: "",
        focusAreas: "",
        visibility: "Public",
        status: "Active",
        criticalReward: "",
        highReward: "",
        mediumReward: "",
        lowReward: "",
      });

      console.log("Program added successfully:", newProgram);
    } catch (err: any) {
      console.error("Error adding program:", err);
    } finally {
      setAddingProgram(false);
    }
  };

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
        return Number(b.updatedAt) - Number(a.updatedAt);

      case "oldest":
        return Number(a.updatedAt) - Number(b.updatedAt);

      case "reports":
        return (b.reportCount ?? 0) - (a.reportCount ?? 0);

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

  const handleEditClick = (program: Program) => {
    setSelectedProgram(program);
    console.log("Editing program:", program);
    if (program.privateHackers) {
      setSelectedHackers(
        program.privateHackers.map((h) => ({
          id: h.userId,
          username: h.username,
          rewardPoints: 0,
          reportsCount: 0,
          isCurrentUser: false,
          rank: 0,
        }))
      );
    } else {
      setSelectedHackers([]);
    }
    console.log(selectedHackers)

    setEditForm({
      name: program.title,
      description: program.description,
      scope: program.scope || "",
      rules: program.rules || "",
      visibility:
        program.visibility.charAt(0).toUpperCase() +
        program.visibility.slice(1).toLowerCase(),
      website: program.website || "",
      focusAreas: program.focusAreas || "",
      status:
        program.status.charAt(0).toUpperCase() +
        program.status.slice(1).toLowerCase(),

      criticalReward: `${program.rewardSummary.critical.min} - ${program.rewardSummary.critical.max}`,
      highReward: `${program.rewardSummary.high.min} - ${program.rewardSummary.high.max}`,
      mediumReward: `${program.rewardSummary.medium.min} - ${program.rewardSummary.medium.max}`,
      lowReward: `${program.rewardSummary.low.min} - ${program.rewardSummary.low.max}`,
    });
    // setSelectedHackers(program.privateHackers ?? []);
    setIsDialogOpen(true);
  };

  const handleSaveChanges = async () => {
    if (!selectedProgram || savingEdit) return;

    setSavingEdit(true);

    try {
      const payload = {
        programId: selectedProgram.programId,
        title: editForm.name,
        description: editForm.description,
        scope: editForm.scope,
        rules: editForm.rules,
        focusAreas: editForm.focusAreas,
        website: editForm.website,
        visibility: editForm.visibility,
        status: editForm.status,
        critical: editForm.criticalReward,
        high: editForm.highReward,
        medium: editForm.mediumReward,
        low: editForm.lowReward,
        hackerIds: selectedHackers.map(h => h.id)
      };

      const res = await fetch("/api/program/updateProgram", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to update program");

      setIsDialogOpen(false);
      setOpenMenuId(null);
      await fetchPrograms(); // Refresh the list
    } catch (err: any) {
      console.error("Error updating program:", err);
    } finally {
      setSavingEdit(false);
    }
  };


  const handleDelete = async (programId: string) => {
    console.log("Deleting program with ID:", programId);
    try {
      const res = await fetch(`/api/program/deleteProgram/`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId }),
      });

      if (res.ok) {
        fetchPrograms();
        // toast.success("Program marked as deleted!");
        // Optionally refresh list
      } else {
        console.error("Failed to delete program:");
        // toast.error(data.error || "Failed to delete program");
      }
    } catch (err) {
      console.error(err);
      // toast.error("Something went wrong");
    }
  };

  const handleTogglePause = async (programId: string) => {
    setOpenMenuId(programId);
    try {
      const res = await fetch("/api/program/pauseProgram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId }),
      });
      console.log("Toggling pause for program ID:", programId);

      if (res.ok) {
        fetchPrograms();
      } else {
        console.error("Error:");
      }
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setOpenMenuId(null);
    }
  };

  const handleAddHackers = async () => {
    const res = await fetch('/api/hacker/viewHacker/viewAllHackers');
    const data = await res.json();
    setHackers(Array.isArray(data.leaderboard) ? data.leaderboard : []);
    console.log(data);
    setIsHackerDialogOpen(true);
  };

  const handleEditHackers = async () => {
    console.log('edit')
    if (!selectedProgram) return;

    console.log("Editing hackers for program:", selectedProgram.programId);

    const res = await fetch('/api/hacker/viewHacker/viewAllHackers');
    const data = await res.json();

    setHackers(Array.isArray(data.leaderboard) ? data.leaderboard : []);
    setIsHackerDialogOpen(true);
  };

  return (
    <div className="container p-3 sm:p-4 lg:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-3 sm:space-y-0">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Programs</h1>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 space-y-3 sm:space-y-0">
          <Input
            placeholder="Search programs..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="h-9 w-full sm:w-64 text-sm"
          />
          <div className="flex justify-between sm:justify-end items-center gap-2 text-xs sm:text-sm">
            <p className="text-muted-foreground whitespace-nowrap">Sorted by:</p>
            <Select
              value={sortBy}
              onValueChange={(value: string) => {
                setSortBy(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full sm:w-40 text-sm">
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

          {/* Add Program Button */}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <Button
              className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto text-sm"
              onClick={handleOpenAddProgram}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Program
            </Button>
            <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto bg-card text-foreground mx-4">
              <DialogHeader>
                <DialogTitle className="text-lg sm:text-xl font-semibold text-primary">
                  Add Program
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-3 mt-4">
                <div>
                  <Label className="mb-1 block text-sm">Program Name</Label>
                  <Input
                    value={addForm.name}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Description</Label>
                  <Textarea
                    value={addForm.description}
                    onChange={(e) =>
                      setAddForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Enter program details"
                    className="h-16 text-sm"
                  />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Scope</Label>
                  <Textarea
                    value={addForm.scope}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, scope: e.target.value }))
                    }
                    placeholder="Enter program scope"
                    className="h-16 text-sm"
                  />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Rules</Label>
                  <Textarea
                    value={addForm.rules}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, rules: e.target.value }))
                    }
                    placeholder="Enter rules of participation"
                    className="h-16 text-sm"
                  />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Focus Areas</Label>
                  <Textarea
                    value={addForm.focusAreas}
                    onChange={(e) =>
                      setAddForm((prev) => ({
                        ...prev,
                        focusAreas: e.target.value,
                      }))
                    }
                    placeholder="Enter focus areas"
                    className="text-sm"
                  />
                </div>

                <div>
                  <Label className="mb-1 block text-sm">Website</Label>
                  <Input
                    value={addForm.website}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, website: e.target.value }))
                    }
                    placeholder="https://company-website.com"
                    className="text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">Critical Severity Reward Range</Label>
                    <Input
                      value={addForm.criticalReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          criticalReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5000 - 10000"
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">High Severity Reward Range</Label>
                    <Input
                      value={addForm.highReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          highReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 2500 - 5000"
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">Medium Severity Reward Range</Label>
                    <Input
                      value={addForm.mediumReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          mediumReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 1000 - 2500"
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">Low Severity Reward Range</Label>
                    <Input
                      value={addForm.lowReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          lowReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 250 - 500"
                      className="text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block text-sm">Status</Label>
                    <Select
                      value={addForm.status}
                      onValueChange={(value) =>
                        setAddForm((prev) => ({ ...prev, status: value }))
                      }
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Paused">Paused</SelectItem>
                        <SelectItem value="Closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1 block text-sm">Visibility</Label>

                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <Select
                          value={addForm.visibility}
                          onValueChange={(value) => {
                            const rules = PLAN_RULES[plan as keyof typeof PLAN_RULES];

                            if (value === "Private") {
                              const privateCount = programs.filter((p) => p.visibility?.toLowerCase() === "private").length;
                              if (privateCount >= rules.private) {
                                alert(`Private program limit reached for ${plan} plan. You can only add a Public program.`);
                                return;
                              }
                            }

                            if (value === "Public") {
                              const publicCount = programs.filter((p) => p.visibility?.toLowerCase() === "public").length;
                              if (publicCount >= rules.public) {
                                alert(`Public program limit reached for ${plan} plan. You can only add a Private program.`);
                                return;
                              }
                            }

                            setAddForm((prev) => ({ ...prev, visibility: value }));
                          }}
                        >
                          <SelectTrigger className="text-sm w-full">
                            <SelectValue placeholder="Select Visibility" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Public">Public</SelectItem>
                            <SelectItem value="Private">Private</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Reserve space for button */}
                      {addForm.visibility === "Private" && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleAddHackers}
                          className="text-xs sm:text-sm w-full"
                        >
                          Add Hackers
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                {selectedHackers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {selectedHackers.map((hacker) => (
                      <div
                        key={hacker.id}
                        className="flex items-center gap-2 bg-primary/20 text-primary  px-4 py-2 rounded-md text-sm"
                      >
                        {hacker.username}

                        <button

                          onClick={() =>
                            setSelectedHackers((prev) =>
                              prev.filter((h) => h.id !== hacker.id)
                            )
                          }
                          className="text-primary font-bold hover:opacity-70"                    >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Button
                  onClick={handleAddProgram}
                  disabled={addingProgram}
                  className="w-full bg-primary hover:bg-primary/90 text-white mt-4 text-sm"
                >
                  {addingProgram ? "Adding..." : "Add Program"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isHackerDialogOpen} onOpenChange={setIsHackerDialogOpen}>
            <DialogContent className="max-w-3xl bg-card text-foreground">
              <DialogHeader>
                <DialogTitle>Select Hackers</DialogTitle>
              </DialogHeader>

              <div className="max-h-[400px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Select</th>
                      <th className="text-left py-2">Hacker</th>
                      <th className="text-left py-2">Rank</th>
                      <th className="text-left py-2">Points</th>
                      <th className="text-left py-2">Reports</th>
                    </tr>
                  </thead>

                  <tbody>
                    {hackers.map((hacker) => (
                      <tr
                        key={hacker.id}
                        className="border-b cursor-pointer hover:bg-muted/50"
                        onClick={() => {
                          const exists = selectedHackers.some((h) => h.id === hacker.id);

                          if (exists) {
                            setSelectedHackers((prev) => prev.filter((h) => h.id !== hacker.id));
                          } else {
                            setSelectedHackers((prev) => [...prev, hacker]);
                          }
                        }}
                      >
                        <td className="py-2">
                          <input
                            type="checkbox"
                            checked={selectedHackers.some((h) => h.id === hacker.id)}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedHackers((prev) => {
                                  if (prev.some((h) => h.id === hacker.id)) return prev;
                                  return [...prev, hacker];
                                });
                              } else {
                                setSelectedHackers((prev) =>
                                  prev.filter((h) => h.id !== hacker.id)
                                );
                              }
                            }}
                          />
                        </td>

                        <td className="py-2">{hacker.username}</td>

                        <td className="py-2">{hacker.rank}</td>

                        <td className="py-2">{hacker.rewardPoints}</td>

                        <td className="py-2">{hacker.reportsCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setIsHackerDialogOpen(false)}>
                  Cancel
                </Button>

                <Button onClick={() => setIsHackerDialogOpen(false)}>
                  Add Selected
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Program Cards */}
      {paginatedPrograms.length === 0 ? (
        <p className="text-center text-muted-foreground text-xs sm:text-sm py-8">
          No programs found.
        </p>
      ) : (
        paginatedPrograms.map((program) => (
          <div className="space-y-2" key={program.programId}>
            <Link href={`/company/programs/${program.programId}`}>
              <Card className="relative mb-3 border rounded-xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary">
                {/* Dropdown Menu */}
                <DropdownMenu
                  open={openMenuId === program.programId}
                  onOpenChange={(open) =>
                    setOpenMenuId(open ? program.programId : null)
                  }
                >
                  <DropdownMenuTrigger asChild>
                    <button className="absolute top-3 sm:top-4 right-3 p-1 rounded-md hover:bg-muted">
                      <MoreVertical className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <Link href={`/company/programs/${program.programId}/report`}>
                      <DropdownMenuItem className="text-xs sm:text-sm">
                        <FileText className="mr-2 h-3 w-3 sm:h-4 sm:w-4" /> Report
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleEditClick(program);
                      }}
                      className="text-xs sm:text-sm"
                    >
                      <Pencil className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleTogglePause(program.programId);
                      }}
                      className="text-xs sm:text-sm"
                    >
                      {program.status.toLowerCase() === "paused" ? (
                        <>
                          <PlayCircle className="mr-2 h-3 w-3 sm:h-4 sm:w-4" /> Resume
                        </>
                      ) : (
                        <>
                          <PauseCircle className="mr-2 h-3 w-3 sm:h-4 sm:w-4" /> Pause
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive text-xs sm:text-sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDelete(program.programId);
                      }}
                    >
                      <Trash2 className="mr-2 h-3 w-3 sm:h-4 sm:w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Name & Type */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 sm:mb-3 gap-2 pr-8 sm:pr-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <h3 className="font-semibold text-base sm:text-lg hover:text-primary cursor-pointer break-words">
                      {program.title}
                    </h3>
                    <Badge variant={"outline"} className="text-xs sm:text-sm px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium w-fit">
                      {program.visibility}
                    </Badge>
                  </div>
                  <div className="sm:mr-10">
                    <Badge variant={"outline"} className="text-xs sm:text-sm px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium">
                      {program.status}
                    </Badge>
                  </div>
                </div>

                {/* Meta Info */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <ListChecks className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span>{program.reportCount} Reports</span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <Award className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="font-medium whitespace-nowrap">
                      {program.rewardSummary?.low?.min} - {program.rewardSummary?.critical?.max}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <Calendar className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      Started: {program.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2">
                    <Shield className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">
                      Updated: {program?.updatedAt?.toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        ))
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 sm:gap-4 pt-4">
          <Button
            variant="ghost"
            size="icon"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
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
            onClick={() => setPage((p) => p + 1)}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Edit Program Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-4xl bg-card text-foreground max-h-[90vh] overflow-y-auto mx-4">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl font-semibold text-primary">
              Edit Program
            </DialogTitle>
          </DialogHeader>

          {selectedProgram && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-4">
              {/* Left Column */}
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <Label className="mb-1 block text-sm">Program Name</Label>
                  <Input
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Description</Label>
                  <Textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Enter program details"
                    className="h-16 sm:h-20 text-sm"
                  />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Scope</Label>
                  <Textarea
                    value={editForm.scope}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, scope: e.target.value }))
                    }
                    placeholder="Enter program scope"
                    className="h-16 sm:h-20 text-sm"
                  />
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Rules</Label>
                  <Textarea
                    value={editForm.rules}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, rules: e.target.value }))
                    }
                    placeholder="Enter rules of participation"
                    className="h-16 sm:h-20 text-sm"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <Label className="mb-1 block text-sm">Website</Label>
                  <Input
                    value={editForm.website}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, website: e.target.value }))
                    }
                    placeholder="https://company-website.com"
                    className="text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">Critical Severity Reward Range</Label>
                    <Input
                      value={editForm.criticalReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          criticalReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5000 - 10000"
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">High Severity Reward Range</Label>
                    <Input
                      value={editForm.highReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          highReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 2500 - 5000"
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">Medium Severity Reward Range</Label>
                    <Input
                      value={editForm.mediumReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          mediumReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 1000 - 2500"
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block text-xs sm:text-sm">Low Severity Reward Range</Label>
                    <Input
                      value={editForm.lowReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          lowReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 250 - 500"
                      className="text-sm"
                    />
                  </div>
                </div>
                <div>
                  <Label className="mb-1 block text-sm">Focus Areas</Label>
                  <Input
                    value={editForm.focusAreas}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        focusAreas: e.target.value,
                      }))
                    }
                    placeholder="e.g. 7"
                    type="text"
                    className="text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <Label className="mb-1 block text-sm">Status</Label>
                    <Select
                      value={editForm.status}
                      onValueChange={(value) =>
                        setEditForm((prev) => ({ ...prev, status: value }))
                      }
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Paused">Paused</SelectItem>
                        <SelectItem value="Closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="mb-1 block text-sm">Visibility</Label>
                    <Select
                      value={editForm.visibility}
                     onValueChange={(value) => {
  const rules = PLAN_RULES[plan as keyof typeof PLAN_RULES];
  const currentVisibility = selectedProgram?.visibility?.toLowerCase();

  if (value === "Private") {
    // Exclude current program from count since we're editing it
    const privateCount = programs.filter(
      (p) => p.visibility?.toLowerCase() === "private" && p.programId !== selectedProgram?.programId
    ).length;
    if (privateCount >= rules.private) {
      alert(`Private program limit reached for ${plan} plan.`);
      return;
    }
  }

  if (value === "Public") {
    const publicCount = programs.filter(
      (p) => p.visibility?.toLowerCase() === "public" && p.programId !== selectedProgram?.programId
    ).length;
    if (publicCount >= rules.public) {
      alert(`Public program limit reached for ${plan} plan.`);
      return;
    }
  }

  setEditForm((prev) => ({ ...prev, visibility: value }));
}}
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue placeholder="Select Visibility" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Public">Public</SelectItem>
                        <SelectItem value="Private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {/* Only show Add Hackers button if visibility is Private */}
                {editForm.visibility.toLowerCase() === "private" && (
                  <div className="mb-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleEditHackers}
                      className="text-xs sm:text-sm w-full"
                    >
                      Edit Hackers
                    </Button>
                  </div>
                )}

                {/* Show selected hackers */}
                {selectedHackers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedHackers.map((hacker) => (
                      <div
                        key={hacker.id}
                        className="flex items-center gap-2 bg-primary/20 text-primary px-4 py-2 rounded-md text-sm"
                      >
                        {hacker.username}
                        <button
                          onClick={() =>
                            setSelectedHackers((prev) =>
                              prev.filter((h) => h.id !== hacker.id)
                            )
                          }
                          className="text-primary font-bold hover:opacity-70"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-4 sm:mt-6">
            <Button
              onClick={handleSaveChanges}
              disabled={savingEdit}
              className="w-full bg-primary hover:bg-primary/90 text-white text-sm"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

