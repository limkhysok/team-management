import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { createInvitations } from '@/lib/services/invitations';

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

export async function POST(
  req: NextRequest,
  { params }: { params: { projectId: string } }
) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized: Could not verify user.' }, { status: 401 });
  }

  const { projectId } = params;
  const { emails } = await req.json();

  if (!emails || !Array.isArray(emails) || emails.length === 0) {
    return NextResponse.json({ error: 'Email(s) are required to send invitations.' }, { status: 400 });
  }

  try {
    await createInvitations(projectId, emails, user.uid);
    return NextResponse.json({ message: 'Invitations sent successfully.' }, { status: 201 });
  } catch (error: any) {
    console.error(`Failed to send invitations for project ${projectId}:`, error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
