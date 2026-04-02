import type { components } from '../api-types.gen';

type _Generated = components['schemas']['TaskItemDto'];

// Derived from the backend-generated schema.
// Fields are marked required here because the API always returns them.
export type TaskItem = {
  id: NonNullable<_Generated['id']>;
  title: NonNullable<_Generated['title']>;
  isComplete: NonNullable<_Generated['isComplete']>;
  createdAt: NonNullable<_Generated['createdAt']>;
  dueBy?: _Generated['dueBy'];
};

export function emptyTask(): TaskItem {
  return { id: 0, title: '', isComplete: false, createdAt: new Date().toISOString(), dueBy: null };
}
