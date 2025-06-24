import { db } from '@/lib/firebase/admin';
import type { AppUser } from '@/lib/types';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * Creates or updates a user's profile document in Firestore.
 * This is an "upsert" operation.
 */
export async function upsertUserProfile(user: AppUser): Promise<void> {
  const userRef = db.collection('users').doc(user.uid);
  try {
    const userPayload = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      updatedAt: FieldValue.serverTimestamp(),
    };

    const doc = await userRef.get();
    if (!doc.exists) {
      await userRef.set({
        ...userPayload,
        createdAt: FieldValue.serverTimestamp(),
      });
    } else {
      await userRef.update(userPayload);
    }
  } catch (error) {
    console.error('Error creating/updating user profile:', error);
    throw new Error('Could not update user profile in Firestore.');
  }
}

/**
 * Retrieves a user profile by their email address.
 * Returns null if the user is not found.
 */
export async function getUserByEmail(email: string): Promise<AppUser | null> {
  const usersRef = db.collection('users');
  const q = usersRef.where('email', '==', email).limit(1);
  const querySnapshot = await q.get();

  if (querySnapshot.empty) {
    return null;
  }
  
  const userDoc = querySnapshot.docs[0];
  return userDoc.data() as AppUser;
}
