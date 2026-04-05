import { useEffect, useState } from 'react';
import { TaskItem } from '../models/TaskItem';
import { buildTaskFormSchema } from '../schemas/taskFormSchema';

type UseTaskFormProps = {
  task: TaskItem | null;
  onCreate: (title: string, isComplete: boolean, dueBy?: string | null) => void;
  onUpdate: (task: TaskItem) => void;
  onClose: () => void;
};

// NOTE: Moved form state management and validation logic into a custom hook to keep the TaskForm component cleaner
// and more focused on presentation. This also makes the logic easier to test w/Jest in isolation.

export function useTaskForm({ task, onCreate, onUpdate, onClose }: UseTaskFormProps) {
  const [title, setTitle] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const [dueBy, setDueBy] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setIsComplete(task.isComplete);
      if (task.id === 0) {
        const d = new Date();
        d.setDate(d.getDate() + 7);
        setDueBy(d.toISOString().slice(0, 10));
      } else {
        setDueBy(task.dueBy ? task.dueBy.slice(0, 10) : '');
      }
    } else {
      setTitle('');
      setIsComplete(false);
      const d = new Date();
      d.setDate(d.getDate() + 7);
      setDueBy(d.toISOString().slice(0, 10));
    }
    setErrors({});
  }, [task]);

  const handleSave = async () => {
    const schema = buildTaskFormSchema();
    try {
      await schema.validate({ title, dueBy: dueBy || null }, { abortEarly: false });
      if (task!.id === 0) {
        onCreate(title, isComplete, dueBy || null);
      } else {
        onUpdate({ ...task!, title, isComplete, dueBy: dueBy || null });
      }
      onClose();
    } catch (err: any) {
      const map: Record<string, string> = {};
      if (err.inner?.length) {
        for (const e of err.inner) map[e.path] = e.message;
      } else if (err.path) {
        map[err.path] = err.message;
      }
      setErrors(map);
    }
  };

  return { title, setTitle, isComplete, setIsComplete, dueBy, setDueBy, errors, handleSave };
}
