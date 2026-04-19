import { supabase } from '../lib/supabase'

export interface Project {
  id: string
  name: string
  color: string
  user_id: string
  created_at: string
  updated_at: string
}

const PROJECT_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E',
  '#14B8A6', '#3B82F6', '#8B5CF6', '#EC4899',
]

export class ProjectModel {
  private generateId(): string {
    return `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  async getAllByUserId(userId: string): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  async getById(id: string, userId: string): Promise<Project | null> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single()
    
    if (error) return null
    return data
  }

  async create(userId: string, data: { name: string; color?: string }): Promise<Project> {
    const project = {
      id: this.generateId(),
      name: data.name,
      color: data.color || PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)],
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const { data: created, error } = await supabase
      .from('projects')
      .insert(project)
      .select()
      .single()

    if (error) throw error
    return created
  }

  async update(id: string, userId: string, data: { name?: string; color?: string }): Promise<Project> {
    const updates = { ...data, updated_at: new Date().toISOString() }

    const { data: updated, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    return updated
  }

  async delete(id: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) throw error
  }
}

export const projectModel = new ProjectModel()