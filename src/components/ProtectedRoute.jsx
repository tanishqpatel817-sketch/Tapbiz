import React from 'react';
import { Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export default function ProtectedRoute({ children }) {
  const [state, setState] = useState('loading')
  useEffect(() => {
    if (!isSupabaseConfigured) { setState('missing'); return }
    supabase.auth.getSession().then(({ data }) => setState(data.session ? 'ok' : 'no'))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setState(session ? 'ok' : 'no'))
    return () => sub.subscription.unsubscribe()
  }, [])
  if (state === 'loading') return <div className="center-screen">Loading your account…</div>
  if (state === 'missing') return <Navigate to="/login?setup=1" replace />
  if (state === 'no') return <Navigate to="/login" replace />
  return children
}
