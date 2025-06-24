import { getDb } from '@/lib/db';
import type { Project, Member } from '@/lib/types';
import { randomUUID } from 'crypto';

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
  const db = await getDb();
  try {
    const owner: Member = {
      userId: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      role: 'OWNER',
    };

    const newProject = {
      id: randomUUID(),
      name: projectName,
      ownerId: user.uid,
      members: [owner],
      createdAt: Date.now(),
    };

    await db.run(
      'INSERT INTO projects (id, name, ownerId, members, createdAt) VALUES (?, ?, ?, ?, ?)',
      [
        newProject.id,
        newProject.name,
        newProject.ownerId,
        JSON.stringify(newProject.members),
        newProject.createdAt,
      ]
    );

    return newProject.id;
  } catch (error) {
    console.error('Error creating project in SQLite:', error);
    throw new Error('Failed to create project.');
  }
}

export async function getProjectsForUser(userId: string): Promise<Project[]> {
  const db = await getDb();
  try {
    const rows = await db.all(
      'SELECT * FROM projects WHERE ownerId = ? ORDER BY createdAt DESC',
      userId
    );

    if (!rows) {
      return [];
    }
    
    const projects: Project[] = rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      description: row.description || '',
      ownerId: row.ownerId,
      members: JSON.parse(row.members),
      createdAt: row.createdAt,
    }));
    
    return projects;
  } catch (error) {
    console.error('Error fetching projects from SQLite:', error);
    throw new Error('Failed to fetch projects.');
  }
}
