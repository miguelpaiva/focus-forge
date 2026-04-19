import { supabase } from '../lib/supabase'

export interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: number
  project_id?: string
  user_id: string
  created_at: string
  updated_at: string
}

export class TodoModel {
  private generateId(): string {
    return `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  async getAllByUserId(userId: string): Promise<Todo[]> {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  async getByProjectId(projectId: string, userId: string): Promise<Todo[]> {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  }

  async create(userId: string, data: { title: string; description?: string; project_id?: string }): Promise<Todo> {
    const todo = {
      id: this.generateId(),
      title: data.title,
      description: data.description || null,
      completed: false,
      priority: 3,
      project_id: data.project_id || null,
      user_id: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const { data: created, error } = await supabase
      .from('todos')
      .insert(todo)
      .select()
      .single()

    if (error) throw error
    return created
  }

  async update(id: string, userId: string, data: { title?: string; description?: string; completed?: boolean; priority?: number; project_id?: string }): Promise<Todo> {
    const updates = { ...data, updated_at: new Date().toISOString() }

    const { data: updated, error } = await supabase
      .from('todos')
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
      .from('todos')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) throw error
  }
}

export const todoModel = new TodoModel()