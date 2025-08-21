"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, Bug, Users, BarChart3, Award } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">

      {/* 🌐 Navbar */}
      <nav className="flex justify-end items-center px-6 py-4 border-b">
        <ThemeToggle />
      </nav>

      {/* 🌟 Hero Section */}
      <header className="flex flex-col items-center justify-center text-center py-24 px-6">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r text-primary bg-clip-text">
          Secure. Report. Reward.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
          A modern bug bounty platform connecting ethical hackers and companies with
          transparency, security, and rewards.
        </p>
        <div className="flex gap-4">
          <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
            Get Started
          </Button>
        </div>
      </header>

      {/* 🚀 Features Section */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Platform Features</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="bg-background hover:shadow-md shadow-primary transition-shadow duration-800">
            <CardHeader>
              <ShieldCheck className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Hackers</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Report bugs, earn rewards, track reputation, collaborate with peers, and climb the leaderboard.
            </CardContent>
          </Card>
          <Card className="bg-background hover:shadow-md shadow-primary transition-shadow duration-800">
            <CardHeader>
              <Users className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Companies</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Manage bounty programs, evaluate reports, reward hackers, and communicate with security researchers.
            </CardContent>
          </Card>
          <Card className="bg-background hover:shadow-md shadow-primary transition-shadow duration-800">
            <CardHeader>
              <BarChart3 className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Admins</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Full platform analytics, moderation tools, audit logs, and user management for transparency.
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ⚡ How It Works */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="bg-background hover:shadow-md shadow-primary transition-shadow duration-800">
            <CardHeader>
              <Bug className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Step 1: Report</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Hackers submit vulnerabilities with detailed evidence.
            </CardContent>
          </Card>
          <Card className="bg-background hover:shadow-md shadow-primary transition-shadow duration-800">
            <CardHeader>
              <ShieldCheck className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Step 2: Evaluate</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Companies validate, assign severity, and resolve reports.
            </CardContent>
          </Card>
          <Card className="bg-background hover:shadow-md shadow-primary transition-shadow duration-800">
            <CardHeader>
              <Award className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Step 3: Reward</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              Hackers are rewarded and gain reputation for valid reports.
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 🎯 CTA Section */}
      <section className="py-24 px-6 text-center">
        <h2 className="text-4xl font-bold mb-6">Join the Future of Security</h2>
        <p className="text-muted-foreground mb-8">
          Whether you are a hacker, a company, or an admin — our platform empowers you to collaborate securely.
        </p>
        <Button size="lg" className="px-8 py-6 text-lg bg-primary text-primary-foreground hover:bg-primary/90">
          Get Started Now
        </Button>
      </section>

      {/* 🔻 Footer */}
      <footer className="py-8 text-center text-muted-foreground border-t border-border text-sm">
        © {new Date().getFullYear()} Bug Bounty Platform · All rights reserved
      </footer>
    </div>
  )
}
