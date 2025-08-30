"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react"

type Hacker = {
  id: string
  name: string
  reward: number
  reports: number
  isCurrentUser: boolean
}

const leaderboardData: Hacker[] = [
  { id: "1", name: "Alice", reward: 15000, reports: 34, isCurrentUser: false },
  { id: "2", name: "BugHunter", reward: 12500, reports: 45, isCurrentUser: false },
  { id: "3", name: "CyberKnight", reward: 10000, reports: 28, isCurrentUser: false },
  { id: "4", name: "UserYou", reward: 5000, reports: 12, isCurrentUser: true },
  { id: "5", name: "WhiteHat", reward: 4800, reports: 15, isCurrentUser: false },
  { id: "6", name: "SecurePro", reward: 4500, reports: 11, isCurrentUser: false },
  { id: "7", name: "TheGuardian", reward: 2000, reports: 7, isCurrentUser: false },
  { id: "8", name: "DarkHunter", reward: 3000, reports: 9, isCurrentUser: false },
  { id: "9", name: "ZeroDay", reward: 7000, reports: 20, isCurrentUser: false },
  { id: "10", name: "Phantom", reward: 6000, reports: 18, isCurrentUser: false },
]

type SortKey = "reward" | "reports"

export default function LeaderboardPage() {
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<SortKey>("reward")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [page, setPage] = useState(1)
  const pageSize = 10

  // Filtering by search
  const filteredData = leaderboardData.filter((hacker) =>
    hacker.name.toLowerCase().includes(search.toLowerCase())
  )

  // Sorting
  const sortedData = [...filteredData].sort((a, b) => {
    const valA = a[sortKey]
    const valB = b[sortKey]
    return sortOrder === "asc" ? valA - valB : valB - valA
  })

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize)
  const paginatedData = sortedData.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortOrder("desc")
    }
  }

  return (
    <div className="container p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">LeaderBoard</h1>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 space-y-4 sm:space-y-0">
          <Input
            placeholder="Search hacker..."
            value={search}
            onChange={(e) => {
              setPage(1) // reset to first page when searching
              setSearch(e.target.value)
            }}
            className="h-9 w-64"
          />
        </div>
      </div>

      <Card className="shadow-md border space-y-2 border-border/50">
        <CardContent>
          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Rank</TableHead>
                <TableHead>Hacker</TableHead>
                <TableHead>
                  <button
                    onClick={() => toggleSort("reward")}
                    className="flex items-center hover:text-primary transition"
                  >
                    Reward <ArrowUpDown className="w-4 h-4 ml-1 inline-block opacity-60" />

                  </button>
                </TableHead>
                <TableHead>
                  <button
                    onClick={() => toggleSort("reports")}
                    className="flex items-center hover:text-primary transition"
                  >
                    Reports <ArrowUpDown className="w-4 h-4 ml-1 inline-block opacity-60" />

                  </button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((hacker, index) => (
                <TableRow
                  key={hacker.id}
                  className={cn(
                    hacker.isCurrentUser && "bg-primary/10 border-primary "
                  )}
                >
                  <TableCell className="font-semibold">{(page - 1) * pageSize + index + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-8 h-8 border">
                        <AvatarFallback className="bg-primary/10 text-primary font-bold">
                          {hacker.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={cn(
                          "font-medium",
                          hacker.isCurrentUser && "text-primary font-semibold"
                        )}
                      >
                        {hacker.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {hacker.reward.toLocaleString()} Points
                  </TableCell>
                  <TableCell>
                    {hacker.reports}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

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
        </CardContent>
      </Card>
    </div>
  )
}
