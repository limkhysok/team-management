import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { declineInvitation } from '@/lib/services/invitations';
import type { AppUser } from '@/lib/types';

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

export async function POST(
  req: NextRequest
) {
  const user = await getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { pathname } = new URL(req.url);
  const invitationId = pathname.split('/')[3];

  if (!invitationId) {
      return NextResponse.json({ error: 'Invitation ID is required' }, { status: 400 });
  }

   const appUser: AppUser = {
      uid: user.uid,
      email: user.email || null,
      displayName: user.name || null,
      photoURL: user.picture || null,
  };

  try {
    await declineInvitation(invitationId, appUser);
    return NextResponse.json({ message: 'Invitation declined successfully.' });
  } catch (error: any) {
    console.error(`Failed to decline invitation ${invitationId}:`, error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
