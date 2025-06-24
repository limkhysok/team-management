'use server';

import { NextResponse, type NextRequest } from 'next/server';
import admin from '@/lib/firebase/admin';
import { upsertUserProfile } from '@/lib/services/users';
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

export async function POST(req: NextRequest) {
  const decodedToken = await getAuthUser(req);
  if (!decodedToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user: AppUser = {
      uid: decodedToken.uid,
      email: decodedToken.email || null,
      displayName: decodedToken.name || null,
      photoURL: decodedToken.picture || null,
  };

  try {
    await upsertUserProfile(user);
    return NextResponse.json({ message: 'User profile synced successfully.' }, { status: 200 });
  } catch (error: any) {
    console.error('Failed to sync user profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
