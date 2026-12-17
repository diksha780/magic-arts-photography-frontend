import { useState } from 'react'
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend } from 'react-icons/fi'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import axios from 'axios'
import toast from 'react-hot-toast'

const SESSION_TYPES = ["Product & Brand" ,'Wedding', 'Pre-Wedding', 'Engagement', 'Reception'  , 'Baby Shower', 'Birthday', 'Maternity', 'Destination', 'Other']
const BUDGETS = ['Under ₹50,000', '₹50,000 – ₹1,00,000',  '₹1,00,000 – ₹2,00,000', 'Above ₹2,00,000', "Let's Discuss"]
const HOW_FOUND = ['Instagram', 'Facebook', 'Google', 'Word of Mouth', 'Other']

const FIELD_STYLE = { width: '100%', padding: '13px 15px', background: '#fff', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-body)', fontSize: '14px', color: 'var(--heading)', outline: 'none', transition: 'border-color 0.3s' }
const LABEL_STYLE = { display: 'block', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '8px' }

const CONTACT_ITEMS = [
  {
    icon: <FiMapPin size={18} />,
    title: 'Studio Address',
    info: 'WG 67, Islam Gunj, Islangunj, Islam Ganj, Jalandhar, Punjab 144001',
    href: 'https://maps.app.goo.gl/rUoZ8zrLdpeosqvE8',
    isExternal: true,
  },
 {
  icon: <FiPhone size={18} />,
  title: 'Phone - India',
  info: (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
        <img src="https://flagcdn.com/w20/in.png" alt="India" style={{ width: '18px', height: '13px', borderRadius: '2px', objectFit: 'cover' }} />
        <span>+91 98880 23648</span>
      </div>
      {/* <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
        <img src="https://flagcdn.com/w20/ca.png" alt="Canada" style={{ width: '18px', height: '13px', borderRadius: '2px', objectFit: 'cover' }} />
        <span>+1 604 865 1303</span>
      </div> */}
    </div>
  ),
  href: 'tel:+919888023648',
  isExternal: false,
},
 {
  icon: <FiPhone size={18} />,
 title: 'Phone - Canada',
  info: (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
        <img src="https://flagcdn.com/w20/ca.png" alt="Canada" style={{ width: '18px', height: '13px', borderRadius: '2px', objectFit: 'cover' }} />
        <span>+1 604 865 1303</span>
      </div>
    </div>
  ),
  href: 'tel:+16048651303',
  isExternal: false,
},
  {
    icon: <FiMail size={18} />,
    title: 'Email',
    info: 'dimplemgc@gmail.com',
    href: 'mailto:dimplemgc@gmail.com',
    isExternal: false,
  },
  {
    icon: <FiClock size={18} />,
    title: 'Working Hours',
    info: 'Monday – Saturday\n10:00 AM – 7:00 PM',
    href: null,
  },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', sessionType: '', eventDate: '', venue: '', budget: '', partnerName: '', howFound: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.phone || !form.sessionType) { toast.error('Please fill in all required fields.'); return }
    setSubmitting(true)
    try {
      await axios.post('/api/inquiries', form)
      setSubmitted(true)
      toast.success("Inquiry sent! We'll be in touch soon.")
    } catch { toast.error('Something went wrong. Please try again.') }
    setSubmitting(false)
  }

  return (
    <div style={{ background: 'var(--bg)' }}>
      <Navbar />

      {/* Header */}
      <div style={{ background: 'var(--heading)', paddingTop: '140px', paddingBottom: '80px', textAlign: 'center' }}>
        <div className="container">
          <span className="section-label" style={{ color: 'var(--btn-bg)' }}>Reach Out</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 7vw, 72px)', color: '#fff', fontWeight: 600 }}>Book Your Shoot</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px', maxWidth: '480px', margin: '16px auto 0', fontWeight: 300, lineHeight: 1.8 }}>
            Fill out the form below and we'll get back to you within 24 hours to discuss your vision.
          </p>
        </div>
      </div>

      <section className="section-padding">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '56px', alignItems: 'start' }}>

            {/* Contact Info */}
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', marginBottom: '36px' }}>Let's Connect</h2>
              {CONTACT_ITEMS.map((item, i) => {
                const inner = (
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(198,158,240,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--btn-bg)', flexShrink: 0 }}>
                      {item.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--subtext)', marginBottom: '5px', fontFamily: 'var(--font-body)' }}>{item.title}</div>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: '16px', color: 'var(--font-display)', whiteSpace: 'pre-line', lineHeight: 1.5 }}>{item.info}</div>
                    </div>
                  </div>
                )
                return (
                  <div key={i} style={{ marginBottom: '28px' }}>
                    {item.href
                      ? <a href={item.href} target={item.isExternal ? '_blank' : undefined} rel={item.isExternal ? 'noopener noreferrer' : undefined}
                          style={{ textDecoration: 'none', display: 'block', transition: 'opacity 0.3s' }}
                          onMouseEnter={e => e.currentTarget.style.opacity = '0.75'}
                          onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                          {inner}
                        </a>
                      : inner}
                  </div>
                )
              })}

              {/* Google Map */}
              <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', height: '240px', marginTop: '28px', border: '1.5px solid var(--border)' }}>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d6816.259384876307!2d75.5686316!3d31.3277912!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391a5bba0587720b%3A0x642baa446344a490!2sMagic%20Art!5e0!3m2!1sen!2sin!4v1773931072691!5m2!1sen!2sin"
                  width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" title="Magic Arts Location"
                />
              </div>
            </div>

            

            {/* Form */}
            <div style={{ background: '#fff', borderRadius: 'var(--radius)', padding: '48px', border: '1.5px solid var(--border)', boxShadow: 'var(--shadow)' }}>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '48px 0' }}>
                  <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(198,158,240,0.15)', margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FiSend size={28} color="var(--btn-bg)" />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', marginBottom: '16px' }}>Thank You!</h3>
                  <p style={{ color: 'var(--subtext)', lineHeight: 1.8 }}>Your inquiry has been received. We'll reach out within 24 hours to discuss your shoot.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '32px' }}>Inquiry Form</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <FormField label={
    <>
      Your Name <span style={{ color: 'red' }}>*</span>
    </>
  } name="name" value={form.name} onChange={handle} placeholder="Vishal Suri" />
                    <FormField label="Partner's Name" name="partnerName" value={form.partnerName} onChange={handle} placeholder="(Optional)" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <FormField label={
    <>
      Email Address <span style={{ color: 'red' }}>*</span>
    </>
  } name="email" type="email" value={form.email} onChange={handle} placeholder="abc@exmaple.com" />
                    <FormField label={
    <>
      Phone Number <span style={{ color: 'red' }}>*</span>
    </>
  } name="phone" type="tel" value={form.phone} onChange={handle} placeholder="+91 98765 43210" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label style={LABEL_STYLE}>Shoot Type <span style={{color:"red"}}>*</span></label>
                      <select name="sessionType" value={form.sessionType} onChange={handle} style={FIELD_STYLE}>
                        <option value="">Select type…</option>
                        {SESSION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <FormField label="Event Date" name="eventDate" type="date" value={form.eventDate} onChange={handle} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <label style={LABEL_STYLE}>Budget Range</label>
                      <select name="budget" value={form.budget} onChange={handle} style={FIELD_STYLE}>
                        <option value="">Select budget…</option>
                        {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={LABEL_STYLE}>How did you find us?</label>
                      <select name="howFound" value={form.howFound} onChange={handle} style={FIELD_STYLE}>
                        <option value="">Select…</option>
                        {HOW_FOUND.map(h => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={LABEL_STYLE}>Venue / Location</label>
                    <input name="venue" value={form.venue} onChange={handle} placeholder="Hotel Grand, Connaught Place, Delhi" style={FIELD_STYLE}
                      onFocus={e => e.target.style.borderColor = 'var(--btn-bg)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  </div>
                  <div style={{ marginBottom: '28px' }}>
                    <label style={LABEL_STYLE}>Your Message</label>
                    <textarea name="message" value={form.message} onChange={handle} placeholder="Tell us about your vision or any special requests…"
                      style={{ ...FIELD_STYLE, resize: 'vertical', minHeight: '110px' }}
                      onFocus={e => e.target.style.borderColor = 'var(--btn-bg)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '15px', padding: '16px', gap: '10px' }}>
                    <FiSend size={16} />
                    {submitting ? 'Sending…' : 'Send Inquiry'}
                  </button>


                  {/* whatapp CTA starts */}
                 {/* OR divider */}
<div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
  <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
  <span style={{ fontSize: '12px', color: 'var(--subtext)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>or chat on whatsapp</span>
  <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
</div>

{/* WhatsApp — India */}

<div style={{
  display: 'flex',
  gap: '10px',
  flexWrap: 'wrap',
}}>
<a
  href="https://wa.me/919888023648"
  target="_blank"
  rel="noopener noreferrer"
  style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#25D366',flex: 1, minWidth: '200px', padding: '10px 18px', textDecoration: 'none', transition: 'all 0.3s',borderRadius: '50px', boxShadow: '0 4px 20px rgba(37,211,102,0.3)',  }}
  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(37,211,102,0.45)' }}
  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(37,211,102,0.3)' }}
>
  <svg width="24" height="24" viewBox="0 0 32 32" fill="none" style={{ flexShrink: 0 }}>
    <path d="M16 2C8.268 2 2 8.268 2 16c0 2.44.638 4.731 1.757 6.72L2 30l7.52-1.724A13.93 13.93 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2z" fill="#fff"/>
    <path d="M22.003 19.3c-.32-.16-1.89-.933-2.183-1.04-.293-.107-.506-.16-.72.16-.213.32-.826 1.04-.013 1.253-.107.32-.32.107-.64-.053-.32-.16-1.35-.498-2.57-1.587-.95-.847-1.59-1.893-1.777-2.213-.187-.32-.02-.493.14-.653.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.733-.986-2.373-.26-.627-.52-.54-.72-.55l-.613-.01a1.18 1.18 0 00-.853.4c-.293.32-1.12 1.093-1.12 2.667 0 1.573 1.147 3.093 1.307 3.307.16.213 2.253 3.44 5.46 4.827.763.33 1.36.527 1.823.673.767.24 1.466.207 2.02.127.616-.093 1.893-.773 2.16-1.52.267-.747.267-1.387.187-1.52-.08-.133-.293-.213-.613-.373z" fill="#25D366"/>
  </svg>
  <div style={{ flex: 1 }}>
    <div style={{ color: '#fff', fontSize: '14px', display:'flex', fontWeight: 600, fontFamily: 'var(--font-body)', lineHeight: 1 }}>
      <img src="https://flagcdn.com/w20/in.png" alt="India" style={{ width: '20px', height: '14px', borderRadius: '2px', objectFit: 'cover', marginRight: '6px', verticalAlign: 'middle' }} /> India
    </div>
    <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '13px', fontFamily: 'var(--font-body)', marginTop: '4px', fontWeight: 300 }}>
      +91 98880 23648
    </div>
  </div>
  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontFamily: 'var(--font-body)' }}>Chat →</span>
</a>

{/* WhatsApp — Canada */}
<a
  href="https://wa.me/16048651303"
  target="_blank"
  rel="noopener noreferrer"
  style={{ display: 'flex', alignItems: 'center', gap: '14px', background: '#25D366',flex: 1, minWidth: '200px', borderRadius: '50px', padding: '10px 18px', textDecoration: 'none', transition: 'all 0.3s', boxShadow: '0 4px 20px rgba(37,211,102,0.3)' }}
  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(37,211,102,0.45)' }}
  onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(37,211,102,0.3)' }}
>
  <svg width="24" height="24" viewBox="0 0 32 32" fill="none" style={{ flexShrink: 0 }}>
    <path d="M16 2C8.268 2 2 8.268 2 16c0 2.44.638 4.731 1.757 6.72L2 30l7.52-1.724A13.93 13.93 0 0016 30c7.732 0 14-6.268 14-14S23.732 2 16 2z" fill="#fff"/>
    <path d="M22.003 19.3c-.32-.16-1.89-.933-2.183-1.04-.293-.107-.506-.16-.72.16-.213.32-.826 1.04-.013 1.253-.107.32-.32.107-.64-.053-.32-.16-1.35-.498-2.57-1.587-.95-.847-1.59-1.893-1.777-2.213-.187-.32-.02-.493.14-.653.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.733-.986-2.373-.26-.627-.52-.54-.72-.55l-.613-.01a1.18 1.18 0 00-.853.4c-.293.32-1.12 1.093-1.12 2.667 0 1.573 1.147 3.093 1.307 3.307.16.213 2.253 3.44 5.46 4.827.763.33 1.36.527 1.823.673.767.24 1.466.207 2.02.127.616-.093 1.893-.773 2.16-1.52.267-.747.267-1.387.187-1.52-.08-.133-.293-.213-.613-.373z" fill="#25D366"/>
  </svg>
  <div style={{ flex: 1 }}>
    <div style={{ color: '#fff', fontSize: '14px', display:'flex', fontWeight: 600, fontFamily: 'var(--font-body)', lineHeight: 1 }}>
     <img src="https://flagcdn.com/w20/ca.png" alt="Canada" style={{ width: '20px', height: '14px', borderRadius: '2px', objectFit: 'cover', marginRight: '6px', verticalAlign: 'middle' }} /> Canada
    </div>
    <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '13px', fontFamily: 'var(--font-body)', marginTop: '4px', fontWeight: 300 }}>
      +1 604 865 1303
      
    </div>
  </div>
  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontFamily: 'var(--font-body)' }}>Chat →</span>
</a>
                  </div>
                  {/* whatapp CTA ends */}

                </form>

                
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
<style>{`
        input::placeholder {
  color: #ccc;
  opacity: 1; /* important for some browsers

       
          
      `}</style>
     
    </div>
  )
}

function FormField({ label, name, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label style={LABEL_STYLE}>{label}</label>
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} style={FIELD_STYLE}
        onFocus={e => e.target.style.borderColor = 'var(--btn-bg)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} />
    </div>
  )
}
