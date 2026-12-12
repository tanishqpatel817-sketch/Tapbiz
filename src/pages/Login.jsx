import React from 'react';
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { ArrowLeft, LockKeyhole } from 'lucide-react'

export default function Login() {
 const [params] = useSearchParams(); const [signup,setSignup] = useState(params.get('signup') === '1')
 const [email,setEmail] = useState(''); const [password,setPassword] = useState('')
 const [name,setName] = useState(''); const [busy,setBusy] = useState(false); const [message,setMessage] = useState('')
 const navigate = useNavigate()
 async function submit(e) {
  e.preventDefault(); setMessage('')
  if (!isSupabaseConfigured) { setMessage('Setup required: add your Supabase URL and publishable key to .env.local, then restart the app.'); return }
  setBusy(true)
  const result = signup ? await supabase.auth.signUp({email,password,options:{data:{full_name:name}}}) : await supabase.auth.signInWithPassword({email,password})
  setBusy(false)
  if (result.error) setMessage(result.error.message)
  else if (signup && !result.data.session) setMessage('Check your email to confirm your account, then log in.')
  else navigate('/dashboard')
 }
 return <main className="auth-page"><Link to="/" className="back-link"><ArrowLeft size={16}/> Back to Tapbiz</Link><div className="auth-card"><div className="auth-icon"><LockKeyhole/></div><div className="section-kicker">YOUR DIGITAL IDENTITY</div><h1>{signup?'Create your account':'Welcome back'}</h1><p>{signup?'Start building your Tapbiz digital business card.':'Sign in to manage your digital business card.'}</p><form onSubmit={submit}>{signup&&<label>Full name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Alex Morgan"/></label>}<label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@business.com"/></label><label>Password<input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label><button className="button full" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Sign in'}</button></form>{message&&<div className="notice">{message}</div>}<div className="auth-switch">{signup?'Already have an account?':'New to Tapbiz?'} <button onClick={()=>{setSignup(!signup);setMessage('')}}>{signup?'Sign in':'Create an account'}</button></div></div></main>
}
