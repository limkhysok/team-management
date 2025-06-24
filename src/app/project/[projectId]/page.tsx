'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { Project, Role } from '@/lib/types';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { UserNav } from '@/components/user-nav';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { MoreHorizontal, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function ProjectPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = (params?.projectId as string) || '';
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('MEMBER');
  const [isInviting, setIsInviting] = useState(false);

  const isOwner = user?.uid === project?.ownerId;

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

      const data: Project = await response.json();
      setProject(data);
      setEditedName(data.name);
      setEditedDescription(data.description || '');
    } catch (error: any) {
      console.error('Failed to fetch project:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message,
      });
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && projectId) {
      fetchProject();
    }
  }, [user, projectId]);

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !project) return;

    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: editedName, description: editedDescription }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update project.');
      }
      
      toast({ title: 'Success', description: 'Project updated successfully.' });
      setEditDialogOpen(false);
      fetchProject();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const handleDeleteProject = async () => {
    if (!user || !project) return;

    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete project.');
      }

      toast({ title: 'Success', description: 'Project deleted successfully.' });
      setDeleteDialogOpen(false);
      router.push('/');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !project || !inviteEmail) return;
    setIsInviting(true);
    try {
        const token = await user.getIdToken();
        const response = await fetch('/api/invitations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ projectId: project.id, email: inviteEmail, role: inviteRole }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to send invitation.');
        }

        toast({ title: 'Success', description: `Invitation sent to ${inviteEmail}.` });
        setInviteEmail('');
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setIsInviting(false);
    }
  };

  if (authLoading || loading || !project) {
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
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{project.name}</h1>
            <p className="text-muted-foreground mt-1">{project.description}</p>
          </div>
          {isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => setEditDialogOpen(true)}>
                  Edit Project
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive focus:bg-destructive/10"
                  onSelect={() => setDeleteDialogOpen(true)}
                >
                  Delete Project
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <Tabs defaultValue="boards" className="w-full">
          <TabsList className="grid w-full grid-cols-4 md:w-[500px]">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="boards">Boards</TabsTrigger>
            <TabsTrigger value="timelines">Timelines</TabsTrigger>
            <TabsTrigger value="contributors">Contributors</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Overview</h2>
              </CardHeader>
              <CardContent>
                <p>A summary of project activity will be shown here.</p>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="boards" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="flex flex-col">
                <CardHeader className="font-semibold">
                  TODO
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                  <div className="text-sm text-muted-foreground p-4 text-center h-full flex items-center justify-center">
                    No tasks yet.
                  </div>
                </CardContent>
              </Card>
              <Card className="flex flex-col">
                <CardHeader className="font-semibold">
                  IN PROGRESS
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                  <div className="text-sm text-muted-foreground p-4 text-center h-full flex items-center justify-center">
                    No tasks yet.
                  </div>
                </CardContent>
              </Card>
              <Card className="flex flex-col">
                <CardHeader className="font-semibold">
                  IN REVIEW
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                  <div className="text-sm text-muted-foreground p-4 text-center h-full flex items-center justify-center">
                    No tasks yet.
                  </div>
                </CardContent>
              </Card>
              <Card className="flex flex-col">
                <CardHeader className="font-semibold">
                  DONE
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                   <div className="text-sm text-muted-foreground p-4 text-center h-full flex items-center justify-center">
                    No tasks yet.
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value="timelines" className="mt-4">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Timelines</h2>
              </CardHeader>
              <CardContent>
                <p>An interactive project timeline will be shown here.</p>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="contributors" className="mt-4">
            <Card>
              <CardHeader>
                <h2 className="text-lg font-semibold">Project Contributors</h2>
                <p className="text-sm text-muted-foreground">Manage who has access to this project.</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-medium">Current Members</h3>
                  <ul className="space-y-4">
                    {project.members.map(member => (
                      <li key={member.userId} className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Avatar>
                              <AvatarImage src={member.photoURL || undefined} />
                              <AvatarFallback>{member.displayName?.charAt(0) || member.email?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{member.displayName || 'No Name'}</p>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                          </div>
                        </div>
                        <Badge variant="outline">{member.role}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
                {isOwner && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-medium">Invite New Contributor</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Enter an email address to send a project invitation.
                      </p>
                      <form onSubmit={handleInviteMember} className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
                          <div className="grid gap-2 flex-grow">
                              <Label htmlFor="invite-email" className="sr-only">Email</Label>
                              <Input
                                  id="invite-email"
                                  type="email"
                                  placeholder="contributor@example.com"
                                  value={inviteEmail}
                                  onChange={(e) => setInviteEmail(e.target.value)}
                                  required
                                  disabled={isInviting}
                              />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="invite-role" className="sr-only">Role</Label>
                            <Select onValueChange={(value: Role) => setInviteRole(value)} defaultValue={inviteRole} disabled={isInviting}>
                                <SelectTrigger id="invite-role" className="w-full sm:w-[120px]">
                                    <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="MEMBER">Member</SelectItem>
                                    <SelectItem value="ADMIN">Admin</SelectItem>
                                </SelectContent>
                            </Select>
                          </div>
                          <Button type="submit" disabled={isInviting}>
                            {isInviting && <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />}
                            Send Invite
                          </Button>
                      </form>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>Update the details of your project.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateProject}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              project and all of its associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProject} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
