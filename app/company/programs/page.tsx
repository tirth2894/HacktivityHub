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
  DialogTrigger,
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
import { set } from "date-fns";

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
  createdAt: Date;
  lastUpdated: Date;
  reportCount?: number;
  rewardSummary: RewardSummary;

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
    visibility: "Public" as Type,
    status: "Active" as Status,
    criticalReward: "",
    highReward: "",
    mediumReward: "",
    lowReward: "",
  });
  const [addingProgram, setAddingProgram] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);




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
      const parsedPrograms = data.map((program: any) => ({
        ...program,
        createdAt: toDate(program.createdAt),
        lastUpdated: toDate(program.updatedAt || program.lastUpdated || program.createdAt),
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

  const handleAddProgram = async () => {
    if (addingProgram) return;

    setAddingProgram(true);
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
        return b.lastUpdated.getTime() - a.lastUpdated.getTime();
      case "oldest":
        return a.lastUpdated.getTime() - b.lastUpdated.getTime();
      case "reports":
        return (b?.reportCount ?? 0) - (a?.reportCount ?? 0);
      // case "rewards":
      //   return (b.maxRewardPoint ?? 0) - (a.maxRewardPoint ?? 0);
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
    }finally{
      setOpenMenuId(null);
    }
  };

  // if (loading) return <p className="text-center">Loading programs...</p>;
  // if (error) return <p className="text-center text-red-500">{error}</p>;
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

          {/* Add Program Button */}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}  >
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Program
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-screen overflow-y-auto bg-card text-foreground ">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold text-primary ">
                  Add Program
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-3 mt-4 ">
                <div>
                  <Label className="mb-1 block">Program Name</Label>
                  <Input
                    value={addForm.name}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Description</Label>
                  <Textarea
                    value={addForm.description}
                    onChange={(e) =>
                      setAddForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Enter program details"
                    className="h-16"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Scope</Label>
                  <Textarea
                    value={addForm.scope}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, scope: e.target.value }))
                    }
                    placeholder="Enter program scope"
                    className="h-16"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Rules</Label>
                  <Textarea
                    value={addForm.rules}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, rules: e.target.value }))
                    }
                    placeholder="Enter rules of participation"
                    className="h-16"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Focus Areas</Label>
                  <Textarea
                    value={addForm.focusAreas}
                    onChange={(e) =>
                      setAddForm((prev) => ({
                        ...prev,
                        focusAreas: e.target.value,
                      }))
                    }
                    placeholder="Enter focus areas"
                  />
                </div>

                <div>
                  <Label className="mb-1 block">Website</Label>
                  <Input
                    value={addForm.website}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, website: e.target.value }))
                    }
                    placeholder="https://company-website.com"
                  />
                </div>

                {/* <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block">Min Rewards</Label>
                    <Input
                      value={addForm.minRewardPoint}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          minRewardPoint: e.target.value,
                        }))
                      }
                      placeholder="e.g. 100"
                    />
                  </div>
                  <div>
                    <Label className="mb-1 block">Max Rewards</Label>
                    <Input
                      value={addForm.maxRewardPoint}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          maxRewardPoint: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5000"
                    />
                  </div>
                </div> */}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block">Critical Severity Reward Range</Label>
                    <Input
                      value={addForm.criticalReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          criticalReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5000 - 10000"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block">High Severity Reward Range</Label>
                    <Input
                      value={addForm.highReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          highReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 2500 - 5000"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block">Medium Severity Reward Range</Label>
                    <Input
                      value={addForm.mediumReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          mediumReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 1000 - 2500"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block">Low Severity Reward Range</Label>
                    <Input
                      value={addForm.lowReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          lowReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 250 - 500"
                    />
                  </div>
                </div>



                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block">Status</Label>
                    <Select
                      value={addForm.status}
                      onValueChange={(value: Status) =>
                        setAddForm((prev) => ({ ...prev, status: value }))
                      }
                    >
                      <SelectTrigger>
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
                    <Label className="mb-1 block">Visibility</Label>
                    <Select
                      value={addForm.visibility}
                      onValueChange={(value: Type) =>
                        setAddForm((prev) => ({ ...prev, visibility: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Visibility" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Public">Public</SelectItem>
                        <SelectItem value="Private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={handleAddProgram}
                  disabled={addingProgram}
                  className="w-full bg-primary hover:bg-primary/90 text-white mt-4"
                >
                  {addingProgram ? "Adding..." : "Add Program"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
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

            <Link href={`/company/programs/${program.programId}`}>
              <Card className="relative mb-3 border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary">
                {/* Dropdown Menu */}
                <DropdownMenu
                  open={openMenuId === program.programId}
                  onOpenChange={(open) =>
                    setOpenMenuId(open ? program.programId : null)
                  }
                >

                  <DropdownMenuTrigger asChild>
                    <button className="absolute top-4 right-3 p-1 rounded-md hover:bg-muted">
                      <MoreVertical className="h-5 w-5 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <Link href={`/company/programs/${program.programId}/report`}>
                      <DropdownMenuItem>
                        <FileText className="mr-2 h-4 w-4" /> Report
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleEditClick(program);
                      }}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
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
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDelete(program.programId);
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Name & Type */}
                <div className="flex items-center justify-between mb-3">

                  <div className="flex items-center justify-center gap-2">
                    <h3 className="font-semibold text-lg hover:text-primary cursor-pointer truncate">
                      {program.title}
                    </h3>
                    <Badge variant={"outline"} className="text-sm px-2 py-1 bg-primary/10 text-primary font-medium">
                      {program.visibility}
                    </Badge>
                  </div>
                  <div className="mr-10 ">
                    <Badge variant={"outline"} className="text-sm px-2 py-1 bg-primary/10 text-primary font-medium">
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
                    <Award className="h-4 w-4" />
                    <span className="font-medium">
                      {program.rewardSummary?.low?.min} - {program.rewardSummary?.critical?.max}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      Started:{" "}
                      {program.createdAt.toLocaleDateString("en-US", {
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
                      {program.lastUpdated.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>

          </div>
        )))}
      {/* Pagination */}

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
      )}



      {/* Edit Program Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-4xl bg-card text-foreground">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-primary">
              Edit Program
            </DialogTitle>
          </DialogHeader>

          {selectedProgram && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <Label className="mb-1 block">Program Name</Label>
                  <Input
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Description</Label>
                  <Textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Enter program details"
                    className="h-20"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Scope</Label>
                  <Textarea
                    value={editForm.scope}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, scope: e.target.value }))
                    }
                    placeholder="Enter program scope"
                    className="h-20"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Rules</Label>
                  <Textarea
                    value={editForm.rules}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, rules: e.target.value }))
                    }
                    placeholder="Enter rules of participation"
                    className="h-20"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <Label className="mb-1 block">Website</Label>
                  <Input
                    value={editForm.website}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, website: e.target.value }))
                    }
                    placeholder="https://company-website.com"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block">Critical Severity Reward Range</Label>
                    <Input
                      value={editForm.criticalReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          criticalReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5000 - 10000"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block">High Severity Reward Range</Label>
                    <Input
                      value={editForm.highReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          highReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 2500 - 5000"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block">Medium Severity Reward Range</Label>
                    <Input
                      value={editForm.mediumReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          mediumReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 1000 - 2500"
                    />
                  </div>

                  <div>
                    <Label className="mb-1 block">Low Severity Reward Range</Label>
                    <Input
                      value={editForm.lowReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          lowReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 250 - 500"
                    />
                  </div>
                </div>
                <div>
                  <Label className="mb-1 block">Focus Areas</Label>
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
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-1 block">Status</Label>
                    <Select
                      value={editForm.status}
                      onValueChange={(value: Status) =>
                        setEditForm((prev) => ({ ...prev, status: value }))
                      }
                    >
                      <SelectTrigger>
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
                    <Label className="mb-1 block">Visibility</Label>
                    <Select
                      value={editForm.visibility}
                      onValueChange={(value: Type) =>
                        setEditForm((prev) => ({ ...prev, visibility: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Visibility" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Public">Public</SelectItem>
                        <SelectItem value="Private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6">
            <Button
              onClick={handleSaveChanges}
              disabled={savingEdit}
              className="w-full bg-primary hover:bg-primary/90 text-white"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

