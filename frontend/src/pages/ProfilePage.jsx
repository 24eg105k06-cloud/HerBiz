import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, Save, Store, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import api, { extractErrorMessage, resolveMediaUrl } from '../services/api'

const BUSINESS_CATEGORIES = [
  ['handmade', 'Handmade & Crafts'],
  ['fashion', 'Fashion & Textiles'],
  ['food', 'Homemade Food & Spices'],
  ['beauty', 'Organic Beauty & Wellness'],
  ['home_decor', 'Home Decor & Candles'],
  ['jewellery', 'Jewellery & Accessories'],
  ['eco', 'Eco-Friendly & Sustainable'],
  ['services', 'Creative & Digital Services'],
  ['other', 'Other'],
]

export default function ProfilePage() {
  const { user, setUser, isEntrepreneur } = useAuth()
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    location: '',
    business_name: '',
    business_category: 'handmade',
    tagline: '',
    bio: '',
    website: '',
    instagram_handle: '',
    whatsapp_number: '',
    years_active: 0,
  })
  const [imageFile, setImageFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  useEffect(() => {
    if (!user) return
    const ep = user.entrepreneur_profile || {}
    setForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
      location: user.location || '',
      business_name: ep.business_name || '',
      business_category: ep.business_category || 'handmade',
      tagline: ep.tagline || '',
      bio: ep.bio || '',
      website: ep.website || '',
      instagram_handle: ep.instagram_handle || '',
      whatsapp_number: ep.whatsapp_number || '',
      years_active: ep.years_active ?? 0,
    })
  }, [user])

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFeedback({ type: '', text: '' })
    setSaving(true)
    try {
      let res
      if (isEntrepreneur && imageFile) {
        const fd = new FormData()
        Object.entries(form).forEach(([k, v]) => fd.append(k, v))
        fd.append('profile_image', imageFile)
        res = await api.patch('/auth/me/', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        const payload = {
          first_name: form.first_name,
          last_name: form.last_name,
          phone: form.phone,
          location: form.location,
        }
        if (isEntrepreneur) {
          payload.entrepreneur_profile = {
            business_name: form.business_name,
            business_category: form.business_category,
            tagline: form.tagline,
            bio: form.bio,
            location: form.location,
            website: form.website,
            instagram_handle: form.instagram_handle,
            whatsapp_number: form.whatsapp_number,
            years_active: Number(form.years_active) || 0,
          }
        }
        res = await api.patch('/auth/me/', payload)
      }
      setUser(res.data)
      setImageFile(null)
      setFeedback({ type: 'success', text: 'Profile updated successfully.' })
    } catch (err) {
      setFeedback({ type: 'error', text: extractErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container py-4 py-lg-5">
      <div className="hb-page-header mb-4">
        <span className="hb-badge-gold mb-2">Account Settings</span>
        <h2 className="fw-bold mb-1">My HERBIZ Profile</h2>
        <p className="mb-0 small" style={{ color: 'rgba(248,245,236,0.85)' }}>
          Keep your contact details and business story up to date so customers and peers can reach you.
        </p>
      </div>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-danger'} d-flex align-items-center gap-2 rounded-3`}>
          {feedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="hb-card p-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="hb-icon-box"><User size={18} /></div>
                <h5 className="fw-bold mb-0">Personal Details</h5>
              </div>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">First Name</label>
                  <input className="form-control" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Last Name</label>
                  <input className="form-control" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Email</label>
                  <input className="form-control bg-light" value={user?.email || ''} disabled />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Phone</label>
                  <input className="form-control" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Location</label>
                  <input className="form-control" value={form.location} onChange={(e) => update('location', e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="hb-card p-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-3">
                <div className="hb-icon-box gold"><Store size={18} /></div>
                <h5 className="fw-bold mb-0">{isEntrepreneur ? 'Entrepreneur Business Profile' : 'Account Summary'}</h5>
              </div>

              {isEntrepreneur ? (
                <div className="row g-3">
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Business Name</label>
                    <input className="form-control" value={form.business_name} onChange={(e) => update('business_name', e.target.value)} required />
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Category</label>
                    <select className="form-select" value={form.business_category} onChange={(e) => update('business_category', e.target.value)}>
                      {BUSINESS_CATEGORIES.map(([v, l]) => <option value={v} key={v}>{l}</option>)}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Tagline</label>
                    <input className="form-control" value={form.tagline} onChange={(e) => update('tagline', e.target.value)} />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">About Your Business</label>
                    <textarea className="form-control" rows={3} value={form.bio} onChange={(e) => update('bio', e.target.value)} />
                  </div>
                  <div className="col-sm-4">
                    <label className="form-label small fw-semibold">Instagram Handle</label>
                    <input className="form-control" value={form.instagram_handle} onChange={(e) => update('instagram_handle', e.target.value)} placeholder="@yourbrand" />
                  </div>
                  <div className="col-sm-4">
                    <label className="form-label small fw-semibold">WhatsApp Number</label>
                    <input className="form-control" value={form.whatsapp_number} onChange={(e) => update('whatsapp_number', e.target.value)} />
                  </div>
                  <div className="col-sm-4">
                    <label className="form-label small fw-semibold">Years Active</label>
                    <input type="number" min="0" className="form-control" value={form.years_active} onChange={(e) => update('years_active', e.target.value)} />
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Website (optional)</label>
                    <input type="url" className="form-control" value={form.website} onChange={(e) => update('website', e.target.value)} placeholder="https://" />
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Business Logo / Photo</label>
                    <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                    {user?.entrepreneur_profile?.profile_image && !imageFile && (
                      <img
                        src={resolveMediaUrl(user.entrepreneur_profile.profile_image)}
                        alt="Business"
                        className="mt-2 rounded-3 border object-fit-cover"
                        style={{ width: 68, height: 68 }}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="hb-soft-panel p-4">
                  <p className="mb-2 fw-semibold text-emerald">Role: {user?.role?.toUpperCase()}</p>
                  <p className="small text-muted mb-0">
                    You can browse the Digital Marketplace, submit product enquiries directly to women entrepreneurs,
                    and track seller replies right from your Dashboard.
                  </p>
                </div>
              )}

              <div className="mt-4 d-flex justify-content-end">
                <button type="submit" disabled={saving} className="btn btn-emerald d-inline-flex align-items-center gap-2">
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
