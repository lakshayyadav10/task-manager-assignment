import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const Login = () => {
  const navigate = useNavigate()

  const { login } = useAuth()

  const [formData, setFormData] = useState({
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
      const { data } = await api.post(
        '/auth/login',
        formData
      )

      login(data)

      toast.success('Login successful')

      navigate('/')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Login failed'
      )
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-100'>
      <div className='bg-white p-8 rounded-2xl shadow-xl w-full max-w-md'>
        <h1 className='text-3xl font-bold text-center mb-8'>
          Welcome Back
        </h1>

        <form
          onSubmit={handleSubmit}
          className='space-y-5'
        >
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
            Login
          </button>
        </form>

        <p className='mt-6 text-center'>
          Don't have an account?

          <Link
            to='/register'
            className='text-blue-500 ml-2'
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
