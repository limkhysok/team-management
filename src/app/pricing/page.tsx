'use client';

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Check } from 'lucide-react'
import Link from 'next/link';

export default function PricingPage() {
  return (
    <div className="container mx-auto max-w-6xl py-12 md:py-24">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Pricing Plans</h1>
        <p className="text-muted-foreground md:text-lg mt-2">Choose the plan that's right for you.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>For individuals and small teams just getting started.</CardDescription>
            <p className="text-4xl font-bold pt-4">$0 <span className="text-lg font-normal text-muted-foreground">/ month</span></p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> 3 Projects</li>
              <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Up to 5 users</li>
              <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Kanban Boards</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" asChild>
                <Link href="/login">Get Started</Link>
            </Button>
          </CardFooter>
        </Card>
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>For growing teams that need more power and support.</CardDescription>
             <p className="text-4xl font-bold pt-4">$10 <span className="text-lg font-normal text-muted-foreground">/ month</span></p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Unlimited Projects</li>
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Up to 50 users</li>
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Kanban Boards & Timelines</li>
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Priority Support</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" asChild>
                <Link href="/login">Upgrade Now</Link>
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Enterprise</CardTitle>
            <CardDescription>For large organizations with advanced needs.</CardDescription>
             <p className="text-4xl font-bold pt-4">$100 <span className="text-lg font-normal text-muted-foreground">/ year</span></p>
          </CardHeader>
          <CardContent className="space-y-4">
             <ul className="space-y-2">
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Everything in Pro</li>
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Unlimited users</li>
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Advanced Security</li>
                <li className="flex items-center gap-2"><Check className="h-5 w-5 text-primary" /> Dedicated Account Manager</li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" asChild>
                <Link href="/login">Contact Us</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
