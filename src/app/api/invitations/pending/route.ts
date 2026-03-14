import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { getPendingInvitationsForUser } from '@/lib/services/invitations';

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
  if (!user || !user.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const invitations = await getPendingInvitationsForUser(user.email);
    return NextResponse.json(invitations);
  } catch (error: any) {
    console.error('Failed to get pending invitations:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
