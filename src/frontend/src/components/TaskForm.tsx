import React, { useEffect, useState } from 'react';
import { Box, Button, Checkbox, FormControlLabel, TextField, Typography } from '@mui/material';
import { TaskItem } from '../models/TaskItem';
import * as yup from 'yup';

type Props = {
  task: TaskItem | null
  onClose: () => void
  onCreate: (title: string, dueBy?: string | null) => void
  onUpdate: (task: TaskItem) => void
}

export default function TaskForm({ task, onClose, onCreate, onUpdate }: Props) {
  // build schema with today's date so min/max reflect current day
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxAllowed = new Date(today);
  maxAllowed.setDate(maxAllowed.getDate() + 60);

  const schema = yup.object({
    title: yup.string().required('Title is required'),
    dueBy: yup
      .date()
      .required('Due date is required')
      // TODO: Need requirements on what is a valid due date; for now assume >=0 and <60 days
      .min(today, 'Due date cannot be in the past')
      .max(maxAllowed, 'Due date must be within 60 days from today'),
  });

  const [title, setTitle] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const [dueBy, setDueBy] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});  

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setIsComplete(task.isComplete)
      if (task.id === 0) {
        const d = new Date()
        d.setDate(d.getDate() + 7)
        setDueBy(d.toISOString().slice(0, 10))
      } else {
        setDueBy(task.dueBy ? task.dueBy.slice(0, 10) : '')
      }
    } else {
      setTitle('')
      setIsComplete(false)
      const d = new Date()
      d.setDate(d.getDate() + 7)
      setDueBy(d.toISOString().slice(0, 10))
    }
    setErrors({})
  }, [task]);

  if (!task) return null;

  const isNew = task.id === 0;

  const handleSave = async () => {
    try {
      const parsed = { title, dueBy: dueBy || null } as any;
      await schema.validate(parsed, { abortEarly: false });
      if (isNew) {
        onCreate(title, dueBy || null);
      } else {
        onUpdate({ ...task, title, isComplete, dueBy: dueBy || null });
      }
      onClose();
    } catch (err: any) {
      const map: Record<string, string> = {};
      if (err.inner && err.inner.length) {
        for (const e of err.inner) map[e.path] = e.message;
      } else if (err.path) {
        map[err.path] = err.message;
      }
      setErrors(map);
    }
  };

  return (
    <Box className="task-form" sx={{ width: 320, p: 2 }}>
      <Typography variant="h6" gutterBottom>{isNew ? 'New Task' : 'Edit Task'}</Typography>
      <TextField fullWidth label="Title" value={title} onChange={e => setTitle(e.target.value)} sx={{ mb: 2 }} />
      {errors.title && <Typography sx={{ color: 'orange', fontSize: '0.85rem', mb: 1 }}>{errors.title}</Typography>}
      <TextField
        fullWidth
        label="Due by"
        type="date"
        value={dueBy}
        onChange={e => setDueBy(e.target.value)}
        InputLabelProps={{ shrink: true }}
        sx={{ mb: 2 }}
      />
      {errors.dueBy && <Typography sx={{ color: 'orange', fontSize: '0.85rem', mb: 1 }}>{errors.dueBy}</Typography>}
      <FormControlLabel control={<Checkbox checked={isComplete} onChange={e => setIsComplete(e.target.checked)} />} label="Complete" />
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Button variant="contained" onClick={handleSave} disabled={!title.trim()}>
          Save
        </Button>
        <Button variant="outlined" onClick={onClose}>Cancel</Button>
      </Box>
    </Box>
  )
}
