'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { Project } from '@/lib/types';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { UserNav } from '@/components/user-nav';
import { ProjectSidebar } from '@/components/project-sidebar';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';


export default function ProjectPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.projectId as string;
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchProject = async () => {
      if (!user || !projectId) return;

      setLoading(true);
      try {
        const token = await user.getIdToken();
        const response = await fetch(`/api/projects/${projectId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch project details');
        }

        const data = await response.json();
        setProject(data);
      } catch (error: any) {
        console.error('Failed to fetch project:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message,
        });
        router.push('/'); // Redirect to dashboard if project fetch fails
      } finally {
        setLoading(false);
      }
    };

    if (user && projectId) {
      fetchProject();
    }
  }, [user, projectId, toast, router]);

  if (authLoading || loading || !project) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Icons.spinner className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      <ProjectSidebar />
      <SidebarInset>
        <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 z-40">
          <SidebarTrigger className="md:hidden" />
          <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <div className="ml-auto flex-1 sm:flex-initial"></div>
            <UserNav />
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-semibold">{project.name}</h1>
          </div>

          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
              <div className="flex flex-col items-center gap-1 text-center">
                  <h3 className="text-2xl font-bold tracking-tight">Task board coming soon!</h3>
                  <p className="text-sm text-muted-foreground">
                      You will be able to manage your project tasks here.
                  </p>
              </div>
          </div>
        </main>
      </SidebarInset>
    </div>
  );
}
