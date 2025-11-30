// import React from 'react'
// import Navbar from '../Components/Navbar'
// import Footer from '../Components/Footer'

// const About = () => {
//   return (
//     <div className="min-h-screen flex flex-col">
    

//       <main className="flex-grow">
//         <section className="bg-white">
//           <div className="max-w-5xl mx-auto px-4 py-20 text-center">
//             <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-800">About CareClinic</h1>
//             <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
//               CareClinic was founded to make healthcare accessible, fast and trustworthy. We connect patients with qualified doctors and provide easy tools to manage appointments and follow-ups.
//             </p>

//             <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
//               <div className="bg-gradient-to-b from-white to-gray-50 p-6 rounded-lg shadow">
//                 <h3 className="text-lg font-semibold">Our Mission</h3>
//                 <p className="mt-2 text-sm text-gray-500">Deliver patient-first care using simple, secure technology.</p>
//               </div>

//               <div className="bg-gradient-to-b from-white to-gray-50 p-6 rounded-lg shadow">
//                 <h3 className="text-lg font-semibold">Our Values</h3>
//                 <p className="mt-2 text-sm text-gray-500">Compassion, transparency, and clinical excellence.</p>
//               </div>

//               <div className="bg-gradient-to-b from-white to-gray-50 p-6 rounded-lg shadow">
//                 <h3 className="text-lg font-semibold">Our Team</h3>
//                 <p className="mt-2 text-sm text-gray-500">A motivated team of engineers, clinicians and operations specialists focused on improving care access.</p>
//               </div>
//             </div>
//           </div>
//         </section>

//         <section className="bg-gray-50">
//           <div className="max-w-6xl mx-auto px-4 py-16">
//             <h2 className="text-2xl font-semibold mb-6">Why choose CareClinic?</h2>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div className="p-6 bg-white rounded-lg shadow">
//                 <h4 className="font-semibold">Verified Doctors</h4>
//                 <p className="mt-2 text-sm text-gray-500">We verify credentials and patient feedback to help you choose trusted providers.</p>
//               </div>

//               <div className="p-6 bg-white rounded-lg shadow">
//                 <h4 className="font-semibold">Secure Appointments</h4>
//                 <p className="mt-2 text-sm text-gray-500">Secure booking, reminders and telemedicine options to save time.</p>
//               </div>
//             </div>
//           </div>
//         </section>
//       </main>

    
//     </div>
//   )
// }

// export default About
import React from 'react'
import Navbar from '../Components/Navbar'
import Footer from '../Components/Footer'

const About = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-50 to-white">
      

      {/* HERO SECTION */}
      <section className="relative py-28 text-center overflow-hidden">
        <div className="absolute w-72 h-72 bg-emerald-400/20 rounded-full blur-3xl -top-10 left-10 animate-ping"></div>
        <div className="absolute w-80 h-80 bg-green-500/10 rounded-full blur-2xl -bottom-10 right-10 animate-pulse"></div>

        <h1 className="text-4xl sm:text-5xl font-extrabold text-emerald-700 animate-slideUp">
          About LiveDoc
        </h1>
        <p className="mt-6 text-lg text-gray-600 max-w-3xl mx-auto animate-fadeIn delay-200">
          LiveDoc is dedicated to transforming healthcare by connecting patients
          with trusted doctors instantly — Anytime. Anywhere.
        </p>
      </section>

      {/* MISSION, VALUES, TEAM SECTION */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">

          {[
            {
              title: "Our Mission",
              desc: "Deliver patient-first care using simple, secure technology.",
            },
            {
              title: "Our Values",
              desc: "Compassion, transparency, and clinical excellence.",
            },
            {
              title: "Our Team",
              desc: "Experts in engineering, healthcare and operations improving access.",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 text-center
                         hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 
                         animate-slideUp"
              style={{ animationDelay: `${0.1 * i}s` }}
            >
              <div className="w-14 h-14 mx-auto bg-emerald-600 text-white flex items-center justify-center 
                              rounded-full shadow-lg text-xl font-bold">
                {i + 1}
              </div>

              <h3 className="mt-4 text-2xl font-bold text-gray-800">{item.title}</h3>
              <p className="mt-3 text-gray-600 text-sm">{item.desc}</p>
            </div>
          ))}

        </div>
      </section>

      {/* WHY SECTION */}
      <section className="relative bg-white py-20 overflow-hidden">
        <div className="absolute w-64 h-64 bg-emerald-300/30 blur-3xl -left-12 animate-float"></div>

        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-800 text-center animate-slideUp">
            Why Choose LiveDoc?
          </h2>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8">

            {[
              {
                title: "Verified Doctors",
                desc: "Only certified doctors ensure trustworthy care."
              },
              {
                title: "Secure Appointments",
                desc: "Fast booking, reminders and telemedicine options."
              },
              {
                title: "24x7 Availability",
                desc: "Day or night — connect to healthcare anytime."
              },
              {
                title: "Smooth User Experience",
                desc: "Easy UI for patients and doctors on a single platform."
              }
            ].map((card, i) => (
              <div
                key={i}
                className="bg-gradient-to-br from-white to-emerald-50 p-8 rounded-xl shadow-lg 
                            hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 
                            animate-slideUp"
                style={{ animationDelay: `${0.1 * i}s` }}
              >
                <h4 className="text-xl font-semibold text-emerald-700">{card.title}</h4>
                <p className="mt-2 text-gray-600 text-sm">{card.desc}</p>
              </div>
            ))}

          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default About