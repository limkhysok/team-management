
'use server';

import { db } from '@/lib/firebase/admin';
import type { Task } from '@/lib/types';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { deleteTaskComments } from './comments';
import { deleteTaskActivities } from './activity';

export async function getTasksForProject(projectId: string): Promise<Task[]> {
  const snapshot = await db.collection('tasks').where('projectId', '==', projectId).get();
  
  if (snapshot.empty) {
    return [];
  }
  
  const tasks = snapshot.docs.map(doc => {
      const data = doc.data();
      
      return {
          id: doc.id,
          ...data,
          createdAt: (data.createdAt as FirebaseFirestore.Timestamp)?.toMillis() || Date.now(),
          updatedAt: (data.updatedAt as FirebaseFirestore.Timestamp)?.toMillis() || Date.now(),
      } as Task;
  });

  tasks.sort((a, b) => b.createdAt - a.createdAt);

  return tasks;
}

export async function createTask(projectId: string, taskData: Omit<Task, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const taskRef = db.collection('tasks').doc();
    
    await taskRef.set({
        ...taskData,
        projectId,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
    });
    
    return taskRef.id;
}

export async function updateTask(taskId: string, taskUpdate: Partial<Omit<Task, 'id' | 'projectId'>>): Promise<void> {
    const taskRef = db.collection('tasks').doc(taskId);
    
    const updatePayload: { [key: string]: any } = { ...taskUpdate };

    // Handle deletion of optional fields
    if (Object.hasOwn(updatePayload, 'assigneeId') && updatePayload.assigneeId === null) {
      updatePayload.assigneeId = FieldValue.delete();
    }
     if (Object.hasOwn(updatePayload, 'priorityId') && updatePayload.priorityId === null) {
      updatePayload.priorityId = FieldValue.delete();
    }

    // Handle date fields, converting numeric timestamps to Firestore Timestamps
    if (Object.hasOwn(updatePayload, 'startDate')) {
        if (typeof taskUpdate.startDate === 'number') {
            updatePayload.startDate = Timestamp.fromMillis(taskUpdate.startDate);
        } else if (taskUpdate.startDate === null || taskUpdate.startDate === undefined) {
            updatePayload.startDate = FieldValue.delete();
        }
    }
    
    if (Object.hasOwn(updatePayload, 'deadline')) {
      if (typeof taskUpdate.deadline === 'number') {
          updatePayload.deadline = Timestamp.fromMillis(taskUpdate.deadline);
      } else if (taskUpdate.deadline === null || taskUpdate.deadline === undefined) {
          updatePayload.deadline = FieldValue.delete();
      }
    }
    
    if (Object.keys(updatePayload).length > 0) {
      await taskRef.update({
          ...updatePayload,
          updatedAt: FieldValue.serverTimestamp(),
      });
    }
}

async function deleteCollectionInBatch(
  collectionRef: FirebaseFirestore.Query,
  batchSize: number,
  resolve: (value: unknown) => void,
  reject: (reason?: any) => void
) {
  const query = collectionRef.limit(batchSize);
  
  return new Promise(() => {
    deleteQueryBatch(query, resolve, reject);
  });
}

async function deleteQueryBatch(
    query: FirebaseFirestore.Query,
    resolve: (value: unknown) => void,
    reject: (reason?: any) => void
) {
    const snapshot = await query.get();

    const batchSize = snapshot.size;
    if (batchSize === 0) {
        resolve(true);
        return;
    }

    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
    });
    await batch.commit();

    process.nextTick(() => {
        deleteQueryBatch(query, resolve, reject);
    });
}


export async function deleteTask(projectId: string, taskId: string): Promise<void> {
    const taskRef = db.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) {
        return; // Task already deleted
    }

    // Delete the main task document
    await taskRef.delete();

    // Asynchronously delete sub-collections without waiting
    const commentsRef = db.collection('comments').where('taskId', '==', taskId);
    const activitiesRef = db.collection('activities').where('taskId', '==', taskId);
    
    const batchSize = 250;

    await Promise.all([
        new Promise((resolve, reject) => deleteCollectionInBatch(commentsRef, batchSize, resolve, reject)),
        new Promise((resolve, reject) => deleteCollectionInBatch(activitiesRef, batchSize, resolve, reject))
    ]).catch(error => {
        // Log the error but don't re-throw, as the main task was deleted.
        // This ensures the user isn't blocked by sub-collection deletion failures.
        console.error(`Error during async deletion for task ${taskId}:`, error);
    });
}
