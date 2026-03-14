'use server';

import { db } from '@/lib/firebase/admin';
import type { Activity } from '@/lib/types';
import { FieldValue, WriteBatch } from 'firebase-admin/firestore';

/**
 * Logs a new activity to the 'activities' collection in Firestore.
 */
export async function logActivity(
  activityData: Omit<Activity, 'id' | 'timestamp'>
): Promise<string> {
  const activityRef = db.collection('activities').doc();
  await activityRef.set({
    ...activityData,
    timestamp: FieldValue.serverTimestamp(),
  });
  return activityRef.id;
}

/**
 * Retrieves all activities for a given project, ordered by most recent.
 */
export async function getActivitiesForProject(
  projectId: string
): Promise<Activity[]> {
  const activitiesRef = db.collection('activities');
  const q = activitiesRef
    .where('projectId', '==', projectId)
    .limit(100); // Limit to the last 100 activities for performance

  const querySnapshot = await q.get();

  if (querySnapshot.empty) {
    return [];
  }

  // Use map and filter to handle potentially malformed data gracefully.
  const activities = querySnapshot.docs
    .map((doc): Activity | null => {
      const data = doc.data();
      const timestampField = data.timestamp; // Don't cast immediately

      // More robust validation: ensure essential fields exist and timestamp is a valid Firestore Timestamp.
      if (
        !data.projectId ||
        !data.userId ||
        !data.action ||
        !timestampField ||
        typeof (timestampField as any).toMillis !== 'function'
      ) {
        console.warn(`Skipping malformed activity record: ${doc.id}`);
        return null;
      }
      
      return {
        id: doc.id,
        projectId: data.projectId,
        userId: data.userId,
        userName: data.userName || null,
        userPhotoURL: data.userPhotoURL || null,
        action: data.action,
        commentContent: data.commentContent || undefined,
        creditedUserId: data.creditedUserId || undefined,
        taskId: data.taskId,
        taskTitle: data.taskTitle,
        timestamp: (timestampField as FirebaseFirestore.Timestamp).toMillis(),
      };
    })
    .filter((activity): activity is Activity => activity !== null);
  
  // Sort activities in-memory to avoid needing a composite index
  activities.sort((a, b) => b.timestamp - a.timestamp);

  return activities;
}


/**
 * Deletes all activity logs associated with a specific task.
 * This should be done within a batch or transaction when a task is deleted.
 */
export async function deleteTaskActivities(taskId: string, batch: WriteBatch) {
    const activitiesRef = db.collection('activities');
    const q = activitiesRef.where('taskId', '==', taskId);
    const querySnapshot = await q.get();

    if (querySnapshot.empty) {
        return;
    }

    querySnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });
}
