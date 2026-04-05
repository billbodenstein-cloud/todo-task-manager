import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTasks, createTask, updateTask, deleteTask } from '../api';
import { TaskItem } from '../models/TaskItem';
import { Box, Button, IconButton, Typography, Alert } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { DataGrid, GridColDef, GridRowParams } from '@mui/x-data-grid';
import TaskForm from './TaskForm';

export default function TaskList() {
  const qc = useQueryClient();

  const { data: tasks = [], isLoading, error: queryError } = useQuery<TaskItem[], Error>(
    ['tasks'],
    fetchTasks,
    // TODO: turning off retry since we're on localhost, but we should be retrying
    // if backend moved remotely, with the number of retries and delay being configurable and/or
    // based on request type and error type
    { retry: false }
  );

  const createMut = useMutation<TaskItem, Error, { title: string; isComplete: boolean; dueBy?: string | null }>(
    ({ title, isComplete, dueBy }: { title: string; isComplete: boolean; dueBy?: string | null }) => createTask(title, isComplete, dueBy),
    {
      onSuccess: () => {
        qc.invalidateQueries(['tasks']);
      },
      retry: false,
    }
  );

  const updateMut = useMutation<void, Error, TaskItem>(
    (t: TaskItem) => updateTask(t),
    {
      onSuccess: () => {
        qc.invalidateQueries(['tasks']);
      },
      retry: false,
    }
  );

  const deleteMut = useMutation<void, Error, number>(
    (id: number) => deleteTask(id),
    {
      onSuccess: () => {
        qc.invalidateQueries(['tasks']);
      },
      retry: false,
    }
  );

  const [selected, setSelected] = useState<TaskItem | null>(null);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  const handleDelete = useCallback((id: number) => {
    if (selectedRef.current?.id === id) setSelected(null);
    deleteMut.mutate(id);
  }, [deleteMut.mutate]);

  const rows = useMemo(() => tasks.map(t => ({ ...t })), [tasks]);

  const columns = useMemo<GridColDef[]>(() => [
    { field: 'title', headerName: 'Title', flex: 1, minWidth: 150 },
    {
      field: 'dueBy',
      headerName: 'Due By',
      width: 140,
      type: 'date',
      valueGetter: ({ value }) => (value ? new Date(value) : null),
      valueFormatter: ({ value }) => (value ? (value as Date).toLocaleDateString() : ''),
    },
    {
      field: 'isComplete',
      headerName: 'State',
      width: 120,
      type: 'singleSelect',
      valueOptions: [
        { value: false, label: 'Open' },
        { value: true, label: 'Complete' },
      ],
      valueFormatter: ({ value }) => (value ? 'Complete' : 'Open'),
    },
    {
      field: 'actions',
      headerName: 'Delete?',
      width: 80,
      sortable: false,
      filterable: false,
      renderCell: params => (

        <IconButton 
          size="small" 
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(params.row.id);
          }}
        >
          <CloseIcon />
        </IconButton>        
      )
    }
  ], [handleDelete])


  const handleRowClick = (params: GridRowParams) => setSelected(params.row as TaskItem);

  const handleNew = () => setSelected({ id: 0, title: '', isComplete: false, createdAt: new Date().toISOString() });

  const handleCloseForm = () => setSelected(null);

  const handleCreate = (title: string, isComplete: boolean, dueBy?: string | null) => {
    createMut.mutate({ title, isComplete, dueBy }, { onSuccess: () => setSelected(null) });
  };

  const handleUpdate = (task: TaskItem) => {
    updateMut.mutate(task, { onSuccess: () => setSelected(null) });
  };

  const displayedError =
    queryError?.message ||
    createMut.error?.message ||
    updateMut.error?.message ||
    deleteMut.error?.message ||
    null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
      {displayedError && (
        <Alert
          severity="error"
          onClose={() => {
            createMut.reset();
            updateMut.reset();
            deleteMut.reset();
          }}
        >
          {displayedError}
        </Alert>
      )}
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6">Tasks</Typography>
            <Button variant="contained" onClick={handleNew}>New Task</Button>
          </Box>

          {/* NOTE: Using MUI Datagrid for simplicity and to save time supporting pagination, sorting, and filtering */}
          <DataGrid
            className="tasks-grid"
            rows={rows}
            columns={columns}
            getRowId={r => r.id}
            getRowClassName={params => params.row.isComplete ? 'row-complete' : ''}
            loading={isLoading}
            localeText={{ noRowsLabel: 'No tasks' }}
            onRowClick={handleRowClick}
            rowSelectionModel={selected && selected.id !== 0 ? [selected.id] : []}
            autoHeight
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10, page: 0 },
              },
            }}
            // TODO: May want this to be configurable; also if supporting large datasets, probably
            // use server-side pagination, sorting, and filtering instead of client-side. 
            pageSizeOptions={[10]}
          />
        </Box>

        <Box sx={{ width: 320, flexShrink: 0 }}>
          <TaskForm task={selected} onClose={handleCloseForm} onCreate={handleCreate} onUpdate={handleUpdate} />
        </Box>
      </Box>
    </Box>
  )
}
