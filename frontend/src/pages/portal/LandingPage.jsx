import { useNavigate } from 'react-router-dom'

const features = [
  {
    icon: '🧠',
    title: 'Təlim modulları',
    description: 'Video, quiz və interaktiv tapşırıqlarla əməkdaşların kibertəhlükəsizlik biliklərini artırın.',
  },
  {
    icon: '📊',
    title: 'Dashboard və hesabat',
    description: 'Kampaniya nəticələrini, tamamlanma faizini və zəif nöqtələri real vaxtda izləyin.',
  },
  {
    icon: '🎓',
    title: 'Sertifikatlaşdırma',
    description: 'Kursu tamamlayan əməkdaşlar avtomatik sertifikat alır — motivasiya və sübut bir arada.',
  },
  {
    icon: '🔒',
    title: 'Vahid giriş mərkəzi',
    description: 'Superadmin, admin və şirkət istifadəçiləri üçün ayrı-ayrı rol əsaslı giriş axını.',
  },
  {
    icon: '🎣',
    title: 'Phishing simulyasiyası',
    description: 'Real hücum ssenarilərini simulyasiya edin — kim tıkladı, kim şübhələndi, kim xəbərdar etdi.',
  },
]

export default function LandingPage({ theme, setTheme }) {
  const navigate = useNavigate()
  const isLight = theme === 'light'

  const toggleTheme = () => setTheme(isLight ? 'dark' : 'light')

  return (
    <div className={`min-h-screen flex flex-col ${isLight ? 'bg-slate-50 text-slate-950' : 'bg-slate-950 text-slate-100'}`}>
      <div className="relative overflow-hidden flex-1">
        <div className={`absolute inset-x-0 top-0 h-96 ${isLight ? 'bg-gradient-to-r from-slate-100 via-slate-50 to-white' : 'bg-gradient-to-r from-indigo-700 via-slate-900 to-slate-800'} opacity-95 blur-3xl`}></div>
        <div className="relative z-10 flex flex-col min-h-screen">
          {/* Header */}
          <header className={`mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 lg:px-8 ${isLight ? 'bg-white/85 shadow-sm shadow-slate-200/60 backdrop-blur-xl' : ''}`}>
            <div className="flex items-center gap-4">
              <div className={`relative flex h-16 w-16 items-center justify-center rounded-3xl text-3xl ${isLight ? 'bg-gradient-to-br from-sky-600 via-indigo-600 to-fuchsia-500 shadow-slate-300/50' : 'bg-gradient-to-br from-fuchsia-500 via-indigo-500 to-sky-500 shadow-indigo-500/25'} text-white ring-1 ring-white/10`}>
                🛡️
              </div>
              <div className="flex flex-col leading-tight">
                <div className={`text-lg font-bold uppercase tracking-[0.35em] ${isLight ? 'text-slate-950' : 'text-white'}`}>CyberAwareness</div>
                <div className={`text-[11px] uppercase tracking-[0.35em] ${isLight ? 'text-slate-500' : 'text-slate-300'}`}>Secure training platform</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className={`relative inline-flex h-10 w-20 items-center rounded-full border transition ${isLight ? 'border-slate-300 bg-slate-100 text-slate-900 shadow-sm shadow-slate-200' : 'border-slate-700/80 bg-slate-900/70 text-slate-100 shadow-sm shadow-black/40'}`}>
                <span className={`absolute left-1 h-8 w-8 rounded-full bg-white shadow-md transition-transform ${isLight ? 'translate-x-0' : 'translate-x-10'}`} />
                <span className="relative z-10 flex w-full items-center justify-between px-2 text-sm">
                  <span>☀️</span>
                  <span>🌙</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500"
              >
                Daxil ol
              </button>
            </div>
          </header>

          {/* Main */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-6 pb-20 lg:px-8">
            <section className="pt-16 lg:pt-24">
              {/* Badge */}
              <div className="max-w-4xl space-y-6">
                <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-indigo-500/20 ${isLight ? 'bg-indigo-100/80 text-indigo-700 shadow-sm shadow-indigo-100' : 'bg-indigo-500/10 text-indigo-200'}`}>
                  Azərbaycanın kibertəhlükəsizlik maarifləndirmə platforması
                </span>

                {/* Hero heading */}
                <h1 className={`text-5xl font-semibold tracking-tight ${isLight ? 'text-slate-950' : 'text-white'} sm:text-6xl`}>
                  Əməkdaşlarınızı informasiya təhlükəsizliyinə{' '}
                  <span className={isLight ? 'text-indigo-700' : 'text-indigo-400'}>hazırlayın</span>
                  {' '}— bilik,{' '}
                  <span className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>təlim</span>,{' '}
                  <span className={isLight ? 'text-sky-700' : 'text-sky-400'}>sertifikat</span>.
                </h1>

                {/* Subtitle */}
                <p className={`text-lg leading-8 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  Phishing simulyasiyası, interaktiv təlim modulları və avtomatik sertifikatlaşdırma ilə əməkdaşlarınızın fərqindəliyini artırın — hamısı bir platformada.
                </p>

                {/* CTA */}
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="rounded-full bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500"
                  >
                    Platformaya daxil ol →
                  </button>
                </div>

                {/* Why it matters */}
                <div className={`rounded-[2rem] border p-6 shadow-2xl shadow-slate-950/30 ${isLight ? 'border-slate-200 bg-white text-slate-950' : 'border-white/10 bg-slate-900/80 text-slate-200'}`}>
                  <div className="flex items-start gap-4">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl ${isLight ? 'bg-amber-100' : 'bg-amber-500/10'}`}>⚠️</div>
                    <div>
                      <h2 className={`text-lg font-semibold ${isLight ? 'text-slate-950' : 'text-white'}`}>
                        Kiberhücumların 85%-i insan səhvindən qaynaqlanır
                      </h2>
                      <p className={`mt-2 text-sm leading-7 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                        Texnologiya təkbaşına kifayət deyil. Doğru davranış vərdişləri olmadan heç bir firewall tam qoruma verə bilməz.
                        Bu platforma əməkdaşlarınızı real ssenarilərə hazırlayır, zəif nöqtələri müəyyən edir və şirkətin insan faktorunu möhkəmləndirir.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature cards */}
              <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {features.map(feature => (
                  <div
                    key={feature.title}
                    className={`rounded-3xl border p-6 shadow-xl transition hover:-translate-y-1 ${isLight ? 'border-slate-200 bg-white text-slate-950 shadow-slate-200/30' : 'border-white/10 bg-slate-900/80 text-slate-100 shadow-slate-950/20'}`}
                  >
                    <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${isLight ? 'bg-indigo-100' : 'bg-indigo-500/10'}`}>
                      {feature.icon}
                    </div>
                    <h3 className={`mt-5 text-lg font-semibold ${isLight ? 'text-slate-950' : 'text-white'}`}>{feature.title}</h3>
                    <p className={`mt-3 text-sm leading-6 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{feature.description}</p>
                  </div>
                ))}
              </div>
            </section>
          </main>

          {/* Footer */}
          <footer className={`border-t ${isLight ? 'border-slate-200 bg-white/70' : 'border-white/10 bg-slate-900/60'} backdrop-blur-sm`}>
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm sm:flex-row lg:px-8">
              <div className={`flex items-center gap-2 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                <span className="text-lg">🛡️</span>
                <span className="font-semibold uppercase tracking-widest text-xs">CyberAwareness</span>
              </div>
              <div className={`text-center text-xs ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                Hazırlandı:{' '}
                <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Qurban Xaniyev</span>
                {' '}və{' '}
                <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Aysel Lətifova</span>
              </div>
              <div className={`text-xs ${isLight ? 'text-slate-400' : 'text-slate-600'}`}>
                © {new Date().getFullYear()} CyberAwareness
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}
