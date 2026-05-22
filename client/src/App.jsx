import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ProjectDetails from './pages/ProjectDetails'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Tasks from './pages/Tasks'

import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './routes/ProtectedRoute'

function App() {
  return (
    <>
      <Toaster position='top-right' />

      <Routes>
        <Route path='/login' element={<Login />} />

        <Route path='/register' element={<Register />} />
        

        <Route
  path='/projects/:id'
  element={<ProjectDetails />}
/>

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path='/' element={<Dashboard />} />

          <Route path='/projects' element={<Projects />} />

          <Route path='/tasks' element={<Tasks />} />
        </Route>
      </Routes>
    </>
  )
}

export default App