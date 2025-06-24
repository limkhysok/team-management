import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import {
  createProject,
  getProjectsForUser,
} from '@/lib/services/projects';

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

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized: Could not verify user. Please ensure Firebase Admin credentials are set correctly in your environment variables.' }, { status: 401 });
  }

  const { name, description } = await req.json();
  if (!name || name.trim().length < 3) {
    return NextResponse.json(
      { error: 'Project name must be at least 3 characters long' },
      { status: 400 }
    );
  }

  try {
    const userInfo = {
      uid: user.uid,
      email: user.email || null,
      displayName: user.name || null,
      photoURL: user.picture || null,
    };
    const projectId = await createProject(name, description || '', userInfo);
    return NextResponse.json({ projectId }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create project:', error);
    return NextResponse.json(
      { error: `Internal Server Error: ${error.message}. This could be due to Firestore permissions or configuration.` },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized: Could not verify user. Please ensure Firebase Admin credentials are set correctly in your environment variables.' }, { status: 401 });
  }

  try {
    const projects = await getProjectsForUser(user.uid);
    return NextResponse.json(projects);
  } catch (error: any) {
    console.error('Failed to get projects:', error);
    return NextResponse.json(
      { error: `Internal Server Error: ${error.message}. This could be due to Firestore permissions or configuration.` },
      { status: 500 }
    );
  }
}
