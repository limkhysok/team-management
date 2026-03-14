
import { db } from '@/lib/firebase/admin';
import type { Invitation, AppUser } from '@/lib/types';
import { FieldValue } from 'firebase-admin/firestore';
import { addMemberToProject } from '@/lib/services/projects';

/**
 * Creates a new pending invitation in Firestore.
 */
export async function createInvitation(
  projectId: string,
  projectName: string,
  email: string,
  role: string,
  sentBy: string
): Promise<string> {
  const invitationRef = db.collection('invitations').doc();
  
  type NewInvitation = Omit<Invitation, 'id' | 'createdAt'>;

  const newInvitation: NewInvitation = {
    email,
    projectId,
    projectName,
    role,
    status: 'PENDING',
    sentBy,
  };

  await invitationRef.set({
      ...newInvitation,
      createdAt: FieldValue.serverTimestamp(),
  });

  return invitationRef.id;
}


/**
 * Retrieves all pending invitations for a given user email.
 */
export async function getPendingInvitationsForUser(email: string): Promise<Invitation[]> {
  const invitationsRef = db.collection('invitations');
  const q = invitationsRef.where('email', '==', email).where('status', '==', 'PENDING');
  const querySnapshot = await q.get();

  if (querySnapshot.empty) {
    return [];
  }

  const invitations = querySnapshot.docs.map(doc => {
    const data = doc.data();
    
    // Safely handle the timestamp to prevent server crashes if the field is missing or malformed.
    let createdAt = Date.now();
    if (data.createdAt && typeof (data.createdAt as any).toMillis === 'function') {
        createdAt = data.createdAt.toMillis();
    }

    return {
      id: doc.id,
      ...data,
      createdAt,
    } as Invitation;
  });
  
  // Sort in-memory to avoid needing a composite index in Firestore
  invitations.sort((a, b) => b.createdAt - a.createdAt);
  
  return invitations;
}

/**
 * Accepts an invitation, adding the user to the project and updating the invitation status.
 */
export async function acceptInvitation(invitationId: string, user: AppUser): Promise<void> {
    const invitationRef = db.collection('invitations').doc(invitationId);
    
    await db.runTransaction(async (transaction) => {
        const invitationDoc = await transaction.get(invitationRef);
        if (!invitationDoc.exists) {
            throw new Error('Invitation not found.');
        }
        const invitation = invitationDoc.data() as Invitation;
        if (invitation.email !== user.email) {
            throw new Error('This invitation is not for you.');
        }
        if (invitation.status !== 'PENDING') {
            throw new Error('This invitation has already been actioned.');
        }

        await addMemberToProject(invitation.projectId, user, invitation.role);
        transaction.update(invitationRef, { status: 'ACCEPTED' });
    });
}

/**
 * Declines an invitation, updating its status.
 */
export async function declineInvitation(invitationId: string, user: AppUser): Promise<void> {
    const invitationRef = db.collection('invitations').doc(invitationId);
    const invitationDoc = await invitationRef.get();

    if (!invitationDoc.exists) {
        throw new Error('Invitation not found.');
    }
    const invitation = invitationDoc.data() as Invitation;
    if (invitation.email !== user.email) {
        throw new Error('This invitation is not for you.');
    }
     if (invitation.status !== 'PENDING') {
        throw new Error('This invitation has already been actioned.');
    }

    await invitationRef.update({ status: 'DECLINED' });
}
