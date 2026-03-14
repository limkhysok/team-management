'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, X } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function PricingPage() {
  return (
    <div className="bg-background text-foreground">
        <main className="container mx-auto px-4 md:px-6 py-12 md:py-24">
            <section className="text-center mb-16">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl mb-4">
                    Simple, Transparent Pricing
                </h1>
                <p className="max-w-2xl mx-auto text-muted-foreground md:text-xl">
                    Choose the plan that's right for your team. No hidden fees, no surprises.
                </p>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
                {/* Free Plan */}
                <Card className="flex flex-col rounded-lg shadow-sm">
                    <CardHeader className="p-6">
                        <CardTitle className="text-2xl">Free</CardTitle>
                        <CardDescription>For individuals and small teams just getting started.</CardDescription>
                        <div className="mt-4">
                            <span className="text-4xl font-bold">$0</span>
                            <span className="ml-2 text-muted-foreground">/ month</span>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow p-6 pt-0 space-y-4">
                        <ul className="space-y-3">
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> 3 Projects</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Up to 5 users</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Kanban Boards</li>
                            <li className="flex items-center gap-3 text-muted-foreground/70"><X className="h-5 w-5" /> Timelines</li>
                            <li className="flex items-center gap-3 text-muted-foreground/70"><X className="h-5 w-5" /> Priority Support</li>
                        </ul>
                    </CardContent>
                    <CardFooter className="p-6 pt-0">
                        <Button className="w-full" asChild>
                            <Link href="/login">Get Started</Link>
                        </Button>
                    </CardFooter>
                </Card>

                {/* Pro Plan */}
                <Card className="flex flex-col border-2 border-primary shadow-lg">
                    <CardHeader className="p-6">
                        <div className="flex justify-between items-start">
                            <CardTitle className="text-2xl">Pro</CardTitle>
                            <Badge>Most Popular</Badge>
                        </div>
                        <CardDescription>For growing teams that need more power and support.</CardDescription>
                        <div className="mt-4">
                             <span className="text-4xl font-bold">$10</span>
                             <span className="ml-2 text-muted-foreground">/ month</span>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow p-6 pt-0 space-y-4">
                        <ul className="space-y-3">
                           <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Unlimited Projects</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Up to 50 users</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Kanban Boards</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Timelines</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Priority Support</li>
                        </ul>
                    </CardContent>
                    <CardFooter className="p-6 pt-0">
                        <Button className="w-full" asChild>
                            <Link href="/login">Upgrade Now</Link>
                        </Button>
                    </CardFooter>
                </Card>

                {/* Enterprise Plan */}
                <Card className="flex flex-col rounded-lg shadow-sm">
                    <CardHeader className="p-6">
                        <CardTitle className="text-2xl">Enterprise</CardTitle>
                        <CardDescription>For large organizations with advanced needs.</CardDescription>
                        <div className="mt-4">
                            <span className="text-4xl font-bold">Custom</span>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow p-6 pt-0 space-y-4">
                         <p className="text-muted-foreground">Everything in Pro, plus:</p>
                         <ul className="space-y-3">
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Unlimited users</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Advanced Security & SSO</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Dedicated Account Manager</li>
                            <li className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /> Service Level Agreement</li>
                         </ul>
                    </CardContent>
                    <CardFooter className="p-6 pt-0">
                        <Button variant="outline" className="w-full" asChild>
                           <a href="mailto:soklimkhy@gmail.com">Contact Sales</a>
                        </Button>
                    </CardFooter>
                </Card>
            </section>
        </main>
    </div>
  )
}