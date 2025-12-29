"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Mail, Lock, Eye, EyeOff, LogIn } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { signIn } from "next-auth/react"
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

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Call NextAuth signIn function with credentials provider
    const result = await signIn("credentials", {
      redirect: false, // Important: prevent automatic redirect
      email,
      password,
    });
    setLoading(false)
    if (!result) {
      setError("Something went wrong. Please try again.")
      return
    }

    if (result.error) {
      // You can customize messages based on error string
      switch (result.error) {
        case "CredentialsSignin":
          setError("Invalid email or password")
          break
        default:
          setError(result.error)
      }
      return
    }
    if (result?.ok) {
      // Get session to check role
      const sessionRes = await fetch("/api/auth/session");
      const sessionData = await sessionRes.json();
      console.log("Session Data:", sessionData);
      if (sessionData?.user?.role === "hacker") {
        router.push("/hacker/dashboard");
      } else if (sessionData?.user?.role === "company") {
        router.push("/company/dashboard");
      } else if (sessionData?.user?.role === "evaluator") {
        router.push("/evaluator/dashboard");
      } else if (sessionData?.user?.role === "admin") {
        router.push("/admin/dashboard");
      }
      else {
        // Unknown role, redirect or show error
        console.log("Unauthorized role");
        // maybe redirect to a default page or show error message
      }
    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center relative bg-gradient-to-br from-background via-background to-muted px-4">
      {/* 🎨 Background gradient blobs */}
      <div className="absolute top-28 left-40 h-44 w-44 bg-primary/40 -rotate-45 blur-3xl opacity-30 animate-pulse" />
      <div className="absolute top-2/3 right-32 h-44 w-44 bg-primary/40 rotate-45 blur-3xl opacity-30 animate-pulse" />

      <nav className="absolute top-0 right-0 flex justify-end items-center px-6 py-4 z-20">
        <ThemeToggle />
      </nav>

      {/* Login Card */}
      <Card className="w-full max-w-md shadow-2xl border rounded-2xl backdrop-blur-xl bg-background/80">
        <CardHeader className="text-center space-y-2 mb-2">
          {/* Icon */}
          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-primary/10 mb-2">
            <LogIn className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Login to your account and continue your journey.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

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
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full text-base font-medium" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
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
              onClick={() => router.push("/auth/signup")}
            >
              Create Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
