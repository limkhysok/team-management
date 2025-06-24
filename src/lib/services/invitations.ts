import { db } from '@/lib/firebase/admin';
import type { Invitation, Role } from '@/lib/types';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * Creates a new pending invitation in Firestore.
 */
export async function createInvitation(
  projectId: string,
  projectName: string,
  email: string,
  role: Role,
  sentBy: string
): Promise<string> {
  const invitationRef = db.collection('invitations').doc();
  
  // Use a type helper for the new document, excluding fields that will be set by the server/DB.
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
      createdAt: FieldValue.serverTimestamp(), // Let Firestore set the timestamp.
  });

  return invitationRef.id;
}
