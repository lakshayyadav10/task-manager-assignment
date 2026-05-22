import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  LogOut,
} from 'lucide-react'

import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const DashboardLayout = () => {
  const { user, logout } = useAuth()

  const navigate = useNavigate()

  const handleLogout = () => {
    logout()

    navigate('/login')
  }

  return (
    <div className='flex min-h-screen'>
      <aside className='w-64 bg-black text-white p-6 flex flex-col justify-between'>
        <div>
          <h1 className='text-3xl font-bold mb-10'>
            TaskFlow
          </h1>

          <nav className='space-y-6'>
            <Link
              to='/'
              className='flex items-center gap-3 hover:text-gray-300'
            >
              <LayoutDashboard size={20} />
              Dashboard
            </Link>

            <Link
              to='/projects'
              className='flex items-center gap-3 hover:text-gray-300'
            >
              <FolderKanban size={20} />
              Projects
            </Link>

            <Link
              to='/tasks'
              className='flex items-center gap-3 hover:text-gray-300'
            >
              <CheckSquare size={20} />
              Tasks
            </Link>
          </nav>
        </div>

        <div>
          <div className='mb-4'>
            <p className='font-semibold'>{user?.name}</p>
            <p className='text-sm text-gray-400'>
              {user?.email}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className='w-full bg-red-500 hover:bg-red-600 py-3 rounded-xl flex items-center justify-center gap-2'
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className='flex-1 bg-gray-100 p-8'>
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout