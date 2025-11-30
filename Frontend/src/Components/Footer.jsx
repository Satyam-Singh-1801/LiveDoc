import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="bg-black text-white" aria-label="Footer">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-3 mb-3">
              <span className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-white/10 ring-1 ring-white/20">
                <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                  <path d="M12 21s-6-4.35-8-7.5C1.5 10.5 4 6 8 6c2 0 3.5 1.5 4 2.5C12.5 7.5 14 6 16 6c4 0 6.5 4.5 4 7.5C18 16.65 12 21 12 21z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="font-semibold text-lg">CareClinic</span>
            </Link>

            <p className="text-sm text-white/80 max-w-sm">
              CareClinic helps patients find trusted doctors and manage appointments quickly and securely. Your health is our priority.
            </p>

            <div className="mt-4 flex items-center space-x-3">
              <a aria-label="CareClinic on Twitter" href="#" className="p-2 rounded-md bg-white/10 hover:bg-white/20">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M22 5.92c-.64.28-1.32.46-2.03.55.73-.44 1.29-1.13 1.56-1.95-.68.4-1.44.68-2.24.84A3.48 3.48 0 0012.1 8.5c0 .27.03.54.09.8C8.01 9.16 4.39 7.38 1.94 4.28c-.29.5-.46 1.08-.46 1.7 0 1.17.6 2.2 1.52 2.81-.56-.02-1.09-.17-1.55-.43v.04c0 1.64 1.17 3.02 2.72 3.33-.28.08-.58.12-.88.12-.22 0-.44-.02-.65-.06.44 1.37 1.72 2.37 3.24 2.4A6.96 6.96 0 011 19.54 9.83 9.83 0 006.29 21c7.55 0 11.68-6.25 11.68-11.67v-.53c.8-.58 1.47-1.3 2.01-2.12z"/></svg>
              </a>
              <a aria-label="CareClinic on Facebook" href="#" className="p-2 rounded-md bg-white/10 hover:bg-white/20">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 10-11.5 9.9v-7H8.5v-3h2V9c0-2 1.2-3.1 3-3.1.87 0 1.78.15 1.78.15v2h-1c-1 0-1.3.62-1.3 1.25v1.5h2.2l-.35 3h-1.85v7A10 10 0 0022 12"/></svg>
              </a>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex justify-between md:justify-center md:gap-12">
            <div>
              <h4 className="text-sm font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-white/90">
                <li><Link to="/about" className="hover:underline">About</Link></li>
                <li><Link to="/contact" className="hover:underline">Contact</Link></li>
                <li><Link to="/careers" className="hover:underline">Careers</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-white/90">
                <li><Link to="/help" className="hover:underline">Help Center</Link></li>
                <li><Link to="/privacy" className="hover:underline">Privacy</Link></li>
                <li><Link to="/terms" className="hover:underline">Terms</Link></li>
              </ul>
            </div>
          </nav>

          <div>
            <h4 className="text-sm font-semibold mb-3">Subscribe</h4>
            <p className="text-sm text-white/90 mb-3">Get updates, health tips and new features.</p>
            <form className="flex gap-2" onSubmit={(e)=>e.preventDefault()} aria-label="Subscribe form">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input id="footer-email" type="email" placeholder="your@email.com" className="px-3 py-2 rounded-md text-gray-900 text-sm w-full"/>
              <button className="px-4 py-2 bg-white/10 rounded-md text-sm hover:bg-white/20">Subscribe</button>
            </form>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-sm text-white/80 flex flex-col md:flex-row justify-between items-center gap-3">
          <p>© {new Date().getFullYear()} CareClinic. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:underline">Privacy</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer