import { useState, useEffect, useCallback } from 'react';
import { Project, CreateProjectData, UpdateProjectData } from '../types/project';
import { useAuth } from './useAuth';
import { projectModel } from '../models/ProjectModel';

export function useProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    if (!user?.id) return;
    try {
      setIsLoading(true);
      const data = await projectModel.getAllByUserId(user.id);
      setProjects(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const createProject = useCallback(async (data: CreateProjectData): Promise<Project | null> {
    if (!user?.id) return null;
    try {
      const project = await projectModel.create(user.id, data);
      setProjects(prev => [...prev, project]);
      return project;
    } catch (err) {
      setError((err as Error).message);
      return null;
    }
  }, [user?.id]);

  const updateProject = useCallback(async (id: string, data: UpdateProjectData): Promise<Project | null> {
    if (!user?.id) return null;
    try {
      const project = await projectModel.update(id, user.id, data);
      setProjects(prev => prev.map(p => p.id === id ? project : p));
      return project;
    } catch (err) {
      setError((err as Error).message);
      return null;
    }
  }, [user?.id]);

  const deleteProject = useCallback(async (id: string): Promise<boolean> {
    if (!user?.id) return false;
    try {
      await projectModel.delete(id, user.id);
      setProjects(prev => prev.filter(p => p.id !== id));
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  }, [user?.id]);

  return {
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
    deleteProject,
    refetch: loadProjects,
  };
}