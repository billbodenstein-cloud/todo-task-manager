import React from 'react';
import { AppBar, Box, Container, CssBaseline, Toolbar, Typography } from '@mui/material';
import TaskList from './components/TaskList';

// NOTE: We'll use material UI for basic styling and components to save time,
// but in a larger app we would likely have a design system and custom components 
// that match product branding.
export default function App() {
  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div">
            Todo Task Manager
          </Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box className="app">
          <TaskList />
        </Box>
      </Container>
    </>
  )
}
