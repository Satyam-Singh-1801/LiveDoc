import React, { useState } from 'react'
import Navbar from '../Components/Navbar'
import Footer from '../Components/Footer'
import { apiFetch } from '../api'

const Payment = () => {
  const [method, setMethod] = useState('card')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [amount, setAmount] = useState('499')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [upi, setUpi] = useState('')
  const [bank, setBank] = useState('')
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')

  const banks = ['HDFC', 'ICICI', 'SBI', 'Axis Bank', 'Kotak Mahindra']

  const validate = () => {
    if (!name.trim()) return 'Please enter your full name.'
    if (!email.includes('@')) return 'Please enter a valid email.'
    const amt = parseFloat(amount)
    if (isNaN(amt) || amt <= 0) return 'Please enter a valid amount.'

    if (method === 'card') {
      if (cardNumber.replace(/\s+/g, '').length < 12) return 'Enter a valid card number.'
      if (!expiry) return 'Enter expiry date.'
      if (!cvc || cvc.length < 3) return 'Enter CVC.'
    }

    if (method === 'upi' && !upi.includes('@')) return 'Enter a valid UPI ID.'
    if (method === 'netbanking' && !bank) return 'Select a bank.'

    return ''
  }

  const onPay = (e) => {
    e.preventDefault()
    const err = validate()
    if (err) {
      setMessage(err)
      return
    }
    setMessage('')
    setStatus('processing')

    // Call backend simulate payment endpoint
    apiFetch('/api/payments/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, amount: parseFloat(amount) })
    }).then((resp) => {
      setStatus('success')
      setMessage(`Payment successful — ₹${parseFloat(amount).toFixed(2)} received. Transaction ID: ${resp.id || resp._id || 'TXN'+Math.floor(Math.random()*900000+100000)}`)
    }).catch((err)=>{
      console.error(err)
      setStatus('idle')
      setMessage(err.message || 'Payment failed')
    })
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-800">

      <main className="flex-grow">
        <section className="bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Left: Payment form */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
                <h1 className="text-2xl font-bold">Secure Payment</h1>
                <p className="mt-2 text-sm text-gray-500">Complete your secure payment to confirm bookings and services at CareClinic.</p>

                <form onSubmit={onPay} className="mt-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium">Full name</label>
                      <input type="text" value={name} onChange={(e)=>setName(e.target.value)} className="mt-1 block w-full rounded-md border border-gray-200 px-3 py-2" placeholder="John Doe" />
                    </div>

                    <div>
                      <label className="block text-sm font-medium">Email</label>
                      <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="mt-1 block w-full rounded-md border border-gray-200 px-3 py-2" placeholder="you@example.com" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium">Amount (₹)</label>
                    <input type="number" min="1" step="0.01" value={amount} onChange={(e)=>setAmount(e.target.value)} className="mt-1 block w-48 rounded-md border border-gray-200 px-3 py-2" />
                  </div>

                  <fieldset className="mt-2">
                    <legend className="text-sm font-medium">Payment method</legend>
                    <div className="mt-3 space-y-2">
                      <label className="inline-flex items-center gap-2">
                        <input type="radio" name="method" value="card" checked={method==='card'} onChange={()=>setMethod('card')} className="h-4 w-4" />
                        <span className="text-sm">Credit / Debit Card</span>
                      </label>

                      <label className="inline-flex items-center gap-2">
                        <input type="radio" name="method" value="upi" checked={method==='upi'} onChange={()=>setMethod('upi')} className="h-4 w-4" />
                        <span className="text-sm">UPI</span>
                      </label>

                      <label className="inline-flex items-center gap-2">
                        <input type="radio" name="method" value="netbanking" checked={method==='netbanking'} onChange={()=>setMethod('netbanking')} className="h-4 w-4" />
                        <span className="text-sm">NetBanking</span>
                      </label>
                    </div>
                  </fieldset>

                  {/* Card fields */}
                  {method === 'card' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium">Card number</label>
                        <input type="text" value={cardNumber} onChange={(e)=>setCardNumber(e.target.value)} placeholder="4242 4242 4242 4242" className="mt-1 block w-full rounded-md border border-gray-200 px-3 py-2" />
                      </div>

                      <div>
                        <label className="block text-sm font-medium">Expiry</label>
                        <input type="text" value={expiry} onChange={(e)=>setExpiry(e.target.value)} placeholder="MM/YY" className="mt-1 block w-full rounded-md border border-gray-200 px-3 py-2" />
                      </div>

                      <div className="md:col-span-1">
                        <label className="block text-sm font-medium">CVC</label>
                        <input type="text" value={cvc} onChange={(e)=>setCvc(e.target.value)} placeholder="123" className="mt-1 block w-32 rounded-md border border-gray-200 px-3 py-2" />
                      </div>
                    </div>
                  )}

                  {/* UPI */}
                  {method === 'upi' && (
                    <div>
                      <label className="block text-sm font-medium">UPI ID</label>
                      <input type="text" value={upi} onChange={(e)=>setUpi(e.target.value)} placeholder="example@upi" className="mt-1 block w-full rounded-md border border-gray-200 px-3 py-2" />
                    </div>
                  )}

                  {/* Netbanking */}
                  {method === 'netbanking' && (
                    <div>
                      <label className="block text-sm font-medium">Choose bank</label>
                      <select value={bank} onChange={(e)=>setBank(e.target.value)} className="mt-1 block w-64 rounded-md border border-gray-200 px-3 py-2">
                        <option value="">Select bank</option>
                        {banks.map(b=> <option key={b} value={b}>{b}</option>)}
                      </select>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-red-600">{message}</div>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={()=>{ setStatus('idle'); setMessage(''); }} className="px-4 py-2 rounded-md border">Reset</button>
                      <button type="submit" disabled={status==='processing'} className="px-6 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60">
                        {status === 'processing' ? 'Processing...' : 'Pay Now'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Right: Summary */}
              <aside className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-medium">Payment summary</h3>
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Service</span>
                    <span>Doctor Consultation</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>Subtotal</span>
                    <span>₹{parseFloat(amount || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>Convenience fee</span>
                    <span>₹20.00</span>
                  </div>

                  <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between items-center">
                    <div>
                      <div className="text-sm text-gray-500">Total</div>
                      <div className="text-xl font-semibold">₹{(parseFloat(amount || 0) + 20).toFixed(2)}</div>
                    </div>
                    <div className="text-xs text-gray-400">Secure • Encrypted</div>
                  </div>

                  {status === 'success' && (
                    <div className="mt-4 p-3 rounded-md bg-green-50 text-green-800 text-sm">
                      {message}
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

    
    </div>
  )
}

export default Payment
