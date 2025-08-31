import { Hono } from 'hono'

// タスク型定義
export interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

// API v3 レスポンス型
export interface ApiV3Response<T = any> {
  success: boolean
  data?: T
  error?: string
  version: string
}

// メモリ内ストレージ
let tasks: Task[] = [
  {
    id: '1',
    title: 'サンプルタスク1',
    description: 'これは最初のタスクです',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'サンプルタスク2', 
    description: '完了済みのタスクです',
    completed: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
]

// ID生成関数
function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

// API v3 ルーター
const v3Router = new Hono()

// GET /api/v3/tasks - 全タスク取得
v3Router.get('/tasks', (c) => {
  const response: ApiV3Response<Task[]> = {
    success: true,
    data: tasks,
    version: 'v3'
  }
  return c.json(response)
})

// POST /api/v3/tasks - 新規タスク作成
v3Router.post('/tasks', async (c) => {
  try {
    const body = await c.req.json()
    const { title, description } = body

    if (!title || typeof title !== 'string') {
      const response: ApiV3Response = {
        success: false,
        error: 'タイトルが必要です',
        version: 'v3'
      }
      return c.json(response, 400)
    }

    const newTask: Task = {
      id: generateId(),
      title: title.trim(),
      description: description?.trim() || '',
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    tasks.push(newTask)

    const response: ApiV3Response<Task> = {
      success: true,
      data: newTask,
      version: 'v3'
    }
    return c.json(response, 201)
  } catch (error) {
    const response: ApiV3Response = {
      success: false,
      error: 'リクエストの解析に失敗しました',
      version: 'v3'
    }
    return c.json(response, 400)
  }
})

// PUT /api/v3/tasks/:id - タスク更新
v3Router.put('/tasks/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { title, description, completed } = body

    const taskIndex = tasks.findIndex(task => task.id === id)
    if (taskIndex === -1) {
      const response: ApiV3Response = {
        success: false,
        error: 'タスクが見つかりません',
        version: 'v3'
      }
      return c.json(response, 404)
    }

    const updatedTask: Task = {
      ...tasks[taskIndex],
      ...(title !== undefined && { title: title.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(completed !== undefined && { completed: Boolean(completed) }),
      updatedAt: new Date().toISOString(),
    }

    tasks[taskIndex] = updatedTask

    const response: ApiV3Response<Task> = {
      success: true,
      data: updatedTask,
      version: 'v3'
    }
    return c.json(response)
  } catch (error) {
    const response: ApiV3Response = {
      success: false,
      error: 'リクエストの解析に失敗しました',
      version: 'v3'
    }
    return c.json(response, 400)
  }
})

// DELETE /api/v3/tasks/:id - タスク削除
v3Router.delete('/tasks/:id', (c) => {
  const id = c.req.param('id')
  const taskIndex = tasks.findIndex(task => task.id === id)
  
  if (taskIndex === -1) {
    const response: ApiV3Response = {
      success: false,
      error: 'タスクが見つかりません',
      version: 'v3'
    }
    return c.json(response, 404)
  }

  const deletedTask = tasks.splice(taskIndex, 1)[0]

  const response: ApiV3Response<Task> = {
    success: true,
    data: deletedTask,
    version: 'v3'
  }
  return c.json(response)
})

export default v3Router