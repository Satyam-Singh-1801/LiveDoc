import React, { useState, useRef, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [user, setUser] = useState(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [])

  useEffect(()=>{
    const token = localStorage.getItem('token')
    if (!token) return
    // fetch /api/me to get user profile
    fetch((import.meta.env.VITE_API_BASE || 'http://localhost:8000') + '/api/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=> r.ok ? r.json() : null)
      .then(data=>{ if (data) setUser(data) })
      .catch(()=>{})
  }, [])

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/finddoctor', label: 'Find Doctor' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  // simple wallet amount (in a real app this comes from user profile / API)
  const [walletAmount, setWalletAmount] = useState(0)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [showAddFunds, setShowAddFunds] = useState(false)
  const [amount, setAmount] = useState('')
  const [paymentMessage, setPaymentMessage] = useState('')
  const paymentsRef = useRef(null)

  useEffect(() => {
    const onDocClick2 = (e) => {
      if (paymentsRef.current && !paymentsRef.current.contains(e.target)) {
        setPaymentOpen(false)
      }
    }
    document.addEventListener('click', onDocClick2)
    return () => document.removeEventListener('click', onDocClick2)
  }, [])

  return (
    <header>
      <nav className="bg-gray-700 text-white shadow-md" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-white/10 ring-1 ring-white/20">
                  {/* simple heartbeat SVG */}
                  <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                    <path d="M12 21s-6-4.35-8-7.5C1.5 10.5 4 6 8 6c2 0 3.5 1.5 4 2.5C12.5 7.5 14 6 16 6c4 0 6.5 4.5 4 7.5C18 16.65 12 21 12 21z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                <span className="font-semibold text-lg tracking-tight bg-clip-text text-white">CareClinic</span>
              </Link>
              <div className="hidden md:block">
                <ul className="flex items-center space-x-4" role="menubar" aria-label="Primary">
                  {navLinks.map((link) => (
                    <li key={link.to} role="none">
                      <NavLink
                        to={link.to}
                        role="menuitem"
                        className={({ isActive }) =>
                          `px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`
                        }
                      >
                        {link.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex md:items-center md:gap-3">
                {!user ? (
                  <>
                    <Link to="/login" className="text-sm font-medium hover:underline">Login</Link>
                    <Link to="/register" className="ml-2 inline-flex items-center px-3 py-1.5 bg-white/10 rounded-md text-sm font-medium hover:bg-white/20">Register</Link>
                  </>
                ) : (
                  <>
                    <div className="text-sm">Hello, {user.name}</div>
                    <button onClick={()=>{ localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href='/' }} className="ml-2 inline-flex items-center px-3 py-1.5 bg-white/10 rounded-md text-sm font-medium hover:bg-white/20">Logout</button>
                  </>
                )}
              </div>

              {/* Payments dropdown */}
              <div className="relative" ref={paymentsRef}>
                <button
                  onClick={() => setPaymentOpen((s) => !s)}
                  aria-haspopup="true"
                  aria-expanded={paymentOpen}
                  className="ml-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/8 hover:bg-white/12 focus:outline-none"
                >
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M21 12v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6" />
                    <path d="M16 3v4M8 3v4" />
                  </svg>
                  <span className="hidden sm:inline">Payments</span>
                </button>

                {paymentOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-60 rounded-md shadow-lg bg-white/95 text-gray-800 ring-1 ring-black/5 z-50">
                    <div className="py-3 px-4">
                      <div className="text-sm text-gray-500">Wallet Balance</div>
                      <div className="text-lg font-semibold mt-1">₹{walletAmount.toFixed(2)}</div>
                      <div className="mt-3 grid gap-2">
                        <Link to="/transactions" className="block text-center px-3 py-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100">Transactions</Link>
                        <button onClick={() => { setPaymentOpen(false); setShowAddFunds(true); }} className="block text-center px-3 py-2 rounded-md bg-green-50 text-green-600 hover:bg-green-100">Add Funds</button>
                        <div className="text-xs text-gray-400 mt-2">Secure payments (Stripe/PayPal integration placeholder)</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((s) => !s)}
                  aria-haspopup="true"
                  aria-expanded={profileOpen}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/8 hover:bg-white/12 focus:outline-none"
                >
                  <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-semibold">A</span>
                  <span className="hidden sm:inline">Anand</span>
                  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                  </svg>
                </button>

                {profileOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-44 rounded-md shadow-lg bg-white/95 text-gray-800 ring-1 ring-black/5 z-50">
                    <div className="py-1" role="menu" aria-label="User menu">
                      <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-gray-100" role="menuitem">Profile</Link>
                      <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100" role="menuitem">Logout</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="-mr-2 flex md:hidden">
                <button
                  onClick={() => setMobileOpen((s) => !s)}
                  aria-controls="mobile-menu"
                  aria-expanded={mobileOpen}
                  className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-white/10 focus:outline-none"
                >
                  <span className="sr-only">Open main menu</span>
                  {mobileOpen ? (
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 18L18 6M6 6l12 12" /></svg>
                  ) : (
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h18M3 6h18M3 18h18" /></svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div id="mobile-menu" className="md:hidden bg-gradient-to-b from-blue-700 to-blue-600/95">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-md text-base font-medium text-white ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="border-t border-white/10 mt-2 pt-2">
                <Link to="/profile" className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-white/5">Profile</Link>
                <Link to="/logout" className="block px-3 py-2 rounded-md text-base font-medium text-white hover:bg-white/5">Logout</Link>
              </div>
            </div>
          </div>
        )}
      
      {/* Add Funds modal (simulated payment) */}
      {showAddFunds && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddFunds(false)}></div>
          <div className="relative z-10 w-full max-w-md bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="p-6">
              <h3 className="text-lg font-semibold">Add Funds to Wallet</h3>
              <p className="text-sm text-gray-500 mt-1">Secure payment (placeholder). Enter amount to add to your CareClinic wallet.</p>

              <div className="mt-4">
                <label className="block text-sm font-medium">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-2 block w-full rounded-md border border-gray-200 px-3 py-2"
                  placeholder="e.g., 500"
                />
              </div>

              {paymentMessage && <p className="mt-3 text-sm text-green-600">{paymentMessage}</p>}

              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => { setShowAddFunds(false); setAmount(''); setPaymentMessage(''); }} className="px-4 py-2 rounded-md border">Cancel</button>
                <button
                  onClick={() => {
                    const val = parseFloat(amount)
                    if (isNaN(val) || val <= 0) {
                      setPaymentMessage('Please enter a valid amount.')
                      return
                    }
                    // simulate payment processing delay
                    setPaymentMessage('Processing payment...')
                    setTimeout(() => {
                      setWalletAmount((w) => w + val)
                      setPaymentMessage(`Payment successful — ₹${val.toFixed(2)} added`)
                      setTimeout(() => {
                        setShowAddFunds(false)
                        setAmount('')
                        setPaymentMessage('')
                      }, 1100)
                    }, 900)
                  }}
                  className="px-4 py-2 rounded-md bg-blue-600 text-white"
                >
                  Proceed to Pay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </nav>
    </header>
  )
}

export default Navbar