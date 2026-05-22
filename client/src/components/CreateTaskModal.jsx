import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import api from '../services/api'

const CreateTaskModal = ({
  open,
  onClose,
  projectId,
  fetchTasks,
}) => {
  const [members, setMembers] = useState([])

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignedTo: '',
  })

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    try {
      const { data } = await api.get(
        `/projects/${projectId}`
      )

      setMembers(data.members)
    } catch (error) {
      console.log(error)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      await api.post('/tasks', {
        ...formData,
        project: projectId,
      })

      toast.success('Task created')

      fetchTasks()

      onClose()
    } catch (error) {
      toast.error('Failed to create task')
    }
  }

  if (!open) return null

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center'>
      <div className='bg-white p-8 rounded-2xl w-full max-w-lg'>
        <h1 className='text-2xl font-bold mb-6'>
          Create Task
        </h1>

        <form
          onSubmit={handleSubmit}
          className='space-y-4'
        >
          <input
            type='text'
            name='title'
            placeholder='Task Title'
            value={formData.title}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          />

          <textarea
            name='description'
            placeholder='Description'
            value={formData.description}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          />

          <select
            name='priority'
            value={formData.priority}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          >
            <option value='low'>Low</option>
            <option value='medium'>Medium</option>
            <option value='high'>High</option>
          </select>

          <input
            type='date'
            name='dueDate'
            value={formData.dueDate}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          />

          <select
            name='assignedTo'
            value={formData.assignedTo}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          >
            <option value=''>Assign User</option>

            {members.map((member) => (
              <option
                key={member._id}
                value={member._id}
              >
                {member.name}
              </option>
            ))}
          </select>

          <button className='w-full bg-black text-white py-3 rounded-xl'>
            Create Task
          </button>
        </form>
      </div>
    </div>
  )
}

export default CreateTaskModal