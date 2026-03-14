'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import type { Invitation } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Bell, Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Icons } from './icons';
import { usePathname } from 'next/navigation';

export function NotificationBell() {
    const { user } = useAuth();
    const { toast } = useToast();
    const pathname = usePathname();
    const [invitations, setInvitations] = useState<Invitation[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchInvitations = useCallback(async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const token = await user.getIdToken();
            const response = await fetch('/api/invitations/pending', {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) throw new Error('Failed to fetch invitations.');
            const data = await response.json();
            setInvitations(data);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } finally {
            setIsLoading(false);
        }
    }, [user, toast]);

    useEffect(() => {
        fetchInvitations();
    }, [user, fetchInvitations]);

    const handleResponse = async (invitationId: string, action: 'accept' | 'decline') => {
        if (!user) return;
        try {
            const token = await user.getIdToken();
            const response = await fetch(`/api/invitations/${invitationId}/${action}`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({}),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Failed to ${action} invitation.`);
            }
            toast({ title: 'Success', description: `Invitation ${action}ed. The page will refresh to update your projects.`});
            setInvitations(invs => invs.filter(inv => inv.id !== invitationId));

            // A simple way to refresh project-related data is to reload the page.
            window.location.reload();

        } catch (error: any) {
             toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-8 w-8 rounded-full">
                    <Bell className="h-4 w-4" />
                    <span className="sr-only">View notifications</span>
                    {invitations.length > 0 && (
                        <Badge className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full p-0 text-xs">
                            {invitations.length}
                        </Badge>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Project Invitations</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isLoading ? (
                    <DropdownMenuItem disabled>
                        <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                        Loading...
                    </DropdownMenuItem>
                ) : invitations.length > 0 ? (
                    invitations.map(invitation => (
                        <DropdownMenuItem key={invitation.id} className="flex justify-between items-center" onSelect={(e) => e.preventDefault()}>
                            <div className="flex flex-col">
                                <span className="font-semibold">{invitation.projectName}</span>
                                <span className="text-xs text-muted-foreground">Invited as {invitation.role}</span>
                            </div>
                            <div className="flex gap-1">
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleResponse(invitation.id, 'accept')}>
                                    <Check className="h-4 w-4 text-green-500" />
                                </Button>
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleResponse(invitation.id, 'decline')}>
                                    <X className="h-4 w-4 text-red-500" />
                                </Button>
                            </div>
                        </DropdownMenuItem>
                    ))
                ) : (
                    <DropdownMenuItem disabled>
                        <p className="text-sm text-muted-foreground text-center p-2">No pending invitations.</p>
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
