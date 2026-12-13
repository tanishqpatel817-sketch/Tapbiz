import React from 'react';
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ProfileCard from '../components/ProfileCard'
export default function PublicProfile(){
 const {slug}=useParams();const [profile,setProfile]=useState(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('')
 useEffect(()=>{(async()=>{const {data,error}=await supabase.from('business_profiles').select('*').eq('slug',slug).eq('is_published',true).maybeSingle();if(error)setError(error.message);else if(!data)setError('This digital card is unavailable or has not been published.');else setProfile(data);setLoading(false)})()},[slug])
 if(loading)return <div className="center-screen">Opening digital card…</div>
 if(error)return <div className="center-screen"><div className="error-card"><h2>Card not found</h2><p>{error}</p><Link to="/" className="text-link">Go to Tapbiz</Link></div></div>
 return <main className="public-page"><ProfileCard profile={profile}/></main>
}
