// import React, { useState, useEffect } from 'react'
// import { Link } from 'react-router-dom'
// import Navbar from '../Components/Navbar'
// import Footer from '../Components/Footer'
// import { apiFetch } from '../api'

// const SAMPLE_UPCOMING = []

// const Dashboard = () => {
//   const [pending] = useState([])
//   const [upcoming, setUpcoming] = useState(SAMPLE_UPCOMING)
//   const [callActive, setCallActive] = useState(null)
//   const [prescriptionFor, setPrescriptionFor] = useState(null)

//   const startCall = (appt) => {
//     setCallActive(appt.id)
//     // simulate call start — integrate with WebRTC / signaling when ready
//     setTimeout(() => setCallActive(null), 7000)
//   }

//   useEffect(()=>{
//     // load appointments from backend
//     apiFetch('/api/appointments').then(data=>{
//       // map backend bookings to expected UI shape
//       const mapped = (data||[]).map((b, idx)=>({
//         id: b.id || b._id || idx,
//         patient: b.user_name || b.user || 'Patient',
//         datetime: (b.slot && b.slot.start) || b.created_at || new Date().toISOString(),
//         raw: b
//       }))
//       setUpcoming(mapped)
//     }).catch(err=>{
//       console.error('Failed to load appointments', err)
//     })
//   }, [])

//   const openPrescription = (appt) => {
//     setPrescriptionFor(appt)
//   }

//   const closePrescription = () => setPrescriptionFor(null)

//   return (
//     <div className="min-h-screen flex flex-col bg-white text-gray-800">
    

//       <main className="flex-grow">
//         {/* Hero (matches site visuals) */}
//         <section className="relative bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1584438784647-4a9f9a3f0f3d?auto=format&fit=crop&w=1650&q=80')` }} aria-hidden>
//           <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 via-transparent to-blue-700/50"></div>
//           <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 text-center">
//             <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-yellow-300">Welcome to CareClinic</h1>
//             <p className="mt-2 text-yellow-100">Doctor dashboard — manage appointments and patients</p>
//           </div>
//         </section>

//         {/* Panel area */}
//         <section className="bg-gray-50 -mt-2">
//           <div className="max-w-7xl mx-auto px-4 py-12">
//             <div className="flex items-center justify-between mb-6">
//               <h2 className="text-2xl font-semibold">Doctor Panel</h2>
//               <Link to="/create-slot" className="inline-flex items-center gap-2 px-4 py-2 border border-blue-500 text-blue-600 rounded-md hover:bg-white">Create Slot</Link>
//             </div>

//             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//               {/* Pending Requests */}
//               <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-md">
//                 <h3 className="text-lg font-medium mb-3">Pending Requests</h3>
//                 {pending.length === 0 ? (
//                   <div className="text-sm text-gray-400">No pending requests.</div>
//                 ) : (
//                   <ul className="space-y-3">
//                     {pending.map((r) => (
//                       <li key={r.id} className="p-3 bg-gray-50 rounded-md">{r.summary}</li>
//                     ))}
//                   </ul>
//                 )}
//               </div>

//               {/* Upcoming / Approved */}
//               <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
//                 <h3 className="text-lg font-medium mb-4">Approved / Upcoming</h3>
//                 <div className="divide-y divide-gray-100">
//                   {upcoming.map((a) => (
//                     <div key={a.id} className="flex items-center justify-between py-4">
//                       <div>
//                         <div className="font-semibold">{a.patient}</div>
//                         <div className="text-sm text-gray-400 mt-1">{new Date(a.datetime).toLocaleString()}</div>
//                       </div>

//                       <div className="flex items-center gap-3">
//                         <button
//                           onClick={() => startCall(a)}
//                           className={`px-3 py-1.5 rounded-md text-sm font-medium ${callActive === a.id ? 'bg-red-600 text-white' : 'bg-green-600 text-white hover:bg-green-700'}`}
//                         >
//                           {callActive === a.id ? 'In Call...' : 'Start Call'}
//                         </button>

//                         <button onClick={() => openPrescription(a)} className="px-3 py-1.5 rounded-md border border-gray-300 text-sm hover:bg-gray-50">Prescription</button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>
//       </main>



//       {/* Prescription modal */}
//       {prescriptionFor && (
//         <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/40" onClick={closePrescription}></div>
//           <div className="relative z-10 w-full max-w-2xl bg-white rounded-lg shadow-lg overflow-hidden">
//             <div className="p-6">
//               <h3 className="text-lg font-semibold">Prescription for {prescriptionFor.patient}</h3>
//               <form onSubmit={(e)=>e.preventDefault()} className="mt-4 space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium">Medication</label>
//                   <input className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" placeholder="e.g., Amoxicillin 500mg" />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium">Instructions</label>
//                   <textarea rows={4} className="mt-1 block w-full rounded-md border-gray-200 px-3 py-2" placeholder="Dosage and frequency" />
//                 </div>

//                 <div className="flex justify-end gap-3">
//                   <button onClick={closePrescription} className="px-4 py-2 rounded-md border">Close</button>
//                   <button className="px-4 py-2 rounded-md bg-blue-600 text-white">Save Prescription</button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }
// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import { apiFetch } from "../api";

const SAMPLE_UPCOMING = [];

const IconPhone = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.09 2h3a2 2 0 0 1 2 1.72c.12 1.21.36 2.4.71 3.55a2 2 0 0 1-.45 2.11L8.91 11.09a16 16 0 0 0 6 6l1.71-1.71a2 2 0 0 1 2.11-.45c1.15.35 2.34.59 3.55.71A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"></path>
  </svg>
);

const IconPrescription = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M3 7h18M5 7v10a2 2 0 0 0 2 2h10" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"></path>
    <path d="M9 10l6 6M15 10l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
  </svg>
);

const Dashboard = () => {
  const [pending] = useState([]);
  const [upcoming, setUpcoming] = useState(SAMPLE_UPCOMING);
  const [callActive, setCallActive] = useState(null);
  const [prescriptionFor, setPrescriptionFor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ today: 0, upcoming: 0, revenue: 0 });

  useEffect(() => {
    setLoading(true);
    apiFetch("/api/appointments")
      .then((data = []) => {
        const mapped = data.map((b, idx) => ({
          id: b.id || b._id || idx,
          patient: b.user_name || b.user || "Patient",
          datetime: (b.slot && b.slot.start) || b.created_at || new Date().toISOString(),
          raw: b,
        }));
        setUpcoming(mapped);
        setStats({
          today: mapped.filter((m) => {
            const d = new Date(m.datetime);
            const today = new Date();
            return (
              d.getDate() === today.getDate() &&
              d.getMonth() === today.getMonth() &&
              d.getFullYear() === today.getFullYear()
            );
          }).length,
          upcoming: mapped.length,
          revenue: (mapped.length * 30).toFixed(0),
        });
      })
      .catch((err) => console.error("Failed to load appointments", err))
      .finally(() => setTimeout(() => setLoading(false), 500));
  }, []);

  const startCall = (appt) => {
    setCallActive(appt.id);
    setTimeout(() => setCallActive(null), 8000);
  };

  const openPrescription = (appt) => setPrescriptionFor(appt);
  const closePrescription = () => setPrescriptionFor(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#0c1a2b] text-slate-100">
      

      <main className="flex-grow">
        {/* HERO */}
        <section
          className="relative bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,60,100,0.75), rgba(0,90,140,0.3)), url('https://images.unsplash.com/photo-1588776814546-60d5fae9f2ab?auto=format&fit=crop&w=1650&q=80')",
          }}
          aria-hidden
        >
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(0,60,100,0.8) 0%, rgba(0,120,180,0.3) 50%, rgba(0,45,80,0.9) 100%)" }} />

          <div className="relative z-10 max-w-7xl mx-auto px-4 py-24 text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-lg">
              LiveDoc — Doctor Dashboard
            </h1>

            <p className="mt-3 text-lg text-slate-200/80">
              Manage appointments, start calls and issue prescriptions — fast & smooth.
            </p>

            <div className="mt-8 flex items-center justify-center gap-4">
              <div className="inline-flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10 shadow-sm">
                <span className="text-sm text-slate-200">Status</span>
                <span className="inline-block w-3 h-3 rounded-full bg-[#35FF69] ring-2 ring-[#35FF69]/30 animate-pulse" />
                <span className="text-xs text-slate-200">Online</span>
              </div>

              <Link
                to="/create-slot"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#00c6ff] to-[#0072ff] text-slate-100 font-semibold shadow-sm hover:scale-[1.03] transition-transform duration-200"
              >
                Create Slot
              </Link>
            </div>
          </div>
        </section>

        {/* PANEL + SIDEBAR */}
        <section className="-mt-16">
          <div className="max-w-7xl mx-auto px-4 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* SIDEBAR */}
              <aside className="lg:col-span-1">
                <div className="sticky top-6 space-y-6">
                  {/* Doctor card */}
                  <div className="backdrop-blur-sm bg-white/5 border border-white/6 rounded-2xl p-5 shadow-md">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#00c6ff] to-[#0072ff] flex items-center justify-center text-black text-lg font-bold shadow-md">
                        LD
                      </div>
                      <div>
                        <div className="font-semibold text-white">Dr. Anand Soni</div>
                        <div className="text-xs text-slate-300">Cardiologist • 8 yrs</div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div className="text-center">
                        <div className="text-sm font-bold text-white">{stats.today}</div>
                        <div className="text-xs text-slate-400">Today</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-white">{stats.upcoming}</div>
                        <div className="text-xs text-slate-400">Upcoming</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-white">₹{stats.revenue}</div>
                        <div className="text-xs text-slate-400">Est. Rev</div>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button className="flex-1 px-3 py-2 rounded-md bg-[#00c6ff] text-black text-sm font-medium hover:brightness-95 transition">Profile</button>
                      <button className="px-3 py-2 rounded-md border border-white/10 text-sm hover:bg-white/5 transition">Settings</button>
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="backdrop-blur-sm bg-white/5 border border-white/6 rounded-2xl p-4 shadow-md">
                    <h4 className="text-sm font-semibold text-slate-200 mb-3">Quick Actions</h4>
                    <div className="flex flex-col gap-2">
                      <Link to="/find-doctor" className="px-3 py-2 text-sm rounded-md text-[#00c6ff] hover:bg-white/5 transition">Find Doctors</Link>
                      <Link to="/create-slot" className="px-3 py-2 text-sm rounded-md text-[#00c6ff] hover:bg-white/5 transition">Create Slot</Link>
                      <button className="px-3 py-2 text-sm rounded-md text-amber-300 hover:bg-white/5 transition">Export</button>
                    </div>
                  </div>
                </div>
              </aside>

              {/* MAIN PANEL */}
              <div className="lg:col-span-3">
                <div className="backdrop-blur-sm bg-white/5 border border-white/6 rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-white">Doctor Panel</h3>
                    <div className="flex items-center gap-4">
                      <div className="text-sm text-slate-300">Filter:</div>
                      <select className="px-3 py-2 rounded-md border border-white/10 bg-transparent text-sm text-white">
                        <option>All</option>
                        <option>Today</option>
                        <option>Upcoming</option>
                      </select>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 rounded-lg bg-gradient-to-br from-white/3 to-white/5 border border-white/6 shadow-sm">
                      <div className="text-xs text-slate-300">Patients Today</div>
                      <div className="mt-1 text-2xl font-bold text-white">{stats.today}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-br from-white/3 to-white/5 border border-white/6 shadow-sm">
                      <div className="text-xs text-slate-300">Upcoming</div>
                      <div className="mt-1 text-2xl font-bold text-white">{stats.upcoming}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-br from-white/3 to-white/5 border border-white/6 shadow-sm">
                      <div className="text-xs text-slate-300">Est. Revenue</div>
                      <div className="mt-1 text-2xl font-bold text-white">₹{stats.revenue}</div>
                    </div>
                  </div>

                  {/* upcoming list */}
                  <div>
                    <h4 className="text-lg font-medium mb-3 text-white">Approved / Upcoming</h4>
                    {loading ? (
                      <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="animate-pulse h-20 rounded-lg bg-gradient-to-r from-white/3 to-white/5 border border-white/6" />
                        ))}
                      </div>
                    ) : upcoming.length === 0 ? (
                      <div className="text-sm text-slate-400 p-6">No upcoming appointments.</div>
                    ) : (
                      <div className="space-y-3">
                        {upcoming.map((a) => (
                          <div
                            key={a.id}
                            className="flex items-center justify-between p-4 bg-white/3 border border-white/6 rounded-lg hover:translate-y-[-4px] transition-all duration-200"
                          >
                            <div>
                              <div className="font-semibold text-white">{a.patient}</div>
                              <div className="text-sm text-slate-300 mt-1">{new Date(a.datetime).toLocaleString()}</div>
                              <div className="mt-2 text-xs text-slate-400">ID: {a.id}</div>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => startCall(a)}
                                className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                                  callActive === a.id
                                    ? "bg-[#FF5470] text-black shadow-md"
                                    : "bg-[#00c6ff] text-black hover:brightness-95 shadow"
                                }`}
                              >
                                <IconPhone className="w-4 h-4" />
                                {callActive === a.id ? "In Call..." : "Start Call"}
                              </button>

                              <button
                                onClick={() => openPrescription(a)}
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-white/10 text-sm text-white hover:bg-white/5 transition"
                              >
                                <IconPrescription />
                                Prescription
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Prescription modal */}
      {prescriptionFor && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={closePrescription} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl overflow-hidden transform animate-scaleIn">
            <div className="bg-[#07101a] p-6 rounded-2xl border border-white/6 shadow-md">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Prescription for {prescriptionFor.patient}</h3>
                <button onClick={closePrescription} className="text-slate-300 hover:text-white">✕</button>
              </div>

              <form onSubmit={(e) => e.preventDefault()} className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300">Medication</label>
                  <input className="mt-1 block w-full rounded-lg border border-white/10 bg-transparent px-3 py-2 text-white" placeholder="e.g., Amoxicillin 500mg" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300">Instructions</label>
                  <textarea rows={4} className="mt-1 block w-full rounded-lg border border-white/10 bg-transparent px-3 py-2 text-white" placeholder="Dosage and frequency" />
                </div>

                <div className="flex justify-end gap-3">
                  <button onClick={closePrescription} className="px-4 py-2 rounded-md border border-white/10 text-slate-200 hover:bg-white/5 transition">Close</button>
                  <button className="px-4 py-2 rounded-md bg-[#00c6ff] text-black font-semibold hover:brightness-95 transition">Save Prescription</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      
    </div>
  );
};

export default Dashboard;
