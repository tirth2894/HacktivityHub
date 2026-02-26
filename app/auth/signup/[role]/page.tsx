"use client"
import { signIn } from "next-auth/react";
import { useParams, useRouter } from "next/navigation"
import { useState, ReactNode } from "react"
import { Shield, Building2, ClipboardCheck, Mail, Lock, User, Eye, EyeOff } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { useEffect } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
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

export default function SignupForm() {
  const { role } = useParams() as { role: string }
  const router = useRouter()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      setIsLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/user/createUser", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          username: name,
          role,
        }),
      });

      const data = await res.json();
      // setMessage(data.message);
      if (res.ok) {
        const signInResponse = await signIn("credentials", {
          redirect: false,
          email,
          password,
        });

        if (signInResponse?.ok) {
          if (role === "hacker") {
            router.push("/hacker/dashboard");
          } else if (role === "company") {
            router.push("/company/dashboard");
          }
        } else {
          setMessage("Failed to sign in after signup.");
        }

      } else {
        // console.error("Signup failed:", data.message);
        setMessage(data.message || "Signup failed. Please try again.");
      }
    } catch (error) {
      console.log("An unexpected error occurred:", error);
      setMessage("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const roleData: Record<string, RoleInfo> = {
    hacker: {
      icon: <Shield className="w-7 h-7 text-primary" />,
      title: "Hacker Signup",
      desc: "Report vulnerabilities & earn rewards.",
    },
    company: {
      icon: <Building2 className="w-7 h-7 text-primary" />,
      title: "Company Signup",
      desc: "Launch programs & collaborate securely.",
    },
    evaluator: {
      icon: <ClipboardCheck className="w-7 h-7 text-primary" />,
      title: "Evaluator Signup",
      desc: "Review and validate reports.",
    },
  }

  const { icon, title } = roleData[role] || roleData.hacker
useEffect(() => {
  setShowConfirmPassword(false)
}, [password])

  return (
    <div className="flex min-h-screen items-center justify-center relative bg-background overflow-hidden px-4">
      {/* Background */}
      <div className="absolute top-28 left-40 h-44 w-44 bg-primary -rotate-45 blur-3xl opacity-40 animate-pulse" />
      <div className="absolute top-2/3 right-32 h-44 w-44 bg-primary rotate-45 blur-3xl opacity-40 animate-pulse" />

      <nav className="absolute top-0 right-0 flex justify-end items-center px-6 py-4 z-20">
        <ThemeToggle />
      </nav>

      <Card className="w-full max-w-md shadow-2xl border backdrop-blur-xl bg-background/70">
        <CardHeader className="text-center mb-2">
          <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-primary/10 mb-2 animate-pulse">
            {icon}
          </div>
          <CardTitle className="text-primary text-xl font-bold">{title}</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {message && (
              <div className="rounded-md border px-4 py-2 text-sm
    border-destructive/30 bg-destructive/10 text-destructive">
                {message}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 focus-visible:ring-1 focus-visible:border-primary"
                  required
                />
              </div>
            </div>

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

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 pr-10 focus-visible:ring-1 focus-visible:border-primary"
                  required
                />
                <button
  type="button"
  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
>
  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
</button>
              </div>
            </div>

            <Button type="submit" className="w-full">
              Create Account
            </Button>
          </form>

          <div className="flex justify-center mt-2 text-sm text-muted-foreground">
            <Button
              variant="link"
              className="px-0 font-normal"
              onClick={() => router.push("/login")}
            >
              Already have an account? Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
