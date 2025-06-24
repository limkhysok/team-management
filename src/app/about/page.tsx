'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Github, Mail, Phone } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-4xl py-12 md:py-24">
      <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-8 text-center">About Us</h1>
      <p className="text-muted-foreground md:text-lg mb-12 text-center">
        We are dedicated to creating the best project management experience.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Mail className="h-6 w-6 text-muted-foreground" />
            <a href="mailto:soklimkhy@gmail.com" className="text-lg hover:underline">soklimkhy@gmail.com</a>
          </div>
          <div className="flex items-center gap-4">
            <Phone className="h-6 w-6 text-muted-foreground" />
            <span className="text-lg">+1 (234) 567-890</span>
          </div>
          <div className="flex items-center gap-4">
            <Github className="h-6 w-6 text-muted-foreground" />
            <a href="#" className="text-lg hover:underline">GitHub Project (Open Source)</a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
