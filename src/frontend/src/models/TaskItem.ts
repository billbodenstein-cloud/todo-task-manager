export type TaskItem = {
  id: number
  title: string
  isComplete: boolean
  createdAt: string
  dueBy?: string | null
}

export function emptyTask(): TaskItem {
  return { id: 0, title: '', isComplete: false, createdAt: new Date().toISOString(), dueBy: null }
}
