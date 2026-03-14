'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Github, Linkedin, Twitter, Users, Lightbulb, HeartHandshake } from 'lucide-react';
import Image from 'next/image';

const teamMembers = [
  {
    name: 'Limkhi',
    role: 'Founder & CEO',
    avatarUrl: 'https://i.pinimg.com/736x/58/33/a0/5833a0bb4848a01d10e7037a216696a7.jpg',
    dataAiHint: 'person avatar',
    social: {
      github: 'https://github.com/soklimkhy',
    },
  },
];

const values = [
    {
        icon: <Users className="h-10 w-10 text-primary" />,
        title: 'Collaboration',
        description: 'We believe teamwork makes the dream work. Our platform is built to foster seamless communication and cooperation.'
    },
    {
        icon: <Lightbulb className="h-10 w-10 text-primary" />,
        title: 'Innovation',
        description: 'We are constantly pushing the boundaries of what\'s possible in project management to bring you cutting-edge features.'
    },
    {
        icon: <HeartHandshake className="h-10 w-10 text-primary" />,
        title: 'Customer-Centric',
        description: 'You are at the heart of everything we do. We listen to your feedback to continuously improve our product.'
    }
]

export default function AboutPage() {
  return (
    <div className="bg-background text-foreground">
      <main className="container mx-auto px-4 md:px-6 py-12 md:py-24">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl mb-4">
            About ProjectManager
          </h1>
          <p className="max-w-3xl mx-auto text-muted-foreground md:text-xl">
            We are a passionate team dedicated to building the future of project management, helping teams like yours achieve their best work.
          </p>
        </section>

        {/* Mission Section */}
        <section className="mb-24">
          <div className="space-y-4 max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight">Our Mission</h2>
            <p className="text-muted-foreground text-lg">
              Our mission is to empower teams to plan, collaborate, and deliver projects of all sizes with clarity and efficiency. We aim to replace the chaos of scattered tools with a single, intuitive platform where great ideas turn into amazing realities. We're driven by the belief that the right tools can unlock a team's full potential.
            </p>
          </div>
        </section>

        {/* Our Values Section */}
        <section className="text-center mb-24">
             <h2 className="text-3xl font-bold tracking-tight mb-12">Our Core Values</h2>
             <div className="grid md:grid-cols-3 gap-8">
                {values.map((value, index) => (
                    <div key={index} className="flex flex-col items-center p-6 border rounded-lg shadow-sm bg-card">
                        <div className="mb-4 p-4 bg-primary/10 rounded-full">{value.icon}</div>
                        <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                        <p className="text-muted-foreground text-center">{value.description}</p>
                    </div>
                ))}
             </div>
        </section>

        {/* Team Section */}
        <section className="text-center mb-24">
          <h2 className="text-3xl font-bold tracking-tight mb-12">Meet Our Final Boss</h2>
          <div className="flex justify-center">
            {teamMembers.map((member) => (
              <Card key={member.name} className="text-center w-full max-w-sm">
                <CardContent className="pt-6">
                  <Avatar className="w-24 h-24 mx-auto mb-4">
                    <AvatarImage src={member.avatarUrl} alt={member.name} />
                    <AvatarFallback>{member.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-semibold">{member.name}</h3>
                  <p className="text-primary">{member.role}</p>
                  <div className="flex justify-center gap-4 mt-4 text-muted-foreground">
                    <a href={member.social.github} target="_blank" rel="noopener noreferrer" className="hover:text-primary"><Github className="h-5 w-5" /></a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Open Source Section */}
        <section className="text-center mb-24">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Proudly Open Source</h2>
          <p className="max-w-3xl mx-auto text-muted-foreground md:text-lg mb-6">
            This project is open source and available on GitHub. We believe in the power of community and welcome contributions. Feel free to explore the code, report issues, or submit pull requests.
          </p>
          <Button size="lg" asChild>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">
              <Github className="mr-2 h-5 w-5" />
              View on GitHub
            </a>
          </Button>
        </section>

        {/* Join Us Section */}
        <section className="text-center bg-muted/50 rounded-lg p-8 md:p-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Join Our Journey</h2>
            <p className="max-w-2xl mx-auto text-muted-foreground md:text-lg mb-6">
                We're always looking for passionate people to join our team and help us build the best project management tool on the market.
            </p>
            <div className="flex justify-center gap-4">
                <Button size="lg" asChild>
                    <a href="mailto:soklimkhy@gmail.com">Contact Us</a>
                </Button>
                 <Button size="lg" variant="outline" asChild>
                    <a href="#">View Open Positions</a>
                </Button>
            </div>
        </section>
      </main>
    </div>
  );
}
