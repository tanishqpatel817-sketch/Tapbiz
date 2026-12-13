import React from 'react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ExternalLink, Pencil, Plus, Radio, QrCode, Copy } from 'lucide-react'

export default function Dashboard() {
 const [profile,setProfile] = useState(null); const [loading,setLoading] = useState(true); const [error,setError] = useState('')
 useEffect(()=>{ load() },[])
 async function load(){
  const {data:{user}}=await supabase.auth.getUser()
  const {data,error}=await supabase.from('business_profiles').select('*').eq('user_id',user.id).maybeSingle()
  if(error) setError(error.message); setProfile(data); setLoading(false)
 }
 async function create(){
  const {data:{user}}=await supabase.auth.getUser()
  const base=(user.user_metadata?.full_name||user.email.split('@')[0]).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'my-card'
  const { data, error } = await supabase
  .from('business_profiles')
  .insert({
    user_id: user.id,
    slug: `${base}-${Math.random().toString(36).slice(2, 7)}`,
    full_name: user.user_metadata?.full_name || '',
    email: user.email,
    business_name: 'My Business'
  })
  .select()
  .single();
  if(error) setError(error.message); else setProfile(data)
 }
 if(loading) return <div className="center-screen">Loading dashboard…</div>
 return <main className="dashboard-page"><div className="dashboard-head"><div><div className="section-kicker">YOUR WORKSPACE</div><h1>Dashboard</h1><p>Manage your Tapbiz digital identity.</p></div></div>
 {error&&<div className="notice">{error}</div>}
 {!profile?<div className="empty-state"><div className="empty-icon"><Radio size={30}/></div><h2>Your first card starts here.</h2><p>Create your digital profile, add your links and share it with a tap or QR code.</p><button className="button" onClick={create}><Plus size={18}/> Create my card</button></div>:<div className="dash-grid"><section className="dash-panel"><div className="panel-top"><div><span className="status-dot"/> PROFILE CREATED</div><span className="slug">/{profile.slug}</span></div><h2>{profile.name||'Your name'}</h2><p>{profile.business_name||'Your business'} {profile.job_title?`· ${profile.job_title}`:''}</p><div className="profile-url">{window.location.origin}/p/{profile.slug}<button onClick={()=>navigator.clipboard.writeText(`${window.location.origin}/p/${profile.slug}`)} title="Copy profile URL"><Copy size={16}/></button></div><div className="dash-actions"><Link className="button" to="/dashboard/edit"><Pencil size={17}/> Edit profile</Link><a className="button button-ghost" href={`/p/${profile.slug}`} target="_blank"><ExternalLink size={17}/> View card</a></div></section><section className="dash-panel qr-dash"><div className="qr-dash-icon"><QrCode size={28}/></div><h3>Ready to share</h3><p>Your profile URL can be written to an NFC card or converted into a QR code on your public page.</p><Link to={`/p/${profile.slug}`} className="text-link">Open public card →</Link></section></div>}
 <div className="tip-box"><strong>How to activate an NFC card</strong><p>Copy your public profile URL and write it to an NFC tag using an NFC writing app. The tag stores only the URL, not your personal information.</p></div>
 </main>
}
