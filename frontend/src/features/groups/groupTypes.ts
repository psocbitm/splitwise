// src/features/groups/groupTypes.ts
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface GroupMember {
  _id: string;
  user: User;
  joinedAt: string;
  role: "admin" | "member";
}

export interface Group {
  _id: string;
  name: string;
  description?: string;
  createdBy: User;
  members: GroupMember[];
  simplifyDebts: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GroupState {
  groups: Group[];
  selectedGroup: Group | null;
  loading: boolean;
  error: string | null;
}

export interface CreateGroupPayload {
  name: string;
  simplifyDebts?: boolean;
  memberIds?: string[];
}

export interface UpdateGroupPayload {
  name?: string;
  description?: string;
  simplifyDebts?: boolean;
}

export interface AddMembersPayload {
  userIds: string[];
}
