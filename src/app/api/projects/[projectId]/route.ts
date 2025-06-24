import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { getProjectById, updateProject, deleteProject } from '@/lib/services/projects';

async function getAuthUser(req: NextRequest) {
  const authorization = req.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authorization.split('Bearer ')[1];
  if (!idToken) {
    return null;
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    console.error('Error verifying token', error);
    return null;
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: { projectId: string } }
) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized: Could not verify user.' }, { status: 401 });
  }

  const { projectId } = params;
  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  try {
    const project = await getProjectById(projectId, user.uid);
    if (!project) {
      return NextResponse.json({ error: 'Project not found or you do not have permission to view it.' }, { status: 404 });
    }
    return NextResponse.json(project);
  } catch (error: any) {
    console.error(`Failed to get project ${projectId}:`, error);
    return NextResponse.json({ error: 'Internal Server Error: Failed to retrieve project.' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { projectId: string } }
) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { projectId } = params;
  const { name, description } = await req.json();

  if (!name || name.trim().length < 3) {
    return NextResponse.json({ error: 'Project name must be at least 3 characters' }, { status: 400 });
  }

  try {
    await updateProject(projectId, user.uid, { name, description: description || '' });
    return NextResponse.json({ message: 'Project updated successfully' });
  } catch (error: any) {
    console.error(`Failed to update project ${projectId}:`, error);
    if (error.message.includes('Only the project owner')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { projectId: string } }
) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { projectId } = params;

  try {
    await deleteProject(projectId, user.uid);
    return NextResponse.json({ message: 'Project deleted successfully' });
  } catch (error: any) {
    console.error(`Failed to delete project ${projectId}:`, error);
    if (error.message.includes('Only the project owner')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
