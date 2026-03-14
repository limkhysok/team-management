

'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { Project, Member, Task, TaskStatus, ProjectLabel, Comment, ProjectPriority, Activity } from '@/lib/types';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { AppHeader } from '@/components/app-header';
import { MoreHorizontal, Trash2, Plus, Pencil, Activity as ActivityIcon, KanbanSquare, GanttChartSquare, Users, User as UserIcon, UserCheck, Tags, Signal, List, Table2, ListChecks, CheckCircle2, Calendar as CalendarIcon, Clock, X } from 'lucide-react';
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow, subDays } from 'date-fns';
import {
  PieChart,
  Pie,
  Cell
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import type { DateRange } from 'react-day-picker';


const TaskCard = ({ task, project, onClick, onDragStart }: { task: Task; project: Project; onClick: () => void; onDragStart: (e: React.DragEvent<HTMLDivElement>) => void }) => {
  const assignee = project.members.find(m => m.userId === task.assigneeId);
  const labels = project.labels?.filter(l => task.labelIds?.includes(l.id)) || [];

  return (
    <Card 
      onClick={onClick} 
      className="cursor-grab hover:bg-card/95 active:cursor-grabbing transition-all hover:shadow-md"
      draggable
      onDragStart={onDragStart}
    >
      <CardContent className="p-3 space-y-2">
        <p className="font-semibold leading-snug">{task.title}</p>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1 flex-wrap">
            {labels.map(label => (
                <Badge key={label.id} style={{ backgroundColor: label.color, color: 'white' }} className="text-xs px-1 py-0.5 border-transparent">{label.name}</Badge>
            ))}
          </div>
          {assignee && (
             <Avatar className="h-6 w-6">
              <AvatarImage src={assignee.photoURL || undefined} />
              <AvatarFallback>{assignee.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const TimelineActivity = ({ activity, onTaskClick }: { activity: Activity, onTaskClick: (taskId: string) => void }) => {
    return (
        <div className="flex items-start gap-4">
            <Avatar className="h-9 w-9">
                <AvatarImage src={activity.userPhotoURL || undefined} />
                <AvatarFallback>{activity.userName?.charAt(0) || '?'}</AvatarFallback>
            </Avatar>
            <div className="text-sm flex-1">
                 <p className="break-words">
                    <span className="font-semibold">{activity.userName || 'A user'}</span>
                    {' '}{activity.action}{' '}
                    {activity.taskId && activity.taskTitle && (
                       <Button variant="link" className="p-0 h-auto font-normal text-left align-baseline" onClick={() => onTaskClick(activity.taskId!)}>
                          &quot;{activity.taskTitle}&quot;
                       </Button>
                    )}
                </p>
                {activity.commentContent && (
                    <blockquote className="mt-2 pl-3 border-l-2 border-border italic text-muted-foreground">
                        {activity.commentContent}
                    </blockquote>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                </p>
            </div>
        </div>
    )
}


export default function ProjectPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.projectId as string;
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  
  const [date, setDate] = useState<DateRange | undefined>({ from: subDays(new Date(), 29), to: new Date() });
  const [activitySortOrder, setActivitySortOrder] = useState<'newest' | 'oldest'>('newest');
  const [activityViewMode, setActivityViewMode] = useState<'list' | 'table'>('list');

  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<string>('MEMBER');
  const [isInviting, setIsInviting] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<Member | null>(null);


  const [newRoleName, setNewRoleName] = useState('');
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null);

  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#A78BFA');
  const [labelToDelete, setLabelToDelete] = useState<ProjectLabel | null>(null);
  const [labelToEdit, setLabelToEdit] = useState<ProjectLabel | null>(null);
  const [editedLabelName, setEditedLabelName] = useState('');
  const [editedLabelColor, setEditedLabelColor] = useState('');

  const [newPriorityName, setNewPriorityName] = useState('');
  const [priorityToDelete, setPriorityToDelete] = useState<ProjectPriority | null>(null);

  const [isCreateTaskOpen, setCreateTaskOpen] = useState(false);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [newTaskLabelIds, setNewTaskLabelIds] = useState<string[]>([]);
  const [newTaskStartDate, setNewTaskStartDate] = useState<Date | undefined>();
  const [newTaskDeadline, setNewTaskDeadline] = useState<Date | undefined>();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDeletingTask, setIsDeletingTask] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  
  const [draggedOverColumn, setDraggedOverColumn] = useState<TaskStatus | null>(null);

  const kanbanColumns: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

  const projectStats = useMemo(() => {
    if (!project || !tasks || !activities) {
        return null;
    }

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'DONE').length;
    const openTasks = totalTasks - completedTasks;
    
    const tasksByStatusForChart = kanbanColumns.map(status => ({
        status: status,
        count: tasks.filter(t => t.status === status).length,
    }));
    
    const thirtyDaysAgo = subDays(new Date(), 30).getTime();
    const recentDoneActivities = activities.filter(a => 
        a.timestamp >= thirtyDaysAgo && a.action.endsWith('to done')
    );

    const contributorCounts = recentDoneActivities.reduce((acc, activity) => {
        if (activity.creditedUserId) {
          acc[activity.creditedUserId] = (acc[activity.creditedUserId] || 0) + 1;
        }
        return acc;
    }, {} as Record<string, number>);

    const topContributors = Object.entries(contributorCounts)
        .map(([userId, count]) => {
            const member = project.members.find(m => m.userId === userId);
            return {
                userId,
                count,
                displayName: member?.displayName || 'Unknown User',
                photoURL: member?.photoURL || '',
            };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);

    return {
        totalTasks,
        completedTasks,
        openTasks,
        tasksByStatusForChart,
        topContributors
    };
  }, [project, tasks, activities, kanbanColumns]);


  const isOwner = user?.uid === project?.ownerId;

  const availableRoles = useMemo(() => {
    return project?.roles.filter(role => role !== 'OWNER') || [];
  }, [project]);
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    const initials = names.map((n) => n[0]).join('');
    return initials.toUpperCase().slice(0, 2);
  };

  const fetchProject = useCallback(async () => {
    if (!user || !projectId) return;

    setLoading(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        toast({ variant: 'destructive', title: 'Error fetching project', description: (await response.json()).error || 'Failed to fetch project' });
        router.push('/dashboard');
        return;
      };

      const data: Project = await response.json();
      setProject(data);
      setEditedName(data.name);
      setEditedDescription(data.description || '');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [user, projectId, toast, router]);

  const fetchTasks = useCallback(async () => {
    if (!user || !projectId) return;
    setLoadingTasks(true);
    try {
        const token = await user.getIdToken();
        const response = await fetch(`/api/projects/${projectId}/tasks`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
           toast({ variant: 'destructive', title: 'Error fetching tasks', description: (await response.json()).error || 'Failed to fetch tasks' });
           return;
        }
        const data = await response.json();
        setTasks(data);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error fetching tasks', description: error.message });
    } finally {
        setLoadingTasks(false);
    }
  }, [user, projectId, toast]);

  const fetchActivities = useCallback(async () => {
    if (!user || !projectId) return;
    setLoadingActivities(true);
    try {
        const token = await user.getIdToken();
        const response = await fetch(`/api/projects/${projectId}/activity`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
           toast({ variant: 'destructive', title: 'Error fetching activities', description: (await response.json()).error || 'Failed to fetch activities' });
           return;
        }
        const data = await response.json();
        setActivities(data);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error fetching activities', description: error.message });
    } finally {
        setLoadingActivities(false);
    }
  }, [user, projectId, toast]);


  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && projectId) {
      fetchProject();
      fetchTasks();
      fetchActivities();
    }
  }, [user, projectId, fetchProject, fetchTasks, fetchActivities]);

  useEffect(() => {
    if (selectedTask && tasks.length > 0) {
      const refreshedTaskInList = tasks.find(t => t.id === selectedTask.id);
      
      if (refreshedTaskInList && refreshedTaskInList.updatedAt !== selectedTask.updatedAt) {
        setSelectedTask(refreshedTaskInList);
      }
    }
  }, [tasks, selectedTask]);

  useEffect(() => {
    const fetchComments = async () => {
        if (!selectedTask || !user) return;
        setLoadingComments(true);
        setComments([]);
        try {
            const token = await user.getIdToken();
            const response = await fetch(`/api/projects/${projectId}/tasks/${selectedTask.id}/comments`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) {
                throw new Error('Failed to fetch comments');
            }
            const data = await response.json();
            setComments(data);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setLoadingComments(false);
        }
    };
    
    fetchComments();
  }, [selectedTask, user, projectId, toast]);


  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !project) return;
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: editedName, description: editedDescription }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update project.');
      }
      toast({ title: 'Success', description: 'Project updated successfully.' });
      setEditDialogOpen(false);
      await fetchProject();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    }
  };
  
  const handleDeleteProject = async () => {
    if (!user || !project) return;
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/projects/${project.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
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
        const res = await fetch('/api/invitations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ projectId: project.id, email: inviteEmail, role: inviteRole }),
        });
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error);
        }
        toast({ title: 'Success', description: `Invitation sent to ${inviteEmail}.` });
        setInviteEmail('');
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setIsInviting(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!user || !project || !memberToRemove) return;
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/project-members?projectId=${project.id}&memberId=${memberToRemove.userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove member.');
      }

      toast({ title: 'Success', description: `${memberToRemove.displayName || memberToRemove.email} has been removed from the project.` });
      await fetchProject();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setMemberToRemove(null);
    }
  };

  const handleUpdateProjectSettings = async (updateData: Partial<Project>) => {
    if (!user || !project) return false;
    try {
        const token = await user.getIdToken();
        const response = await fetch(`/api/projects/${project.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify(updateData),
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update project settings');
        }
        await fetchProject();
        return true;
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error updating project', description: error.message });
        return false;
    }
  };

  const handleAddRole = async () => {
    if (!project || !newRoleName.trim()) return;
    const upperCaseRole = newRoleName.trim().toUpperCase();
    if (project.roles.includes(upperCaseRole)) {
      toast({ variant: 'destructive', title: 'Error', description: 'This role already exists.' });
      return;
    }
    const success = await handleUpdateProjectSettings({ roles: [...project.roles, upperCaseRole] });
    if(success) {
        toast({ title: 'Success', description: 'Role added successfully.' });
        setNewRoleName('');
    }
  };

  const handleDeleteRole = async (role: string) => {
    if (!project) return;
    const success = await handleUpdateProjectSettings({ roles: project.roles.filter(r => r !== role) });
    if(success) {
        toast({ title: 'Success', description: 'Role deleted successfully.' });
        setRoleToDelete(null);
    }
  };

  const handleAddLabel = async () => {
    if (!project || !newLabelName.trim()) return;
    const upperCaseLabel = newLabelName.trim().toUpperCase();
    if (project.labels.some(l => l.name === upperCaseLabel)) {
        toast({ variant: "destructive", title: "Error", description: "This label already exists." });
        return;
    }
    const newLabel: ProjectLabel = {
        id: Math.random().toString(36).substring(2, 9),
        name: upperCaseLabel,
        color: newLabelColor
    };
    const success = await handleUpdateProjectSettings({ labels: [...(project.labels || []), newLabel] });
    if(success) {
        toast({ title: 'Success', description: 'Label added successfully.' });
        setNewLabelName('');
        setNewLabelColor('#A78BFA');
    }
  };

  const handleDeleteLabel = async (label: ProjectLabel) => {
    if (!project) return;
    const success = await handleUpdateProjectSettings({ labels: project.labels.filter(l => l.id !== label.id) });
     if(success) {
        toast({ title: 'Success', description: 'Label deleted successfully.' });
        setLabelToDelete(null);
    }
  };
  
  const handleOpenEditLabelDialog = (label: ProjectLabel) => {
    setLabelToEdit(label);
    setEditedLabelName(label.name);
    setEditedLabelColor(label.color);
  };

  const handleUpdateLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !labelToEdit || !editedLabelName.trim()) return;

    const updatedLabels = project.labels.map(l => 
      l.id === labelToEdit.id 
        ? { ...l, name: editedLabelName.trim().toUpperCase(), color: editedLabelColor }
        : l
    );
    
    const success = await handleUpdateProjectSettings({ labels: updatedLabels });
    if (success) {
      toast({ title: 'Success', description: 'Label updated successfully.' });
      setLabelToEdit(null);
    }
  };

  const handleAddPriority = async () => {
    if (!project || !newPriorityName.trim()) return;
    if (project.priorities.some(p => p.name.toLowerCase() === newPriorityName.trim().toLowerCase())) {
        toast({ variant: "destructive", title: "Error", description: "This priority already exists." });
        return;
    }
    const newPriority: ProjectPriority = {
        id: Math.random().toString(36).substring(2, 9),
        name: newPriorityName.trim(),
    };
    const success = await handleUpdateProjectSettings({ priorities: [...(project.priorities || []), newPriority] });
    if(success) {
        toast({ title: 'Success', description: 'Priority added successfully.' });
        setNewPriorityName('');
    }
  };

  const handleDeletePriority = async (priority: ProjectPriority) => {
    if (!project) return;
    const success = await handleUpdateProjectSettings({ priorities: project.priorities.filter(p => p.id !== priority.id) });
     if(success) {
        toast({ title: 'Success', description: 'Priority deleted successfully.' });
        setPriorityToDelete(null);
    }
  };

  const handleUpdateMemberRole = async (memberId: string, newRole: string) => {
    if (!user || !project) return;
    try {
      const token = await user.getIdToken();
      const response = await fetch(`/api/project-members`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ projectId: project.id, memberId: memberId, role: newRole }),
      });
       if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update member role.');
       }
       toast({ title: 'Success', description: "Member's role updated." });
       await fetchProject();
    } catch (error: any) {
       toast({ variant: 'destructive', title: 'Error updating role', description: error.message });
    }
  };

  const handleCreateTask = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !project || isCreatingTask) return;

    setIsCreatingTask(true);

    const formData = new FormData(event.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const assigneeId = formData.get('assigneeId') as string;
    const priorityId = formData.get('priorityId') as string;
    const labelIds = newTaskLabelIds;
    const startDate = newTaskStartDate ? newTaskStartDate.getTime() : undefined;
    const deadline = newTaskDeadline ? newTaskDeadline.getTime() : undefined;

    if (!title) {
        toast({ variant: 'destructive', title: 'Error', description: 'Title is required.' });
        setIsCreatingTask(false);
        return;
    }

    try {
        const token = await user.getIdToken();
        const response = await fetch(`/api/projects/${projectId}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ title, description, assigneeId, labelIds, priorityId, status: 'TODO', startDate, deadline }),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to create task.');
        }
        toast({ title: 'Success', description: 'Task created.' });
        setCreateTaskOpen(false);
        await fetchTasks();
        await fetchActivities();
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error creating task', description: error.message });
    } finally {
        setIsCreatingTask(false);
    }
  };

  const handleUpdateTask = async (taskId: string, updateData: Partial<Task>) => {
      if(!user || !project) return false;
      try {
        const token = await user.getIdToken();
        const res = await fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify(updateData),
        });
         if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error);
        }
        await fetchTasks();
        await fetchActivities(); // Refetch activities after an update
        if(selectedTask) {
          const refreshedTask = tasks.map(t => t.id === taskId ? {...t, ...updateData} : t).find(t => t.id === taskId);
          if (refreshedTask) {
              setSelectedTask(refreshedTask);
          }
        }
        return true;
      } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message || "Failed to update task." });
        return false;
      }
  };

  const handlePostComment = async () => {
    if (!user || !selectedTask || !newComment.trim()) return;
  
    const tempCommentId = Date.now().toString();
    const newCommentPayload: Comment = {
      id: tempCommentId,
      userId: user.uid,
      projectId: projectId,
      taskId: selectedTask.id,
      content: newComment,
      createdAt: Date.now(),
    };
  
    const previousComments = Array.isArray(comments) ? [...comments] : [];
    setComments([...previousComments, newCommentPayload]); // Optimistic update
    setNewComment('');
  
    try {
      const token = await user.getIdToken();
      const res = await fetch(
        `/api/projects/${projectId}/tasks/${selectedTask.id}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: newComment.trim() }),
        }
      );
  
      if (!res.ok) {
        throw new Error((await res.json()).error || 'Failed to post comment.');
      }
  
      toast({ title: 'Comment posted' });
      await fetchTasks(); // Full refresh in background to get server-generated timestamps on task
      await fetchActivities();
      // Refetch comments to get the real one from the server
      const commentsRes = await fetch(
        `/api/projects/${projectId}/tasks/${selectedTask.id}/comments`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const freshComments = await commentsRes.json();
      setComments(freshComments);
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Error', description: e.message });
      setComments(previousComments); // Revert optimistic update on failure
    }
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, status: TaskStatus) => {
      e.preventDefault();
      setDraggedOverColumn(status);
  };

  const handleDragLeave = () => {
      setDraggedOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>, newStatus: TaskStatus) => {
      e.preventDefault();
      setDraggedOverColumn(null);
      const taskId = e.dataTransfer.getData('taskId');
      if (!taskId) return;
      
      const originalTask = tasks.find(t => t.id === taskId);
      if (!originalTask || originalTask.status === newStatus) return;

      setTasks(prevTasks =>
          prevTasks.map(t =>
              t.id === taskId ? { ...t, status: newStatus } : t
          )
      );
      
      const success = await handleUpdateTask(taskId, { status: newStatus });
      
      if (!success) {
          setTasks(prevTasks => 
              prevTasks.map(t => 
                  t.id === taskId ? { ...t, status: originalTask.status } : t
              )
          );
      }
  };
  
  const handleTimelineTaskClick = (taskId: string) => {
    if (!taskId) return;
    const taskToOpen = tasks.find(t => t.id === taskId);
    if(taskToOpen) {
        setSelectedTask(taskToOpen);
    } else {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not find the selected task.' });
    }
  }

  const handleDeleteTask = async () => {
    if (!user || !taskToDelete) return;
    setIsDeletingTask(true);
    try {
        const token = await user.getIdToken();
        const res = await fetch(`/api/projects/${projectId}/tasks/${taskToDelete.id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || 'Failed to delete task.');
        }
        toast({ title: 'Success', description: `Task "${taskToDelete.title}" deleted.` });
        setTaskToDelete(null);
        setSelectedTask(null);
        await fetchTasks();
        await fetchActivities();
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error deleting task', description: error.message });
    } finally {
        setIsDeletingTask(false);
    }
  };

  
  const filteredActivities = useMemo(() => {
    const filtered = activities.filter(activity => {
        if (!date?.from) return true; // Show all if no date is selected
        const activityDate = new Date(activity.timestamp);
        
        const fromDate = new Date(date.from);
        fromDate.setHours(0, 0, 0, 0);
        if (activityDate < fromDate) return false;

        const toDate = date.to ? new Date(date.to) : new Date(date.from);
        toDate.setHours(23, 59, 59, 999);
        if (activityDate > toDate) return false;
        
        return true;
    });

    filtered.sort((a, b) => {
        if (activitySortOrder === 'newest') {
            return b.timestamp - a.timestamp;
        } else {
            return a.timestamp - b.timestamp;
        }
    });

    return filtered;
  }, [activities, date, activitySortOrder]);


  if (authLoading || loading || !project) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Icons.Spinner className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const defaultRoles: string[] = ['ADMIN', 'MEMBER'];
  const defaultLabelIds = ['bug', 'feature', 'improvement', 'design', 'documentation', 'urgent', 'question'];
  const defaultPriorityIds = ['easy', 'medium', 'hard', 'epic'];

  const chartStatusConfig = {
    TODO: { label: "To Do", color: "hsl(var(--chart-1))" },
    IN_PROGRESS: { label: "In Progress", color: "hsl(var(--chart-2))" },
    IN_REVIEW: { label: "In Review", color: "hsl(var(--chart-3))" },
    DONE: { label: "Done", color: "hsl(var(--chart-4))" },
  } as const;

  const chartConfig = {
    count: {
      label: "Tasks",
    },
    ...chartStatusConfig,
  } satisfies ChartConfig

  return (
    <>
      <AppHeader />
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
          <div className="flex items-center justify-between">
            <TabsList className="grid w-full grid-cols-4 md:w-auto md:inline-flex">
              <TabsTrigger value="overview">
                <ActivityIcon className="mr-2 h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="boards">
                <KanbanSquare className="mr-2 h-4 w-4" />
                Boards
              </TabsTrigger>
              <TabsTrigger value="timelines">
                <GanttChartSquare className="mr-2 h-4 w-4" />
                Timelines
              </TabsTrigger>
              <TabsTrigger value="contributors">
                <Users className="mr-2 h-4 w-4" />
                Contributors
              </TabsTrigger>
            </TabsList>
            <Button variant="outline" onClick={() => setCreateTaskOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Task
            </Button>
          </div>
          <TabsContent value="overview" className="mt-4">
             {!projectStats ? (
                <div className="grid gap-6">
                    <div className="grid gap-6 md:grid-cols-3">
                        <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
                        <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
                        <Card><CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
                    </div>
                    <div className="grid gap-6 md:grid-cols-3">
                        <Card className="md:col-span-2"><CardHeader><Skeleton className="h-6 w-1/4" /></CardHeader><CardContent className="flex justify-center items-center"><Skeleton className="h-48 w-48 rounded-full" /></CardContent></Card>
                        <Card><CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader><CardContent className="space-y-4"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></CardContent></Card>
                    </div>
                </div>
            ) : (
                <div className="grid gap-6">
                    <div className="grid gap-6 md:grid-cols-3">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                                <ListChecks className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{projectStats.totalTasks}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Open Tasks</CardTitle>
                                <KanbanSquare className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{projectStats.openTasks}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Completed Tasks</CardTitle>
                                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{projectStats.completedTasks}</div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        <Card className="md:col-span-2">
                            <CardHeader>
                                <CardTitle>Task Breakdown</CardTitle>
                                <CardDescription>Distribution of tasks by current status.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {projectStats.totalTasks > 0 ? (
                                    <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
                                        <PieChart>
                                            <ChartTooltip content={<ChartTooltipContent nameKey="status" />} />
                                            <Pie data={projectStats.tasksByStatusForChart} dataKey="count" nameKey="status" innerRadius={60} strokeWidth={5}>
                                              {projectStats.tasksByStatusForChart.map((entry) => (
                                                  <Cell key={entry.status} fill={chartStatusConfig[entry.status as keyof typeof chartStatusConfig].color} />
                                              ))}
                                            </Pie>
                                        </PieChart>
                                    </ChartContainer>
                                ) : (
                                    <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                                        <p>No tasks yet. Create one to see statistics.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Top Contributors</CardTitle>
                                <CardDescription>Users who completed the most tasks in the last 30 days.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {projectStats.topContributors.length > 0 ? (
                                    <ul className="space-y-4">
                                        {projectStats.topContributors.map(c => (
                                            <li key={c.userId} className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-9 w-9">
                                                        <AvatarImage src={c.photoURL} />
                                                        <AvatarFallback>{getInitials(c.displayName)}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium truncate">{c.displayName}</span>
                                                </div>
                                                <Badge variant="secondary">{c.count} tasks</Badge>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                                        <p>No completed tasks in the last 30 days.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </TabsContent>
          <TabsContent value="boards" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
              {kanbanColumns.map(status => {
                const columnTasks = tasks.filter(t => t.status === status);
                return (
                  <div key={status} className="bg-muted/50 rounded-lg flex flex-col h-full">
                    <div className="flex justify-between items-center p-4 border-b">
                      <div className="flex items-center gap-2">
                        <h2 className="font-semibold text-lg capitalize">{status.replace('_', ' ').toLowerCase()}</h2>
                        <Badge variant="secondary" className="rounded-full">{columnTasks.length}</Badge>
                      </div>
                    </div>
                    <div 
                      className={cn(
                          "flex-1 flex flex-col gap-4 p-4 min-h-[200px] transition-colors duration-300",
                          draggedOverColumn === status ? 'bg-primary/10' : ''
                      )}
                      onDragOver={(e) => handleDragOver(e, status)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, status)}
                    >
                      {loadingTasks ? (
                          <Icons.Spinner className="h-6 w-6 animate-spin self-center mt-8" />
                      ) : (
                        columnTasks.length > 0 ? (
                          columnTasks.map(task => (
                            <TaskCard 
                              key={task.id} 
                              task={task} 
                              project={project} 
                              onClick={() => setSelectedTask(tasks.find(t => t.id === task.id) || null)} 
                              onDragStart={(e) => handleDragStart(e, task.id)}
                            />
                          ))
                        ) : (
                          <div className="text-sm text-muted-foreground p-4 text-center h-full flex items-center justify-center">
                            <p>No tasks here yet.</p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </TabsContent>
          <TabsContent value="timelines" className="mt-4">
            <Card>
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                        <CardTitle>Project Timeline</CardTitle>
                        <CardDescription>A log of all recent activity in the project.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                            <Button variant={activityViewMode === 'list' ? 'secondary' : 'ghost'} size="sm" className="h-8 w-8 p-0" onClick={() => setActivityViewMode('list')} aria-label="List view">
                                <List className="h-4 w-4" />
                            </Button>
                            <Button variant={activityViewMode === 'table' ? 'secondary' : 'ghost'} size="sm" className="h-8 w-8 p-0" onClick={() => setActivityViewMode('table')} aria-label="Table view">
                                <Table2 className="h-4 w-4" />
                            </Button>
                        </div>
                         <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    id="date"
                                    variant={"outline"}
                                    className={cn(
                                        "w-full sm:w-[260px] justify-start text-left font-normal h-9",
                                        !date && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date?.from ? (
                                        date.to ? (
                                            <>
                                                {format(date.from, "LLL dd, y")} -{" "}
                                                {format(date.to, "LLL dd, y")}
                                            </>
                                        ) : (
                                            format(date.from, "LLL dd, y")
                                        )
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="end">
                                <Calendar
                                    initialFocus
                                    mode="range"
                                    defaultMonth={date?.from}
                                    selected={date}
                                    onSelect={setDate}
                                    numberOfMonths={2}
                                />
                            </PopoverContent>
                        </Popover>
                        <Select value={activitySortOrder} onValueChange={(v: 'newest' | 'oldest') => setActivitySortOrder(v)}>
                            <SelectTrigger className="w-[150px] h-9">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="newest">Newest first</SelectItem>
                                <SelectItem value="oldest">Oldest first</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent>
                    {loadingActivities ? (
                        <div className="flex justify-center py-8">
                            <Icons.Spinner className="h-6 w-6 animate-spin" />
                        </div>
                    ) : filteredActivities.length > 0 ? (
                        activityViewMode === 'list' ? (
                            <div className="space-y-6">
                                {filteredActivities.map(activity => (
                                    <TimelineActivity key={activity.id} activity={activity} onTaskClick={handleTimelineTaskClick} />
                                ))}
                            </div>
                        ) : (
                           <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead className="w-[200px]">User</TableHead>
                                  <TableHead>Action</TableHead>
                                  <TableHead>Task</TableHead>
                                  <TableHead className="text-right">Date</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {filteredActivities.map(activity => (
                                  <TableRow key={activity.id}>
                                    <TableCell>
                                      <div className="flex items-center gap-2">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={activity.userPhotoURL || undefined} />
                                            <AvatarFallback>{activity.userName?.charAt(0) || '?'}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium truncate">{activity.userName || 'A user'}</span>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      {activity.action}
                                      {activity.commentContent && <span className="text-muted-foreground italic">: &quot;{activity.commentContent}&quot;</span>}
                                    </TableCell>
                                    <TableCell>
                                      {activity.taskId && activity.taskTitle && (
                                        <Button variant="link" className="p-0 h-auto font-normal text-left" onClick={() => handleTimelineTaskClick(activity.taskId!)}>
                                          &quot;{activity.taskTitle}&quot;
                                        </Button>
                                      )}
                                    </TableCell>
                                    <TableCell className="text-right text-muted-foreground text-xs">
                                        {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                        )
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>No activity to display for this period.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="contributors" className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 items-start">
            <div className="space-y-6 lg:col-span-2 xl:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Project Members</CardTitle>
                  <CardDescription>Manage who has access to this project.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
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
                          <div className="flex items-center gap-2">
                            {isOwner && member.role !== 'OWNER' ? (
                                <Select
                                  defaultValue={member.role}
                                  onValueChange={(newRole) => handleUpdateMemberRole(member.userId, newRole)}
                                >
                                  <SelectTrigger className="w-[140px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {availableRoles.map(role => (
                                      <SelectItem key={role} value={role}>{role}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Badge variant="outline">{member.role}</Badge>
                            )}
                            {isOwner && user && member.userId !== user.uid && (
                                <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive hover:text-destructive" onClick={() => setMemberToRemove(member)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {isOwner && (
                    <>
                      <Separator />
                      <div>
                        <h3 className="font-medium text-lg">Invite New Contributor</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Enter an email address to send a project invitation.
                        </p>
                        <form onSubmit={handleInviteMember} className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
                            <div className="grid gap-2 flex-grow">
                                <Label htmlFor="invite-email" className="sr-only">Email</Label>
                                <Input id="invite-email" type="email" placeholder="contributor@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required disabled={isInviting}/>
                            </div>
                            <div className="grid gap-2">
                              <Label htmlFor="invite-role" className="sr-only">Role</Label>
                              <Select onValueChange={(value: string) => setInviteRole(value)} defaultValue={inviteRole} disabled={isInviting}>
                                  <SelectTrigger id="invite-role" className="w-full sm:w-[140px]"><SelectValue placeholder="Select role" /></SelectTrigger>
                                  <SelectContent>
                                      {availableRoles.map(role => (<SelectItem key={role} value={role}>{role}</SelectItem>))}
                                  </SelectContent>
                              </Select>
                            </div>
                            <Button type="submit" disabled={isInviting}>
                              {isInviting && <Icons.Spinner className="mr-2 h-4 w-4 animate-spin" />} Send Invite
                            </Button>
                        </form>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
               <Card>
                  <CardHeader><CardTitle>Priority Management</CardTitle><CardDescription>Define custom priorities for tasks.</CardDescription></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {(project.priorities || []).length > 0 ? (
                        project.priorities.map(priority => (
                          <div key={priority.id} className="flex items-center justify-between rounded-lg border p-3">
                            <span className="font-medium">{priority.name}</span>
                            {!defaultPriorityIds.includes(priority.id) && (
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setPriorityToDelete(priority)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center p-2">No priorities created yet.</p>
                      )}
                    </div>
                    <Separator />
                     <div className="flex items-center gap-2">
                        <Input placeholder="New Priority Name" value={newPriorityName} onChange={(e) => setNewPriorityName(e.target.value)} />
                        <Button onClick={handleAddPriority}>Add Priority</Button>
                      </div>
                  </CardContent>
                </Card>
            </div>
            
            {isOwner && (
              <div className="space-y-6 lg:col-span-1 xl:col-span-2">
                <Card>
                  <CardHeader><CardTitle>Role Management</CardTitle><CardDescription>Define custom roles for this project.</CardDescription></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {project.roles.filter(r => r !== 'OWNER').map(role => (
                        <div key={role} className="flex items-center justify-between rounded-lg border p-3">
                          <span className="font-medium">{role}</span>
                          {!defaultRoles.includes(role) && (
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setRoleToDelete(role)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <Separator />
                     <div className="flex items-center gap-2">
                        <Input placeholder="New Role Name" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} />
                        <Button onClick={handleAddRole}>Add Role</Button>
                      </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Label Management</CardTitle><CardDescription>Create and manage custom labels for tasks.</CardDescription></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {(project.labels || []).length > 0 ? (
                        project.labels.map(label => (
                          <div key={label.id} className="flex items-center justify-between rounded-lg border p-3">
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 rounded-full" style={{backgroundColor: label.color}} />
                              <span className="font-medium">{label.name}</span>
                            </div>
                            {!defaultLabelIds.includes(label.id) && (
                              <div className="flex items-center">
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleOpenEditLabelDialog(label)}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setLabelToDelete(label)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center p-2">No custom labels created yet.</p>
                      )}
                    </div>
                    <Separator />
                     <div className="flex items-center gap-2">
                        <Input placeholder="New Label Name" value={newLabelName} onChange={(e) => setNewLabelName(e.target.value)} className="flex-grow" />
                        <Input type="color" value={newLabelColor} onChange={(e) => setNewLabelColor(e.target.value)} className="p-1 h-10 w-12 rounded-md" />
                        <Button onClick={handleAddLabel}>Add Label</Button>
                      </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Dialogs */}
      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Project</DialogTitle><DialogDescription>Update the details of your project.</DialogDescription></DialogHeader>
          <form onSubmit={handleUpdateProject}><div className="grid gap-4 py-4"><div className="grid grid-cols-4 items-center gap-4"><Label htmlFor="name" className="text-right">Name</Label><Input id="name" value={editedName} onChange={(e) => setEditedName(e.target.value)} className="col-span-3"/></div><div className="grid grid-cols-4 items-start gap-4"><Label htmlFor="description" className="text-right pt-2">Description</Label><Textarea id="description" value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} className="col-span-3"/></div></div><DialogFooter><DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose><Button type="submit">Save Changes</Button></DialogFooter></form>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. This will permanently delete your project and all of its associated data.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteProject} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!roleToDelete} onOpenChange={(open) => !open && setRoleToDelete(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete Role?</AlertDialogTitle><AlertDialogDescription>Are you sure you want to delete the "{roleToDelete}" role? This cannot be undone. Any members with this role will need to be reassigned.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel onClick={() => setRoleToDelete(null)}>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteRole(roleToDelete!)} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
      
      <AlertDialog open={!!labelToDelete} onOpenChange={(open) => !open && setLabelToDelete(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete Label?</AlertDialogTitle><AlertDialogDescription>Are you sure you want to delete the "{labelToDelete?.name}" label? This cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel onClick={() => setLabelToDelete(null)}>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteLabel(labelToDelete!)} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>

       <AlertDialog open={!!priorityToDelete} onOpenChange={(open) => !open && setPriorityToDelete(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete Priority?</AlertDialogTitle><AlertDialogDescription>Are you sure you want to delete the "{priorityToDelete?.name}" priority? This cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel onClick={() => setPriorityToDelete(null)}>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeletePriority(priorityToDelete!)} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
      
      <AlertDialog open={!!memberToRemove} onOpenChange={(open) => !open && setMemberToRemove(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Remove Member?</AlertDialogTitle>
                <AlertDialogDescription>
                    Are you sure you want to remove <span className="font-semibold">{memberToRemove?.displayName || memberToRemove?.email}</span> from the project? They will lose all access.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setMemberToRemove(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRemoveMember} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Remove</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>

      <Dialog open={!!labelToEdit} onOpenChange={(open) => !open && setLabelToEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Label</DialogTitle>
            <DialogDescription>Update the name and color of your label.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateLabel}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="label-name" className="text-right">Name</Label>
                <Input id="label-name" value={editedLabelName} onChange={(e) => setEditedLabelName(e.target.value)} className="col-span-3"/>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="label-color" className="text-right">Color</Label>
                <Input id="label-color" type="color" value={editedLabelColor} onChange={(e) => setEditedLabelColor(e.target.value)} className="col-span-3 p-1 h-10 rounded-md"/>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateTaskOpen} onOpenChange={(open) => {
        if (!open) {
          setNewTaskLabelIds([]);
          setNewTaskStartDate(undefined);
          setNewTaskDeadline(undefined);
        }
        setCreateTaskOpen(open);
      }}>
        <DialogContent>
            <DialogHeader><DialogTitle>Create New Task</DialogTitle><DialogDescription>Fill out the details for the new task.</DialogDescription></DialogHeader>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="title">Title</Label><Input id="title" name="title" required /></div>
              <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" /></div>
              <div className="space-y-2"><Label htmlFor="assigneeId">Assignee</Label>
                <Select name="assigneeId"><SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                  <SelectContent>{project.members.map(m => (<SelectItem key={m.userId} value={m.userId}>{m.displayName || m.email}</SelectItem>))}</SelectContent>
                </Select>
              </div>
               <div className="space-y-2"><Label htmlFor="priorityId">Priority</Label>
                <Select name="priorityId"><SelectTrigger><SelectValue placeholder="No priority" /></SelectTrigger>
                  <SelectContent>
                    {project.priorities.map(p => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              {(project.labels || []).length > 0 && (
                <div className="space-y-2">
                    <Label>Labels</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full justify-start text-left font-normal" type="button">
                                <div className="flex gap-1 flex-wrap">
                                    {newTaskLabelIds.length > 0 ? (
                                        project.labels
                                            .filter(l => newTaskLabelIds.includes(l.id))
                                            .map(label => (
                                                <Badge key={label.id} style={{ backgroundColor: label.color, color: 'white' }} className="border-transparent">
                                                    {label.name}
                                                </Badge>
                                            ))
                                    ) : (
                                        <span>Select labels...</span>
                                    )}
                                </div>
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <div className="p-2 space-y-1">
                                {(project.labels || []).map(label => {
                                    const isChecked = newTaskLabelIds.includes(label.id);
                                    const handleClick = () => {
                                      setNewTaskLabelIds(prev =>
                                          isChecked
                                              ? prev.filter(id => id !== label.id)
                                              : [...prev, label.id]
                                      );
                                    };
                                    return (
                                        <div
                                            key={label.id}
                                            className="flex items-center gap-2 p-2 rounded-md hover:bg-accent cursor-pointer w-full justify-start font-normal h-auto"
                                            onClick={handleClick}
                                            role="menuitemcheckbox"
                                            aria-checked={isChecked}
                                            onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') handleClick() }}
                                            tabIndex={0}
                                        >
                                            <Checkbox
                                                id={`create-label-${label.id}`}
                                                checked={isChecked}
                                                className="pointer-events-none"
                                            />
                                            <Label htmlFor={`create-label-${label.id}`} className="font-normal flex items-center gap-2 cursor-pointer w-full">
                                                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: label.color }} />
                                                {label.name}
                                            </Label>
                                        </div>
                                    );
                                })}
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>
              )}
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !newTaskStartDate && "text-muted-foreground")} type="button">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {newTaskStartDate ? format(newTaskStartDate, "LLL dd, y") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={newTaskStartDate} onSelect={setNewTaskStartDate} initialFocus /></PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Deadline</Label>
                     <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !newTaskDeadline && "text-muted-foreground")} type="button">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {newTaskDeadline ? format(newTaskDeadline, "LLL dd, y") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={newTaskDeadline} onSelect={setNewTaskDeadline} initialFocus /></PopoverContent>
                    </Popover>
                  </div>
                </div>
              <DialogFooter>
                  <DialogClose asChild><Button type="button" variant="secondary" disabled={isCreatingTask}>Cancel</Button></DialogClose>
                  <Button type="submit" disabled={isCreatingTask}>
                    {isCreatingTask && <Icons.Spinner className="mr-2 h-4 w-4 animate-spin" />}
                    Create Task
                  </Button>
              </DialogFooter>
            </form>
        </DialogContent>
      </Dialog>
      
      <Dialog open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0">
          {selectedTask && (() => {
            const reporter = project.members.find(m => m.userId === selectedTask.reporterId);
            const selectedLabels = project.labels?.filter(l => selectedTask.labelIds?.includes(l.id)) || [];
            const canDeleteTask = isOwner || (user && user.uid === selectedTask.reporterId);
            
            return (
              <>
                <DialogHeader className="p-6 pb-4 flex flex-row items-start justify-between">
                  <div>
                    <DialogTitle className="text-2xl">{selectedTask.title}</DialogTitle>
                     <DialogDescription className="mt-2">
                        View and manage the details of this task.
                     </DialogDescription>
                  </div>
                   {canDeleteTask && (
                     <Button variant="outline" size="sm" onClick={() => {
                        setTaskToDelete(selectedTask);
                        setSelectedTask(null);
                     }} disabled={isDeletingTask}>
                       <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                       <span className="text-destructive">Delete Task</span>
                     </Button>
                   )}
                </DialogHeader>

                <div className="grid md:grid-cols-3 gap-6 flex-1 min-h-0 px-6 pb-6">
                  {/* Main content column */}
                  <div className="md:col-span-2 flex flex-col min-h-0">
                    <div className="space-y-6 flex-1 overflow-y-auto pr-2 -mr-2">
                      <div>
                        <h3 className="font-semibold mb-2 text-muted-foreground">Description</h3>
                        <div className="text-sm prose prose-sm dark:prose-invert max-w-none text-foreground/80">
                            {selectedTask.description ? (
                                <p className="whitespace-pre-wrap">{selectedTask.description}</p>
                            ) : (
                                <p className="italic text-muted-foreground">No description provided.</p>
                            )}
                        </div>
                      </div>
                      
                      <Separator />

                      <div>
                        <h3 className="font-semibold mb-4 text-muted-foreground">Comments</h3>
                        <div className="space-y-6">
                            {loadingComments ? (
                                <div className="flex items-center gap-3">
                                    <Skeleton className="h-8 w-8 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-1/4" />
                                        <Skeleton className="h-4 w-3/4" />
                                    </div>
                                </div>
                            ) : comments.length > 0 ? (
                                comments.map(comment => {
                                    const commenter = project.members.find(m => m.userId === comment.userId);
                                    return (
                                        <div key={comment.id} className="flex items-start gap-3">
                                            <Avatar className="h-8 w-8"><AvatarImage src={commenter?.photoURL || ''} /><AvatarFallback>{getInitials(commenter?.displayName)}</AvatarFallback></Avatar>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-sm">{commenter?.displayName || 'Unknown User'}</p>
                                                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</p>
                                                </div>
                                                <div className="mt-1 text-sm text-foreground/90">
                                                    <p className="whitespace-pre-wrap">{comment.content}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            ) : (
                                <p className="text-sm text-muted-foreground">No comments yet.</p>
                            )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto pt-4 border-t">
                       {user && (
                         <div className="flex items-start gap-3">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={user.photoURL || ''} />
                                <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <Textarea value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Add a comment..." className="min-h-[60px]" />
                                <div className="flex justify-end mt-2">
                                    <Button onClick={handlePostComment} disabled={!newComment.trim()}>Comment</Button>
                                </div>
                            </div>
                         </div>
                       )}
                    </div>
                  </div>

                  {/* Details sidebar */}
                  <div className="md:col-span-1 space-y-2 border-l -ml-3 pl-6 py-1 overflow-y-auto">
                      <div className="flex flex-col gap-2 py-3 border-b">
                        <span className="text-sm text-muted-foreground font-medium flex items-center gap-2"><ActivityIcon className="h-4 w-4"/>Status</span>
                        <Select value={selectedTask.status} onValueChange={(v: TaskStatus) => handleUpdateTask(selectedTask.id, {status: v})}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue/></SelectTrigger>
                            <SelectContent>{kanbanColumns.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace('_', ' ').toLowerCase()}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-2 py-3 border-b">
                          <span className="text-sm text-muted-foreground font-medium flex items-center gap-2"><UserCheck className="h-4 w-4"/>Assignee</span>
                           <Select
                                value={selectedTask.assigneeId || 'UNASSIGNED-VALUE'}
                                onValueChange={(v) => {
                                    const newAssigneeId = v === 'UNASSIGNED-VALUE' ? null : v;
                                    handleUpdateTask(selectedTask.id, { assigneeId: newAssigneeId });
                                    setSelectedTask(prev => prev ? { ...prev, assigneeId: newAssigneeId } : null);
                                }}
                            >
                                <SelectTrigger className="h-8 text-sm">
                                    <SelectValue placeholder="Unassigned">
                                        {selectedTask.assigneeId ? (project.members.find(m => m.userId === selectedTask.assigneeId)?.displayName || 'Unassigned') : 'Unassigned'}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                <SelectItem value="UNASSIGNED-VALUE">Unassigned</SelectItem>
                                {project.members.map(m => (<SelectItem key={m.userId} value={m.userId}>{m.displayName || m.email}</SelectItem>))}
                                </SelectContent>
                            </Select>
                      </div>

                      <div className="flex flex-col gap-2 py-3 border-b">
                          <span className="text-sm text-muted-foreground font-medium flex items-center gap-2"><Signal className="h-4 w-4"/>Priority</span>
                           <Select
                                value={selectedTask.priorityId || 'NO-PRIORITY-VALUE'}
                                onValueChange={(v) => {
                                    const newPriorityId = v === 'NO-PRIORITY-VALUE' ? null : v;
                                    handleUpdateTask(selectedTask.id, { priorityId: newPriorityId });
                                    setSelectedTask(prev => prev ? { ...prev, priorityId: newPriorityId } : null);
                                }}
                            >
                                <SelectTrigger className="h-8 text-sm">
                                    <SelectValue placeholder="No priority">
                                        {(selectedTask.priorityId && project.priorities.find(p => p.id === selectedTask.priorityId)?.name) || 'No priority'}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                <SelectItem value="NO-PRIORITY-VALUE">No priority</SelectItem>
                                {project.priorities.map(p => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                                </SelectContent>
                            </Select>
                      </div>

                       <div className="flex flex-col gap-2 py-3 border-b">
                          <span className="text-sm text-muted-foreground font-medium flex items-center gap-2"><Clock className="h-4 w-4"/>Dates</span>
                          <div className="text-sm space-y-1">
                              <p><span className="font-medium w-20 inline-block">Start:</span> {selectedTask.startDate ? format(new Date(selectedTask.startDate), 'MMM d, yyyy') : <span className="text-muted-foreground italic">Not set</span>}</p>
                              <p><span className="font-medium w-20 inline-block">Deadline:</span> {selectedTask.deadline ? format(new Date(selectedTask.deadline), 'MMM d, yyyy') : <span className="text-muted-foreground italic">Not set</span>}</p>
                          </div>
                      </div>

                      {reporter && (
                        <div className="flex flex-col gap-2 py-3 border-b">
                            <span className="text-sm text-muted-foreground font-medium flex items-center gap-2"><UserIcon className="h-4 w-4"/>Reporter</span>
                            <span className="text-sm font-medium">{reporter.displayName}</span>
                        </div>
                      )}
                      
                      {(project.labels || []).length > 0 && (
                          <div className="py-3">
                              <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm text-muted-foreground font-medium flex items-center gap-2"><Tags className="h-4 w-4"/>Labels</span>
                                  <Popover>
                                      <PopoverTrigger asChild>
                                          <Button variant="ghost" size="icon" className="h-7 w-7"><Pencil className="h-4 w-4"/></Button>
                                      </PopoverTrigger>
                                      <PopoverContent className="w-auto p-4 space-y-2">
                                          {(project.labels || []).map(label => (
                                              <div key={label.id} className="flex items-center gap-2">
                                                  <Checkbox 
                                                      id={`detail-label-${label.id}`} 
                                                      checked={selectedTask.labelIds?.includes(label.id)}
                                                      onCheckedChange={(checked) => {
                                                          const newLabelIds = checked 
                                                              ? [...(selectedTask.labelIds || []), label.id]
                                                              : (selectedTask.labelIds || []).filter(id => id !== label.id);
                                                          handleUpdateTask(selectedTask.id, {labelIds: newLabelIds});
                                                          setSelectedTask(prev => prev ? {...prev, labelIds: newLabelIds} : null);
                                                      }}
                                                  />
                                                  <Label htmlFor={`detail-label-${label.id}`} className="font-normal flex items-center gap-2 cursor-pointer">
                                                      <div className="h-3 w-3 rounded-full" style={{backgroundColor: label.color}} />
                                                      {label.name}
                                                  </Label>
                                              </div>
                                          ))}
                                      </PopoverContent>
                                  </Popover>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                  {selectedLabels.length > 0 ? selectedLabels.map(label => (
                                      <Badge key={label.id} style={{ backgroundColor: label.color, color: 'white' }} className="text-xs px-1 py-0.5 border-transparent">{label.name}</Badge>
                                  )) : <span className="text-xs text-muted-foreground italic">None</span>}
                              </div>
                          </div>
                      )}
                  </div>

                </div>
              </>
            )
          })()}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!taskToDelete} onOpenChange={(open) => !open && setTaskToDelete(null)}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Delete Task?</AlertDialogTitle>
                <AlertDialogDescription>
                    Are you sure you want to delete the task &quot;<span className="font-semibold">{taskToDelete?.title}</span>&quot;? This action cannot be undone and will remove all associated comments and activity logs.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setTaskToDelete(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteTask} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground" disabled={isDeletingTask}>
                  {isDeletingTask && <Icons.Spinner className="mr-2 h-4 w-4 animate-spin" />}
                  Delete
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>

    </>
  );
}
