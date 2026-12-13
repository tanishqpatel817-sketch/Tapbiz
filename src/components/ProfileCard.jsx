import { FaWhatsapp } from 'react-icons/fa'
import React from 'react'
import {
  Instagram, Facebook, Linkedin, Youtube, MessageCircle, MapPin, Globe,
  Star, Phone, Mail, Download, ExternalLink, CalendarDays,
  Images, Info, Utensils, BedDouble, BriefcaseBusiness, ShoppingBag,
  Tag, Link2
} from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'

const socialMeta = {
  instagram: { label: 'Instagram', Icon: Instagram, color: '#E4405F' },
  facebook: { label: 'Facebook', Icon: Facebook, color: '#1877F2' },
  linkedin: { label: 'LinkedIn', Icon: Linkedin, color: '#0A66C2' },
  youtube: { label: 'YouTube', Icon: Youtube, color: '#FF0033' },
  whatsapp: { label: 'WhatsApp', Icon: MessageCircle, color: '#25D366' },
  pinterest: { label: 'Pinterest', Icon: Link2, color: '#BD081C' },
  x: { label: 'X', Icon: ExternalLink, color: '#111827' },
  website: { label: 'Website', Icon: Globe, color: '#2563EB' },
  reviews: { label: 'Google reviews', Icon: Star, color: '#F4B400' },
  maps: { label: 'Get directions', Icon: MapPin, color: '#16A36A' },
}

const sectionMeta = {
  menu: { label: 'View menu', Icon: Utensils },
  booking: { label: 'Book now', Icon: CalendarDays },
  gallery: { label: 'View gallery', Icon: Images },
  about: { label: 'About us', Icon: Info },
  services: { label: 'Our services', Icon: BriefcaseBusiness },
  rooms: { label: 'View rooms', Icon: BedDouble },
  products: { label: 'Explore products', Icon: ShoppingBag },
  offers: { label: 'Current offers', Icon: Tag },
  portfolio: { label: 'View portfolio', Icon: Images },
}

function contactFile(profile) {
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `FN:${profile.name || ''}`,
    `ORG:${profile.business_name || ''}`,
  ]
  if (profile.phone) lines.push(`TEL:${profile.phone}`)
  if (profile.email) lines.push(`EMAIL:${profile.email}`)
  if (profile.website) lines.push(`URL:${profile.website}`)
  if (profile.address) lines.push(`ADR:;;${profile.address};;;;`)
  lines.push('END:VCARD')
  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' })
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = `${(profile.name || 'tapbiz-contact').replace(/[^a-z0-9]/gi, '-')}.vcf`
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}

export default function ProfileCard({ profile, preview = false }) {
  const socials = profile.social_links || {}
  const config = socials._config || {}
  const currentUrl = typeof window !== 'undefined' ? window.location.href : ''
  const links = Object.entries(socialMeta)
    .filter(([key]) => !['reviews', 'maps'].includes(key) && socials[key] && String(socials[key]).trim())
    .map(([key, meta]) => ({ ...meta, key, href: socials[key] }))

  const sectionLinks = Object.entries(config.sections || {})
    .filter(([, item]) => item?.enabled && item?.url)
    .map(([key, item]) => {
      const meta = sectionMeta[key] || { label: key, Icon: Link2 }
      return { ...meta, key, href: item.url || (config.media?.[key] || [])[0] }
    })
  const mediaLinks = Object.entries(config.media || {}).flatMap(([key, urls]) =>
    config.sections?.[key]?.enabled ? (urls || []).map((url, index) => ({ key: `${key}-${index}`, label: `${sectionMeta[key]?.label || key} ${index + 1}`, href: url })) : []
  )

  const customLinks = (config.custom_actions || [])
    .filter(item => item.label?.trim() && item.url?.trim())
    .map(item => ({ label: item.label, Icon: ExternalLink, href: item.url, key: item.id }))

  const mapUrl = socials.maps || (profile.address ? `https://maps.google.com/?q=${encodeURIComponent(profile.address)}` : '')
  const whatsappNumber = (profile.phone || '').replace(/\D/g, '')
  const whatsappUrl = socials.whatsapp || (whatsappNumber ? `https://wa.me/${whatsappNumber}` : '')

  return (
    <article className="public-card">
      <header
        className={`profile-cover ${config.cover_url ? 'has-cover-image' : ''}`}
        style={config.cover_url ? { backgroundImage: `linear-gradient(180deg, #07142620, #07142655), url("${config.cover_url}")` } : undefined}
      >
        {!config.cover_url && <><div className="cover-orb orb-one" /><div className="cover-orb orb-two" /></>}
        {profile.logo_url
          ? <img className="profile-logo" src={profile.logo_url} alt={`${profile.business_name || profile.name} logo`} />
          : <div className="profile-logo logo-placeholder">{(profile.business_name || profile.name || 'T').slice(0, 1).toUpperCase()}</div>}
      </header>

      <div className="profile-content">
        {profile.business_name && <div className="eyebrow">{profile.business_name}</div>}
        <h1>{profile.name || profile.business_name || 'Your business'}</h1>
        {profile.job_title && <p className="job-title">{profile.job_title}</p>}
        {profile.bio && <p className="bio">{profile.bio}</p>}

        <div className="primary-actions">
          {profile.phone && <a className="action-primary" href={`tel:${profile.phone}`}><Phone size={17} /> Call</a>}
          {whatsappUrl && <a className="action-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp</a>}
          <button className="action-secondary" type="button" onClick={() => contactFile(profile)}><Download size={17} /> Save contact</button>
        </div>

        {links.length > 0 && (
          <div className="social-icons" aria-label="Social media links">
            {links.map(({ key, label, Icon, color, href }) => (
              <a key={key} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className={`social-icon social-${key}`} style={{ '--social-color': color }}>
                <Icon size={21} strokeWidth={2.2} />
              </a>
            ))}
          </div>
        )}

        {(sectionLinks.length > 0 || mediaLinks.length > 0 || customLinks.length > 0 || mapUrl || socials.reviews || profile.email) && (
          <div className="profile-link-grid">
            {socials.reviews && <a className="profile-link review-link" href={socials.reviews} target="_blank" rel="noreferrer"><span className="link-icon"><Star size={20} fill="currentColor" /></span><span><strong>Love our service?</strong><small>Rate us on Google</small></span><ExternalLink size={15} className="link-out" /></a>}
            {mapUrl && <a className="profile-link" href={mapUrl} target="_blank" rel="noreferrer"><span className="link-icon map-icon"><MapPin size={20} /></span><span><strong>Get directions</strong><small>Find us on the map</small></span><ExternalLink size={15} className="link-out" /></a>}
            {sectionLinks.map(({ key, label, Icon, href }) => <a className="profile-link" key={key} href={href} target="_blank" rel="noreferrer"><span className="link-icon"><Icon size={20} /></span><span><strong>{label}</strong><small>Tap to explore</small></span><ExternalLink size={15} className="link-out" /></a>)}
            {mediaLinks.map(({ key, label, href }) => <a className="profile-link" key={key} href={href} target="_blank" rel="noreferrer"><span className="link-icon"><Images size={20} /></span><span><strong>{label}</strong><small>Open file</small></span><ExternalLink size={15} className="link-out" /></a>)}
            {customLinks.map(({ key, label, Icon, href }) => <a className="profile-link" key={key} href={href} target="_blank" rel="noreferrer"><span className="link-icon"><Icon size={20} /></span><span><strong>{label}</strong><small>Open link</small></span><ExternalLink size={15} className="link-out" /></a>)}
            {profile.email && <a className="profile-link" href={`mailto:${profile.email}`}><span className="link-icon email-icon"><Mail size={20} /></span><span><strong>Email us</strong><small>{profile.email}</small></span><ExternalLink size={15} className="link-out" /></a>}
          </div>
        )}

        {profile.address && <a className="address-row" target="_blank" rel="noreferrer" href={mapUrl || `https://maps.google.com/?q=${encodeURIComponent(profile.address)}`}><MapPin size={17} />{profile.address}</a>}

        {!preview && <div className="qr-panel"><div><strong>Save this profile</strong><p>Scan to open this digital card</p></div><QRCodeCanvas value={currentUrl} size={88} includeMargin /></div>}
        {profile.show_branding !== false && <div className="powered">DIGITAL CARD BY <strong>tapbiz</strong></div>}
      </div>
    </article>
  )
}
