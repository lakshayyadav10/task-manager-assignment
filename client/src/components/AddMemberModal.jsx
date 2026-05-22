import { useState } from 'react'
import toast from 'react-hot-toast'

import api from '../services/api'

const AddMemberModal = ({
  open,
  onClose,
  projectId,
}) => {
  const [email, setEmail] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      await api.post(
        `/projects/${projectId}/members`,
        {
          email,
        }
      )

      toast.success('Member added')

      onClose()
    } catch (error) {
      toast.error('Failed to add member')
    }
  }

  if (!open) return null

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center'>
      <div className='bg-white p-8 rounded-2xl w-full max-w-md'>
        <h1 className='text-2xl font-bold mb-6'>
          Add Member
        </h1>

        <form
          onSubmit={handleSubmit}
          className='space-y-4'
        >
          <input
            type='email'
            placeholder='Member Email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className='w-full border p-3 rounded-xl'
          />

          <button className='w-full bg-black text-white py-3 rounded-xl'>
            Add Member
          </button>
        </form>
      </div>
    </div>
  )
}

export default AddMemberModal