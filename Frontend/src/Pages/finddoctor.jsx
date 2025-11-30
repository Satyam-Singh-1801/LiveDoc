import React, { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../Components/Navbar'
import Footer from '../Components/Footer'
import { apiFetch } from '../api'

const departmentsFromData = (data) => {
  const set = new Set()
  data.forEach((d) => set.add(d.department))
  return Array.from(set)
}

const FindDoctor = () => {
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [doctors, setDoctors] = useState([])
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingName, setBookingName] = useState('')
  const [bookingEmail, setBookingEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const departments = useMemo(() => departmentsFromData(doctors), [doctors])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return doctors.filter((d) => {
      const matchesQuery = q === '' || (d.name || '').toLowerCase().includes(q) || (d.specialization || '').toLowerCase().includes(q)
      const matchesDept = department === '' || d.department === department
      return matchesQuery && matchesDept
    })
  }, [doctors, query, department])

  const onSearch = (e) => {
    e?.preventDefault()
  }

  async function loadDoctors(){
    setLoading(true)
    try{
      const data = await apiFetch('/api/doctors')
      // normalize id field
      const normalized = (data||[]).map(d=>({ ...d, id: d.id || d._id }))
      setDoctors(normalized)
    }catch(err){
      console.error('Failed to load doctors', err)
    }finally{ setLoading(false) }
  }

  const navigate = useNavigate()
  useEffect(()=>{
    // require login to view doctors
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }
    loadDoctors()
  }, [])

  const openBooking = async (doctor) => {
    setSelectedDoctor(doctor)
    setSelectedSlot('')
    setBookingName('')
    setBookingEmail('')
    setBookingMessage('')
    setLoading(true)
    try{
      const slots = await apiFetch(`/api/doctors/${doctor.id}/slots`)
      const normalizedSlots = (slots||[]).map(s=>({ ...s, id: s.id || s._id }))
      setSelectedDoctor({ ...doctor, slots: normalizedSlots })
      setSelectedSlot(normalizedSlots?.[0]?.id || '')
    }catch(err){
      console.error('Failed to load slots', err)
      setBookingMessage('Failed to load slots')
    }finally{ setLoading(false) }
  }

  const confirmBooking = async () => {
    if (!selectedDoctor) return
    if (!selectedSlot) {
      setBookingMessage('Please choose a slot to book.')
      return
    }
    setBookingMessage('')
    setLoading(true)
    try{
      await apiFetch('/api/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ slot_id: selectedSlot, user_name: bookingName || 'Guest', user_email: bookingEmail || 'guest@example.com' })
      })
      const start = (selectedDoctor.slots||[]).find(s=>s.id===selectedSlot)?.start
      setBookingMessage(`Successfully booked ${selectedDoctor.name} on ${new Date(start).toLocaleString()}`)
      // reload doctors so slot counts update
      loadDoctors()
    }catch(err){
      console.error(err)
      setBookingMessage(err.message || 'Booking failed')
    }finally{ setLoading(false) }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-800">
     

      <main className="flex-grow">
        {/* Hero area re-using a calming healthcare background */}
        <section className="relative bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1584438784647-4a9f9a3f0f3d?auto=format&fit=crop&w=1650&q=80')` }} aria-label="Find a doctor hero">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 via-transparent to-blue-700/50"></div>
          <div className="relative z-10 max-w-7xl mx-auto px-4 py-24 text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-yellow-300">Welcome to CareClinic</h1>
            <p className="mt-3 text-lg text-yellow-100">Search top doctors and book appointments instantly</p>
          </div>
        </section>

        {/* Search bar area - floating box */}
        <section className="-mt-12 max-w-7xl mx-auto px-4">
          <form onSubmit={onSearch} className="bg-white/90 backdrop-blur-sm shadow-xl rounded-xl p-4 md:p-6 flex flex-col md:flex-row items-center gap-4">
            <label htmlFor="q" className="sr-only">Name or specialization</label>
            <input
              id="q"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name or specialization"
              className="flex-1 min-w-0 px-4 py-3 rounded-md border border-gray-200 shadow-sm"
            />

            <label htmlFor="department" className="sr-only">Department</label>
            <select id="department" value={department} onChange={(e) => setDepartment(e.target.value)} className="w-64 px-4 py-3 rounded-md border border-gray-200">
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <button type="submit" className="ml-auto inline-flex items-center px-6 py-3 rounded-md bg-gradient-to-r from-cyan-400 to-blue-600 text-black font-medium shadow hover:scale-105 transition">Search</button>
          </form>
        </section>

        {/* Results */}
        <section className="max-w-7xl mx-auto px-4 py-12">
          {filtered.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">No doctors match your search.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {filtered.map((doc) => (
                <article key={doc.id} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                  <header className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold">{doc.name}</h2>
                      <p className="text-sm text-gray-500 mt-1">{doc.specialization}</p>
                      <p className="text-sm text-gray-400 mt-1">{doc.department}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-gray-500">Fees:</p>
                      <p className="font-semibold">₹{doc.fees.toFixed(2)}</p>
                    </div>
                  </header>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      {doc.slots && doc.slots.length > 0 ? (
                        <p>{doc.slots.length} slot{doc.slots.length > 1 ? 's' : ''} available</p>
                      ) : (
                        <p className="text-gray-400">No slots available</p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <button onClick={() => openBooking(doc)} className={`px-3 py-1.5 rounded-md text-sm font-medium ${doc.slots && doc.slots.length > 0 ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`} disabled={!doc.slots || doc.slots.length === 0} aria-disabled={!doc.slots || doc.slots.length === 0}>
                        Book
                      </button>

                      <a href={`/doctor/${doc.id}`} className="px-3 py-1.5 rounded-md border border-gray-200 text-sm hover:bg-gray-50">Profile</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Booking modal (simple) */}
        {selectedDoctor && (
          <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedDoctor(null)}></div>
            <div className="relative z-10 w-full max-w-lg bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-6">
                <h3 className="text-lg font-semibold">Book with {selectedDoctor.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{selectedDoctor.specialization} — {selectedDoctor.department}</p>

                <div className="mt-4">
                  <label className="block text-sm font-medium">Choose slot</label>
                  <select className="mt-2 block w-full rounded-md border border-gray-200 px-3 py-2" value={selectedSlot} onChange={(e) => setSelectedSlot(e.target.value)}>
                    <option value="">Select a slot</option>
                    {(selectedDoctor.slots || []).map((s) => (
                      <option key={s.id} value={s.id}>{new Date(s.start).toLocaleString()}</option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3">
                  <input className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" placeholder="Your full name" value={bookingName} onChange={(e)=>setBookingName(e.target.value)} />
                  <input className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" placeholder="Your email" value={bookingEmail} onChange={(e)=>setBookingEmail(e.target.value)} />
                </div>

                {bookingMessage && <p className="mt-3 text-sm text-green-600">{bookingMessage}</p>}

                <div className="mt-6 flex justify-end gap-3">
                  <button onClick={() => setSelectedDoctor(null)} className="px-4 py-2 rounded-md border">Cancel</button>
                  <button onClick={confirmBooking} className="px-4 py-2 rounded-md bg-blue-600 text-white" disabled={loading}>{loading ? 'Working...' : 'Confirm Booking'}</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

   
    </div>
  )
}

export default FindDoctor
