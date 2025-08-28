"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mail, ShieldCheck, Trophy, Star } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"

export default function HackerProfile() {

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">

      {/* Left: Profile + Personal Info */}
      <Card className="col-span-1 border border-border/50 shadow-lg rounded-2xl flex flex-col items-center p-6">

        <div className="flex flex-col items-center">

          {/* Avatar */}
          <div className="w-28 h-28 rounded-full bg-primary/20 flex items-center justify-center text-4xl font-bold text-primary">
            N
          </div>

          {/* Name + Email */}
          <h2 className="mt-4 text-2xl font-bold tracking-tight">Neo</h2>
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4" /> neo@hackmail.com
          </p>

        </div>

        {/* Badges */}
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <Badge variant="outline" className="px-3 py-1 flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" /> Verified
          </Badge>
          <Badge variant="outline" className="px-3 py-1 flex items-center gap-1">
            <Trophy className="w-4 h-4" /> Top 10
          </Badge>
          <Badge variant="outline" className="px-3 py-1 flex items-center gap-1">
            <Star className="w-4 h-4" /> 100+ Reports
          </Badge>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4 mt-6 w-full items-center">


          {/* Edit Profile Modal */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center py-4 w-full gap-1">
                Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder="Neo" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="neo@hackmail.com" className="mt-1" />
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full">Save Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Change Password Modal */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center py-4 w-full gap-1">
                Change Password
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Change Password</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input id="current-password" type="password" placeholder="••••••••" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" placeholder="••••••••" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input id="confirm-password" type="password" placeholder="••••••••" className="mt-1" />
                </div>
              </div>
              <DialogFooter>
                <Button className="w-full">Update Password</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>


          <Button variant="outline" size="sm" className="flex w-full items-center py-4 gap-1">
            Log out
          </Button>

        </div>
      </Card>

      {/* Right: Stats Grid */}
      <div className="col-span-2 grid grid-cols-2 gap-6">
        <Card className="flex flex-col items-center justify-center p-6 border border-border/50 shadow-lg rounded-2xl">
          <p className="text-4xl font-bold text-primary">#5</p>
          <p className="text-sm text-muted-foreground mt-2">Global Rank</p>
        </Card>

        <Card className="flex flex-col items-center justify-center p-6 border border-border/50 shadow-lg rounded-2xl">
          <p className="text-4xl font-bold text-primary">345</p>
          <p className="text-sm text-muted-foreground mt-2">Reputation</p>
        </Card>

        <Card className="flex flex-col items-center justify-center p-6 border border-border/50 shadow-lg rounded-2xl">
          <p className="text-4xl font-bold text-primary">56</p>
          <p className="text-sm text-muted-foreground mt-2">Reports</p>
        </Card>

        <Card className="flex flex-col items-center justify-center p-6 border border-border/50 shadow-lg rounded-2xl">
          <p className="text-4xl font-bold text-primary">1321</p>
          <p className="text-sm text-muted-foreground mt-2">Total Rewards</p>
        </Card>
      </div>

    </div>
  )
}
