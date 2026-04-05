import { createTask, updateTask } from '../api';
import type { TaskItem } from '../models/TaskItem';

const mockTask = (): TaskItem => ({
  id: 1,
  title: 'Test task',
  isComplete: false,
  createdAt: '2026-04-02T00:00:00Z',
  dueBy: '2026-04-09T00:00:00Z',
});

function mockFetch(status: number, body: unknown) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : status === 204 ? 'No Content' : 'Error',
    json: jest.fn().mockResolvedValue(body),
    text: jest.fn().mockResolvedValue(JSON.stringify(body)),
  } as unknown as Response);
}

afterEach(() => jest.resetAllMocks());

// ─── createTask ────────────────────────────────────────────────────────────

describe('createTask', () => {
  it('POSTs to /api/tasks with correct body and returns the new task', async () => {
    const created = mockTask();
    mockFetch(200, created);

    const result = await createTask('Test task', false, '2026-04-09');

    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe('/api/tasks');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');

    const sent = JSON.parse(init.body);
    expect(sent.title).toBe('Test task');
    expect(sent.isComplete).toBe(false);
    expect(sent.dueBy).toBe('2026-04-09');

    expect(result).toEqual(created);
  });

  it('sends null dueBy when not provided', async () => {
    mockFetch(200, mockTask());

    await createTask('No due date');

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    const sent = JSON.parse(init.body);
    expect(sent.dueBy).toBeNull();
  });

  it('throws with server message on non-ok response', async () => {
    mockFetch(400, { title: 'Validation failed' });

    await expect(createTask('Bad task')).rejects.toThrow('400 Error: Validation failed');
  });
});

// ─── updateTask ────────────────────────────────────────────────────────────

describe('updateTask', () => {
  it('PUTs to /api/tasks/{id} with correct body', async () => {
    mockFetch(204, null);

    const task = mockTask();
    await updateTask(task);

    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toBe(`/api/tasks/${task.id}`);
    expect(init.method).toBe('PUT');
    expect(init.headers['Content-Type']).toBe('application/json');

    const sent = JSON.parse(init.body);
    expect(sent.title).toBe(task.title);
    expect(sent.isComplete).toBe(task.isComplete);
    expect(sent.dueBy).toBe(task.dueBy);
  });

  it('PUTs with isComplete true when task is marked complete', async () => {
    mockFetch(204, null);

    await updateTask({ ...mockTask(), isComplete: true });

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    const sent = JSON.parse(init.body);
    expect(sent.isComplete).toBe(true);
  });

  it('sends null dueBy when task has no due date', async () => {
    mockFetch(204, null);

    await updateTask({ ...mockTask(), dueBy: null });

    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    const sent = JSON.parse(init.body);
    expect(sent.dueBy).toBeNull();
  });

  it('throws with server message on non-ok response', async () => {
    mockFetch(404, { title: 'Not found' });

    await expect(updateTask(mockTask())).rejects.toThrow('404 Error: Not found');
  });
});
