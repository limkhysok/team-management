
import { db } from '@/lib/firebase/admin';
import type { Project, Member, AppUser, ProjectLabel, ProjectPriority } from '@/lib/types';
import { FieldValue } from 'firebase-admin/firestore';

export interface UserInfo {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

const defaultLabels: ProjectLabel[] = [
    { id: 'bug', name: 'BUG', color: '#ef4444' },
    { id: 'feature', name: 'FEATURE', color: '#3b82f6' },
    { id: 'improvement', name: 'IMPROVEMENT', color: '#84cc16' },
    { id: 'design', name: 'DESIGN', color: '#a855f7' },
    { id: 'documentation', name: 'DOCUMENTATION', color: '#64748b' },
    { id: 'urgent', name: 'URGENT', color: '#f97316' },
    { id: 'question', name: 'QUESTION', color: '#eab308' },
];

const defaultPriorities: ProjectPriority[] = [
    { id: 'easy', name: 'Easy' },
    { id: 'medium', name: 'Medium' },
    { id: 'hard', name: 'Hard' },
    { id: 'epic', name: 'Epic' },
];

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
      roles: ['OWNER', 'ADMIN', 'MEMBER'],
      labels: defaultLabels,
      priorities: defaultPriorities,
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
  data: Partial<Pick<Project, 'name' | 'description' | 'roles' | 'labels' | 'priorities'>>
): Promise<void> {
  const projectRef = db.collection('projects').doc(projectId);

  await db.runTransaction(async (transaction) => {
    const doc = await transaction.get(projectRef);

    if (!doc.exists) {
      throw new Error('Project not found.');
    }

    const project = doc.data();

    if (!project || project.ownerId !== userId) {
      throw new Error('Only the project owner can edit the project.');
    }

    if (data.roles && !data.roles.includes('OWNER')) {
      throw new Error("The 'OWNER' role cannot be removed.");
    }

    transaction.update(projectRef, data);
  });
}

export async function updateMemberRole(
  projectId: string,
  ownerId: string,
  memberUserId: string,
  newRole: string
): Promise<void> {
  const projectRef = db.collection('projects').doc(projectId);
  
  await db.runTransaction(async (transaction) => {
    const doc = await transaction.get(projectRef);
    if (!doc.exists) {
      throw new Error('Project not found.');
    }
    const project = doc.data() as Project;

    if (project.ownerId !== ownerId) {
      throw new Error('Only the project owner can change member roles.');
    }

    const memberIndex = project.members.findIndex(m => m.userId === memberUserId);
    if (memberIndex === -1) {
      throw new Error('Member not found in project.');
    }
    
    if (project.members[memberIndex].role === 'OWNER') {
      throw new Error("The project owner's role cannot be changed.");
    }

    if (!project.roles.includes(newRole)) {
      throw new Error(`Role '${newRole}' does not exist in this project.`);
    }

    project.members[memberIndex].role = newRole;

    transaction.update(projectRef, { members: project.members });
  });
}

export async function removeMemberFromProject(
  projectId: string,
  ownerId: string,
  memberIdToRemove: string
): Promise<void> {
  const projectRef = db.collection('projects').doc(projectId);

  await db.runTransaction(async (transaction) => {
    const doc = await transaction.get(projectRef);
    if (!doc.exists) {
      throw new Error('Project not found.');
    }
    const project = doc.data() as Project;

    if (project.ownerId !== ownerId) {
      throw new Error('Only the project owner can remove members.');
    }
    
    if (ownerId === memberIdToRemove) {
      throw new Error('The project owner cannot be removed.');
    }

    const updatedMembers = project.members.filter(m => m.userId !== memberIdToRemove);
    const updatedMemberIds = project.memberIds.filter(id => id !== memberIdToRemove);

    if (updatedMembers.length === project.members.length) {
      // No member was removed, maybe they weren't in the project.
      return; 
    }

    transaction.update(projectRef, { 
      members: updatedMembers,
      memberIds: updatedMemberIds
    });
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
        roles: data.roles || ['OWNER', 'ADMIN', 'MEMBER'],
        labels: data.labels || [],
        priorities: data.priorities || [],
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
    
    let labels = projectData.labels;
    // Data migration for older projects without labels
    if (projectData.labels === undefined) {
        labels = defaultLabels;
        docRef.update({ labels: defaultLabels }).catch(err => {
            console.error(`Failed to backfill labels for project ${projectId}:`, err);
        });
    }

    let priorities = projectData.priorities;
    if (projectData.priorities === undefined) {
        priorities = defaultPriorities;
        docRef.update({ priorities: defaultPriorities }).catch(err => {
            console.error(`Failed to backfill priorities for project ${projectId}:`, err);
        });
    }

    const createdAt = (projectData.createdAt as FirebaseFirestore.Timestamp)?.toMillis() || Date.now();

    const project: Project = {
      id: docSnap.id,
      name: projectData.name,
      description: projectData.description || '',
      ownerId: projectData.ownerId,
      members: projectData.members,
      memberIds: projectData.memberIds,
      roles: projectData.roles || ['OWNER', 'ADMIN', 'MEMBER'],
      labels: labels,
      priorities: priorities,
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
  role: string = 'MEMBER'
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
