
'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import type { Project } from '@/lib/types';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Icons } from '@/components/icons';
import { Plus } from 'lucide-react';
import { Textarea } from './ui/textarea';

export function ProjectSidebar() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const pathname = usePathname();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isCreateProjectOpen, setCreateProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');

  const fetchProjects = async () => {
    if (!user) return;
    setIsLoadingProjects(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/projects', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch projects');
      }
      const data = await response.json();
      setProjects(data);
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error fetching projects',
        description: error.message || 'Could not load your projects. Please try again.',
      });
    } finally {
      setIsLoadingProjects(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProjects();
    } else if (!authLoading) {
      setProjects([]);
      setIsLoadingProjects(false);
    }
  }, [user, authLoading]);

  // Refetch projects when navigating to a new project page or back to dashboard
  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [pathname, user]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newProjectName.trim()) return;

    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newProjectName, description: newProjectDescription }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create project');
      }

      toast({
        title: 'Project Created',
        description: `"${newProjectName}" has been successfully created.`,
      });
      setNewProjectName('');
      setNewProjectDescription('');
      setCreateProjectOpen(false);
      fetchProjects(); // Refresh project list
    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Could not create project.',
      });
    }
  };
  
  const ownedProjects = projects.filter((p) => p.ownerId === user?.uid);
  const contributedProjects = projects.filter((p) => p.ownerId !== user?.uid);
  const isLoading = authLoading || isLoadingProjects;

  const renderProjectList = (projectList: Project[], emptyMessage: string): ReactNode => {
    if (isLoading) {
      return (
        <div className="space-y-2 px-2">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      );
    }
    if (projectList.length > 0) {
      return projectList.map((project) => (
        <SidebarMenuItem key={project.id}>
          <SidebarMenuButton asChild isActive={pathname === `/project/${project.id}`}>
            <Link href={`/project/${project.id}`}>
              {project.name}
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ));
    }
    return (
      <div className="text-center py-4 px-2 text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  };


  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Icons.Logo className="h-6 w-6" />
          <span className="font-bold text-lg">ProjectManager</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between">
            <span>My Projects</span>
            <Dialog open={isCreateProjectOpen} onOpenChange={setCreateProjectOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <Plus className="h-4 w-4" />
                  <span className="sr-only">Create Project</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create a new project</DialogTitle>
                  <DialogDescription>Give your new project a name and description to get started.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateProject}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">
                        Name
                      </Label>
                      <Input
                        id="name"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        className="col-span-3"
                        placeholder="My awesome project"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-start gap-4">
                      <Label htmlFor="description" className="text-right pt-2">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={newProjectDescription}
                        onChange={(e) => setNewProjectDescription(e.target.value)}
                        className="col-span-3"
                        placeholder="A short description of your project."
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" variant="secondary">
                        Cancel
                      </Button>
                    </DialogClose>
                    <Button type="submit">Create</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </SidebarGroupLabel>
          <SidebarMenu>
            {renderProjectList(ownedProjects, "No projects yet. Create one to get started.")}
          </SidebarMenu>
        </SidebarGroup>
        
        <SidebarSeparator />

        <SidebarGroup>
            <SidebarGroupLabel>
                <span>Contributed Projects</span>
            </SidebarGroupLabel>
            <SidebarMenu>
              {renderProjectList(contributedProjects, "No contributed projects yet.")}
            </SidebarMenu>
        </SidebarGroup>

      </SidebarContent>
    </Sidebar>
  );
}
