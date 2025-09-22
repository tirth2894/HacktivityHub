"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, Users, BarChart3 } from "lucide-react"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"

export default function Home() {
  const router = useRouter()
  const handleGetStarted = () => {
    router.push("/auth/login")
  }

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden text-foreground">

      {/* 🌌 Background Gradient */}
      <div className="absolute top-56 left-56 h-44 w-44 bg-primary -rotate-45 blur-3xl animate-pulse" />
      <div className="absolute top-4/12 right-32 h-44 w-44 bg-primary rotate-45 blur-3xl animate-pulse" />


      <div className="bg-white/-10 backdrop-blur-3xl rounded-2xl">

        {/* 🌐 Navbar */}
        <nav className="relative right-1 flex justify-end items-center px-6 py-4 z-10">
          <ThemeToggle />
        </nav>

        {/* 🌟 Hero Section */}
        <header className="flex flex-col items-center justify-center text-center py-14 px-6 relative z-10">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r bg-clip-text">
            HacktivityHub
          </h1>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r text-primary bg-clip-text">
            Spot. Submit. Secure.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
            A modern bug bounty platform connecting ethical hackers and companies with
            transparency, security, and rewards.
          </p>
          <div className="flex gap-4">
            <Button onClick={handleGetStarted} size="lg" className="bg-primary cursor-pointer text-primary-foreground hover:bg-primary/90">
              Get Started
            </Button>
          </div>
        </header>

        {/* 🚀 Features Section */}
        <section className="py-20 px-6 max-w-6xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-background rounded-2xl shadow-xl transition-all duration-600 hover:shadow-primary/50 hover:text-primary">
              <CardHeader>
                <ShieldCheck className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Bug Reporting</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Hackers can submit detailed security vulnerabilities with proper evidence and track report status.
              </CardContent>
            </Card>

            <Card className="bg-background rounded-2xl shadow-xl transition-all duration-600 hover:shadow-primary/50 hover:text-primary">
              <CardHeader>
                <BarChart3 className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Bug Evaluation & Reward</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Companies evaluate submitted reports, assign status, and reward hackers for valid findings.
              </CardContent>
            </Card>

            <Card className="bg-background rounded-2xl shadow-xl transition-all duration-600 hover:shadow-primary/50 hover:text-primary">
              <CardHeader>
                <Users className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Collaboration</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Hackers and companies can communicate on reports and invite peers to collaborate on submissions.
              </CardContent>
            </Card>

          </div>
        </section>

        {/* ⚡ How It Works */}
        {/* <section className="py-20 px-6 max-w-6xl mx-auto relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-background rounded-2xl shadow-xl transition-all duration-600 hover:shadow-primary/50">
              <CardHeader>
                <Bug className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Step 1: Report</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Hackers submit vulnerabilities with detailed evidence.
              </CardContent>
            </Card>
            <Card className="bg-background rounded-2xl shadow-xl transition-all duration-600 hover:shadow-primary/50">
              <CardHeader>
                <ShieldCheck className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Step 2: Evaluate</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Companies validate, assign severity, and resolve reports.
              </CardContent>
            </Card>
            <Card className="bg-background rounded-2xl shadow-xl transition-all duration-600 hover:shadow-primary/50">
              <CardHeader>
                <Award className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Step 3: Reward</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Hackers are rewarded and gain reputation for valid reports.
              </CardContent>
            </Card>
          </div>
        </section> */}

        {/* 🎯 CTA Section */}
        <section className="py-24 px-6 text-center relative z-10">
          <h2 className="text-4xl font-bold mb-6">Join the Future of Security</h2>
          <p className="text-muted-foreground mb-8">
            Whether you are a hacker, a company, or an admin — our platform empowers you to collaborate securely.
          </p>
          <Button onClick={handleGetStarted} size="lg" className="bg-primary cursor-pointer text-primary-foreground hover:bg-primary/90">
            Get Started Now
          </Button>
        </section>

        {/* 🔻 Footer */}
        <footer className="py-8 text-center text-muted-foreground border-t border-border text-sm relative z-10">
          © {new Date().getFullYear()} Bug Bounty Platform · All rights reserved
        </footer>
      </div>

    </div>
  )
}
