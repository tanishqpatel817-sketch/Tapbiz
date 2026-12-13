import React from 'react';
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProfileEditor from './pages/ProfileEditor'
import PublicProfile from './pages/PublicProfile'
import { isSupabaseConfigured } from './lib/supabase'

function SetupNotice(){return !isSupabaseConfigured?<div className="setup-banner">Connect Supabase to enable accounts and saved profiles. Follow the README setup steps.</div>:null}
export default function App(){
 return <><SetupNotice/><Routes><Route path="/" element={<><Navbar/><Home/></>}/><Route path="/login" element={<Login/>}/><Route path="/dashboard" element={<ProtectedRoute><Navbar/><Dashboard/></ProtectedRoute>}/><Route path="/dashboard/edit" element={<ProtectedRoute><Navbar/><ProfileEditor/></ProtectedRoute>}/><Route path="/p/:slug" element={<PublicProfile/>}/><Route path="*" element={<main className="center-screen"><h2>Page not found</h2><a href="/" className="text-link">Return home</a></main>}/></Routes></>
}
