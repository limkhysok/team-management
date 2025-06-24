import { db } from '@/lib/firebase/admin';
import { getProjectById } from './projects';
import { FieldValue } from 'firebase-admin/firestore';
import type { UserInfo } from '@/lib/services/projects';

/**
 * Creates invitations for multiple emails for a specific project.
 * Checks if the inviter is the owner and if the invited users are already members.
 */
export async function createInvitations(
    projectId: string,
    emails: string[],
    inviterId: string
): Promise<void> {
    const project = await getProjectById(projectId, inviterId);

    if (!project) {
        throw new Error('Project not found or you do not have permission.');
    }

    if (project.ownerId !== inviterId) {
        throw new Error('Only the project owner can send invitations.');
    }

    const batch = db.batch();
    const invitationsRef = db.collection('invitations');

    for (const email of emails) {
        const normalizedEmail = email.toLowerCase().trim();
        if (!normalizedEmail) continue;

        // Check if user is already a member
        const isAlreadyMember = project.members.some(member => member.email === normalizedEmail);
        if(isAlreadyMember) {
            console.log(`User with email ${normalizedEmail} is already a member of project ${projectId}. Skipping invitation.`);
            continue; // Skip to the next email
        }

        // Optional: Check for existing pending invitations to avoid duplicates
        const existingInviteQuery = await invitationsRef
            .where('projectId', '==', projectId)
            .where('email', '==', normalizedEmail)
            .where('status', '==', 'PENDING')
            .limit(1)
            .get();

        if (!existingInviteQuery.empty) {
            console.log(`An invitation for ${normalizedEmail} to project ${projectId} is already pending. Skipping.`);
            continue;
        }

        const newInvitationRef = invitationsRef.doc();
        batch.set(newInvitationRef, {
            email: normalizedEmail,
            projectId: projectId,
            projectName: project.name, // Denormalize for easier display
            sentBy: inviterId,
            role: 'MEMBER', // Default role
            status: 'PENDING',
            createdAt: FieldValue.serverTimestamp(),
        });
    }

    await batch.commit();
}
