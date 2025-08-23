"use client"

import { useParams, useRouter } from "next/navigation"
import { useState, ReactNode } from "react"
import { Shield, Building2, Settings, Mail, Lock, Eye, EyeOff } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

type RoleInfo = {
  icon: ReactNode
  title: string
  desc: string
}

export default function LoginPage() {
  const { role } = useParams() as { role: string }
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log(`${role} login:`, { email, password })
    router.push(`/${role}/dashboard`)
  }

  // Role-based icon + text
  const roleData: Record<string, RoleInfo> = {
    hacker: {
      icon: <Shield className="w-10 h-10 text-primary" />,
      title: "Hacker Login",
      desc: "Report vulnerabilities & earn rewards.",
    },
    company: {
      icon: <Building2 className="w-10 h-10 text-primary" />,
      title: "Company Login",
      desc: "Launch bug bounty programs & collaborate securely.",
    },
    admin: {
      icon: <Settings className="w-10 h-10 text-primary" />,
      title: "Admin Login",
      desc: "Manage users, reports & maintain security.",
    },
  }

  const { icon, title, desc } = roleData[role] || roleData.hacker

  return (
    <div className="flex min-h-screen items-center justify-center relative bg-background overflow-hidden px-4">
      {/* 🎨 Background gradient blobs */}
      <div className="absolute top-28 left-40 h-44 w-44 bg-primary -rotate-45 blur-3xl opacity-40 animate-pulse" />
      <div className="absolute top-2/3 right-32 h-44 w-44 bg-primary rotate-45 blur-3xl opacity-40 animate-pulse" />

      <nav className="absolute top-0 right-0 flex justify-end items-center px-6 py-4 z-20">
        <ThemeToggle />
      </nav>

      {/* Login Card */}
      <Card className="w-full max-w-md shadow-2xl border backdrop-blur-xl bg-background/70">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-primary/10 mb-4 animate-pulse">
            {icon}
          </div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{desc}</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 focus-visible:ring-1 focus-visible:border-primary"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 focus-visible:ring-1 focus-visible:border-primary"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full">
              Login
            </Button>
          </form>

          {/* Extra options */}
          <div className="flex justify-between items-center mt-6 text-sm text-muted-foreground">
            <Button
              variant="link"
              className="px-0 font-normal"
              onClick={() => router.push("#")}
            >
              Forgot Password?
            </Button>
            <Button
              variant="link"
              className="px-0 font-normal"
              onClick={() => router.push(`/signup/${role}`)}
            >
              Create Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
