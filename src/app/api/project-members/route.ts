
import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { updateMemberRole, removeMemberFromProject } from '@/lib/services/projects';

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

export async function PUT(
  req: NextRequest
) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { projectId, memberId, role } = await req.json();

  if (!projectId || !memberId || !role) {
    return NextResponse.json({ error: 'Project ID, Member ID, and Role are required' }, { status: 400 });
  }

  try {
    await updateMemberRole(projectId, user.uid, memberId, role);
    return NextResponse.json({ message: 'Member role updated successfully.' });
  } catch (error: any) {
    console.error(`Failed to update member role for project ${projectId}:`, error);
    if (error.message.includes('Only the project owner')) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest
) {
    const user = await getAuthUser(req);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');
    const memberId = searchParams.get('memberId');

    if (!projectId || !memberId) {
        return NextResponse.json({ error: 'Project ID and Member ID are required' }, { status: 400 });
    }

    try {
        await removeMemberFromProject(projectId, user.uid, memberId);
        return NextResponse.json({ message: 'Member removed successfully.' });
    } catch (error: any) {
        console.error(`Failed to remove member from project ${projectId}:`, error);
        if (error.message.includes('Only the project owner')) {
            return NextResponse.json({ error: error.message }, { status: 403 });
        }
        if (error.message.includes('owner cannot be removed')) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
