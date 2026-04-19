export interface Project {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}

export interface CreateProjectData {
  name: string;
  color: string;
}

export interface UpdateProjectData {
  name?: string;
  color?: string;
}