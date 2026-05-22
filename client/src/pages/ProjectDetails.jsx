import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import api from '../services/api'

import TaskCard from '../components/TaskCard'
import AddMemberModal from '../components/AddMemberModal'
import CreateTaskModal from '../components/CreateTaskModal'

const ProjectDetails = () => {
  const { id } = useParams()

  const [project, setProject] = useState(null)

  const [tasks, setTasks] = useState([])

  const [memberModal, setMemberModal] = useState(false)

  const [taskModal, setTaskModal] = useState(false)

  useEffect(() => {
    fetchProject()

    fetchTasks()
  }, [])

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`)

      setProject(data)
    } catch (error) {
      console.log(error)
    }
  }

  const fetchTasks = async () => {
    try {
      const { data } = await api.get(
        `/tasks/project/${id}`
      )

      setTasks(data)
    } catch (error) {
      console.log(error)
    }
  }

  const todoTasks = tasks.filter(
    (task) => task.status === 'todo'
  )

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'in-progress'
  )

  const doneTasks = tasks.filter(
    (task) => task.status === 'done'
  )

  return (
    <div>
      <div className='flex justify-between items-center mb-10'>
        <div>
          <h1 className='text-4xl font-bold'>
            {project?.name}
          </h1>

          <p className='text-gray-500 mt-2'>
            {project?.description}
          </p>
        </div>

        <div className='flex gap-4'>
          <button
            onClick={() => setMemberModal(true)}
            className='bg-blue-500 text-white px-5 py-3 rounded-xl'
          >
            Add Member
          </button>

          <button
            onClick={() => setTaskModal(true)}
            className='bg-black text-white px-5 py-3 rounded-xl'
          >
            Create Task
          </button>
        </div>
      </div>

      <div className='grid grid-cols-3 gap-6'>
        <div className='bg-gray-200 p-5 rounded-2xl min-h-[600px]'>
          <h2 className='text-2xl font-bold mb-5'>
            Todo
          </h2>

          {todoTasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>

        <div className='bg-gray-200 p-5 rounded-2xl min-h-[600px]'>
          <h2 className='text-2xl font-bold mb-5'>
            In Progress
          </h2>

          {inProgressTasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>

        <div className='bg-gray-200 p-5 rounded-2xl min-h-[600px]'>
          <h2 className='text-2xl font-bold mb-5'>
            Done
          </h2>

          {doneTasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      </div>

      <AddMemberModal
        open={memberModal}
        onClose={() => setMemberModal(false)}
        projectId={id}
      />

      <CreateTaskModal
        open={taskModal}
        onClose={() => setTaskModal(false)}
        projectId={id}
        fetchTasks={fetchTasks}
      />
    </div>
  )
}

export default ProjectDetails