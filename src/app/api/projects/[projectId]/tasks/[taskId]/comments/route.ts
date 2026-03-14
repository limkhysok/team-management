'use server';

import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { getProjectById } from '@/lib/services/projects';
import { createComment, getCommentsForTask } from '@/lib/services/comments';
import { logActivity } from '@/lib/services/activity';
import { db } from '@/lib/firebase/admin';
import type { Task } from '@/lib/types';

// GET handler to fetch comments for a task
export async function GET(req: NextRequest) {
    // Workaround for Next.js dev server warning. Parse params from URL.
    const pathname = new URL(req.url).pathname;
    const segments = pathname.split('/');
    const projectId = segments[3];
    const taskId = segments[5];

    // Then, handle the request object.
    const authorization = req.headers.get('authorization');
    if (!authorization?.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const idToken = authorization.split('Bearer ')[1];
    if (!idToken) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    let user;
    try {
        user = await admin.auth().verifyIdToken(idToken);
    } catch (error) {
        console.error('Error verifying token', error);
        user = null; // Ensure user is null on error
    }

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const project = await getProjectById(projectId, user.uid);
        if (!project) {
            return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
        }

        const comments = await getCommentsForTask(taskId);
        return NextResponse.json(comments);

    } catch (error: any) {
        console.error(`Failed to get comments for task ${taskId}:`, error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST handler to create a new comment
export async function POST(req: NextRequest) {
    // Workaround for Next.js dev server warning. Parse params from URL.
    const pathname = new URL(req.url).pathname;
    const segments = pathname.split('/');
    const projectId = segments[3];
    const taskId = segments[5];
    
    // Then, handle the request object.
    const authorization = req.headers.get('authorization');
    if (!authorization?.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const idToken = authorization.split('Bearer ')[1];
    if (!idToken) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user;
    try {
        user = await admin.auth().verifyIdToken(idToken);
    } catch (error) {
        console.error('Error verifying token', error);
        user = null; // Ensure user is null on error
    }
    
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content } = await req.json();

    if (!content || !content.trim()) {
        return NextResponse.json({ error: 'Comment content cannot be empty' }, { status: 400 });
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
        const taskData = taskDoc.data() as Task;

        // Create the comment
        const commentId = await createComment(projectId, taskId, user.uid, content);

        // Log this activity
        await logActivity({
            projectId,
            userId: user.uid,
            userName: user.name || null,
            userPhotoURL: user.picture || null,
            action: 'commented on',
            commentContent: content,
            taskId: taskId,
            taskTitle: taskData.title,
        });
        
        // Also update the task's updatedAt timestamp
        await taskRef.update({ updatedAt: admin.firestore.FieldValue.serverTimestamp() });

        return NextResponse.json({ message: 'Comment added successfully', commentId }, { status: 201 });

    } catch (error: any) {
        console.error(`Failed to add comment to task ${taskId}:`, error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
