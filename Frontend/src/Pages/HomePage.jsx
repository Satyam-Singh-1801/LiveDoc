// // import React from "react";
// import { Link } from "react-router-dom";
// import Navbar from "../Components/Navbar";
// import banner from "../assets/banner.jpg";

// const HomePage = () => {
//   const upcoming = [
//     { id: 1, name: "Anand Kumar Soni", datetime: "Nov. 12, 2025 • 11:24 a.m." },
//     { id: 2, name: "Anand Kumar Soni", datetime: "Nov. 10, 2025 • 4:05 p.m." },
//   ];

//   return (
//     <div className="min-h-screen bg-white text-gray-900">

//       {/* HERO BANNER */}
//       <section
//         className="relative min-h-screen flex flex-col items-center justify-center text-white bg-cover bg-center animate-fadeIn"
//         style={{ backgroundImage: `url(${banner})` }}
//       >
//         <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

//         <div className="relative text-center px-6 animate-slideUp">
//           <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400 drop-shadow-xl">
//             Welcome to LiveDoc
//           </h1>

//           <p className="mt-5 text-lg max-w-3xl mx-auto text-gray-100">
//             Your Health, Our Priority. Book Appointments Instantly!
//           </p>

//           <Link
//             to="/find-doctor"
//             className="mt-8 inline-block px-10 py-4 rounded-full font-semibold bg-gradient-to-r from-pink-500 to-red-600 text-white shadow-xl hover:scale-110 hover:shadow-2xl transition-all duration-300"
//           >
//             Find Your Doctor
//           </Link>
//         </div>

//         <div className="absolute bottom-24 w-40 h-40 bg-pink-500/20 blur-3xl rounded-full animate-pulse"></div>
//       </section>

//       {/* DOCTOR PANEL */}
//       <section className="bg-gray-50 -mt-10 pb-14">
//         <div className="max-w-7xl mx-auto px-4">
//           <div className="flex items-center justify-between mb-8">
//             <h2 className="text-3xl font-bold">Doctor Panel</h2>
//             <Link
//               to="/create-slot"
//               className="text-sm px-4 py-2 border border-blue-600 rounded-lg text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-300"
//             >
//               Create Slot
//             </Link>
//           </div>

//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

//             <div className="bg-white p-6 rounded-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
//               <h3 className="text-lg font-semibold mb-2">Pending Requests</h3>
//               <p className="text-sm text-gray-400">No pending requests.</p>
//             </div>

//             <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-xl">
//               <h3 className="text-xl font-semibold mb-4">Approved / Upcoming</h3>

//               <ul className="space-y-4">
//                 {upcoming.map((a) => (
//                   <li
//                     key={a.id}
//                     className="flex items-center justify-between py-4 px-5 bg-gray-100 rounded-lg border hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
//                   >
//                     <div>
//                       <p className="font-semibold text-gray-900">{a.name}</p>
//                       <span className="text-xs text-gray-500">{a.datetime}</span>
//                     </div>

//                     <div className="flex items-center gap-3">
//                       <button className="bg-green-600 text-white px-4 py-1.5 rounded-md text-sm hover:bg-green-700 transition-all duration-300">
//                         Start Call
//                       </button>
//                       <button className="border border-gray-400 px-4 py-1.5 rounded-md text-sm hover:bg-gray-200 transition-all duration-300">
//                         Prescription
//                       </button>
//                     </div>
//                   </li>
//                 ))}
//               </ul>

//             </div>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// };

// export default HomePage;
import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import banner from "../assets/banner.jpg";

const HomePage = () => {
  const upcoming = [
    { id: 1, name: "Anand Kumar Soni", datetime: "Nov. 12, 2025 • 11:24 a.m." },
    { id: 2, name: "Anand Kumar Soni", datetime: "Nov. 10, 2025 • 4:05 p.m." },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900">

      {/* HERO SECTION */}
      <section
        className="relative min-h-screen flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url(${banner})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/80 backdrop-blur-sm"></div>

        <div className="relative z-10 text-center px-6 animate-fadeInUp">
          <h1 className="text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-teal-400 drop-shadow-lg">
            Welcome to LiveDoc
          </h1>

          <p className="mt-6 text-xl max-w-3xl mx-auto text-white drop-shadow-md">
            Book Appointments Online — Trusted Doctors, Smart Consultations!
          </p>

          <Link
            to="/find-doctor"
            className="mt-10 inline-flex items-center gap-2 px-10 py-4 text-lg rounded-full font-semibold bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow-2xl hover:scale-110 hover:shadow-blue-500/40 transition-all duration-300"
          >
            🚑 Find Your Doctor
          </Link>
        </div>

        {/* Glow Animation */}
        <div className="absolute bottom-10 left-16 w-52 h-52 bg-teal-500/30 blur-[100px] rounded-full animate-pulse"></div>
        <div className="absolute top-20 right-20 w-40 h-40 bg-blue-500/30 blur-[80px] rounded-full animate-pulse-slow"></div>
      </section>

      {/* DOCTOR PANEL */}
      <section className="bg-gradient-to-b from-gray-100 to-gray-200 pb-20 -mt-24 rounded-t-3xl shadow-xl">
        <div className="max-w-7xl mx-auto px-6">

          <div className="flex justify-between items-center py-10">
            <h2 className="text-4xl font-bold text-gray-800 drop-shadow-sm">Doctor Panel</h2>

            <Link
              to="/create-slot"
              className="px-5 py-2 text-sm font-medium text-blue-600 border border-blue-600 rounded-full hover:bg-blue-600 hover:text-white transition-all duration-300"
            >
              Create Slot
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">

            {/* PENDING REQUESTS */}
            <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-transform duration-300 hover:-translate-y-1 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Pending Requests</h3>
              <p className="text-sm text-gray-400">No pending requests.</p>
            </div>

            {/* UPCOMING */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-5">Approved / Upcoming</h3>

              <ul className="space-y-4">
                {upcoming.map((a) => (
                  <li
                    key={a.id}
                    className="flex justify-between items-center bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">{a.name}</p>
                      <span className="text-xs text-gray-500">{a.datetime}</span>
                    </div>

                    <div className="flex gap-3">
                      <button className="px-4 py-2 text-sm rounded-md bg-green-600 text-white hover:bg-green-700 transition-all shadow-md">
                        Start Call
                      </button>
                      <button className="px-4 py-2 text-sm rounded-md border border-gray-400 hover:bg-gray-100 transition-all shadow-sm">
                        Prescription
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

            </div>

          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
