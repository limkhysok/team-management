import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { createInvitation } from '@/lib/services/invitations';
import { getProjectById } from '@/lib/services/projects';
import { getUserByEmail } from '@/lib/services/users';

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

export async function POST(req: NextRequest) {
    const user = await getAuthUser(req);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { projectId, email, role } = await req.json();

    if (!projectId || !email || !role) {
        return NextResponse.json({ error: 'Missing required fields: projectId, email, and role are required.' }, { status: 400 });
    }

    try {
        const project = await getProjectById(projectId, user.uid);
        if (!project) {
            return NextResponse.json({ error: 'Project not found or you do not have permission to invite members.' }, { status: 404 });
        }
        
        const isOwner = project.members.find(m => m.userId === user.uid)?.role === 'OWNER';
        if (!isOwner) {
            return NextResponse.json({ error: 'Only the project owner can send invitations.' }, { status: 403 });
        }

        if (project.members.some(m => m.email === email)) {
            return NextResponse.json({ error: 'This user is already a member of the project.' }, { status: 409 });
        }

        const invitationId = await createInvitation(projectId, project.name, email, role, user.uid);
        return NextResponse.json({ message: 'Invitation sent successfully', invitationId }, { status: 201 });

    } catch (error: any) {
        console.error('Failed to send invitation:', error);
        return NextResponse.json({ error: 'Internal Server Error: Could not send invitation.' }, { status: 500 });
    }
}
