import React from 'react';
import { Link } from 'react-router-dom'
import { ArrowRight, Smartphone, QrCode, Users, ShieldCheck, Zap, Contact, BarChart3 } from 'lucide-react'
const features = [
  [Smartphone,'NFC tap-to-connect','Program a card with a profile URL. A tap opens the profile in the phone browser.'],
  [QrCode,'Instant QR codes','Every public profile gets a scannable QR code for print, packaging and email signatures.'],
  [Contact,'Save contact','Let visitors download a vCard contact directly to their phone.'],
  [Users,'Multiple businesses','Create separate profiles for different people, brands or locations.'],
  [ShieldCheck,'Account protection','Supabase authentication and database policies keep customer records separated.'],
  [BarChart3,'Ready to grow','A foundation for card inventory, analytics and subscription plans.']
]
export default function Home() {
 return <main><section className="hero"><div className="hero-copy"><div className="pill"><span/> DIGITAL IDENTITY, REIMAGINED</div><h1>One tap.<br/><span>Every connection.</span></h1><p className="hero-text">A smarter digital business card for people and businesses that want to make every introduction count.</p><div className="hero-buttons"><Link className="button" to="/login?signup=1">Create your card <ArrowRight size={18}/></Link><a className="button button-ghost" href="#features">Explore features</a></div><div className="hero-proof"><div className="avatar-stack"><i>T</i><i>B</i><i>+</i></div><span>One profile. All your important links.</span></div></div>
 <div className="hero-visual"><div className="glow"/><div className="phone"><div className="phone-camera"/><div className="mini-cover"><div className="mini-avatar">T</div></div><div className="mini-body"><small>YOUR BUSINESS</small><h3>Alex Morgan</h3><p>Founder & Creative Director</p><div className="mini-buttons"><b>WhatsApp</b><b>Save contact</b></div><div className="mini-social"><span>◎</span><span>in</span><span>f</span><span>↗</span></div><div className="mini-qr"><QrCode size={68}/><span>SCAN TO CONNECT</span></div><small className="mini-brand">POWERED BY TAPBIZ</small></div></div><div className="float-card"><Zap size={16}/> NFC READY</div><div className="float-qr"><QrCode size={29}/><span>SCAN ME</span></div></div></section>
 <section className="stats"><div><strong>01</strong><span>Tap to connect</span></div><div><strong>∞</strong><span>Ways to stay in touch</span></div><div><strong>24/7</strong><span>Your profile is online</span></div></section>
 <section className="features-section" id="features"><div className="section-kicker">BUILT FOR REAL CONNECTIONS</div><h2>Everything your digital card needs.</h2><p className="section-intro">Replace paper cards with one profile that is easy to update and simple to share.</p><div className="feature-grid">{features.map(([Icon,title,desc])=><article className="feature" key={title}><div className="feature-icon"><Icon size={22}/></div><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
 <section className="cta"><div><div className="section-kicker">MAKE YOUR FIRST IMPRESSION COUNT</div><h2>Your next connection is one tap away.</h2></div><Link className="button" to="/login?signup=1">Start with Tapbiz <ArrowRight size={18}/></Link></section>
 <footer className="footer"><Link to="/" className="brand"><span className="brand-mark">t</span> tapbiz</Link><span>© {new Date().getFullYear()} Tapbiz. Digital identity, made simple.</span></footer></main>
}
