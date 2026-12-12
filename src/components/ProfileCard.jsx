import React from 'react';
import { Instagram, Facebook, Linkedin, Youtube, MessageCircle, MapPin, Globe, Star, Phone, Mail, Download, Share2 } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'

const icons = { instagram: Instagram, facebook: Facebook, linkedin: Linkedin, youtube: Youtube, whatsapp: MessageCircle, maps: MapPin, website: Globe, reviews: Star, phone: Phone, email: Mail }
const labels = { instagram:'Instagram', facebook:'Facebook', linkedin:'LinkedIn', youtube:'YouTube', whatsapp:'WhatsApp', maps:'Get directions', website:'Website', reviews:'Google reviews', phone:'Call', email:'Email' }

function contactFile(profile) {
  const lines = ['BEGIN:VCARD','VERSION:3.0',`FN:${profile.name || ''}`,`ORG:${profile.business_name || ''}`]
  if (profile.phone) lines.push(`TEL:${profile.phone}`)
  if (profile.email) lines.push(`EMAIL:${profile.email}`)
  if (profile.website) lines.push(`URL:${profile.website}`)
  if (profile.address) lines.push(`ADR:;;${profile.address};;;;`)
  lines.push('END:VCARD')
  const blob = new Blob([lines.join('\r\n')], { type:'text/vcard;charset=utf-8' })
  const url = URL.createObjectURL(blob); const a = document.createElement('a')
  a.href = url; a.download = `${(profile.name || 'tapbiz-contact').replace(/[^a-z0-9]/gi,'-')}.vcf`; a.click(); URL.revokeObjectURL(url)
}
export default function ProfileCard({ profile, preview = false }) {
  const socials = profile.social_links || {}
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const links = Object.entries(socials).filter(([,v]) => v && String(v).trim())
  return <div className="public-card">
    <div className="profile-cover"><div className="cover-orb orb-one"/><div className="cover-orb orb-two"/>
      {profile.logo_url ? <img className="profile-logo" src={profile.logo_url} alt="Business logo"/> : <div className="profile-logo logo-placeholder">{(profile.business_name || 'T').slice(0,1).toUpperCase()}</div>}
    </div>
    <div className="profile-content">
      <div className="eyebrow">{profile.business_name || 'YOUR BUSINESS'}</div>
      <h1>{profile.name || 'Your name'}</h1>
      {profile.job_title && <p className="job-title">{profile.job_title}</p>}
      {profile.bio && <p className="bio">{profile.bio}</p>}
      <div className="primary-actions">
        {profile.phone && <a className="action-primary" href={`tel:${profile.phone}`}><Phone size={17}/> Call</a>}
        {profile.whatsapp && <a className="action-primary" href={`https://wa.me/${profile.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp</a>}
        <button className="action-secondary" onClick={() => contactFile(profile)}><Download size={17}/> Save contact</button>
      </div>
      <div className="social-grid">
        {links.map(([key, value]) => { const Icon = icons[key] || Globe; return <a key={key} className="social-link" href={value} target="_blank" rel="noreferrer"><Icon size={19}/><span>{labels[key] || key}</span><span className="link-arrow">↗</span></a> })}
        {profile.phone && !socials.phone && <a className="social-link" href={`tel:${profile.phone}`}><Phone size={19}/><span>Call us</span><span className="link-arrow">↗</span></a>}
        {profile.email && !socials.email && <a className="social-link" href={`mailto:${profile.email}`}><Mail size={19}/><span>Email</span><span className="link-arrow">↗</span></a>}
      </div>
      {profile.address && <a className="address-row" target="_blank" rel="noreferrer" href={`https://maps.google.com/?q=${encodeURIComponent(profile.address)}`}><MapPin size={17}/>{profile.address}</a>}
      {!preview && <div className="qr-panel"><div><strong>Save this profile</strong><p>Scan to open this digital card</p></div><QRCodeCanvas value={url} size={88} includeMargin/></div>}
      {profile.show_branding !== false && <div className="powered">DIGITAL CARD BY <strong>tapbiz</strong></div>}
    </div>
  </div>
}
