'use server';

import { db } from '@/lib/firebase/admin';
import type { Comment } from '@/lib/types';
import { FieldValue, WriteBatch } from 'firebase-admin/firestore';

/**
 * Creates a new comment for a task.
 */
export async function createComment(
  projectId: string,
  taskId: string,
  userId: string,
  content: string
): Promise<string> {
  const commentRef = db.collection('comments').doc();

  await commentRef.set({
    projectId,
    taskId,
    userId,
    content,
    createdAt: FieldValue.serverTimestamp(),
  });

  return commentRef.id;
}

/**
 * Retrieves all comments for a given task, ordered by creation date.
 */
export async function getCommentsForTask(taskId: string): Promise<Comment[]> {
  const commentsRef = db.collection('comments');
  const q = commentsRef.where('taskId', '==', taskId);
  const querySnapshot = await q.get();

  if (querySnapshot.empty) {
    return [];
  }

  const comments = querySnapshot.docs
    .map((doc): Comment | null => {
      const data = doc.data();
      const timestamp = data.createdAt as FirebaseFirestore.Timestamp;

      if (!timestamp || typeof timestamp.toMillis !== 'function') {
        console.warn(`Skipping malformed comment record without valid timestamp: ${doc.id}`);
        return null;
      }

      return {
        id: doc.id,
        ...data,
        createdAt: timestamp.toMillis(),
      } as Comment;
    })
    .filter((comment): comment is Comment => comment !== null);

  // Sort in-memory to avoid needing a composite index in Firestore
  comments.sort((a, b) => a.createdAt - b.createdAt);

  return comments;
}

/**
 * Deletes all comments associated with a specific task.
 * This should be done within a batch or transaction when a task is deleted.
 */
export async function deleteTaskComments(taskId: string, batch: WriteBatch) {
    const commentsRef = db.collection('comments');
    const q = commentsRef.where('taskId', '==', taskId);
    const querySnapshot = await q.get();

    if (querySnapshot.empty) {
        return;
    }

    querySnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });
}
