import React from 'react';
import { Box, Button, Checkbox, FormControlLabel, TextField, Typography } from '@mui/material';
import { TaskItem } from '../models/TaskItem';
import { useTaskForm } from '../hooks/useTaskForm';

type Props = {
  task: TaskItem | null
  onClose: () => void
  onCreate: (title: string, isComplete: boolean, dueBy?: string | null) => void
  onUpdate: (task: TaskItem) => void
}

export default function TaskForm({ task, onClose, onCreate, onUpdate }: Props) {
  const { title, setTitle, isComplete, setIsComplete, dueBy, setDueBy, errors, handleSave } =
    useTaskForm({ task, onCreate, onUpdate, onClose });

  if (!task) return null;

  const isNew = task.id === 0;

  return (
    <Box className="task-form" sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2 }}>
      <Typography variant="h6" gutterBottom>{isNew ? 'New Task' : 'Edit Task'}</Typography>
      <TextField 
        fullWidth 
        label="Title" 
        value={title} 
        onChange={e => setTitle(e.target.value)} 
        sx={{ mb: 2 }} 
      />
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
      <FormControlLabel 
        control={<Checkbox checked={isComplete} onChange={e => setIsComplete(e.target.checked)} />} 
        label="Complete" 
      />
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Button variant="contained" onClick={handleSave} disabled={!title.trim()}>
          Save
        </Button>
        <Button variant="outlined" onClick={onClose}>Cancel</Button>
      </Box>
    </Box>
  )
}
