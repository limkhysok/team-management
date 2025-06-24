'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { UserNav } from '@/components/user-nav';
import { Icons } from '@/components/icons';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { generateGreeting } from '@/ai/flows/greeting-flow';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [greeting, setGreeting] = useState('');
  const [isLoadingGreeting, setIsLoadingGreeting] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.displayName) {
      setIsLoadingGreeting(true);
      generateGreeting({ name: user.displayName })
        .then(setGreeting)
        .catch(err => {
          console.error("Failed to generate greeting:", err);
          // Set a fallback greeting
          setGreeting(`Welcome back, ${user.displayName}!`);
        })
        .finally(() => setIsLoadingGreeting(false));
    } else if (user) {
        setGreeting('Welcome to your Dashboard!');
        setIsLoadingGreeting(false);
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Icons.spinner className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 z-40">
        <SidebarTrigger className="md:hidden" />
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                <Bell className="h-4 w-4" />
                <span className="sr-only">View notifications</span>
            </Button>
            <UserNav />
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
              <div className="flex flex-col items-center gap-1 text-center">
                  <h3 className="text-2xl font-bold tracking-tight">
                    {isLoadingGreeting ? 'Generating a welcome message...' : greeting}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                      Select a project from the sidebar to get started, or create a new one.
                  </p>
              </div>
          </div>
      </main>
    </>
  );
}
