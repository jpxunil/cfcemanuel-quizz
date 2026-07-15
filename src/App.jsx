import { useState } from 'react'
import { BUSINESS, META_PIXEL_ID, SCARCITY, buildWhatsAppLink } from './config.js'
import logo from '/logo.png'

const CATEGORIES = [
  { id: 'A', emoji: '🏍️', label: 'Moto', sub: 'Categoria A' },
  { id: 'B', emoji: '🚗', label: 'Carro', sub: 'Categoria B' },
  { id: 'AB', emoji: '🚗🏍️', label: 'Carro e Moto', sub: 'Categoria AB' },
  { id: 'NAO_SEI', emoji: '🤔', label: 'Ainda não sei', sub: 'Quero orientação' },
]

const TIMELINES = [
  { id: 'AGORA', emoji: '⚡', label: 'Quero começar já', sub: 'Esta semana' },
  { id: '30D', emoji: '📅', label: 'Nas próximas semanas', sub: 'Até 30 dias' },
  { id: '90D', emoji: '🗓️', label: 'Em alguns meses', sub: 'Sem pressa' },
  { id: 'PRECO', emoji: '💰', label: 'Só quero o preço', sub: 'Pesquisando' },
]

const TOTAL_STEPS = 3

function maskPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits.length ? `(${digits}` : ''
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function track(event, data) {
  if (typeof window.fbq === 'function') window.fbq('track', event, data)
}

// Advanced Matching: o Pixel hasheia nome/telefone antes de enviar e usa isso
// para casar a conversão com a pessoa que clicou no anúncio. É o que melhora a
// atribuição que se perde quando o anúncio manda direto pro WhatsApp.
function identify({ name, phone }) {
  if (typeof window.fbq !== 'function' || !META_PIXEL_ID) return
  const parts = name.trim().toLowerCase().split(/\s+/)
  window.fbq('init', META_PIXEL_ID, {
    fn: parts[0],
    ln: parts.slice(1).join(' ') || undefined,
    ph: `55${phone.replace(/\D/g, '')}`,
    ct: BUSINESS.city,
    st: BUSINESS.state,
    country: 'br',
  })
}

export default function App() {
  const [step, setStep] = useState(0)
  const [category, setCategory] = useState(null)
  const [timeline, setTimeline] = useState(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [link, setLink] = useState('')

  const pickCategory = (c) => {
    setCategory(c)
    track('ViewContent', { content_category: c.id, content_name: c.label })
    setStep(1)
  }

  const pickTimeline = (t) => {
    setTimeline(t)
    track('AddToCart', { content_category: category.id, content_name: t.label })
    track('InitiateCheckout', { content_category: category.id })
    setStep(2)
  }

  const submit = (e) => {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (name.trim().length < 2) {
      setError('Digite seu nome, por favor 🙂')
      return
    }
    if (digits.length < 10) {
      setError('Digite um WhatsApp válido com DDD')
      return
    }
    setError('')

    const destination = buildWhatsAppLink({
      name,
      categoryLabel: `${category.label} (${category.sub})`,
      timelineLabel: timeline.label,
    })
    setLink(destination)

    identify({ name, phone })
    track('Purchase', {
      content_name: 'Primeira Habilitacao',
      content_category: category.id,
      value: 0,
      currency: 'BRL',
    })

    setStep(3)
    setTimeout(() => {
      window.location.href = destination
    }, 1200)
  }

  return (
    <div className="page">
      <div className="watermark" aria-hidden="true">
        CNH CNH CNH CNH CNH CNH CNH CNH CNH CNH
      </div>

      <header className="hero">
        <p className="hero-badge">🚗 CFC EMANUEL — AUTO ESCOLA</p>
        <h1>
          Tire sua <span className="hl">CNH</span> com a melhor auto escola de{' '}
          <span className="hl-orange">Vitória-ES</span>
        </h1>
        <p className="hero-sub">
          Responda 3 perguntas rápidas e fale direto com a gente no WhatsApp.
        </p>
      </header>

      <main className="card">
        <img className="logo" src={logo} alt="CFC Emanuel Auto Escola" width="110" height="110" />

        <div className="progress">
          <div
            className="progress-bar"
            style={{ width: `${((step + 1) / (TOTAL_STEPS + 1)) * 100}%` }}
          />
        </div>

        {step === 0 && (
          <section className="step">
            <h2>Qual CNH você quer tirar? 👇</h2>
            <p className="step-sub">Leva menos de 30 segundos</p>
            <div className="options">
              {CATEGORIES.map((c) => (
                <button key={c.id} className="option" onClick={() => pickCategory(c)}>
                  <span className="option-emoji">{c.emoji}</span>
                  <span className="option-label">{c.label}</span>
                  <span className="option-sub">{c.sub}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="step">
            <h2>Quando pretende começar? 🗓️</h2>
            <p className="step-sub">Assim já preparamos as condições certas pra você</p>
            <div className="options">
              {TIMELINES.map((t) => (
                <button key={t.id} className="option" onClick={() => pickTimeline(t)}>
                  <span className="option-emoji">{t.emoji}</span>
                  <span className="option-label">{t.label}</span>
                  <span className="option-sub">{t.sub}</span>
                </button>
              ))}
            </div>
            <button className="back" onClick={() => setStep(0)}>
              ← voltar
            </button>
          </section>
        )}

        {step === 2 && (
          <section className="step">
            <h2>Falta pouco! ✅</h2>
            <p className="step-sub">
              Preencha abaixo para falar com um atendente no WhatsApp:
            </p>
            <form onSubmit={submit} noValidate>
              <label>
                Seu nome
                <input
                  type="text"
                  placeholder="Ex: Maria Silva"
                  value={name}
                  autoFocus
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label>
                Seu WhatsApp
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="(27) 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(maskPhone(e.target.value))}
                />
              </label>
              {error && <p className="error">{error}</p>}
              <button type="submit" className="cta">
                <WhatsAppIcon /> FALAR NO WHATSAPP AGORA
              </button>
              <p className="privacy">🔒 Seus dados estão seguros. Sem spam.</p>
            </form>
            <button className="back" onClick={() => setStep(1)}>
              ← voltar
            </button>
          </section>
        )}

        {step === 3 && (
          <section className="step done">
            <div className="done-emoji">🎉</div>
            <h2>Tudo certo, {name.trim().split(' ')[0]}!</h2>
            <p className="step-sub">Estamos te levando para o WhatsApp...</p>
            <a className="cta" href={link}>
              <WhatsAppIcon /> ABRIR O WHATSAPP →
            </a>
          </section>
        )}

        {step < 3 && <p className="scarcity">{SCARCITY}</p>}
        <p className="trust">📍 {BUSINESS.address}</p>
      </main>

      <footer className="footer">
        <p className="footer-brand">C·F·C EMANUEL — Auto Escola</p>
        <p className="footer-motto">{BUSINESS.motto}</p>
      </footer>
    </div>
  )
}

function WhatsAppIcon() {
  return (
    <svg className="wa-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2m0 18.15h-.01c-1.52 0-3.02-.41-4.32-1.18l-.31-.18-3.21.84.86-3.13-.2-.32a8.2 8.2 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23" />
    </svg>
  )
}
