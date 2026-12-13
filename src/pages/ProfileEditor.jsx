import React from 'react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ArrowLeft, Save, Eye, Plus, Trash2, X } from 'lucide-react'

const socialFields = [
  ['instagram', 'Instagram', 'https://instagram.com/yourname'],
  ['facebook', 'Facebook', 'https://facebook.com/yourpage'],
  ['whatsapp', 'WhatsApp', 'https://wa.me/91XXXXXXXXXX'],
  ['youtube', 'YouTube', 'https://youtube.com/@yourchannel'],
  ['linkedin', 'LinkedIn', 'https://linkedin.com/company/yourbusiness'],
  ['website', 'Website', 'https://yourwebsite.com'],
  ['reviews', 'Google reviews', 'https://g.page/r/...'],
  ['maps', 'Google Maps / Directions', 'https://maps.google.com/?q=...'],
  ['pinterest', 'Pinterest', 'https://pinterest.com/yourpage'],
  ['x', 'X', 'https://x.com/yourname'],
]

const optionalSections = [
  ['menu', 'Menu'],
  ['booking', 'Book a table / appointment'],
  ['gallery', 'Gallery'],
  ['about', 'About us'],
  ['services', 'Services'],
  ['rooms', 'Rooms'],
  ['products', 'Products'],
  ['offers', 'Offers'],
  ['portfolio', 'Portfolio'],
]

const emptyConfig = { cover_url: '', business_type: 'other', custom_actions: [], sections: {}, media: {} }
const MEDIA_BUCKET = 'tapbiz-media'
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']

export default function ProfileEditor() {
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [uploading, setUploading] = useState({})
  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError) throw authError
        if (!user) {
          if (active) setMessage('Please sign in to edit your card.')
          return
        }

        const { data, error } = await supabase
          .from('business_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle()

        if (error) throw error
        if (!active) return

        if (!data) {
          setMessage('No business profile was found for this account.')
          return
        }

        const social = data.social_links || {}
        setForm({
          ...data,
          social_links: social,
          _config: { ...emptyConfig, ...(social._config || {}) },
        })
      } catch (error) {
        if (active) setMessage(error?.message || 'Unable to load your profile.')
      }
    }

    loadProfile()
    return () => { active = false }
  }, [])

  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }))
  }

  function updateSocial(key, value) {
    setForm(current => ({
      ...current,
      social_links: { ...current.social_links, [key]: value },
    }))
  }

  function updateConfig(key, value) {
    setForm(current => ({
      ...current,
      _config: { ...current._config, [key]: value },
    }))
  }

  function updateSection(key, field, value) {
    const current = form._config.sections[key] || { enabled: false, url: '' }
    updateConfig('sections', {
      ...form._config.sections,
      [key]: { ...current, [field]: value },
    })
  }

  async function uploadFiles(slot, fileList, multiple = false) {
    const files = Array.from(fileList || [])
    if (!files.length || !form) return
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) { setMessage('Please sign in again before uploading.'); return }
    setUploading(current => ({ ...current, [slot]: true }))
    setMessage('')
    try {
      const uploadedUrls = []
      for (const file of files) {
        if (!ACCEPTED_FILE_TYPES.includes(file.type)) throw new Error(`${file.name}: only JPG, PNG, WEBP, GIF and PDF files are allowed.`)
        if (file.size > MAX_FILE_SIZE) throw new Error(`${file.name}: file must be 10 MB or smaller.`)
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, '-')
        const path = `${user.id}/${form.id}/${slot}/${crypto.randomUUID()}-${safeName}`
        const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type })
        if (error) throw error
        const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
        uploadedUrls.push(data.publicUrl)
      }
      if (slot === 'logo') update('logo_url', uploadedUrls[0])
      else if (slot === 'cover') updateConfig('cover_url', uploadedUrls[0])
      else {
        const existing = form._config.media?.[slot] || []
        updateConfig('media', { ...form._config.media, [slot]: multiple ? [...existing, ...uploadedUrls] : [uploadedUrls[0]] })
      }
      setMessage(`${uploadedUrls.length} file(s) uploaded. Save changes to publish them on your card.`)
    } catch (error) {
      setMessage(error?.message || 'Upload failed. Your existing media has not been changed.')
    } finally {
      setUploading(current => ({ ...current, [slot]: false }))
    }
  }

  function removeMedia(slot, url) {
    const remaining = (form._config.media?.[slot] || []).filter(item => item !== url)
    updateConfig('media', { ...form._config.media, [slot]: remaining })
  }

  function addCustomAction() {
    updateConfig('custom_actions', [
      ...form._config.custom_actions,
      { label: '', url: '' },
    ])
  }

  function updateCustomAction(index, field, value) {
    updateConfig('custom_actions', form._config.custom_actions.map((action, i) =>
      i === index ? { ...action, [field]: value } : action
    ))
  }

  function removeCustomAction(index) {
    updateConfig('custom_actions', form._config.custom_actions.filter((_, i) => i !== index))
  }

  async function save(event) {
    event.preventDefault()
    if (!form || busy) return

    setBusy(true)
    setMessage('')

    const socialLinks = { ...form.social_links, _config: form._config }
    const { id, user_id, created_at, updated_at, _config, ...profileFields } = form

    try {
      const { error } = await supabase
        .from('business_profiles')
        .update({
          ...profileFields,
          social_links: socialLinks,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .eq('user_id', user_id)

      if (error) throw error
      setMessage('Your profile has been saved.')
      window.setTimeout(() => navigate('/dashboard'), 700)
    } catch (error) {
      setMessage(error?.message || 'Unable to save your profile.')
    } finally {
      setBusy(false)
    }
  }

  if (!form) {
    return <div className="center-screen">{message || 'Loading profile…'}</div>
  }

  return (
    <main className="editor-page">
      <Link to="/dashboard" className="back-link"><ArrowLeft size={16} /> Dashboard</Link>

      <div className="editor-heading">
        <div>
          <div className="section-kicker">PROFILE SETTINGS</div>
          <h1>Edit your card</h1>
          <p>Update your details and the links visitors can use to contact your business.</p>
        </div>
        <a className="button button-ghost" href={`/p/${encodeURIComponent(form.slug)}`} target="_blank" rel="noreferrer">
          <Eye size={17} /> Preview
        </a>
      </div>

      <form className="editor-form" onSubmit={save}>
        <section className="form-section">
          <h2>Business details</h2>
          <div className="form-grid">
            <label>Full name
              <input required value={form.name || ''} onChange={event => update('name', event.target.value)} />
            </label>
            <label>Business name
              <input value={form.business_name || ''} onChange={event => update('business_name', event.target.value)} />
            </label>
            <label>Business category
              <select value={form._config.business_type} onChange={event => updateConfig('business_type', event.target.value)}>
                <option value="other">Other</option>
                <option value="restaurant">Restaurant / Cafe</option>
                <option value="hotel">Hotel / Stay</option>
                <option value="salon">Salon / Spa</option>
                <option value="doctor">Doctor / Clinic</option>
                <option value="shop">Shop / Retail</option>
                <option value="gym">Gym / Fitness</option>
                <option value="real-estate">Real estate</option>
                <option value="freelancer">Freelancer / Professional</option>
              </select>
            </label>
            <label>Job title
              <input value={form.job_title || ''} onChange={event => update('job_title', event.target.value)} />
            </label>
            <label>Profile URL slug
              <input value={form.slug || ''} disabled />
              <small>Changing the public URL is disabled here.</small>
            </label>
            <label>Phone number
              <input type="tel" value={form.phone || ''} onChange={event => update('phone', event.target.value)} />
            </label>
            <label>Email
              <input type="email" value={form.email || ''} onChange={event => update('email', event.target.value)} />
            </label>
            <label className="span-two">Business address
              <input value={form.address || ''} onChange={event => update('address', event.target.value)} />
            </label>
            <label className="span-two">Short introduction
              <textarea rows="3" maxLength="280" value={form.bio || ''} onChange={event => update('bio', event.target.value)} />
            </label>
            <label>Logo image URL
              <input type="url" placeholder="https://..." value={form.logo_url || ''} onChange={event => update('logo_url', event.target.value)} />
              <span className="upload-control"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={event => { uploadFiles('logo', event.target.files); event.target.value = '' }} /><small>{uploading.logo ? 'Uploading logo…' : 'Or choose a logo image (max 10 MB)'}</small></span>
            </label>
            <label>Cover image URL
              <input type="url" placeholder="https://..." value={form._config.cover_url} onChange={event => updateConfig('cover_url', event.target.value)} />
              <span className="upload-control"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={event => { uploadFiles('cover', event.target.files); event.target.value = '' }} /><small>{uploading.cover ? 'Uploading cover…' : 'Or choose a cover image (max 10 MB)'}</small></span>
            </label>
            <p className="section-help span-two">Upload an image or paste a public URL. JPG, PNG, WEBP and GIF images are supported.</p>
          </div>
        </section>

        <section className="form-section">
          <h2>Social and business links</h2>
          <p className="section-help">Leave a field empty to hide that link from the card.</p>
          <div className="form-grid">
            {socialFields.map(([key, label, placeholder]) => (
              <label key={key}>{label}
                <input type="url" placeholder={placeholder} value={form.social_links[key] || ''} onChange={event => updateSocial(key, event.target.value)} />
              </label>
            ))}
          </div>
        </section>

        <section className="form-section">
          <div className="section-title-row">
            <div>
              <h2>Optional sections</h2>
              <p className="section-help">Enable a section and add its public link.</p>
            </div>
          </div>
          <div className="optional-section-list">
            {optionalSections.map(([key, label]) => {
              const section = form._config.sections[key] || { enabled: false, url: '' }
              return (
                <div className="optional-section-row" key={key}>
                  <label className="toggle-label">
                    <input type="checkbox" checked={Boolean(section.enabled)} onChange={event => updateSection(key, 'enabled', event.target.checked)} />
                    <span>{label}</span>
                  </label>
                  <div className="section-media-controls">
                    <input className="optional-url" type="url" placeholder="Section URL (optional)" value={section.url || ''} onChange={event => updateSection(key, 'url', event.target.value)} />
                    <label className="media-picker">{uploading[key] ? 'Uploading…' : 'Upload files'}
                      <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" onChange={event => { uploadFiles(key, event.target.files, true); event.target.value = '' }} />
                    </label>
                    {(form._config.media?.[key] || []).map(url => <div className="uploaded-media" key={url}><a href={url} target="_blank" rel="noreferrer">{decodeURIComponent(url.split('/').pop().split('?')[0]).slice(0, 34)}</a><button type="button" onClick={() => removeMedia(key, url)} aria-label="Remove media"><X size={14}/></button></div>)}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="form-section">
          <div className="section-title-row">
            <div>
              <h2>Custom buttons</h2>
              <p className="section-help">Add your own button label and destination URL.</p>
            </div>
            <button type="button" className="button button-ghost" onClick={addCustomAction}><Plus size={16} /> Add button</button>
          </div>
          <div className="custom-action-list">
            {form._config.custom_actions.map((action, index) => (
              <div className="custom-action-row" key={`custom-${index}`}>
                <label>Button label
                  <input value={action.label || ''} onChange={event => updateCustomAction(index, 'label', event.target.value)} />
                </label>
                <label>Destination URL
                  <input type="url" placeholder="https://..." value={action.url || ''} onChange={event => updateCustomAction(index, 'url', event.target.value)} />
                </label>
                <button type="button" className="icon-button" aria-label="Remove custom button" onClick={() => removeCustomAction(index)}><Trash2 size={17} /></button>
              </div>
            ))}
            {form._config.custom_actions.length === 0 && <p className="empty-custom">No custom buttons added yet.</p>}
          </div>
        </section>

        <section className="form-section">
          <label className="check-label">
            <input type="checkbox" checked={Boolean(form.is_published)} onChange={event => update('is_published', event.target.checked)} />
            Publish this profile publicly
          </label>
        </section>

        {message && <div className="notice" role="status">{message}</div>}
        <button className="button" type="submit" disabled={busy}>
          <Save size={17} /> {busy ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </main>
  )
}
