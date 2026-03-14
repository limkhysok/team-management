'use client';

import { Button } from '@/components/ui/button';
import { LayoutGrid, UsersRound, KanbanSquare, FolderPlus, UserPlus, GanttChartSquare, Quote } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 lg:py-40 bg-gradient-to-b from-background to-muted/50">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="max-w-3xl mx-auto space-y-6">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Supercharge
                </span>{" "}
                Your Project Workflow
              </h1>
              <p className="max-w-xl mx-auto text-muted-foreground md:text-xl">
                The ultimate platform to manage projects, collaborate with your team, and ship products faster. Get everything in one place.
              </p>
              <div className="flex flex-col gap-4 min-[400px]:flex-row justify-center">
                <Button asChild size="lg">
                  <Link href="/login">Get Started for Free</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                    <Link href="#features">Learn More</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-medium">Core Features</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Everything You Need to Succeed</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Powerful, yet simple tools designed for modern teams.
              </p>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3">
              <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center mb-4">
                    <div className="p-4 bg-primary/10 rounded-full text-primary">
                        <LayoutGrid className="w-8 h-8" />
                    </div>
                </div>
                <h3 className="text-xl font-bold">Flexible Project Views</h3>
                <p className="text-sm text-muted-foreground">Visualize your workflow with Kanban boards, lists, and timelines.</p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center mb-4">
                    <div className="p-4 bg-primary/10 rounded-full text-primary">
                        <UsersRound className="w-8 h-8" />
                    </div>
                </div>
                <h3 className="text-xl font-bold">Seamless Collaboration</h3>
                <p className="text-sm text-muted-foreground">Invite team members, assign tasks, and communicate with comments.</p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center mb-4">
                    <div className="p-4 bg-primary/10 rounded-full text-primary">
                        <KanbanSquare className="w-8 h-8" />
                    </div>
                </div>
                <h3 className="text-xl font-bold">Customizable Workflows</h3>
                <p className="text-sm text-muted-foreground">Create custom roles and labels to fit your team's unique process.</p>
              </div>
            </div>
          </div>
        </section>

        {/* How it Works Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
             <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Get Started in 3 Easy Steps</h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                        Go from idea to execution in minutes.
                    </p>
                </div>
                <div className="grid gap-12 lg:grid-cols-3">
                    <div className="flex flex-col items-center text-center space-y-4">
                        <div className="p-4 bg-background rounded-full border shadow-sm">
                            <FolderPlus className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold">1. Create Your Project</h3>
                        <p className="text-muted-foreground">Start by giving your project a name and defining its goals.</p>
                    </div>
                    <div className="flex flex-col items-center text-center space-y-4">
                        <div className="p-4 bg-background rounded-full border shadow-sm">
                            <UserPlus className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold">2. Invite Your Team</h3>
                        <p className="text-muted-foreground">Bring your colleagues on board and assign roles to get started.</p>
                    </div>
                     <div className="flex flex-col items-center text-center space-y-4">
                        <div className="p-4 bg-background rounded-full border shadow-sm">
                            <GanttChartSquare className="w-10 h-10 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold">3. Track Your Progress</h3>
                        <p className="text-muted-foreground">Use the Kanban board to create tasks and move them to completion.</p>
                    </div>
                </div>
             </div>
        </section>

        {/* Testimonial Section */}
        <section className="w-full py-12 md:py-24 lg:py-32">
            <div className="container mx-auto px-4 md:px-6">
                <div className="max-w-3xl mx-auto text-center">
                    <Quote className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <blockquote className="text-xl md:text-2xl font-medium">
                        "ProjectManager has transformed how our team works. We're more organized, efficient, and our communication has never been better. It's an essential tool for any team that wants to succeed."
                    </blockquote>
                    <div className="mt-6 flex items-center justify-center gap-4">
                        <Image
                            src="https://placehold.co/40x40.png"
                            data-ai-hint="person avatar"
                            alt="Jane Doe"
                            width={40}
                            height={40}
                            className="rounded-full"
                        />
                        <div>
                            <p className="font-semibold">Jane Doe</p>
                            <p className="text-sm text-muted-foreground">CEO, Tech Innovators Inc.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        

      </main>
    </div>
  )
}
