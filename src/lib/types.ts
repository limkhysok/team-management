'use client';

import type { User as FirebaseUser } from 'firebase/auth';
import type { DecodedIdToken } from 'firebase-admin/auth';

/**
 * Represents the core user profile information stored in the application.
 */
export interface AppUser extends Pick<FirebaseUser, 'uid' | 'displayName' | 'email' | 'photoURL'> {}

// This combines the DecodedIdToken with AppUser properties, resolving the 'email' type conflict.
export type DecodedIdTokenWithAppUser = Omit<DecodedIdToken, 'email' | 'picture' | 'name'> & AppUser;


/**
 * Represents a user's membership and role within a specific project.
 */
export interface Member {
  userId: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: string;
}

/**
 * Defines the possible statuses for a task.
 */
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';

/**
 * Represents a customizable label for a project.
 */
export interface ProjectLabel {
  id: string;
  name: string;
  color: string; // Hex color string, e.g., "#A78BFA"
}

/**
 * Represents a customizable priority level for a project.
 */
export interface ProjectPriority {
  id: string;
  name: string;
}

/**
 * Represents a single comment on a task.
 */
export interface Comment {
    id: string;
    userId: string;
    projectId: string;
    taskId: string;
    content: string;
    createdAt: number;
}

/**
 * Represents a single task within a project.
 */
export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assigneeId?: string | null; // UID of the user assigned to the task
  reporterId: string; // UID of the user who created the task
  labelIds?: string[];
  priorityId?: string | null;
  startDate?: number; // Unix timestamp
  deadline?: number; // Unix timestamp
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
}

/**
 * Represents a project created by a user.
 */
export interface Project {
  id:string;
  name: string;
  description?: string;
  ownerId: string; // UID of the user who created the project
  members: Member[];
  memberIds: string[]; // UIDs of all members for efficient querying
  roles: string[]; // All available roles for the project
  labels: ProjectLabel[]; // All available labels for the project
  priorities: ProjectPriority[]; // All available priorities for the project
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
  role: string;
  status: InvitationStatus;
  sentBy: string; // UID of the user who sent the invitation
  createdAt: number; // Unix timestamp
}

/**
 * Represents a single activity log entry in the timeline.
 */
export interface Activity {
  id: string;
  projectId: string;
  userId: string; // User who performed the action
  userName: string | null;
  userPhotoURL: string | null;
  action: string; // The human-readable action performed, e.g., "changed status to Done"
  creditedUserId?: string; // User to be credited for the action (e.g. assignee on task completion)
  commentContent?: string;
  taskId?: string;
  taskTitle?: string; // A snapshot of the task title at the time of the activity
  timestamp: number; // Unix timestamp
}
