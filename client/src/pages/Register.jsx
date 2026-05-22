import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import api from '../services/api'

const Register = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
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
      await api.post('/auth/register', formData)

      toast.success('Registration successful')

      navigate('/login')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Register failed'
      )
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <div className='bg-white p-8 rounded-2xl shadow-xl w-full max-w-md'>
        <h1 className='text-3xl font-bold text-center mb-8'>
          Create Account
        </h1>

        <form
          onSubmit={handleSubmit}
          className='space-y-5'
        >
          <input
            type='text'
            name='name'
            placeholder='Name'
            value={formData.name}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          />

          <input
            type='email'
            name='email'
            placeholder='Email'
            value={formData.email}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          />

          <input
            type='password'
            name='password'
            placeholder='Password'
            value={formData.password}
            onChange={handleChange}
            className='w-full border p-3 rounded-xl'
          />

          <button className='w-full bg-black text-white py-3 rounded-xl hover:bg-gray-800'>
            Register
          </button>
        </form>

        <p className='mt-6 text-center'>
          Already have an account?

          <Link
            to='/login'
            className='text-blue-500 ml-2'
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register