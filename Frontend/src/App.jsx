import React from 'react'
import Navbar from './Components/Navbar'
import Footer from './Components/Footer'
import { Routes, Route } from 'react-router-dom'
import HomePage from './Pages/HomePage'
import About from './Pages/About'
import Contact from './Pages/Contact'
import FindDoctor from './Pages/finddoctor'
import Dashboard from './Pages/Dashboard'
import Payment from './Pages/Payment'
import Login from './Pages/Login'
import Register from './Pages/Register'

const App = () => {
  return (
    <div className="min-h-screen ">
      <Navbar></Navbar>
      <Routes>
        <Route path="/" element={<HomePage></HomePage>} />
        <Route path="/about" element={<About></About>} />
        <Route path="/contact" element={<Contact></Contact>} />
        <Route path="/finddoctor" element={<FindDoctor></FindDoctor>} />
        <Route path="/dashboard" element={<Dashboard></Dashboard>} />
        <Route path="/payment" element={<Payment></Payment>} />
        <Route path="/login" element={<Login></Login>} />
        <Route path="/register" element={<Register></Register>} />
        
      </Routes>
      <Footer></Footer>

    </div>
  )
}

export default App