// API v3 型定義
export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface ApiV3Response<T = any> {
  success: boolean
  data?: T
  error?: string
  version: string
}

// API ベース URL
const API_BASE_URL = '/api/v3'

// API クライアント関数

// 全タスク取得
export async function getTasks(): Promise<Task[]> {
  const response = await fetch(`${API_BASE_URL}/tasks`)
  const result: ApiV3Response<Task[]> = await response.json()
  
  if (!result.success) {
    throw new Error(result.error || 'タスクの取得に失敗しました')
  }
  
  return result.data || []
}

// タスク作成
export async function createTask(title: string, description: string = ''): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, description }),
  })
  
  const result: ApiV3Response<Task> = await response.json()
  
  if (!result.success) {
    throw new Error(result.error || 'タスクの作成に失敗しました')
  }
  
  return result.data!
}

// タスク更新
export async function updateTask(
  id: string, 
  updates: Partial<Pick<Task, 'title' | 'description' | 'completed'>>
): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  })
  
  const result: ApiV3Response<Task> = await response.json()
  
  if (!result.success) {
    throw new Error(result.error || 'タスクの更新に失敗しました')
  }
  
  return result.data!
}

// タスク削除
export async function deleteTask(id: string): Promise<Task> {
  const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
    method: 'DELETE',
  })
  
  const result: ApiV3Response<Task> = await response.json()
  
  if (!result.success) {
    throw new Error(result.error || 'タスクの削除に失敗しました')
  }
  
  return result.data!
}