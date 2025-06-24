import type { User as FirebaseUser } from 'firebase/auth';

/**
 * Represents the core user profile information stored in the application.
 */
export interface AppUser extends Pick<FirebaseUser, 'uid' | 'displayName' | 'email' | 'photoURL'> {}

/**
 * Defines the roles a user can have within a project.
 */
export type Role = 'OWNER' | 'ADMIN' | 'MEMBER';

/**
 * Represents a user's membership and role within a specific project.
 */
export interface Member {
  userId: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: Role;
}

/**
 * Defines the possible statuses for a task.
 */
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

/**
 * Represents a single task within a project.
 */
export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assigneeId?: string; // UID of the user assigned to the task
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
}

/**
 * Represents a project created by a user.
 */
export interface Project {
  id: string;
  name: string;
  description?: string;
  ownerId: string; // UID of the user who created the project
  members: Member[];
  memberIds: string[]; // UIDs of all members for efficient querying
  createdAt: number; // Unix timestamp
}

/**
 * Defines the possible statuses for an invitation.
 */
export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

/**
 * Represents an invitation for a user to join a project.
 */
export interface Invitation {
  id: string;
  email: string; // Email of the person being invited
  projectId: string;
  projectName: string;
  role: Role;
  status: InvitationStatus;
  sentBy: string; // UID of the user who sent the invitation
  createdAt: number; // Unix timestamp
}
