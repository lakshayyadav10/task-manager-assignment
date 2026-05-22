import { useState } from 'react'
import toast from 'react-hot-toast'

import api from '../services/api'

const CreateProjectModal = ({
  open,
  onClose,
  fetchProjects,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      await api.post('/projects', formData)

      toast.success('Project created')

      fetchProjects()

      onClose()
    } catch (error) {
      toast.error('Failed to create project')
    }
  }

  if (!open) return null

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center'>
      <div className='bg-white p-8 rounded-2xl w-full max-w-lg'>
        <h1 className='text-2xl font-bold mb-6'>
          Create Project
        </h1>

        <form
          onSubmit={handleSubmit}
          className='space-y-4'
        >
          <input
            type='text'
            name='name'
            placeholder='Project Name'
            value={formData.name}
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

          <div className='flex justify-end gap-3'>
            <button
              type='button'
              onClick={onClose}
              className='px-5 py-2 border rounded-xl'
            >
              Cancel
            </button>

            <button className='bg-black text-white px-5 py-2 rounded-xl'>
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateProjectModal