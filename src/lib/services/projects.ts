import {
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Project, Member } from '@/lib/types';

interface UserInfo {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export async function createProject(
  projectName: string,
  user: UserInfo
): Promise<string> {
  try {
    const owner: Member = {
      userId: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      role: 'OWNER',
    };

    const projectDocRef = await addDoc(collection(db, 'projects'), {
      name: projectName,
      ownerId: user.uid,
      members: [owner],
      createdAt: serverTimestamp(),
    });

    return projectDocRef.id;
  } catch (error) {
    console.error('Error creating project:', error);
    throw new Error('Failed to create project.');
  }
}

export async function getProjectsForUser(userId: string): Promise<Project[]> {
  try {
    const projectsRef = collection(db, 'projects');
    const q = query(projectsRef, where('ownerId', '==', userId));
    const querySnapshot = await getDocs(q);

    const projects: Project[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const createdAt = data.createdAt as Timestamp;
      projects.push({
        id: doc.id,
        name: data.name,
        description: data.description || '',
        ownerId: data.ownerId,
        members: data.members,
        createdAt: createdAt.toMillis(),
      });
    });
    return projects;
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw new Error('Failed to fetch projects.');
  }
}
