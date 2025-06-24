import { db } from '@/lib/firebase/firestore';
import type { Project, Member } from '@/lib/types';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';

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
      memberIds: [user.uid],
      createdAt: serverTimestamp(),
    });

    return projectDocRef.id;
  } catch (error) {
    console.error('Error creating project in Firestore:', error);
    throw new Error('Failed to create project in Firestore.');
  }
}

export async function getProjectsForUser(userId: string): Promise<Project[]> {
  try {
    const projectsRef = collection(db, 'projects');
    const q = query(
      projectsRef,
      where('memberIds', 'array-contains', userId)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return [];
    }

    const projects: Project[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      const createdAt = data.createdAt?.toMillis() || Date.now();
      return {
        id: doc.id,
        name: data.name,
        description: data.description || '',
        ownerId: data.ownerId,
        members: data.members,
        memberIds: data.memberIds,
        createdAt: createdAt,
      };
    });

    // Sort projects by creation date in descending order, in-memory
    projects.sort((a, b) => b.createdAt - a.createdAt);

    return projects;
  } catch (error) {
    console.error('Error fetching projects from Firestore:', error);
    throw new Error('Failed to fetch projects from Firestore.');
  }
}
