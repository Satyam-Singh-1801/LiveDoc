import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiFetch } from '../api'

const Register = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try{
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      })
      // after register, auto-login
      const login = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (login.token) {
        localStorage.setItem('token', login.token)
        localStorage.setItem('user', JSON.stringify(login.user || {}))
        navigate('/finddoctor')
      }
    }catch(err){
      setError(err?.message || 'Register failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-xl shadow p-6">
        <h2 className="text-2xl font-semibold mb-4">Create your account</h2>
        {error && <div className="text-sm text-red-600 mb-3">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Full name</label>
            <input value={name} onChange={(e)=>setName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input value={email} onChange={(e)=>setEmail(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Password</label>
            <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" />
          </div>
          <div className="flex items-center justify-between">
            <Link to="/login" className="text-sm text-blue-600">Already have an account?</Link>
            <button type="submit" className="px-4 py-2 rounded-md bg-blue-600 text-white">Create account</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Register
