import { db } from '@/lib/firebase/admin';
import type { Project, Member, Role, AppUser } from '@/lib/types';
import { FieldValue } from 'firebase-admin/firestore';

export interface UserInfo {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export async function createProject(
  projectName: string,
  description: string,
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

    const projectDocRef = await db.collection('projects').add({
      name: projectName,
      description: description,
      ownerId: user.uid,
      members: [owner],
      memberIds: [user.uid],
      createdAt: FieldValue.serverTimestamp(),
    });

    return projectDocRef.id;
  } catch (error) {
    console.error('Error creating project in Firestore:', error);
    throw new Error('Failed to create project in Firestore.');
  }
}

export async function updateProject(
  projectId: string,
  userId: string,
  data: { name: string; description: string }
): Promise<void> {
  const projectRef = db.collection('projects').doc(projectId);
  const doc = await projectRef.get();

  if (!doc.exists) {
    throw new Error('Project not found.');
  }

  const project = doc.data() as Project;

  if (project.ownerId !== userId) {
    throw new Error('Only the project owner can edit the project.');
  }

  await projectRef.update({
    name: data.name,
    description: data.description,
  });
}

export async function deleteProject(
  projectId: string,
  userId: string
): Promise<void> {
  const projectRef = db.collection('projects').doc(projectId);
  const doc = await projectRef.get();

  if (!doc.exists) {
    throw new Error('Project not found.');
  }

  const project = doc.data() as Project;

  if (project.ownerId !== userId) {
    throw new Error('Only the project owner can delete the project.');
  }

  await projectRef.delete();
}

export async function getProjectsForUser(userId: string): Promise<Project[]> {
  try {
    const projectsRef = db.collection('projects');
    const q = projectsRef.where('memberIds', 'array-contains', userId);
    const querySnapshot = await q.get();

    if (querySnapshot.empty) {
      return [];
    }

    const projects: Project[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      const createdAt = (data.createdAt as FirebaseFirestore.Timestamp)?.toMillis() || Date.now();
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

    projects.sort((a, b) => b.createdAt - a.createdAt);

    return projects;
  } catch (error) {
    console.error('Error fetching projects from Firestore:', error);
    throw new Error('Failed to fetch projects from Firestore.');
  }
}

export async function getProjectById(
  projectId: string,
  userId: string
): Promise<Project | null> {
  try {
    const docRef = db.collection('projects').doc(projectId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      console.log(`Project with ID ${projectId} not found.`);
      return null;
    }

    const projectData = docSnap.data();
    if (!projectData) {
      return null;
    }
    
    if (!projectData.memberIds || !projectData.memberIds.includes(userId)) {
      console.warn(`Unauthorized access attempt for project ${projectId} by user ${userId}.`);
      return null;
    }

    const createdAt = (projectData.createdAt as FirebaseFirestore.Timestamp)?.toMillis() || Date.now();

    const project: Project = {
      id: docSnap.id,
      name: projectData.name,
      description: projectData.description || '',
      ownerId: projectData.ownerId,
      members: projectData.members,
      memberIds: projectData.memberIds,
      createdAt: createdAt,
    };
    
    return project;
  } catch (error) {
    console.error(`Error fetching project by ID ${projectId}:`, error);
    throw new Error('Failed to fetch project from Firestore.');
  }
}

export async function addMemberToProject(
  projectId: string,
  user: AppUser,
  role: Role = 'MEMBER'
): Promise<void> {
  const projectRef = db.collection('projects').doc(projectId);

  const newMember: Member = {
    userId: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    role: role,
  };

  await projectRef.update({
    members: FieldValue.arrayUnion(newMember),
    memberIds: FieldValue.arrayUnion(user.uid),
  });
}
