import type { TaskItem } from './models/TaskItem';
import type { components } from './api-types.gen';

type CreateTaskBody = components['schemas']['CreateTaskDto'];
type UpdateTaskBody = components['schemas']['UpdateTaskDto'];

async function readError(res: Response) {
  try {
    const text = await res.text();
    try {
      const obj = JSON.parse(text);
      const bodyMsg = obj?.message ?? obj?.error ?? obj?.title ?? obj?.detail;
      const statusPart = `${res.status} ${res.statusText}`;
      console.error('API error response:', { status: res.status, statusText: res.statusText, body: obj });
      if (bodyMsg) return `${statusPart}: ${bodyMsg}`;
      if (text) return `${statusPart}: ${text}`;
      return statusPart;
    } catch {
      const statusPart = `${res.status} ${res.statusText}`;
      console.error('API error response (non-json):', { status: res.status, statusText: res.statusText, bodyText: text });
      return text ? `${statusPart}: ${text}` : statusPart;
    }
  } catch {
    return res.statusText;
  }
}

export async function fetchTasks(): Promise<TaskItem[]> {
  const res = await fetch(
    '/api/tasks'
  );
  if (!res.ok) {
    const msg = await readError(res);
    throw new Error(msg || 'Failed to fetch tasks');
  }
  return res.json();
}

export async function createTask(title: string, isComplete: boolean = false, dueBy?: string | null): Promise<TaskItem> {
  const body: CreateTaskBody = { title, isComplete, dueBy: dueBy ?? null };
  const res = await fetch(
    '/api/tasks',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
  );
  if (!res.ok) {
    const msg = await readError(res);
    throw new Error(msg || 'Failed to create task');
  }
  return res.json();
}

export async function updateTask(task: TaskItem): Promise<void> {
  const body: UpdateTaskBody = { title: task.title, isComplete: task.isComplete, dueBy: task.dueBy ?? null };
  const res = await fetch(
    `/api/tasks/${task.id}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
  );
  if (!res.ok) {
    const msg = await readError(res);
    throw new Error(msg || 'Failed to update task');
  }
}

export async function deleteTask(id: number): Promise<void> {
  const res = await fetch(
    `/api/tasks/${id}`,
    { method: 'DELETE' }
  );
  if (!res.ok) {
    const msg = await readError(res);
    throw new Error(msg || 'Failed to delete task');
  }
}
