import { useState, useEffect } from 'react'
import { getTasks, createTask, updateTask, deleteTask, Task } from './api'

export function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')

  // タスク一覧を取得
  const loadTasks = async () => {
    try {
      setLoading(true)
      setError(null)
      const fetchedTasks = await getTasks()
      setTasks(fetchedTasks)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'タスクの取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  // タスクを作成
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    try {
      const task = await createTask(newTitle, newDescription)
      setTasks(prev => [...prev, task])
      setNewTitle('')
      setNewDescription('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'タスクの作成に失敗しました')
    }
  }

  // タスクを更新
  const handleUpdateTask = async (id: string) => {
    try {
      const task = await updateTask(id, { 
        title: editTitle, 
        description: editDescription 
      })
      setTasks(prev => prev.map(t => t.id === id ? task : t))
      setEditingId(null)
      setEditTitle('')
      setEditDescription('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'タスクの更新に失敗しました')
    }
  }

  // 完了状態を切り替え
  const handleToggleComplete = async (task: Task) => {
    try {
      const updatedTask = await updateTask(task.id, { completed: !task.completed })
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'タスクの更新に失敗しました')
    }
  }

  // タスクを削除
  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('このタスクを削除しますか？')) return

    try {
      await deleteTask(id)
      setTasks(prev => prev.filter(t => t.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'タスクの削除に失敗しました')
    }
  }

  // 編集開始
  const startEdit = (task: Task) => {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditDescription(task.description)
  }

  // 編集キャンセル
  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditDescription('')
  }

  // 初回読み込み
  useEffect(() => {
    loadTasks()
  }, [])

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ borderBottom: '1px solid #ccc', paddingBottom: '10px', marginBottom: '20px' }}>
        <h1>Takesk - タスク管理アプリ</h1>
        <p>API v3を使用したシンプルなCRUDアプリケーション</p>
      </header>

      <main>
        {/* タスク作成フォーム */}
        <section style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
          <h2>新しいタスクを作成</h2>
          <form onSubmit={handleCreateTask}>
            <div style={{ marginBottom: '10px' }}>
              <input
                type="text"
                placeholder="タスクのタイトル"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
                required
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <textarea
                placeholder="タスクの説明（任意）"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                style={{ width: '100%', padding: '8px', minHeight: '80px' }}
              />
            </div>
            <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>
              タスクを追加
            </button>
          </form>
        </section>

        {/* エラー表示 */}
        {error && (
          <div style={{ padding: '10px', backgroundColor: '#f8d7da', color: '#721c24', border: '1px solid #f5c6cb', borderRadius: '4px', marginBottom: '20px' }}>
            エラー: {error}
          </div>
        )}

        {/* タスク一覧 */}
        <section>
          <h2>タスク一覧</h2>
          
          {loading ? (
            <p>読み込み中...</p>
          ) : tasks.length === 0 ? (
            <p>タスクがありません。上のフォームから新しいタスクを追加してください。</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {tasks.map(task => (
                <div 
                  key={task.id} 
                  style={{ 
                    padding: '15px', 
                    border: '1px solid #ddd', 
                    borderRadius: '8px',
                    backgroundColor: task.completed ? '#f8f9fa' : '#ffffff'
                  }}
                >
                  {editingId === task.id ? (
                    // 編集モード
                    <div>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
                      />
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        style={{ width: '100%', padding: '8px', minHeight: '60px', marginBottom: '10px' }}
                      />
                      <button 
                        onClick={() => handleUpdateTask(task.id)}
                        style={{ marginRight: '10px', padding: '5px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}
                      >
                        保存
                      </button>
                      <button 
                        onClick={cancelEdit}
                        style={{ padding: '5px 15px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px' }}
                      >
                        キャンセル
                      </button>
                    </div>
                  ) : (
                    // 表示モード
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggleComplete(task)}
                          style={{ marginRight: '10px' }}
                        />
                        <h3 style={{ 
                          margin: 0, 
                          textDecoration: task.completed ? 'line-through' : 'none',
                          color: task.completed ? '#6c757d' : '#000'
                        }}>
                          {task.title}
                        </h3>
                      </div>
                      
                      {task.description && (
                        <p style={{ 
                          margin: '0 0 10px 0', 
                          color: task.completed ? '#6c757d' : '#333'
                        }}>
                          {task.description}
                        </p>
                      )}
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '15px' }}>
                        <small style={{ color: '#6c757d' }}>
                          作成: {new Date(task.createdAt).toLocaleDateString('ja-JP')} | 
                          更新: {new Date(task.updatedAt).toLocaleDateString('ja-JP')}
                        </small>
                        
                        <div>
                          <button 
                            onClick={() => startEdit(task)}
                            style={{ marginRight: '10px', padding: '5px 15px', backgroundColor: '#ffc107', color: '#000', border: 'none', borderRadius: '4px' }}
                          >
                            編集
                          </button>
                          <button 
                            onClick={() => handleDeleteTask(task.id)}
                            style={{ padding: '5px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}
                          >
                            削除
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}