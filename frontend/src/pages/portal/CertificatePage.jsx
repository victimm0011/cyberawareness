import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../lib/api'

export default function CertificatePage() {
  const { certNumber } = useParams()
  const [cert, setCert]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')

  useEffect(() => {
    api.get(`/certificates/verify/${certNumber}`)
      .then(r => { setCert(r.data); setLoading(false) })
      .catch(() => { setError('Sertifikat tapılmadı'); setLoading(false) })
  }, [certNumber])

  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-gray-400">Yüklənir...</div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-6xl mb-4">&#128269;</div>
        <h1 className="text-xl font-bold text-white mb-2">Sertifikat tapılmadı</h1>
        <p className="text-gray-400">Bu sertifikat nömrəsi etibarsız ola bilər.</p>
      </div>
    </div>
  )

  const _d = new Date(cert.issued_at)
  const date = `${String(_d.getDate()).padStart(2,'0')}/${String(_d.getMonth()+1).padStart(2,'0')}/${_d.getFullYear()}`

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center py-10 px-4">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=Montserrat:wght@300;400;500;600&display=swap');
        @media print {
          body * { visibility: hidden !important; }
          #cert-print, #cert-print * { visibility: visible !important; }
          #cert-print { position: fixed; inset: 0; margin: 0; }
          .no-print { display: none !important; }
          @page { size: A4 landscape; margin: 0; }
        }
      `}</style>

      <div className="no-print flex gap-3 mb-8">
        <button
          onClick={() => window.print()}
          style={{background:'#4f46e5',color:'#fff',padding:'10px 24px',borderRadius:'10px',border:'none',fontWeight:600,cursor:'pointer',fontSize:'14px'}}
        >
          Yüklə / Çap et
        </button>
        <button
          onClick={() => window.history.back()}
          style={{background:'#1e293b',color:'#94a3b8',padding:'10px 20px',borderRadius:'10px',border:'1px solid #334155',fontWeight:500,cursor:'pointer',fontSize:'14px'}}
        >
          &larr; Geri
        </button>
      </div>

      <div id="cert-print" style={{width:'100%',maxWidth:'900px'}}>
        <div style={{
          background:'#fff',
          fontFamily:"'Playfair Display', Georgia, serif",
          position:'relative',
          overflow:'hidden',
          boxShadow:'0 25px 60px rgba(0,0,0,0.4)',
        }}>

          {/* Navy header band */}
          <div style={{background:'#0f172a',padding:'36px 48px 28px',textAlign:'center',position:'relative'}}>
            {/* Gold top border */}
            <div style={{position:'absolute',top:0,left:0,right:0,height:'5px',background:'linear-gradient(90deg,#92400e,#d97706,#fbbf24,#d97706,#92400e)'}} />

            {/* Shield SVG icon */}
            <svg width="52" height="60" viewBox="0 0 52 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{margin:'0 auto 14px',display:'block'}}>
              <path d="M26 2L4 12V32C4 44.4 13.6 55.8 26 58C38.4 55.8 48 44.4 48 32V12L26 2Z" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="2"/>
              <path d="M26 10L10 18V32C10 41.2 17.2 49.6 26 52C34.8 49.6 42 41.2 42 32V18L26 10Z" fill="#1d4ed8" opacity="0.6"/>
              <path d="M18 30L23 35L34 24" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>

            <div style={{color:'#fbbf24',fontFamily:"'Montserrat',sans-serif",fontSize:'11px',letterSpacing:'6px',textTransform:'uppercase',marginBottom:'6px',fontWeight:600}}>
              CyberAwareness Platform
            </div>
            <div style={{color:'#94a3b8',fontFamily:"'Montserrat',sans-serif",fontSize:'9px',letterSpacing:'4px',textTransform:'uppercase'}}>
              Kibertəhlükəsizlik Maarifləndirmə
            </div>

            {/* Gold bottom border */}
            <div style={{position:'absolute',bottom:0,left:0,right:0,height:'1px',background:'linear-gradient(90deg,transparent,#fbbf24,transparent)'}} />
          </div>

          {/* Main content */}
          <div style={{padding:'44px 64px',background:'#fff',position:'relative'}}>

            {/* Decorative corner ornaments */}
            <svg style={{position:'absolute',top:'12px',left:'12px',opacity:0.25}} width="50" height="50" viewBox="0 0 50 50">
              <path d="M2 2 L20 2 M2 2 L2 20" stroke="#0f172a" strokeWidth="2" fill="none"/>
              <path d="M8 8 L16 8 M8 8 L8 16" stroke="#d97706" strokeWidth="1.5" fill="none"/>
            </svg>
            <svg style={{position:'absolute',top:'12px',right:'12px',opacity:0.25,transform:'scaleX(-1)'}} width="50" height="50" viewBox="0 0 50 50">
              <path d="M2 2 L20 2 M2 2 L2 20" stroke="#0f172a" strokeWidth="2" fill="none"/>
              <path d="M8 8 L16 8 M8 8 L8 16" stroke="#d97706" strokeWidth="1.5" fill="none"/>
            </svg>
            <svg style={{position:'absolute',bottom:'12px',left:'12px',opacity:0.25,transform:'scaleY(-1)'}} width="50" height="50" viewBox="0 0 50 50">
              <path d="M2 2 L20 2 M2 2 L2 20" stroke="#0f172a" strokeWidth="2" fill="none"/>
              <path d="M8 8 L16 8 M8 8 L8 16" stroke="#d97706" strokeWidth="1.5" fill="none"/>
            </svg>
            <svg style={{position:'absolute',bottom:'12px',right:'12px',opacity:0.25,transform:'scale(-1)'}} width="50" height="50" viewBox="0 0 50 50">
              <path d="M2 2 L20 2 M2 2 L2 20" stroke="#0f172a" strokeWidth="2" fill="none"/>
              <path d="M8 8 L16 8 M8 8 L8 16" stroke="#d97706" strokeWidth="1.5" fill="none"/>
            </svg>

            {/* CERTIFICATE title */}
            <div style={{textAlign:'center',marginBottom:'8px'}}>
              <div style={{
                fontFamily:"'Playfair Display',Georgia,serif",
                fontSize:'46px',
                fontWeight:900,
                color:'#0f172a',
                letterSpacing:'8px',
                textTransform:'uppercase',
                lineHeight:1,
              }}>
                Sertifikat
              </div>
              <div style={{fontFamily:"'Montserrat',sans-serif",fontSize:'9px',color:'#94a3b8',letterSpacing:'6px',textTransform:'uppercase',marginTop:'6px'}}>
                Certificate of Completion
              </div>
            </div>

            {/* Gold divider */}
            <div style={{display:'flex',alignItems:'center',gap:'12px',margin:'20px 0'}}>
              <div style={{flex:1,height:'1px',background:'linear-gradient(90deg,transparent,#d97706)'}} />
              <svg width="20" height="20" viewBox="0 0 20 20"><polygon points="10,1 12.9,7 19.5,7.6 14.8,11.8 16.4,18.2 10,14.5 3.6,18.2 5.2,11.8 0.5,7.6 7.1,7" fill="#d97706"/></svg>
              <div style={{flex:1,height:'1px',background:'linear-gradient(90deg,#d97706,transparent)'}} />
            </div>

            {/* This is to certify */}
            <div style={{textAlign:'center',marginBottom:'14px'}}>
              <span style={{fontFamily:"'Cormorant Garamond',Georgia,serif",fontSize:'16px',color:'#475569',fontStyle:'italic',letterSpacing:'1px'}}>
                Bu sertifikat təsdiq edir ki,
              </span>
            </div>

            {/* NAME */}
            <div style={{textAlign:'center',marginBottom:'6px'}}>
              <span style={{
                fontFamily:"'Playfair Display',Georgia,serif",
                fontSize:'42px',
                fontWeight:700,
                color:'#1e3a8a',
                letterSpacing:'2px',
              }}>
                {cert.participant_name}
              </span>
            </div>
            {/* Name underline */}
            <div style={{textAlign:'center',marginBottom:'16px'}}>
              <div style={{display:'inline-block',width:'320px',height:'1.5px',background:'linear-gradient(90deg,transparent,#1e3a8a,transparent)'}} />
            </div>

            {/* has successfully completed */}
            <div style={{textAlign:'center',marginBottom:'10px'}}>
              <span style={{fontFamily:"'Cormorant Garamond',Georgia,serif",fontSize:'16px',color:'#475569',fontStyle:'italic'}}>
                aşağıdakı kursu uğurla tamamlamışdır:
              </span>
            </div>

            {/* Course title */}
            <div style={{textAlign:'center',marginBottom:'28px'}}>
              <div style={{
                display:'inline-block',
                background:'linear-gradient(135deg,#eff6ff,#dbeafe)',
                border:'1px solid #bfdbfe',
                borderRadius:'8px',
                padding:'10px 28px',
              }}>
                <span style={{
                  fontFamily:"'Playfair Display',Georgia,serif",
                  fontSize:'20px',
                  fontWeight:700,
                  color:'#1e3a8a',
                  fontStyle:'italic',
                }}>
                  {cert.course_title}
                </span>
              </div>
            </div>

            {/* Bottom section: 3 columns */}
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',gap:'20px'}}>

              {/* Left: Company + Date */}
              <div style={{flex:1}}>
                <div style={{marginBottom:'16px'}}>
                  <div style={{fontFamily:"'Montserrat',sans-serif",fontSize:'8px',color:'#94a3b8',letterSpacing:'3px',textTransform:'uppercase',marginBottom:'4px'}}>Şirkət</div>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:'15px',color:'#0f172a',fontWeight:600}}>{cert.company_name}</div>
                  <div style={{height:'1px',background:'#e2e8f0',marginTop:'6px'}} />
                </div>
                <div>
                  <div style={{fontFamily:"'Montserrat',sans-serif",fontSize:'8px',color:'#94a3b8',letterSpacing:'3px',textTransform:'uppercase',marginBottom:'4px'}}>Tarix</div>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:'15px',color:'#0f172a',fontWeight:600}}>{date}</div>
                  <div style={{height:'1px',background:'#e2e8f0',marginTop:'6px'}} />
                </div>
              </div>

              {/* Center: Seal */}
              <div style={{textAlign:'center',flexShrink:0}}>
                <svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="48" cy="48" r="46" fill="none" stroke="#1e3a8a" strokeWidth="2"/>
                  <circle cx="48" cy="48" r="40" fill="none" stroke="#d97706" strokeWidth="1" strokeDasharray="4 3"/>
                  <circle cx="48" cy="48" r="34" fill="#eff6ff"/>
                  {/* Star points */}
                  {[0,45,90,135,180,225,270,315].map((deg,i) => {
                    const r1=46,r2=40,a=deg*Math.PI/180
                    const x1=48+r1*Math.sin(a),y1=48-r1*Math.cos(a)
                    return <circle key={i} cx={x1} cy={y1} r="2" fill="#d97706"/>
                  })}
                  <text x="48" y="44" textAnchor="middle" style={{fontFamily:'Georgia,serif',fontSize:'13px',fontWeight:'bold',fill:'#1e3a8a'}}>CA</text>
                  <text x="48" y="56" textAnchor="middle" style={{fontFamily:'Montserrat,sans-serif',fontSize:'6px',letterSpacing:'2px',fill:'#475569'}}>VERIFIED</text>
                </svg>
              </div>

              {/* Right: Cert number + Signature */}
              <div style={{flex:1,textAlign:'right'}}>
                <div style={{marginBottom:'16px'}}>
                  <div style={{fontFamily:"'Montserrat',sans-serif",fontSize:'8px',color:'#94a3b8',letterSpacing:'3px',textTransform:'uppercase',marginBottom:'4px'}}>Sertifikat No</div>
                  <div style={{fontFamily:"'Montserrat',sans-serif",fontSize:'13px',color:'#1e3a8a',fontWeight:700,letterSpacing:'2px'}}>{cert.cert_number}</div>
                  <div style={{height:'1px',background:'#e2e8f0',marginTop:'6px'}} />
                </div>
                <div>
                  <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif",fontSize:'22px',color:'#0f172a',fontStyle:'italic',marginBottom:'4px'}}>CyberAwareness</div>
                  <div style={{height:'1px',background:'#0f172a',marginBottom:'4px'}} />
                  <div style={{fontFamily:"'Montserrat',sans-serif",fontSize:'8px',color:'#94a3b8',letterSpacing:'3px',textTransform:'uppercase'}}>Rəsmi İmza</div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer band */}
          <div style={{background:'#0f172a',padding:'10px 48px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div style={{height:'1px',flex:1,background:'linear-gradient(90deg,transparent,#d97706)'}} />
            <div style={{fontFamily:"'Montserrat',sans-serif",fontSize:'8px',color:'#475569',letterSpacing:'3px',textTransform:'uppercase',padding:'0 16px'}}>
              cyberawareness.az
            </div>
            <div style={{height:'1px',flex:1,background:'linear-gradient(90deg,#d97706,transparent)'}} />
          </div>
        </div>
      </div>

      <div className="no-print" style={{textAlign:'center',marginTop:'20px',fontSize:'12px',color:'#475569'}}>
        Yoxlama linki:{' '}
        <span style={{fontFamily:'monospace',color:'#6366f1'}}>
          {window.location.origin}/certificate/{cert.cert_number}
        </span>
      </div>
    </div>
  )
}
