// import React, { useState } from 'react'
// import { useNavigate, Link } from 'react-router-dom'
// import { apiFetch } from '../api'

// const Login = () => {
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [error, setError] = useState('')
//   const navigate = useNavigate()

//   const onSubmit = async (e) => {
//     e.preventDefault()
//     setError('')
//     try{
//       const res = await apiFetch('/api/auth/login', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email, password })
//       })
//       if (res.token) {
//         localStorage.setItem('token', res.token)
//         // optionally store user
//         localStorage.setItem('user', JSON.stringify(res.user || {}))
//         navigate('/finddoctor')
//       }
//     }catch(err){
//       setError(err?.message || 'Login failed')
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <div className="max-w-md w-full bg-white rounded-xl shadow p-6">
//         <h2 className="text-2xl font-semibold mb-4">Sign in to CareClinic</h2>
//         {error && <div className="text-sm text-red-600 mb-3">{error}</div>}
//         <form onSubmit={onSubmit} className="space-y-4">
//           <div>
//             <label className="block text-sm font-medium">Email</label>
//             <input value={email} onChange={(e)=>setEmail(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" />
//           </div>
//           <div>
//             <label className="block text-sm font-medium">Password</label>
//             <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" />
//           </div>
//           <div className="flex items-center justify-between">
//             <Link to="/register" className="text-sm text-blue-600">Create account</Link>
//             <button type="submit" className="px-4 py-2 rounded-md bg-blue-600 text-white">Sign in</button>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default Login
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiFetch } from '../api'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (res.token) {
        localStorage.setItem('token', res.token)
        localStorage.setItem('user', JSON.stringify(res.user || {}))
        navigate('/finddoctor')
      }
    } catch (err) {
      setError(err?.message || 'Login failed')
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-green-600 to-emerald-500 overflow-hidden">

      {/* Animated BG Circles */}
      <div className="absolute w-60 h-60 bg-white/10 rounded-full blur-2xl animate-ping top-10 left-10"></div>
      <div className="absolute w-72 h-72 bg-emerald-300/20 rounded-full blur-3xl bottom-10 right-10 animate-pulse"></div>

      {/* Login Card */}
      <div className="relative w-full max-w-md bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl p-8 animate-slideUp">
        <h2 className="text-3xl font-bold text-center text-emerald-600">
          Welcome to LiveDoc
        </h2>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Sign in to continue
        </p>

        {error && (
          <div className="text-sm text-red-600 mb-3 text-center bg-red-100/40 p-2 rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
              required
              className="mt-1 w-full px-4 py-2.5 rounded-lg bg-gray-50 border border-gray-200 
                        focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="Enter your email"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e)=>setPassword(e.target.value)}
              required
              className="mt-1 w-full px-4 py-2.5 rounded-lg bg-gray-50 border border-gray-200 
                        focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              placeholder="Enter your password"
            />
          </div>

          <div className="flex items-center justify-between mt-2">
            <Link
              to="/register"
              className="text-sm text-emerald-600 hover:underline hover:text-emerald-700"
            >
              Create Account
            </Link>

            <button
              type="submit"
              className="px-6 py-2.5 font-semibold rounded-lg bg-emerald-600 text-white shadow-md
                        hover:bg-emerald-700 hover:shadow-lg hover:-translate-y-0.5 
                        transition-all duration-300"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login
