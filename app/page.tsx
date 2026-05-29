'use client'

import { useState, useEffect, useRef } from 'react'

type Task = {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

type Filter = 'all' | 'active' | 'completed'

const STORAGE_KEY = 'tasktracker-tasks'

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

const TASK_COLORS = [
  'from-pink-50 to-rose-50 border-pink-200',
  'from-purple-50 to-violet-50 border-purple-200',
  'from-blue-50 to-cyan-50 border-blue-200',
  'from-emerald-50 to-teal-50 border-emerald-200',
  'from-amber-50 to-yellow-50 border-amber-200',
  'from-orange-50 to-red-50 border-orange-200',
]

const CHECK_COLORS = [
  'bg-pink-400 border-pink-400',
  'bg-violet-400 border-violet-400',
  'bg-blue-400 border-blue-400',
  'bg-emerald-400 border-emerald-400',
  'bg-amber-400 border-amber-400',
  'bg-orange-400 border-orange-400',
]

const BORDER_HOVER = [
  'hover:border-pink-300',
  'hover:border-violet-300',
  'hover:border-blue-300',
  'hover:border-emerald-300',
  'hover:border-amber-300',
  'hover:border-orange-300',
]

function getColorIndex(id: string): number {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) & 0xffff
  return hash % TASK_COLORS.length
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [inputValue, setInputValue] = useState('')
  const [mounted, setMounted] = useState(false)
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) setTasks(JSON.parse(stored))
    } catch {}
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks, mounted])

  const addTask = () => {
    const text = inputValue.trim()
    if (!text) return
    setTasks(prev => [{ id: generateId(), text, completed: false, createdAt: Date.now() }, ...prev])
    setInputValue('')
    inputRef.current?.focus()
  }

  const toggleTask = (id: string) =>
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)))

  const deleteTask = (id: string) => {
    setDeletingIds(prev => new Set(prev).add(id))
    setTimeout(() => {
      setTasks(prev => prev.filter(t => t.id !== id))
      setDeletingIds(prev => { const n = new Set(prev); n.delete(id); return n })
    }, 200)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') addTask()
  }

  const filteredTasks = tasks.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const completedCount = tasks.filter(t => t.completed).length
  const totalCount = tasks.length
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  const filterTabs: { label: string; value: Filter; emoji: string }[] = [
    { label: 'Все', value: 'all', emoji: '✨' },
    { label: 'Активные', value: 'active', emoji: '🔥' },
    { label: 'Готово', value: 'completed', emoji: '🎉' },
  ]

  const emptyMessages: Record<Filter, { emoji: string; text: string }> = {
    all: { emoji: '🌈', text: 'Пока задач нет. Добавь первую!' },
    active: { emoji: '🎊', text: 'Все задачи выполнены. Отлично!' },
    completed: { emoji: '💪', text: 'Ещё нет выполненных задач.' },
  }

  if (!mounted) {
    return (
      <main className="min-h-screen flex items-start justify-center pt-16 pb-10 px-4" style={{ background: 'linear-gradient(135deg, #fdf4ff 0%, #fef3c7 50%, #ecfdf5 100%)' }}>
        <div className="w-full max-w-lg">
          <div className="h-10 bg-purple-100 rounded-2xl animate-pulse mb-8" />
        </div>
      </main>
    )
  }

  return (
    <main
      className="min-h-screen flex items-start justify-center pt-12 pb-16 px-4"
      style={{ background: 'linear-gradient(135deg, #fdf4ff 0%, #fef9c3 50%, #ecfdf5 100%)' }}
    >
      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="text-5xl mb-3">📋</div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-violet-600">
            Таск-трекер
          </h1>
          <p className="text-sm text-slate-500">
            {totalCount === 0 ? (
              '✨ Начни с добавления первой задачи!'
            ) : (
              <>
                <span className="font-bold text-purple-500">{completedCount}</span>
                <span className="text-slate-400"> из </span>
                <span className="font-bold text-slate-600">{totalCount}</span>
                <span className="text-slate-400"> задач выполнено</span>
              </>
            )}
          </p>
        </div>

        {/* Progress bar */}
        {totalCount > 0 && (
          <div className="mb-6 h-3 bg-white rounded-full overflow-hidden shadow-inner border border-purple-100">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #a855f7, #ec4899, #f59e0b)',
              }}
            />
          </div>
        )}

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Добавь новую задачу... ✏️"
            className="flex-1 px-4 py-3 rounded-2xl border-2 border-purple-200 bg-white text-slate-700 placeholder-purple-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all shadow-sm hover:shadow-md"
          />
          <button
            onClick={addTask}
            disabled={!inputValue.trim()}
            className="px-5 py-3 text-white text-sm font-bold rounded-2xl transition-all duration-150 shadow-md hover:shadow-lg active:scale-95 select-none disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #a855f7, #ec4899)' }}
          >
            + Добавить
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 mb-5 bg-white/70 backdrop-blur p-1.5 rounded-2xl shadow-sm border border-purple-100">
          {filterTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all duration-200 select-none ${
                filter === tab.value
                  ? 'text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              style={filter === tab.value ? { background: 'linear-gradient(135deg, #a855f7, #ec4899)' } : {}}
            >
              {tab.emoji} {tab.label}
              {tab.value === 'active' && tasks.filter(t => !t.completed).length > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-xs bg-white/30 rounded-full">
                  {tasks.filter(t => !t.completed).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Task list */}
        <div className="space-y-2.5">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-14 text-slate-400 text-sm select-none">
              <div className="text-5xl mb-3">{emptyMessages[filter].emoji}</div>
              {emptyMessages[filter].text}
            </div>
          ) : (
            filteredTasks.map(task => {
              const ci = getColorIndex(task.id)
              return (
                <div
                  key={task.id}
                  className={`group flex items-center gap-3 bg-gradient-to-r ${TASK_COLORS[ci]} border-2 ${BORDER_HOVER[ci]} rounded-2xl px-4 py-3.5 shadow-sm transition-all duration-200 hover:shadow-md ${
                    deletingIds.has(task.id) ? 'opacity-0 translate-x-8' : 'opacity-100 translate-x-0'
                  }`}
                  style={{ transition: 'opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease' }}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.completed ? 'Отметить активной' : 'Отметить выполненной'}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      task.completed ? CHECK_COLORS[ci] : 'border-slate-300 bg-white hover:border-purple-400'
                    }`}
                  >
                    {task.completed && (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  {/* Task text */}
                  <span className={`flex-1 text-sm leading-relaxed transition-all duration-200 ${
                    task.completed ? 'line-through text-slate-400' : 'text-slate-700 font-medium'
                  }`}>
                    {task.text}
                  </span>

                  {/* Delete button */}
                  <button
                    onClick={() => deleteTask(task.id)}
                    aria-label="Удалить задачу"
                    className="flex-shrink-0 opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all duration-150 active:scale-90"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        {completedCount > 0 && (
          <div className="mt-5 text-center">
            <button
              onClick={() => setTasks(prev => prev.filter(t => !t.completed))}
              className="text-xs text-slate-400 hover:text-red-400 transition-colors duration-150 underline underline-offset-2"
            >
              🗑️ Удалить {completedCount} выполненных
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
