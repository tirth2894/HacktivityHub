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
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  PauseCircle,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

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
  startDate: Date;
  lastUpdated: Date;
};

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([
    {
      id: "1",
      name: "Payment API Bug Bounty",
      type: "Public",
      status: "Active",
      reports: 120,
      minReward: 100,
      maxReward: 5000,
      startDate: new Date("2025-01-15"),
      lastUpdated: new Date("2025-08-20"),
    },
    {
      id: "2",
      name: "Mobile App VDP",
      type: "Private",
      status: "Paused",
      reports: 45,
      minReward: 50,
      maxReward: 2200,
      startDate: new Date("2025-02-10"),
      lastUpdated: new Date("2025-08-18"),
    },
  ]);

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
    type: "" as Type,
    rules: "",
    minReward: "",
    maxReward: "",
    website: "",
    avgResponseTime: "",
    status: "" as Status,
  });

  const [addForm, setAddForm] = useState({
    name: "",
    description: "",
    scope: "",
    rules: "",
    minReward: "",
    maxReward: "",
    website: "",
    avgResponseTime: "",
    type: "Public" as Type,
    status: "Active" as Status,
  });

  const pageSize = 6;

  // Filtering
  const filteredPrograms = programs.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.type.toLowerCase().includes(search.toLowerCase()) ||
      p.status.toLowerCase().includes(search.toLowerCase())
  );

  // Sorting
  const sortedPrograms = [...filteredPrograms].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.lastUpdated.getTime() - a.lastUpdated.getTime();
      case "oldest":
        return a.lastUpdated.getTime() - b.lastUpdated.getTime();
      case "reports":
        return b.reports - a.reports;
      case "rewards":
        return b.maxReward - a.maxReward;
      default:
        return 0;
    }
  });

  const totalPages = Math.ceil(sortedPrograms.length / pageSize);
  const paginatedPrograms = sortedPrograms.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleEditClick = (program: Program) => {
    setSelectedProgram(program);
    setEditForm({
      name: program.name,
      description: "",
      scope: "",
      rules: "",
      type: program.type,
      minReward: program.minReward.toString(),
      maxReward: program.maxReward.toString(),
      website: "",
      avgResponseTime: "",
      status: program.status,
    });
    setIsDialogOpen(true);
  };

  const handleSaveChanges = () => {
    if (!selectedProgram) return;
    setPrograms((prev) =>
      prev.map((p) =>
        p.id === selectedProgram.id
          ? {
            ...p,
            name: editForm.name,
            status: editForm.status,
            type: editForm.type,
            minReward: Number(editForm.minReward),
            maxReward: Number(editForm.maxReward),
            lastUpdated: new Date(),
          }
          : p
      )
    );
    setIsDialogOpen(false);
  };

  const handleAddProgram = () => {
    const newProgram: Program = {
      id: (programs.length + 1).toString(),
      name: addForm.name,
      type: addForm.type,
      status: addForm.status,
      reports: 0,
      minReward: Number(addForm.minReward),
      maxReward: Number(addForm.maxReward),
      startDate: new Date(),
      lastUpdated: new Date(),
    };

    setPrograms((prev) => [newProgram, ...prev]);
    setIsAddDialogOpen(false);

    // reset form
    setAddForm({
      name: "",
      description: "",
      scope: "",
      rules: "",
      minReward: "",
      maxReward: "",
      website: "",
      avgResponseTime: "",
      type: "Public",
      status: "Active",
    });
  };

  const handleDelete = (id: string) => {
    setPrograms((prev) => prev.filter((p) => p.id !== id));
  };

  const handleTogglePause = (id: string) => {
    setPrograms((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
            ...p,
            status: p.status === "Paused" ? "Active" : "Paused",
            lastUpdated: new Date(),
          }
          : p
      )
    );
  };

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
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add Program
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg bg-card text-foreground">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold text-primary">
                  Add Program
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-3 mt-4">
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
                <div className="grid grid-cols-2 gap-3">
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
                  <div>
                    <Label className="mb-1 block">Response Time (days)</Label>
                    <Input
                      value={addForm.avgResponseTime}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          avgResponseTime: e.target.value,
                        }))
                      }
                      placeholder="e.g. 7"
                      type="number"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1 block">Min Rewards</Label>
                    <Input
                      value={addForm.minReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          minReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 100"
                    />
                  </div>
                  <div>
                    <Label className="mb-1 block">Max Rewards</Label>
                    <Input
                      value={addForm.maxReward}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          maxReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5000"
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
                      value={addForm.type}
                      onValueChange={(value: Type) =>
                        setAddForm((prev) => ({ ...prev, type: value }))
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
                  className="w-full bg-primary hover:bg-primary/90 text-white mt-4"
                >
                  Add Program
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Program Cards */}
      <div className="space-y-2">
        {paginatedPrograms.map((program) => (
          <Link key={program.id} href={`/company/programs/${program.id}`}>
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
                      handleTogglePause(program.id);
                    }}
                  >
                    {program.status === "Paused" ? (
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
                      handleDelete(program.id);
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
                    {program.name}
                  </h3>
                  <Badge variant={"outline"} className="bg-primary/10 text-primary border-primary">
                    {program.type}
                  </Badge>
                </div>
                <div className="mr-10 ">
                  <Badge variant={"outline"} className="bg-primary/10 text-primary border-primary">
                    {program.status}
                  </Badge>
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4" />
                  <span>{program.reports} Reports</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  <span className="font-medium">
                    {program.minReward} - {program.maxReward}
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
        ))}

        {/* Empty State */}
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
                <div>
                  <Label className="mb-1 block">Average Response Time (days)</Label>
                  <Input
                    value={editForm.avgResponseTime}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        avgResponseTime: e.target.value,
                      }))
                    }
                    placeholder="e.g. 7"
                    type="number"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-1 block">Min Rewards</Label>
                    <Input
                      value={editForm.minReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          minReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 100"
                    />
                  </div>
                  <div>
                    <Label className="mb-1 block">Max Rewards</Label>
                    <Input
                      value={editForm.maxReward}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          maxReward: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5000"
                    />
                  </div>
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
                      value={editForm.type}
                      onValueChange={(value: Type) =>
                        setEditForm((prev) => ({ ...prev, type: value }))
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
              className="w-full bg-primary hover:bg-primary/90 text-white"
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}

