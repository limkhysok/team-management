import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { getActivitiesForProject } from '@/lib/services/activity';
import { getProjectById } from '@/lib/services/projects';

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
    // Check if user is a member of the project before fetching activities
    const project = await getProjectById(projectId, user.uid);
    if (!project) {
      return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 });
    }

    const activities = await getActivitiesForProject(projectId);
    return NextResponse.json(activities);
  } catch (error: any) {
    console.error(`Failed to get activities for project ${projectId}:`, error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
