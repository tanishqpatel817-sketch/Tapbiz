import React from 'react';
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { LogOut, Menu, X } from 'lucide-react'

export default function Navbar() {
  const [user, setUser] = useState(null)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => listener.subscription.unsubscribe()
  }, [])
  async function logout() {
    await supabase.auth.signOut()
    setUser(null); navigate('/')
  }
  return <header className="topbar"><Link to="/" className="brand"><span className="brand-mark">t</span> tapbiz</Link>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav-links show' : 'nav-links'}>
      <a href="/#features" onClick={() => setOpen(false)}>Features</a>
      {user ? <><Link to="/dashboard">Dashboard</Link><button className="nav-logout" onClick={logout}><LogOut size={16}/> Sign out</button></> : <><Link to="/login">Log in</Link><Link className="button button-small" to="/login?signup=1">Get started</Link></>}
    </nav>
  </header>
}
