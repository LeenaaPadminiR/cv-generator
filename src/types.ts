export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
}

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  summary: string;
  photoUrl?: string;
  linkedin?: string;
}

export interface Education {
  institution: string;
  degree: string;
  year: string;
  cgpa?: string;
}

export interface Experience {
  company: string;
  position: string;
  duration: string;
  description: string;
  projectLink?: string;
}

export interface Course {
  title: string;
  provider: string;
  url: string;
  description: string;
  skills: string[];
}

export interface ResumeData {
  uid: string;
  personalInfo: PersonalInfo;
  education: Education[];
  experience: Experience[];
  skills: string[];
  updatedAt: string;
  templateId?: string;
  resumeType: 'job' | 'internship';
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string | null;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string | null;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}
