import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../services/api'
import CreateProjectModal from '../components/CreateProjectModal'

const Projects = () => {
  const [projects, setProjects] = useState([])

  const [open, setOpen] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects')

      setProjects(data)
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className='flex justify-between items-center mb-10'>
        <div>
          <h1 className='text-4xl font-bold'>
            Projects
          </h1>

          <p className='text-gray-500 mt-2'>
            Manage all your team projects
          </p>
        </div>

        <button
          onClick={() => setOpen(true)}
          className='bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition'
        >
          Create Project
        </button>
      </div>

      {/* Projects Grid */}
      {projects.length > 0 ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {projects.map((project) => (
            <Link
              to={`/projects/${project._id}`}
              key={project._id}
            >
              <div className='bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition duration-300 cursor-pointer border border-gray-100'>
                <div className='flex items-start justify-between'>
                  <div>
                    <h2 className='text-2xl font-bold'>
                      {project.name}
                    </h2>

                    <p className='text-gray-500 mt-3 line-clamp-3'>
                      {project.description}
                    </p>
                  </div>

                  <div className='bg-black text-white text-xs px-3 py-1 rounded-full'>
                    Active
                  </div>
                </div>

                <div className='mt-6 flex items-center justify-between'>
                  <div>
                    <p className='text-sm text-gray-400'>
                      Members
                    </p>

                    <p className='font-semibold'>
                      {project.members?.length || 0}
                    </p>
                  </div>

                  <div>
                    <p className='text-sm text-gray-400'>
                      Created
                    </p>

                    <p className='font-semibold'>
                      {new Date(
                        project.createdAt
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className='bg-white rounded-2xl shadow-md p-10 text-center'>
          <h2 className='text-2xl font-bold mb-3'>
            No Projects Yet
          </h2>

          <p className='text-gray-500 mb-6'>
            Create your first project to start managing tasks
          </p>

          <button
            onClick={() => setOpen(true)}
            className='bg-black text-white px-6 py-3 rounded-xl'
          >
            Create Project
          </button>
        </div>
      )}

      {/* Modal */}
      <CreateProjectModal
        open={open}
        onClose={() => setOpen(false)}
        fetchProjects={fetchProjects}
      />
    </div>
  )
}

export default Projects