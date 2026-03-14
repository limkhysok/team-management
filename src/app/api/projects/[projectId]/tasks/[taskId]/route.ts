

'use server';

import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { getProjectById } from '@/lib/services/projects';
import { updateTask, deleteTask } from '@/lib/services/tasks';
import { logActivity } from '@/lib/services/activity';
import type { Task, Project, DecodedIdTokenWithAppUser } from '@/lib/types';
import { db } from '@/lib/firebase/admin';

async function getAuthUser(req: NextRequest): Promise<DecodedIdTokenWithAppUser | null> {
  const authorization = req.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return null;
  const idToken = authorization.split('Bearer ')[1];
  if (!idToken) return null;
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return {
      ...decodedToken,
      uid: decodedToken.uid,
      displayName: decodedToken.name || null,
      email: decodedToken.email || null,
      photoURL: decodedToken.picture || null,
    };
  } catch (error) {
    console.error('Error verifying token', error);
    return null;
  }
}

async function logTaskUpdateActivity(
  user: DecodedIdTokenWithAppUser,
  project: Project,
  oldTask: Task,
  updateData: Partial<Task>
) {
  const activityBase = {
    projectId: project.id,
    userId: user.uid,
    userName: user.name || null,
    userPhotoURL: user.picture || null,
    taskId: oldTask.id,
    taskTitle: oldTask.title,
  };

  if (updateData.status && updateData.status !== oldTask.status) {
    const from = oldTask.status.replace(/_/g, ' ').toLowerCase();
    const to = updateData.status.replace(/_/g, ' ').toLowerCase();
    const activityLogData: any = { ...activityBase, action: `changed the status from ${from} to ${to}` };
    if (updateData.status === 'DONE' && oldTask.assigneeId) {
      activityLogData.creditedUserId = oldTask.assigneeId;
    }
    await logActivity(activityLogData);
  }

  if (Object.hasOwn(updateData, 'assigneeId') && updateData.assigneeId !== oldTask.assigneeId) {
    const newAssignee = project.members.find(m => m.userId === updateData.assigneeId);
    const action = newAssignee ? `assigned this to ${newAssignee.displayName}` : 'unassigned this task';
    await logActivity({ ...activityBase, action });
  }

  if (Object.hasOwn(updateData, 'priorityId') && updateData.priorityId !== oldTask.priorityId) {
    const newPriority = project.priorities.find(p => p.id === updateData.priorityId);
    const oldPriority = project.priorities.find(p => p.id === oldTask.priorityId);
    const action = newPriority ? `set the priority to ${newPriority.name}` : `removed the priority (was ${oldPriority?.name})`;
    await logActivity({ ...activityBase, action });
  }

  if (updateData.title && updateData.title !== oldTask.title) {
     await logActivity({ ...activityBase, action: `renamed the task to "${updateData.title}"` });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { projectId: string; taskId: string } }) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { projectId, taskId } = params;

  if (!projectId || !taskId) {
    return NextResponse.json({ error: 'Project ID and Task ID are required' }, { status: 400 });
  }

  try {
    const project = await getProjectById(projectId, user.uid);
    if (!project) {
      return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
    }

    const taskRef = db.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }
    const oldTaskData = {id: taskDoc.id, ...taskDoc.data()} as Task;
    const updateData = await req.json();

    await updateTask(taskId, updateData);

    await logTaskUpdateActivity(user, project, oldTaskData, updateData);
    
    return NextResponse.json({ message: 'Task updated successfully' });
  } catch (error: any) {
    console.error(`Failed to update task ${taskId}:`, error);
    return NextResponse.json({ error: `Internal Server Error: ${error.message}` }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { projectId: string; taskId: string } }) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { projectId, taskId } = params;

  if (!projectId || !taskId) {
    return NextResponse.json({ error: 'Project ID and Task ID are required' }, { status: 400 });
  }

  try {
    const project = await getProjectById(projectId, user.uid);
    if (!project) {
      return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
    }

    const taskRef = db.collection('tasks').doc(taskId);
    const taskDoc = await taskRef.get();
    if (!taskDoc.exists) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }
    const taskData = { id: taskDoc.id, ...taskDoc.data() } as Task;

    const isOwner = project.ownerId === user.uid;
    const isReporter = taskData.reporterId === user.uid;

    if (!isOwner && !isReporter) {
      return NextResponse.json({ error: 'You do not have permission to delete this task.' }, { status: 403 });
    }

    await deleteTask(projectId, taskId);

    await logActivity({
      projectId,
      userId: user.uid,
      userName: user.name || null,
      userPhotoURL: user.picture || null,
      action: 'deleted task',
      taskTitle: taskData.title,
    });

    return NextResponse.json({ message: 'Task deleted successfully' });
  } catch (error: any) {
    console.error(`Failed to delete task ${taskId}:`, error);
    if (error.message.includes('You do not have permission')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
