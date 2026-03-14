import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { getProjectById } from '@/lib/services/projects';
import { getTasksForProject, createTask } from '@/lib/services/tasks';
import { logActivity } from '@/lib/services/activity';

async function getAuthUser(req: NextRequest) {
  const authorization = req.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return null;
  const idToken = authorization.split('Bearer ')[1];
  if (!idToken) return null;
  try {
    return await admin.auth().verifyIdToken(idToken);
  } catch (error) {
    console.error('Error verifying token', error);
    return null;
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const projectId = req.nextUrl.pathname.split('/')[3];
  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  try {
    const project = await getProjectById(projectId, user.uid);
    if (!project) {
      return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
    }
    const tasks = await getTasksForProject(projectId);
    return NextResponse.json(tasks);
  } catch (error: any) {
    console.error('Failed to get tasks:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
    const user = await getAuthUser(req);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const projectId = req.nextUrl.pathname.split('/')[3];
    if (!projectId) {
        return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    const taskData = await req.json();

    try {
        const project = await getProjectById(projectId, user.uid);
        if (!project) {
            return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
        }

        const newTaskData = {
            ...taskData,
            reporterId: user.uid,
        };

        const taskId = await createTask(projectId, newTaskData);

        // Log the activity
        await logActivity({
          projectId,
          userId: user.uid,
          userName: user.name || null,
          userPhotoURL: user.picture || null,
          action: 'created task',
          taskId: taskId,
          taskTitle: taskData.title || 'Untitled Task',
        });

        return NextResponse.json({ message: 'Task created successfully', taskId }, { status: 201 });

    } catch (error: any) {
        console.error('Failed to create task:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
